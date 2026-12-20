import { lesson } from '../mk.js';

export default {
'dispatcher-servlet': lesson({
  min: 23,
  learn: ['Tell the path of a request from the socket to the JSON', 'Name the strategies DispatcherServlet delegates to', 'Put code in a filter, interceptor or resolver for a reason', 'Explain where 404, 405, 400 and 500 arise', 'Find out which method answers a URL', 'Answer the interview classic without memorising class names only'],
  met: ['Phase', 'Who works', 'Result'],
  boxes: [['tomcat', 'Tomcat', 'server', 'socket, thread, filters'], ['disp', 'DispatcherServlet', 'route', 'one front door'], ['map', 'HandlerMapping', 'search', 'URL → method'], ['ctl', 'Controller', 'code', 'called by the adapter']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REQUEST', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Who calls your method?',
      p: ['You write `@GetMapping("/orders/{id}") Order one(@PathVariable int id)`. Nobody in your code calls this method. A browser sends a few lines of text over a TCP connection, and a moment later your method runs with an `int` that nobody parsed visibly, and the object it returns arrives as JSON. Everything between is the subject of this lesson.',
        'It is also the most popular Spring question in interviews: “What happens when a request arrives?” Those who learn eight class names by heart are lost at the second question. Those who understand **why** there are exactly these stations can derive the names, and can say at each error message which station it came from.'],
      c: ['key', 'Between the socket and your method is one servlet and a handful of exchangeable helpers.'], on: ['tomcat', 'ctl'], f: [['tomcat', 'disp', 'good', 'request'], ['disp', 'map', 'good', 'who?'], ['disp', 'ctl', 'good', 'call']], o: { mem: { c: ['GET /orders/7', '???', '{"id":7}'], hl: [1] } }, note: 'GET /orders/7 → one(7) → {"id":7,…}', m: ['question', 'who calls?', 'JSON'] },
    { tag: 'THEORY', n: 'Front controller', h: 'One servlet for everything',
      p: ['With plain servlets every URL gets its own class, and each of them parses parameters, checks the login, writes JSON and handles errors, each slightly differently. The **front controller** pattern turns this round: **one** servlet receives all requests, does what is common to all, and passes on only what is special.',
        'In Spring this is the `DispatcherServlet`. For Tomcat it is an ordinary servlet, mapped to `/`. Spring Boot creates and registers it; there is no `web.xml`. It contains hardly any logic of its own: for each task it asks a **strategy** interface, and you can replace or supplement each of them. That is why one mechanism serves JSON, HTML, files and WebSocket handshakes.'],
      c: ['tip', 'Front controller + strategy: name both patterns in the interview.'], on: ['tomcat', 'disp'], o: { mem: { c: ['servlet mapping: /', 'one DispatcherServlet', 'many controllers'], hl: [1] } }, note: 'DispatcherServlet extends FrameworkServlet extends HttpServlet', m: ['pattern', 'front controller', '1 servlet'] },
    { tag: 'CONCEPT', n: 'The whole path', h: 'Seven stations, always in this order',
      p: ['(1) Tomcat takes a thread, parses the request and sends it through the **filters**. (2) `DispatcherServlet.doDispatch` asks the **HandlerMappings** who is responsible. (3) It finds a **HandlerAdapter** that can call this kind of handler. (4) The interceptors’ `preHandle` run. (5) The adapter resolves the **arguments**, calls your method and handles the **return value**. (6) `postHandle`, and a view if there is one. (7) `afterCompletion`, then back through the filters.',
        'The first program prints this path. Read its output from outside to inside and back again: filters enclose everything, interceptors enclose the handler, and the controller is in the middle. If an exception flies at (5), the **HandlerExceptionResolvers** take over, and the way out remains the same.'],
      c: ['key', 'Filter → mapping → adapter → preHandle → arguments → method → return value → out again.'], on: ['tomcat', 'disp', 'map', 'ctl'], f: [['tomcat', 'disp', 'good', '1'], ['disp', 'map', 'good', '2'], ['disp', 'ctl', 'good', '3 to 5']], o: { mem: { c: ['filter in', 'preHandle', 'controller', 'postHandle', 'afterCompletion', 'filter out'], hl: [2] } }, note: 'filter in → preHandle → controller → postHandle → afterCompletion → filter out', m: ['all', '7 stations', 'response'] },
    { tag: 'CONCEPT', n: 'HandlerMapping', h: 'From the URL to the method',
      p: ['At start-up `RequestMappingHandlerMapping` looks at every controller bean, reads the `@RequestMapping` annotations, and fills a registry: condition → `HandlerMethod`. Per request it only looks up. Two methods with the same condition therefore fail at **start-up** (“Ambiguous mapping”), not at the first customer.',
        'There are several mappings, and they are asked in order; the first hit wins. The second program lists them: functional routes, annotated controllers, bean names; Boot adds static resources at the very end, with the pattern `/**`. The result is a `HandlerExecutionChain`: the handler plus the interceptors that match this URL.'],
      c: ['key', 'Read at start-up, looked up per request.'], on: ['disp', 'map'], f: [['disp', 'map', 'good', 'getHandler(request)']], o: { mem: { c: ['GET /orders/{id} → one', 'POST /orders → create', '/** → static files'], hl: [0] } }, note: 'HandlerExecutionChain chain = mapping.getHandler(request)', m: ['mapping', 'registry lookup', 'handler + interceptors'],
      table: [['Mapping', 'Finds'], ['RouterFunctionMapping', 'functional routes'], ['RequestMappingHandlerMapping', '@RequestMapping methods'], ['BeanNameUrlHandlerMapping', 'beans named “/…”'], ['SimpleUrlHandlerMapping', 'static resources (/**)']] },
    { tag: 'CONCEPT', n: 'HandlerAdapter', h: 'Why an adapter in between?',
      p: ['A handler is just an `Object`. It can be a method of your class, a lambda from a router function, or an old class with `handleRequest`. The `DispatcherServlet` does not want to know. It asks each `HandlerAdapter`: `supports(handler)`? The one that says yes is told `handle(request, response, handler)`.',
        'For annotated methods this is the `RequestMappingHandlerAdapter`, and most of the magic happens in it: it has a long list of **argument resolvers** and **return value handlers**. The adapter pattern pays off in practice: functional endpoints came with Spring 5.2, and the `DispatcherServlet` did not have to change for them.'],
      c: ['tip', 'The mapping says who. The adapter knows how.'], on: ['disp', 'ctl'], f: [['disp', 'ctl', 'good', 'adapter.handle(…)']], o: { mem: { c: ['HandlerMethod', 'HandlerFunction', 'HttpRequestHandler', 'Controller (old)'], hl: [0] } }, note: 'if (adapter.supports(handler)) adapter.handle(request, response, handler)', m: ['adapter', 'calls the handler', 'ModelAndView or null'] },
    { tag: 'CONCEPT', n: 'Arguments', h: 'Each parameter has someone responsible',
      p: ['For every parameter of your method the adapter asks its `HandlerMethodArgumentResolver`s: `supportsParameter`? For `@PathVariable` one reads the variable and converts the text into the type; for `@RequestBody` another lets a **message converter** read JSON; for `HttpServletRequest`, `Locale` or `Principal` there are more. If the conversion fails, the method is **not called**: 400.',
        'You can write one of your own, so that `Order one(@CurrentUser User user)` works everywhere. This is cleaner than reading a header in each method. The class implements two methods and is registered through `WebMvcConfigurer.addArgumentResolvers`.'],
      c: ['key', 'A 400 arises before your method. A breakpoint inside it never stops.'], on: ['disp', 'ctl'], o: { mem: { c: ['@PathVariable id', '@RequestBody order', 'Locale', '@CurrentUser (own)'], hl: [3] } }, note: 'resolveArgument(parameter, mavContainer, webRequest, binderFactory)', m: ['argument resolver', 'text → Java object', 'or 400'] },
    { tag: 'CONCEPT', n: 'Return value', h: 'JSON or a page: one annotation decides',
      p: ['A `String` as return value is ambiguous: text or the name of an HTML template? In a `@Controller` it is a **view name**; a `ViewResolver` turns `"orders"` into, say, a Thymeleaf template, and the view renders the model. With `@ResponseBody` the value itself is the body, and a message converter writes it. `@RestController` is `@Controller` + `@ResponseBody` for all methods.',
        'So with REST there is **no view**, which is why `postHandle` prints `view: null`. This has a consequence that surprises people: after the converter has written, the response is often already sent. If you want to set a header in `postHandle`, you are too late. Use a filter, `preHandle`, or a `ResponseBodyAdvice`.'],
      c: ['warn', 'With @ResponseBody the response is written before postHandle.'], on: ['ctl', 'disp'], o: { mem: { c: ['@Controller: "orders" → template', '@RestController: "orders" → text'], hl: [1] } }, note: '@RestController = @Controller + @ResponseBody', m: ['return value handler', 'view or converter', 'body'] },
    { tag: 'CONCEPT', n: 'Before & after', h: 'Filter or interceptor?',
      p: ['A **filter** belongs to the servlet container. It sees every request, even for files and unknown URLs, can replace request and response, and does not know which controller will answer. Spring Security, character encoding, request ids: filters. An **interceptor** belongs to Spring MVC. It runs only if a handler was found, and gets it as a parameter.',
        'So: raw HTTP → filter. “Does the method carry `@Audited`?” → interceptor. “What is the return value of the service?” → AOP. Look at the case `/nowhere` in the first program: the filter runs, the interceptor does not. In Boot, though, the static resource handler matches `/**`, so there an interceptor sees unknown paths too.'],
      c: ['key', 'Filter: everything, without knowledge of the handler. Interceptor: with the handler.'], on: ['tomcat', 'disp'], o: { mem: { c: ['filter: all requests', 'interceptor: handler known', 'AOP: beans'], hl: [0, 1] } }, note: 'preHandle returns false → nothing more happens', m: ['choice', '3 places', 'by knowledge'], hub: [['rest', 'headers']] },
    { tag: 'PROBLEM', n: 'preHandle says no', h: 'An empty 200 nobody understands',
      p: ['`preHandle` returns a `boolean`. `true`: go on. `false`: “I have dealt with the response myself”. The `DispatcherServlet` then simply stops. If you forget to set a status, the client gets **200 with an empty body**, and the error is looked for in the controller, which never ran.',
        'In the program, `?stop=1` sets 403 first. Look at the rest of the output: no controller, no `postHandle`, and **no** `afterCompletion` of this interceptor either, because `afterCompletion` only runs for those whose `preHandle` returned `true`. Whoever opens something in `preHandle` (a timer, an MDC entry) and then returns `false` has to tidy up there.'],
      c: ['warn', 'return false without a status = an empty 200.'], bad: ['ctl'], on: ['disp'], o: { mem: { c: ['preHandle → false', 'status not set', '200, empty'], hl: [2] } }, note: 'response.setStatus(403); return false;', m: ['interceptor', 'stops', '403, or a mysterious 200'] },
    { tag: 'CONCEPT', n: 'When it fails', h: 'Three resolvers for exceptions',
      p: ['If mapping, argument resolution or your method throws, `DispatcherServlet` asks the `HandlerExceptionResolver`s in order. First `ExceptionHandlerExceptionResolver`: is there a suitable `@ExceptionHandler` in the controller or in a `@ControllerAdvice`? Then `ResponseStatusExceptionResolver`: does the exception carry a status? Then `DefaultHandlerExceptionResolver`: one of Spring’s own, such as 405 or 400?',
        'If nobody is responsible, the exception leaves the servlet, through the filters, and Tomcat makes a **500** of it and dispatches internally to `/error`, where Boot’s `BasicErrorController` writes the JSON you know. Note: exceptions thrown in a **filter** never reach your `@ControllerAdvice`; they arise outside the `DispatcherServlet`.'],
      c: ['key', '@ControllerAdvice only works inside the DispatcherServlet, not for filters.'], on: ['disp', 'ctl'], f: [['ctl', 'disp', 'bad', 'exception']], o: { mem: { c: ['@ExceptionHandler', '@ResponseStatus', 'Spring’s own', '→ 500 /error'], hl: [0] } }, note: 'ExceptionHandler… → ResponseStatus… → Default… → container', m: ['resolvers', 'in order', 'status + body'] },
    { tag: 'CASE', n: '404 and friends', h: 'Which station says which number?',
      p: ['**404**: no mapping knows the path. Since Framework 6.1 this too is an exception (`NoResourceFoundException` or `NoHandlerFoundException`), so you can format it like all others. **405**: the path exists, but not with this method; the answer carries `Allow: GET`. **415**: your body has a type nobody can read. **406**: you want a type nobody can write. **400**: an argument could not be made.',
        'A frequent real case: the controller is in a package that is not scanned. The symptom is a 404, and everyone checks the URL. Second case: a trailing slash. Up to Spring 5, `/orders/` also matched `/orders`; since 6.0 it does **not**, and after an upgrade old clients suddenly get 404s.'],
      c: ['tip', '404: mapping. 400, 415: arguments. 406: return value. 500: your code.'], on: ['disp', 'map'], bad: ['map'], o: { mem: { c: ['404 path', '405 method', '415 in', '406 out', '400 argument', '500 code'], hl: [0, 1] } }, note: 'GET /orders/ → 404 since Spring 6', m: ['diagnosis', 'number → station', 'no guessing'], hub: [['rest', 'status-codes']] },
    { tag: 'CODE', n: 'Build your own', h: 'A dispatcher in sixty lines',
      p: ['The third program is a `DispatcherServlet` without Spring and without HTTP. At start-up it reads methods with `@Get` by reflection. Per request it does the four steps: compare patterns (mapping), convert variables into parameters (argument resolver), `method.invoke` (adapter), turn the result into text (converter).',
        'Look at the errors: `/books/x` becomes 400, since conversion fails **before** the call. `/books/9` becomes 500, because the exception comes **from** the method, recognisable by the `InvocationTargetException`. `/films` is 404. You do not have to look up these rules once you have built them. Step through it in the visualizer.'],
      c: ['tip', 'Reflection + registry + conversion: that is the whole trick.'], on: ['disp', 'map', 'ctl'], o: { mem: { c: ['routes list', 'match()', 'convert()', 'invoke()'], hl: [0, 1, 2, 3] } }, note: 'Object result = method.invoke(bean, args)', m: ['MiniDispatcher', '4 steps', '200 / 400 / 404 / 500'] },
    { tag: 'INTERVIEW', n: 'Threads & tools', h: 'One bean, many threads, and how to look inside',
      p: ['“Is a controller thread-safe?” There is **one** instance for all requests, and each request has its own thread. So: no changeable fields; parameters and local variables are safe. With `spring.threads.virtual.enabled=true` the threads are virtual, and the rule remains the same.',
        '“How do you find out which method answers?” `/actuator/mappings` lists everything; `logging.level.web=DEBUG` logs per request the method found and the status. A breakpoint in `DispatcherServlet.doDispatch` shows the rest. And “when is the DispatcherServlet initialised?”: in Boot at the **first request** by default; `spring.mvc.servlet.load-on-startup=1` brings it forward, so that the first user does not wait.'],
      c: ['key', 'Controllers are singletons: no state in fields.'], on: ['tomcat', 'disp', 'ctl'], o: { mem: { c: ['1 controller bean', '200 threads', 'no mutable fields'], hl: [2] } }, note: 'logging.level.web=DEBUG', m: ['interviewer', 'singleton', 'thread-safe if stateless'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The `DispatcherServlet` is a front controller that delegates each task to a strategy: find (mapping), call (adapter), fill in (argument resolver), write (converter or view), rescue (exception resolver). Filters lie outside, interceptors inside.',
        'If something goes wrong, first ask which station was the last to be reached. The status code tells you almost always. And if you want to change behaviour, look for the right strategy instead of repeating code in controllers.'],
      c: ['key', 'Find, call, fill in, write, rescue.'], on: ['tomcat', 'disp', 'map', 'ctl'], o: { mem: { c: ['mapping', 'adapter', 'resolver', 'converter', 'exception resolver'], hl: [0, 1, 2, 3, 4] } }, note: 'doDispatch: getHandler → getHandlerAdapter → preHandle → handle → postHandle → afterCompletion', m: ['1 servlet', '5 strategies', '1 method of yours'],
      table: [['I want to …', 'Place'], ['see every request', 'filter'], ['know the handler', 'interceptor'], ['a new kind of parameter', 'argument resolver'], ['a new format', 'message converter'], ['change each body', 'ResponseBodyAdvice'], ['uniform errors', '@RestControllerAdvice']] },
  ],
  code: { title: 'JAVA', name: 'Lifecycle.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', src: `import java.io.IOException;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController
class OrderController {
  @GetMapping("/orders/{id}")
  String one(@PathVariable int id) {
    System.out.println("      controller: one(" + id + ")");
    if (id == 13) throw new IllegalStateException("unlucky");
    return "order " + id;
  }

  @ExceptionHandler(IllegalStateException.class)
  @ResponseStatus(org.springframework.http.HttpStatus.CONFLICT)
  String conflict(IllegalStateException e) {
    System.out.println("      exception handler: " + e.getMessage());
    return "sorry";
  }
}

class Stopwatch implements Filter {
  public void doFilter(ServletRequest rq, ServletResponse rs, FilterChain chain) throws IOException, ServletException {
    System.out.println("filter in");
    chain.doFilter(rq, rs);
    System.out.println("filter out, status " + ((HttpServletResponse) rs).getStatus());
  }
}

class Auditor implements HandlerInterceptor {
  public boolean preHandle(HttpServletRequest rq, HttpServletResponse rs, Object handler) {
    System.out.println("   preHandle, handler is a " + handler.getClass().getSimpleName());
    if (rq.getParameter("stop") != null) { rs.setStatus(403); return false; }
    return true;
  }
  public void postHandle(HttpServletRequest rq, HttpServletResponse rs, Object handler, ModelAndView mav) {
    System.out.println("   postHandle, view: " + mav);
  }
  public void afterCompletion(HttpServletRequest rq, HttpServletResponse rs, Object handler, Exception e) {
    System.out.println("   afterCompletion, exception: " + e);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    MockMvc mvc = MockMvcBuilders.standaloneSetup(new OrderController())
        .addFilters(new Stopwatch()).addInterceptors(new Auditor()).build();
    for (String url : new String[] {"/orders/7", "/orders/13", "/orders/7?stop=1", "/nowhere"}) {
      System.out.println("GET " + url);
      var response = mvc.perform(get(url)).andReturn().getResponse();
      System.out.println("=> " + response.getStatus() + " '" + response.getContentAsString() + "'\\n");
    }
  }
}`, out: `GET /orders/7
filter in
   preHandle, handler is a HandlerMethod
      controller: one(7)
   postHandle, view: null
   afterCompletion, exception: null
filter out, status 200
=> 200 'order 7'

GET /orders/13
filter in
   preHandle, handler is a HandlerMethod
      controller: one(13)
      exception handler: unlucky
   afterCompletion, exception: null
filter out, status 409
=> 409 'sorry'

GET /orders/7?stop=1
filter in
   preHandle, handler is a HandlerMethod
filter out, status 403
=> 403 ''

GET /nowhere
filter in
filter out, status 404
=> 404 ''` },
  codes: [
    { title: 'JAVA', name: 'Strategies.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', note: 'Which helpers does the DispatcherServlet have?', src: `import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.mock.web.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;

@RestController
class HelloController {
  @GetMapping("/hello") String hello() { return "hi"; }
}

@Configuration
@EnableWebMvc
@Import(HelloController.class)
class WebConfig { }

public class Main {
  static void list(String title, Collection<?> parts) {
    System.out.println(title);
    for (Object p : parts) System.out.println("  " + p.getClass().getSimpleName());
  }

  public static void main(String[] args) throws Exception {
    var context = new AnnotationConfigWebApplicationContext();
    context.register(WebConfig.class);
    var servlet = new DispatcherServlet(context);
    servlet.init(new MockServletConfig(new MockServletContext(), "app"));

    list("handler mappings", servlet.getHandlerMappings());
    list("handler adapters", context.getBeansOfType(HandlerAdapter.class).values());
    list("exception resolvers", ((org.springframework.web.servlet.handler.HandlerExceptionResolverComposite)
        context.getBean("handlerExceptionResolver")).getExceptionResolvers());
    list("view resolvers", context.getBeansOfType(ViewResolver.class).values());

    var request = new MockHttpServletRequest("GET", "/hello");
    for (HandlerMapping mapping : servlet.getHandlerMappings()) {
      var chain = mapping.getHandler(request);
      if (chain == null) continue;
      System.out.println("found by " + mapping.getClass().getSimpleName() + ": " + chain.getHandler());
      break;
    }
    var response = new MockHttpServletResponse();
    servlet.service(request, response);
    System.out.println(response.getStatus() + " " + response.getContentType() + " " + response.getContentAsString());
  }
}`, out: `handler mappings
  RouterFunctionMapping
  RequestMappingHandlerMapping
  BeanNameUrlHandlerMapping
handler adapters
  RequestMappingHandlerAdapter
  HandlerFunctionAdapter
  HttpRequestHandlerAdapter
  SimpleControllerHandlerAdapter
exception resolvers
  ExceptionHandlerExceptionResolver
  ResponseStatusExceptionResolver
  DefaultHandlerExceptionResolver
view resolvers
  ViewResolverComposite
found by RequestMappingHandlerMapping: HelloController#hello()
200 text/plain;charset=ISO-8859-1 hi` },
    { title: 'JAVA', name: 'MiniDispatcher.java', note: 'The same four steps without Spring.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Get { String value(); }

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.PARAMETER)
@interface Path { String value(); }

class BookController {
  @Get("/books") public List<String> all() { return List.of("Dune", "Emma"); }
  @Get("/books/{id}") public String one(@Path("id") int id) { return all().get(id); }
}

class MiniDispatcher {
  record Route(String[] pattern, Object bean, Method method) { }
  private final List<Route> routes = new ArrayList<>();

  MiniDispatcher(Object... controllers) {                       // start-up: find the routes once
    for (Object c : controllers)
      for (Method m : c.getClass().getDeclaredMethods())
        if (m.isAnnotationPresent(Get.class)) routes.add(new Route(m.getAnnotation(Get.class).value().split("/"), c, m));
  }

  String get(String url) {                                      // per request
    String[] parts = url.split("/");
    for (Route r : routes) {                                    // 1. handler mapping
      Map<String, String> vars = match(r.pattern(), parts);
      if (vars == null) continue;
      try {
        Object[] args = Arrays.stream(r.method().getParameters())   // 2. argument resolvers
            .map(p -> convert(vars.get(p.getAnnotation(Path.class).value()), p.getType())).toArray();
        Object result = r.method().invoke(r.bean(), args);      // 3. handler adapter
        return "200 " + result;                                 // 4. message converter
      } catch (NumberFormatException e) { return "400 " + e.getMessage();
      } catch (InvocationTargetException e) { return "500 " + e.getCause().getClass().getSimpleName();
      } catch (IllegalAccessException e) { return "500 not accessible"; }
    }
    return "404 no handler";
  }

  private static Map<String, String> match(String[] pattern, String[] url) {
    if (pattern.length != url.length) return null;
    Map<String, String> vars = new HashMap<>();
    for (int i = 0; i < url.length; i++)
      if (pattern[i].startsWith("{")) vars.put(pattern[i].substring(1, pattern[i].length() - 1), url[i]);
      else if (!pattern[i].equals(url[i])) return null;
    return vars;
  }

  private static Object convert(String text, Class<?> type) { return type == int.class ? (Object) Integer.parseInt(text) : text; }
}

public class Main {
  public static void main(String[] args) {
    var app = new MiniDispatcher(new BookController());
    for (String url : List.of("/books", "/books/1", "/books/9", "/books/x", "/films"))
      System.out.println(url + " -> " + app.get(url));
  }
}`, out: `/books -> 200 [Dune, Emma]
/books/1 -> 200 Emma
/books/9 -> 500 IndexOutOfBoundsException
/books/x -> 400 For input string: "x"
/films -> 404 no handler` },
  ],
  quiz: [
    ['Which part finds out which method is responsible for a URL?', ['HandlerAdapter', 'HandlerMapping', 'ViewResolver', 'Tomcat'], 1, 'The adapter then calls it.'],
    ['`preHandle` returns `false` and sets nothing. What does the client get?', ['404', '500', '403', '200 with an empty body'], 3, 'The dispatcher stops; 200 is the default status.'],
    ['An exception is thrown in a servlet filter. Who handles it?', ['@RestControllerAdvice', 'The controller’s @ExceptionHandler', 'The container (error page /error)', 'postHandle'], 2, 'The filter lies outside the DispatcherServlet.'],
  ],
  cheat: ['Filter → mapping → adapter → preHandle → arguments → method → converter → postHandle → afterCompletion.', 'Mapping: who. Adapter: how.', '@RestController = @Controller + @ResponseBody; no view.', 'Body is written before postHandle.', 'preHandle false: set the status yourself.', '404 mapping, 400/415 arguments, 406 output, 500 code.', '@ControllerAdvice does not see filter exceptions.', 'No trailing-slash match since Spring 6.'],
}),

'controllers-mappings': lesson({
  min: 22,
  learn: ['Cut resources and URLs so that they remain stable', 'Choose between path, query, header and body', 'Predict which of several mappings wins', 'Use defaults, optional values and lists without surprises', 'Bind many parameters to one record', 'Keep the controller thin'],
  met: ['Part of the request', 'Annotation', 'If missing'],
  boxes: [['req', 'HTTP request', 'globe', 'line, headers, body'], ['match', 'Mapping', 'route', 'path + method + conditions'], ['bind', 'Binding', 'filter', 'text → types'], ['svc', 'Service', 'gear', 'the real work']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PARAMETERS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A request is text. Your method wants types',
      p: ['`GET /api/orders/search?status=OPEN&from=2026-12-01&tag=a&tag=b` consists of characters only. Your service needs a `Status`, a `LocalDate` and a `List<String>`. Between them someone has to decide: which method is meant, which part of the text belongs to which parameter, what happens if something is missing, and what if it is nonsense?',
        'Spring lets you **declare** this: annotations on the method say which requests it accepts, annotations on parameters say where the value comes from. It is quickly learned, and that is why few people know the fine points: which of two matching methods wins, what `required=false` does with an `int`, why `?tag=a,b` yields two elements. Interviewers like these points.'],
      c: ['key', 'The method signature is the contract: where from, which type, compulsory or not.'], on: ['req', 'bind'], f: [['req', 'match', 'good', 'which method?'], ['match', 'bind', 'good', 'which values?'], ['bind', 'svc', 'good', 'typed']], o: { mem: { c: ['"OPEN" → Status', '"2026-12-01" → LocalDate', 'a, b → List'], hl: [0, 1, 2] } }, note: 'GET /api/orders/search?status=OPEN&from=2026-12-01&tag=a&tag=b', m: ['text', 'declared', 'types'] },
    { tag: 'CONCEPT', n: 'Resources', h: 'Nouns in the URL, the verb is the method',
      p: ['The path names a **thing**, the HTTP method says what happens to it: `GET /orders`, `POST /orders`, `GET /orders/7`, `PUT /orders/7`, `DELETE /orders/7`. Not `/getOrder?id=7` and not `/orders/7/delete`. The benefit is practical: caches, proxies and clients know that GET changes nothing and that PUT may be repeated.',
        'For actions which do not fit CRUD there are two ways: a sub-resource (`POST /orders/7/cancellation`) or a change of state (`PATCH` with `{"status":"CANCELLED"}`). Put the common prefix on the class with `@RequestMapping("/api/orders")`; the methods then only add the rest.'],
      c: ['tip', 'Plural nouns, at most two levels deep: /orders/7/items.'], on: ['req', 'match'], o: { mem: { c: ['GET read', 'POST create', 'PUT replace', 'PATCH change', 'DELETE remove'], hl: [0, 1] } }, note: '@RequestMapping("/api/orders") on the class, @GetMapping("/{id}") on the method', m: ['path', 'noun', 'method = verb'], hub: [['rest', 'http-methods']],
      table: [['Method', 'Safe', 'Repeatable (idempotent)'], ['GET', 'yes', 'yes'], ['PUT', 'no', 'yes'], ['DELETE', 'no', 'yes'], ['POST', 'no', 'no'], ['PATCH', 'no', 'not guaranteed']] },
    { tag: 'CONCEPT', n: 'Four places', h: 'Path, query, header, body',
      p: ['**Path** (`@PathVariable`): what identifies the resource; without it the URL would be another one. **Query** (`@RequestParam`): what narrows, sorts or pages a list; usually optional. **Header** (`@RequestHeader`): technical matters about the request, such as `Accept-Language` or `Idempotency-Key`. **Body** (`@RequestBody`): the data itself, for POST, PUT and PATCH.',
        'The distinction has consequences. Paths and query strings end up in access logs, browser histories and proxies: passwords, tokens and personal data do not belong there. And there is exactly **one** body: two `@RequestBody` parameters fail with 400, because the stream has been read to the end after the first one.'],
      c: ['warn', 'Never put secrets in the URL: it is logged everywhere.'], on: ['req', 'bind'], o: { mem: { c: ['path: identity', 'query: filter', 'header: technical', 'body: data'], hl: [0, 1, 2, 3] } }, note: 'create(@RequestBody NewOrder o, @RequestHeader("Idempotency-Key") String key)', m: ['4 sources', '4 annotations', '400'] },
    { tag: 'CONCEPT', n: '@RequestParam', h: 'Compulsory unless you say otherwise',
      p: ['`@RequestParam int page` is **required**; without it there is a 400 (`MissingServletRequestParameterException`). Optional works in three ways: `defaultValue = "0"`, `Optional<Status>`, or `required = false` with an object type. `defaultValue` also applies to an **empty** value: `?page=` becomes 0.',
        'The name comes from the parameter name in the bytecode, so the code must be compiled with `-parameters`; Boot’s Maven and Gradle plugins do so. Since Spring 6.1 there is no emergency solution left for reading it from debug information. If you see “Name for argument not specified”, this flag is missing, often in a foreign build or the IDE.'],
      c: ['key', 'Missing and required → 400. Missing and defaultValue → default.'], on: ['bind'], o: { mem: { c: ['?page=2 → 2', '— → 0', '?page= → 0', '?page=x → 400'], hl: [1, 2, 3] } }, note: '@RequestParam(defaultValue = "0") int page', m: ['query', '@RequestParam', '400 or default'] },
    { tag: 'PROBLEM', n: 'int cannot be null', h: 'required=false on a primitive',
      p: ['`@RequestParam(required = false) int page` compiles, starts, and works in the test, which always sends a page. The first request without a page brings a **500**: “Optional int parameter ‘page’ is present but cannot be translated into a null value”. `required=false` means: pass `null` if it is missing, and an `int` cannot be `null`.',
        'The same trap in records as parameter objects: `record Search(String name, int age)` without `age` in the URL gives a 400. Choose `Integer`, `Optional<Integer>` or a default. The choice is a statement too: is “not given” something different from 0? With a page number no, with a price limit yes.'],
      c: ['warn', 'Optional + primitive = 500 at the first request without the value.'], bad: ['bind'], on: ['req'], o: { mem: { c: ['required=false', 'int', 'null ✗', '500'], hl: [2, 3] } }, note: '@RequestParam(required = false) Integer page   ·   Optional<Integer> page', m: ['query', 'primitive', '500'] },
    { tag: 'CONCEPT', n: 'Conversion', h: 'Text becomes enum, date, UUID, list',
      p: ['The `ConversionService` knows numbers, `boolean` (true, yes, on, 1), enums by name, `UUID`, `java.time` types and collections. In Boot, dates in ISO format work immediately; for others there is `@DateTimeFormat(pattern = "dd.MM.yyyy")`. Your own types need a `Converter<String, Isbn>` bean, or simply a public constructor or a public static `valueOf(String)`/`of(String)` method.',
        'Two details. A list comes from `?tag=a&tag=b` as well as from `?tag=a,b`; mixing both (`?n=1,2&n=3`) fails with numbers. And if a **String** parameter occurs twice, you get `"a,b"`, joined. An unknown enum value gives 400 and not `null`: `MethodArgumentTypeMismatchException`.'],
      c: ['tip', 'An own type with a public static of(String) method works as a @PathVariable immediately.'], on: ['bind'], o: { mem: { c: ['PAID → Status.PAID', 'LOST → 400', 'a,b → [a, b]', 'yes → true'], hl: [1] } }, note: 'one(@PathVariable UUID id)   ·   /u/12 → 400', m: ['text', 'ConversionService', '400'] },
    { tag: 'CONCEPT', n: 'Parameter object', h: 'Ten filters, one record',
      p: ['A search with ten optional filters makes an unreadable method signature. Leave out the annotation and take a record: `search(Search s)`. Spring calls its constructor and fills each component from the parameter of the same name, with the same conversion. This is **data binding** (implicitly `@ModelAttribute`), and it also works for HTML forms.',
        'The rule behind it: without an annotation, **simple** types (String, numbers, enums, dates) are treated as `@RequestParam(required=false)`, all **others** as `@ModelAttribute`. If you forget `@RequestBody` on your DTO, there is no error: Spring looks for query parameters, finds none, and all fields are `null`. That is one of the most frequent beginner’s puzzles.'],
      c: ['warn', 'Everything in the DTO is null? Then @RequestBody is missing.'], on: ['bind'], bad: ['req'], o: { mem: { c: ['Search s ← query', '@RequestBody ← JSON', 'forgotten: all null'], hl: [2] } }, note: 'search(Search s)   // = @ModelAttribute, from ?status=…&from=…', m: ['query or form', '@ModelAttribute', 'null fields'] },
    { tag: 'THEORY', n: 'Which one wins?', h: 'The most specific pattern, regardless of the order',
      p: ['`/books/new` fits both `/books/new` and `/books/{id}`. The order in the class plays no part: the **more specific** pattern wins. The second program sorts some: literal before variable, variable before wildcard, and catch-all patterns (`{*rest}`, `/**`) at the end. So you can add `/books/new` later without breaking anything. But an expression does **not** make a variable more specific: `/{id}` next to `/{id:[0-9]+}` ends with a 500 at `/42`, “Ambiguous handler methods”.',
        'With the same path, the **conditions** decide: `params`, `headers`, `consumes`, `produces`. A mapping with a fulfilled condition beats one without. The patterns come from the `PathPatternParser`, which compiles them into a chain of elements; `AntPathMatcher`, which compared strings, is deprecated for web mappings since Framework 7.'],
      c: ['key', 'Literal > {variable} > * > {*rest} > /**.'], on: ['match'], o: { mem: { c: ['/books/new', '/books/{id}', '/books/*', '/books/{*rest}', '/**'], hl: [0] } }, note: '@GetMapping("/files/{*path}")   // everything below, with slashes', m: ['path', 'specificity', '404'],
      table: [['Pattern', 'Matches'], ['{id}', 'one segment'], ['{id:[0-9]+}', 'one segment of digits'], ['*', 'one segment, no name'], ['{*rest}', 'zero or more segments, with a name'], ['/**', 'zero or more segments']] },
    { tag: 'CONCEPT', n: 'Conditions', h: 'Same path, different method',
      p: ['`consumes = "application/json"` accepts only such bodies; others get **415**. `produces = "text/csv"` is chosen if the client asks for it with `Accept`; if nothing fits, **406**. So one URL can serve JSON and CSV from two methods, without `if` in the code.',
        '`params` and `headers` also work (`params = "format=pdf"`), but use them sparingly: such mappings are hard to see in the documentation, and caches do not know them. For API versions, Framework 7 has an attribute of its own: `@GetMapping(path = "/{id}", version = "1.1")`; that has its own lesson.'],
      c: ['tip', 'consumes → 415, produces → 406, method → 405.'], on: ['match'], o: { mem: { c: ['consumes ↔ Content-Type', 'produces ↔ Accept', 'params, headers, version'], hl: [0, 1] } }, note: '@GetMapping(produces = "text/csv")', m: ['Content-Type, Accept', 'consumes, produces', '415, 406'], hub: [['rest', 'content-negotiation']] },
    { tag: 'CASE', n: 'HEAD, OPTIONS', h: 'What Spring answers by itself',
      p: ['For each `@GetMapping` there is a **HEAD** free of charge: same method, same headers, no body. Load balancers and download managers use it. **OPTIONS** answers with `Allow: …`, put together from the mappings of the path. You do not need to write either.',
        'A bare `@RequestMapping("/any")` without `method` accepts **all** methods, DELETE included. That was meant for the class level; on a method it is nearly always an oversight and sometimes a security hole: an operation that changes data can then be triggered by GET, that is, by an image in a mail. Take the specific annotations.'],
      c: ['warn', '@RequestMapping on a method without method= accepts everything.'], on: ['match'], bad: ['req'], o: { mem: { c: ['GET → HEAD free', 'OPTIONS → Allow', '@RequestMapping → all'], hl: [2] } }, note: 'OPTIONS /ff → Allow: POST,OPTIONS', m: ['HEAD, OPTIONS', 'automatic', 'no code'] },
    { tag: 'TRADE-OFF', n: 'Thin controllers', h: 'Translate, do not decide',
      p: ['A controller has three lines: take values, call the service, give the result back. It translates between HTTP and Java. Business rules, transactions and database access belong in the service, so that a message listener or a scheduled job can use the same logic, and so that you can test it without HTTP.',
        'Conversely, the service knows nothing about HTTP: no `ResponseEntity`, no `HttpServletRequest`, no status code. A good test: could you replace REST by gRPC tomorrow and leave the service unchanged? Inject it through the constructor. And do not expose your repository directly as a controller, however tempting the few lines are.'],
      c: ['key', 'Controller: HTTP ↔ Java. Service: rules.'], on: ['bind', 'svc'], f: [['bind', 'svc', 'good', 'only Java types']], o: { mem: { c: ['controller: 3 lines', 'service: rules', 'repository: data'], hl: [0] } }, note: 'return service.find(id).map(OrderDto::from).orElseThrow(…)', m: ['controller', 'translates', 'testable service'] },
    { tag: 'CONCEPT', n: 'Functional style', h: 'Routes as code instead of annotations',
      p: ['The alternative is called `RouterFunction`: `route().GET("/books/{id}", req -> ServerResponse.ok().body(service.one(req.pathVariable("id")))).build()` as a bean. Routes are then ordinary Java: you can create them in a loop, nest them, and test them without a context. It runs on the same `DispatcherServlet`.',
        'In practice annotations dominate: validation, OpenAPI documentation and argument conversion work by themselves with them, and everybody can read them. Functional routes are worth while for gateways, tiny services, and routes which are generated. Both may be mixed in one application. The router is asked before the annotated controllers.'],
      c: ['tip', 'Know that it exists; justify it when you use it.'], on: ['match', 'svc'], o: { mem: { c: ['@GetMapping', 'route().GET(…)'], hl: [1] } }, note: '@Bean RouterFunction<ServerResponse> routes(BookHandler h) { … }', m: ['router function', 'lambda', 'same servlet'], hub: [['rest', 'routing-handlers']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'PathVariable or RequestParam?',
      p: ['“When which?” Identity into the path, filters into the query. “What if an id contains a slash?” Encoded `%2F` is refused by Tomcat and by Spring Security’s firewall; better choose another id or a query parameter. “PUT or PATCH?” PUT replaces everything, PATCH changes parts; with PATCH you must distinguish “not given” from “set to null”.',
        '“What happens if an unknown query parameter arrives?” Nothing, it is ignored. That is tolerant and at the same time a source of silent errors: `?pagesize=5` instead of `?size=5` delivers the default, without a message. Whoever wants strictness has to check the parameter names in an interceptor.'],
      c: ['key', 'Unknown parameters are ignored without a word.'], on: ['req', 'match', 'bind'], o: { mem: { c: ['/orders/7', '?status=PAID', '?typo=1 ignored'], hl: [2] } }, note: 'GET /orders?pagesize=5 → default size, no error', m: ['interviewer', 'reason', 'example'], hub: [['rest', 'headers']] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The class carries the prefix, the method the HTTP verb, the parameters their source. Compulsory is the default; optional needs a default value or an object type. Conversion errors are 400 and arise before your code.',
        'The most specific pattern wins, then the conditions. Simple types without an annotation come from the query, other objects are filled from it too: so do not forget `@RequestBody`. And the controller translates; it does not decide.'],
      c: ['key', 'Declare where from, which type, whether compulsory. Then delegate.'], on: ['req', 'match', 'bind', 'svc'], o: { mem: { c: ['@PathVariable', '@RequestParam', '@RequestHeader', '@RequestBody'], hl: [0, 1, 2, 3] } }, note: 'literal > {var} > * > {*rest} > /**', m: ['4 sources', '4 annotations', '400 / 415'],
      table: [['Situation', 'Result'], ['required parameter missing', '400'], ['wrong type', '400'], ['optional + int', '500'], ['Content-Type does not fit', '415'], ['method does not fit', '405'], ['@RequestBody forgotten', 'fields null'], ['unknown parameter', 'ignored']] },
  ],
  code: { title: 'JAVA', name: 'Parameters.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, jackson)', src: `import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

enum Status { OPEN, PAID }
record NewOrder(String customer, BigDecimal total) { }
record Search(Status status, LocalDate from, List<String> tag) { }

@RestController
@RequestMapping("/api/orders")
class OrderController {
  @GetMapping("/{id}")
  String one(@PathVariable long id) { return "order " + id; }

  @GetMapping
  String list(@RequestParam(defaultValue = "0") int page, @RequestParam Optional<Status> status) {
    return "page " + page + ", status " + status.map(Enum::name).orElse("any");
  }

  @GetMapping("/search")                                   // no annotation: an object filled from the parameters
  String search(Search s) { return s.toString(); }

  @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
  String create(@RequestBody NewOrder order, @RequestHeader("Idempotency-Key") String key,
                @CookieValue(name = "lang", defaultValue = "en") String lang) {
    return order.customer() + " pays " + order.total() + " [" + key + ", " + lang + "]";
  }

  @GetMapping("/{id}/items/{pos:[0-9]+}")
  String item(@PathVariable Map<String, String> all) { return new TreeMap<>(all).toString(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new OrderController()).build();
    String json = "{\\"customer\\":\\"Ann\\",\\"total\\":19.90}";
    var requests = new LinkedHashMap<String, RequestBuilder>();
    requests.put("id as long", get("/api/orders/7"));
    requests.put("defaults", get("/api/orders"));
    requests.put("both given", get("/api/orders?page=2&status=PAID"));
    requests.put("unknown enum value", get("/api/orders?status=LOST"));
    requests.put("into a record", get("/api/orders/search?status=OPEN&from=2026-12-01&tag=a&tag=b"));
    requests.put("JSON body", post("/api/orders").contentType("application/json").content(json).header("Idempotency-Key", "k1"));
    requests.put("header missing", post("/api/orders").contentType("application/json").content(json));
    requests.put("wrong type", post("/api/orders").contentType("text/plain").content(json).header("Idempotency-Key", "k1"));
    requests.put("regex matches", get("/api/orders/7/items/2"));
    requests.put("regex does not", get("/api/orders/7/items/x"));
    for (var e : requests.entrySet()) {
      var r = mvc.perform(e.getValue()).andReturn();
      var problem = r.getResolvedException();
      System.out.printf("%-19s %d %s%n", e.getKey(), r.getResponse().getStatus(),
          problem == null ? r.getResponse().getContentAsString() : problem.getClass().getSimpleName());
    }
  }
}`, out: `id as long          200 order 7
defaults            200 page 0, status any
both given          200 page 2, status PAID
unknown enum value  400 MethodArgumentTypeMismatchException
into a record       200 Search[status=OPEN, from=2026-12-01, tag=[a, b]]
JSON body           200 Ann pays 19.90 [k1, en]
header missing      400 MissingRequestHeaderException
wrong type          415 HttpMediaTypeNotSupportedException
regex matches       200 {id=7, pos=2}
regex does not      404 NoHandlerFoundException` },
  codes: [
    { title: 'JAVA', name: 'Specificity.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', note: 'Which mapping wins, and how patterns are sorted.', src: `import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.util.pattern.*;
import org.springframework.http.server.PathContainer;
import java.util.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class ShopController {
  @GetMapping("/books/new") String fixed() { return "the form"; }
  @GetMapping("/books/{id}") String one(@PathVariable String id) { return "book " + id; }
  @GetMapping("/books/{*rest}") String deep(@PathVariable String rest) { return "rest " + rest; }
  @GetMapping(path = "/books/{id}", params = "format=pdf") String pdf(@PathVariable String id) { return "pdf of " + id; }
  @GetMapping(path = "/books/{id}", headers = "X-Beta=1") String beta(@PathVariable String id) { return "beta " + id; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new ShopController()).build();
    for (String url : new String[] {"/books/new", "/books/7", "/books/7/pages/3", "/books/7?format=pdf"})
      System.out.println(url + " -> " + mvc.perform(get(url)).andReturn().getResponse().getContentAsString());
    System.out.println("/books/7 + X-Beta -> "
        + mvc.perform(get("/books/7").header("X-Beta", "1")).andReturn().getResponse().getContentAsString());

    var parser = PathPatternParser.defaultInstance;
    var patterns = new ArrayList<PathPattern>();
    for (String p : new String[] {"/**", "/books/{id}", "/books/*", "/books/new", "/{a}/{b}", "/books/{*rest}"})
      patterns.add(parser.parse(p));
    Collections.sort(patterns);                          // most specific first
    System.out.println(patterns);
    var path = PathContainer.parsePath("/books/a%20b;v=2");
    System.out.println(parser.parse("/books/{id}").matchAndExtract(path));
  }
}`, out: `/books/new -> the form
/books/7 -> book 7
/books/7/pages/3 -> rest /7/pages/3
/books/7?format=pdf -> pdf of 7
/books/7 + X-Beta -> beta 7
[/books/new, /books/{id}, /{a}/{b}, /books/*, /books/{*rest}, /**]
PathMatchInfo[uriVariables={id=a b}, matrixVariables={id={v=[2]}}]` },
    { title: 'JAVA', name: 'Query.java', note: 'What @RequestParam does, in plain Java.', src: `import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.function.Function;

class Query {
  private final Map<String, List<String>> values = new LinkedHashMap<>();

  Query(String raw) {
    for (String pair : raw.split("&")) {
      if (pair.isEmpty()) continue;
      String[] kv = pair.split("=", 2);
      values.computeIfAbsent(decode(kv[0]), k -> new ArrayList<>()).add(kv.length == 2 ? decode(kv[1]) : "");
    }
  }

  <T> T get(String name, Function<String, T> convert, T fallback) {      // @RequestParam(defaultValue = …)
    var v = values.get(name);
    return v == null || v.get(0).isEmpty() ? fallback : convert.apply(v.get(0));
  }

  <T> T require(String name, Function<String, T> convert) {              // @RequestParam
    if (!values.containsKey(name)) throw new IllegalArgumentException("400: parameter '" + name + "' is missing");
    try { return convert.apply(values.get(name).get(0)); }
    catch (RuntimeException e) { throw new IllegalArgumentException("400: '" + name + "' has the wrong type"); }
  }

  List<String> all(String name) { return values.getOrDefault(name, List.of()); }

  private static String decode(String s) { return URLDecoder.decode(s, StandardCharsets.UTF_8); }
}

public class Main {
  public static void main(String[] args) {
    var q = new Query("q=java+%26+spring&tag=a&tag=b&page=&size=ten");
    String text = q.require("q", s -> s);
    System.out.println(text);
    System.out.println(q.all("tag"));
    int page = q.get("page", Integer::parseInt, 0);
    System.out.println(page);
    for (String name : List.of("size", "sort")) {
      try { int n = q.require(name, Integer::parseInt); System.out.println(n); }
      catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
  }
}`, out: `java & spring
[a, b]
0
400: 'size' has the wrong type
400: parameter 'sort' is missing` },
  ],
  quiz: [
    ['All fields of your DTO are `null` although the client sends JSON. Why?', ['Jackson is missing', '@RequestBody is missing on the parameter', 'The record is not public', 'The URL is wrong'], 1, 'Without it the object is filled from query parameters.'],
    ['`/books/new` and `/books/{id}` both exist. Who answers GET /books/new?', ['The method declared first', 'Start-up error', '/books/{id}', '/books/new'], 3, 'The more specific pattern wins, not the order.'],
    ['`@RequestParam(required = false) int page`, request without page. Result?', ['page = 0', '400', '500', '404'], 2, 'null does not fit into an int; take Integer or a default value.'],
  ],
  cheat: ['Path = identity, query = filter, header = technical, body = data.', 'Required by default; defaultValue also applies to empty values.', 'Never required=false with a primitive.', 'DTO without @RequestBody is filled from the query → null.', 'Literal > {var} > * > {*rest} > /**.', 'consumes → 415, produces → 406, method → 405.', 'GET brings HEAD; @RequestMapping without method accepts all.', 'Controller translates, service decides.'],
}),

'message-converters': lesson({
  min: 23,
  learn: ['Explain how an object becomes bytes and back', 'Predict which format a client receives', 'Know the defaults of Jackson 3', 'Control names, dates, nulls and secrets', 'Avoid endless recursion and leaked fields', 'Add a converter of your own'],
  met: ['Header', 'Converter', 'Result'],
  boxes: [['client', 'Client', 'globe', 'Accept, Content-Type'], ['nego', 'Negotiation', 'filter', 'which format?'], ['conv', 'Converter', 'gear', 'object ↔ bytes'], ['obj', 'Java object', 'code', 'record, list, enum']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'JSON', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Your method returns an object. Who writes the JSON?',
      p: ['`Order one(long id)` returns a Java object; over the network go bytes. Someone has to decide in which format, with which field names, how a date looks, and what happens to a `null`. These decisions form the public contract of your API: a renamed field breaks an app that has been installed on a hundred thousand phones.',
        'Spring calls this someone an `HttpMessageConverter`, and for JSON it delegates to **Jackson**. Boot 4 uses **Jackson 3**, whose defaults differ from Jackson 2 in several places. Those who do not know them write annotations against effects which no longer exist, or are surprised by a 400 where there used to be a 0.'],
      c: ['key', 'JSON is your contract. Decide it consciously, do not let it arise from fields by chance.'], on: ['obj', 'client'], f: [['obj', 'conv', 'good', 'write'], ['conv', 'client', 'good', 'bytes']], o: { mem: { c: ['record Order(…)', '→ ? →', '{"id":7,…}'], hl: [1] } }, note: 'Order → {"id":7,"customer_name":"Ann","total":19.90}', m: ['—', 'Jackson', 'JSON'] },
    { tag: 'CONCEPT', n: 'The interface', h: 'Can you read that? Can you write that?',
      p: ['An `HttpMessageConverter<T>` has four methods that matter: `canRead(type, mediaType)`, `canWrite(type, mediaType)`, `read` and `write`. Spring holds a **list** of them. For `@RequestBody` it asks in order who can read the `Content-Type` into the parameter type; for the return value who can write the type in the desired format.',
        'The usual list: `byte[]`, `String`, files (`Resource`), forms, then JSON; XML, YAML or CBOR join in when the library is on the classpath. The order matters, since the first one that says yes wins. If nobody can read: **415**. If nobody can write: **406**.'],
      c: ['tip', 'Adding a library can add a format. Check what your API suddenly speaks.'], on: ['conv', 'obj'], o: { mem: { c: ['byte[]', 'String', 'Resource', 'form', 'JSON', 'XML?'], hl: [4] } }, note: 'boolean canWrite(Class<?> type, MediaType mediaType)', m: ['both', 'first yes wins', '415 / 406'],
      table: [['Return value', 'Content-Type'], ['record, List, Map', 'application/json'], ['String', 'text/plain'], ['byte[]', 'application/octet-stream'], ['Resource', 'by file name'], ['null', 'empty body, 200']] },
    { tag: 'CONCEPT', n: 'Negotiation', h: 'Accept says what the client wants',
      p: ['The client sends `Accept: text/csv;q=0.5, application/json`. Spring compares this with what it **can produce**: the `produces` of the method or the formats of all converters that can write the type. It takes the best match: first by quality `q`, then by specificity. With `*/*` or without `Accept` the **first** producible format wins.',
        'You can see this in the second program: with `*/*` CSV comes out, only because the CSV converter stands at the front of the list. In a real project this is a classic: somebody adds the XML library, and for clients with a browser’s `Accept` header, which names `application/xml`, XML suddenly appears instead of JSON.'],
      c: ['key', 'Accept for the answer, Content-Type for the body sent along.'], on: ['client', 'nego'], f: [['client', 'nego', 'good', 'Accept']], o: { mem: { c: ['Accept: text/csv;q=0.5, application/json', 'JSON wins'], hl: [1] } }, note: 'Accept: */* → the first converter that can', m: ['Accept', 'best match', 'or 406'], hub: [['rest', 'content-negotiation']] },
    { tag: 'CONCEPT', n: 'String trap', h: 'A String is not JSON',
      p: ['`@GetMapping("/name") String name() { return "Ann"; }` gives `Ann`, not `"Ann"`. The **String** converter comes before JSON and writes the characters as they are, also if the client wants `application/json`: then the header says JSON, and the body is **not valid JSON**. A JavaScript client fails in `response.json()`.',
        'Two rules: return records, not strings: `{"name":"Ann"}` can also be extended later. And never assemble JSON from strings yourself; the first quotation mark in a name breaks it, and it is a gateway for injections. In addition: the String converter uses ISO-8859-1 without Boot; Boot sets UTF-8.'],
      c: ['warn', 'return "Ann" with application/json is not valid JSON.'], bad: ['client'], on: ['conv'], o: { mem: { c: ['Ann', '"Ann"', '{"name":"Ann"}'], hl: [0] } }, note: 'record Name(String name) { }   →   {"name":"Ann"}', m: ['application/json', 'String converter', 'Ann (invalid)'] },
    { tag: 'VERSION', n: 'Jackson 3', h: 'What is different from Jackson 2', v: 'Jackson 3.0',
      p: ['Package `tools.jackson` instead of `com.fasterxml.jackson`; only the **annotations** remained in the old package. The mapper is called `JsonMapper`, is built with a builder and is **immutable** afterwards. Exceptions are unchecked (`JacksonException`). `java.time`, `Optional` and constructor parameter names work without additional modules.',
        'New defaults: dates as ISO text instead of numbers, properties of **classes** alphabetical (records keep their order), a missing value for a primitive type is an **error** instead of 0, trailing characters after the JSON too. Unknown fields are ignored. In Boot 3 these settings partly came from Boot; now they are Jackson’s own.'],
      c: ['warn', 'int field missing in the JSON: Jackson 2 gave 0, Jackson 3 gives 400.'], on: ['conv'], o: { mem: { c: ['tools.jackson', 'JsonMapper immutable', 'ISO dates', 'missing int → error'], hl: [3] } }, note: 'JsonMapper json = JsonMapper.builder().build();', m: ['—', 'JsonMapper', 'unchecked exceptions'],
      table: [['Situation', 'Jackson 3'], ['LocalDate', '"2026-12-24"'], ['unknown field', 'ignored'], ['int missing', 'MismatchedInputException'], ['Integer missing', 'null'], ['class properties', 'alphabetical'], ['record components', 'as declared']] },
    { tag: 'CODE', n: 'Annotations', h: 'Six that are sufficient',
      p: ['`@JsonProperty("customer_name")` gives a name of its own, also to enum constants. `@JsonIgnore` leaves out, `@JsonInclude(NON_NULL)` omits nulls. `@JsonFormat(pattern = …)` shapes a date. `@JsonProperty(access = WRITE_ONLY)` is accepted but never issued: for passwords. `@JsonValue` turns a wrapper such as `Isbn` into a plain string.',
        'The first program uses most of them. Look at `coupon`: the `Optional.empty()` appears as `null` in spite of `NON_NULL`, since the Optional itself is not null; `NON_ABSENT` would omit it. And `19.90` stays `19.90`, because `BigDecimal` keeps its digits. With `double`, 0.1 + 0.2 becomes 0.30000000000000004.'],
      c: ['tip', 'Money as BigDecimal, or as a string plus currency, never as double.'], on: ['obj', 'conv'], o: { mem: { c: ['@JsonProperty', '@JsonIgnore', '@JsonInclude', '@JsonFormat', '@JsonValue', '@JsonTypeInfo'], hl: [0, 1, 2] } }, note: '@JsonProperty(access = JsonProperty.Access.WRITE_ONLY) String password', m: ['contract', 'annotations', 'on the DTO'], hub: [['rest', 'json-conventions']] },
    { tag: 'PROBLEM', n: 'Entities', h: 'Recursion, lazy loading, leaked columns',
      p: ['You return the JPA entity directly. `Customer` has orders, each `Order` has a customer, that one has orders …: Jackson follows this up to a nesting depth of 500 and aborts with a `StreamConstraintsException`, in the middle of a response that has begun. Lazy relations trigger one query each during writing, or a `LazyInitializationException`.',
        'Worse is what works: the new column `passwordHash` or `internalRating` is in the public JSON from the next deployment on, without anyone having decided this. `@JsonManagedReference` and `@JsonIgnore` on entities cure symptoms. The cure is a **DTO**: a record that contains exactly what the contract promises. The next lesson but one is devoted to it.'],
      c: ['warn', 'Never return entities: the database schema becomes your API.'], bad: ['obj', 'client'], o: { mem: { c: ['Customer', 'orders', 'customer', 'orders', '… 500 levels'], hl: [4] } }, note: 'StreamConstraintsException: nesting depth (501) exceeds the maximum', m: ['—', 'Jackson', 'abort or leak'] },
    { tag: 'CONCEPT', n: 'Reading', h: 'What goes wrong becomes a 400',
      p: ['If the body cannot be read, the converter throws `HttpMessageNotReadableException`, and Spring answers **400**: broken JSON, text instead of a number, an array instead of an object, or no body at all although `@RequestBody` is compulsory. If the `Content-Type` is missing, 415 comes.',
        'The message contains class names and is useful for you in the log; do not pass it to the outside unfiltered. Jackson is tolerant elsewhere: `"7"` for an `Integer` and `5` for a `String` are accepted, and a **number** for an enum is taken as its position. Whoever wants strictness switches off `ALLOW_COERCION_OF_SCALARS` and switches on `FAIL_ON_NUMBERS_FOR_ENUMS`.'],
      c: ['key', 'Not readable → 400. Readable but nonsensical → validation.'], on: ['client', 'conv'], f: [['client', 'conv', 'bad', 'broken JSON']], o: { mem: { c: ['"two" → 400', '[1] → 400', 'no body → 400', '"7" → 7'], hl: [0, 1, 2] } }, note: 'HttpMessageNotReadableException → 400', m: ['Content-Type', 'read', '400 / 415'] },
    { tag: 'TRADE-OFF', n: 'Unknown fields', h: 'Tolerant or strict?',
      p: ['The client sends `{"sku":"A1","qty":2,"color":"red"}`, and you do not know `color`. The default is to ignore it. That is the **tolerant reader**: if the other side adds a field, you keep running. For **clients** that read foreign APIs it is the only sensible setting.',
        'For your own **input**, strictness has a benefit: a typo such as `"quantiy"` is reported at once instead of being swallowed and turning into a default value. It is switched on with `spring.jackson.deserialization.fail-on-unknown-properties=true`, but then you must not remove a field from the DTO without breaking old clients. Most public APIs stay tolerant and document it.'],
      c: ['tip', 'As a client always tolerant. As a server a conscious decision.'], on: ['client', 'conv'], o: { mem: { c: ['ignore: robust', 'refuse: finds typos'], hl: [0, 1] } }, note: 'spring.jackson.deserialization.fail-on-unknown-properties=true', m: ['—', 'tolerant reader', 'default: ignore'] },
    { tag: 'CONCEPT', n: 'Polymorphism', h: 'Sealed interface with a type field',
      p: ['`Payment` can be `Card` or `Cash`. Writing is easy; when reading Jackson has to know which class. `@JsonTypeInfo(use = NAME, property = "type")` plus `@JsonSubTypes` adds a field: `{"type":"card","last4":"4242"}`. Together with a **sealed** interface and `switch` the compiler checks that you have handled every kind.',
        'Never use `Id.CLASS`: there the JSON contains a Java class name, and the sender decides which class is instantiated. This was the cause of a long series of security holes through so-called gadget classes. Logical names from a closed list are safe, and also survive it when you rename the class.'],
      c: ['warn', 'No class names in JSON: use = NAME, never CLASS.'], on: ['conv', 'obj'], o: { mem: { c: ['"type":"card" → Card', '"type":"cash" → Cash', 'Id.CLASS ✗'], hl: [0, 1] } }, note: '@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")', m: ['—', 'type field', 'sealed + switch'] },
    { tag: 'CONCEPT', n: 'Configuring', h: 'Change the mapper, do not replace it',
      p: ['Boot builds one `JsonMapper` and uses it everywhere: controllers, `RestClient`, tests. Simple things by property: `spring.jackson.property-naming-strategy=SNAKE_CASE`, `spring.jackson.default-property-inclusion=non_null`. For more, a `JsonMapperBuilderCustomizer` bean that gets the builder. `@JacksonComponent` registers serializers.',
        'If you define a `JsonMapper` bean of your own instead, **all** of Boot’s settings are gone. And `new ObjectMapper()` in some utility class is a second contract with other rules; have the bean injected. Change converters through `WebMvcConfigurer.configureMessageConverters(builder)`, where `addCustomConverter` adds instead of replacing.'],
      c: ['key', 'A customizer adds. A bean of your own replaces everything.'], on: ['conv'], o: { mem: { c: ['spring.jackson.*', 'JsonMapperBuilderCustomizer', 'own bean: replaces all'], hl: [0, 1] } }, note: '@Bean JsonMapperBuilderCustomizer c() { return b -> b.enable(…); }', m: ['—', 'one JsonMapper', 'everywhere the same'] },
    { tag: 'CASE', n: 'Own format', h: 'CSV for the accounts department',
      p: ['Accounts want the same list as a CSV file. In the second program a `CsvConverter` extends `AbstractHttpMessageConverter<Books>` and names its type `text/csv`. The controller does not change by one character: whoever sends `Accept: text/csv` receives CSV, and whoever posts CSV is read as well.',
        'It was important to have a wrapper type, `Books`, instead of `List<Book>`: because of type erasure a simple converter only sees `List`. And the order: at the front, the own converter wins with `*/*`, which surprises other clients. For a single export a method with `produces = "text/csv"` that writes a `String` is often simpler and honest enough.'],
      c: ['tip', 'One endpoint: produces. Many endpoints: converter.'], on: ['nego', 'conv'], f: [['nego', 'conv', 'good', 'text/csv']], o: { mem: { c: ['Accept: text/csv → CsvConverter', 'Accept: json → Jackson'], hl: [0] } }, note: 'class CsvConverter extends AbstractHttpMessageConverter<Books>', m: ['text/csv', 'CsvConverter', 'same controller'] },
    { tag: 'INTERVIEW', n: 'Finer points', h: 'Big numbers, dates, JsonView',
      p: ['“Why do my ids end in 000 in the browser?” JavaScript has only `double`: integers above 2⁵³ lose digits. Issue large ids (Snowflake, for instance) as **strings**. “How do you send times?” As `Instant` in UTC in ISO format; the client converts into the local zone. `LocalDateTime` without a zone is an invitation to misunderstandings.',
        '“Different fields for different people?” `@JsonView` can do that, yet two DTOs are easier to read and cannot be forgotten. “How do you stream a million rows?” Not as one `List`; use `StreamingResponseBody` with a JSON generator or lines of NDJSON, or better a page-wise query.'],
      c: ['key', 'long ids as strings, times as Instant, views as DTOs.'], on: ['client', 'obj'], o: { mem: { c: ['9007199254740993', '→ …992 in JS', '"9007199254740993" ✓'], hl: [1, 2] } }, note: '@JsonFormat(shape = JsonFormat.Shape.STRING) long id', m: ['interviewer', '2⁵³', 'string'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Converters turn bytes into objects and back; the first one that can wins. `Content-Type` decides on reading, `Accept` on writing. Strings are written raw. Jackson 3 ignores unknown fields, demands values for primitives and writes ISO dates.',
        'Return DTOs whose fields you chose deliberately. Adapt the one mapper by property or customizer. And treat each JSON name as a promise: adding is allowed, renaming and removing needs a new version.'],
      c: ['key', 'Choose fields, name fields, keep the promise.'], on: ['client', 'nego', 'conv', 'obj'], o: { mem: { c: ['Content-Type', 'Accept', 'JsonMapper', 'DTO'], hl: [0, 1, 2, 3] } }, note: '415 cannot read   ·   400 unreadable   ·   406 cannot write', m: ['2 headers', '1 mapper', '1 contract'],
      table: [['I want …', 'So'], ['another name', '@JsonProperty'], ['all in snake_case', 'property-naming-strategy'], ['no nulls', 'default-property-inclusion: non_null'], ['password in only', 'access = WRITE_ONLY'], ['a wrapper as a string', '@JsonValue'], ['several kinds', '@JsonTypeInfo(NAME)'], ['another format', 'converter or produces']] },
  ],
  code: { title: 'JAVA', name: 'JsonContract.java', lib: 'Jackson 3.1 (Spring Boot 4.2)', src: `import java.math.BigDecimal;
import java.time.*;
import java.util.*;
import com.fasterxml.jackson.annotation.*;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.json.JsonMapper;

enum Status { OPEN, @JsonProperty("paid-in-full") PAID }

record Line(String sku, int qty) { }

@JsonInclude(JsonInclude.Include.NON_NULL)
record Order(long id, @JsonProperty("customer_name") String customer, BigDecimal total, Status status,
             LocalDate due, Instant created, @JsonFormat(pattern = "dd.MM.yyyy") LocalDate shipped,
             @JsonIgnore String internalNote, List<Line> lines, Optional<String> coupon) { }

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "type")
@JsonSubTypes({@JsonSubTypes.Type(value = Card.class, name = "card"), @JsonSubTypes.Type(value = Cash.class, name = "cash")})
sealed interface Payment permits Card, Cash { }
record Card(String last4) implements Payment { }
record Cash(int given) implements Payment { }

public class Main {
  static final JsonMapper JSON = JsonMapper.builder().build();

  static void read(String text, Class<?> type) {
    try { System.out.println(text + " -> " + JSON.readValue(text, type)); }
    catch (JacksonException e) { System.out.println(text + " -> " + e.getClass().getSimpleName()); }
  }

  public static void main(String[] args) {
    var order = new Order(7, "Ann", new BigDecimal("19.90"), Status.PAID, LocalDate.of(2026, 12, 24),
        Instant.parse("2026-12-01T10:00:00Z"), LocalDate.of(2026, 12, 5), "check him", List.of(new Line("A1", 2)), Optional.empty());
    System.out.println(JSON.writerWithDefaultPrettyPrinter().writeValueAsString(order));

    Payment p = new Card("4242");
    String text = JSON.writeValueAsString(p);
    System.out.println(text + " -> " + JSON.readValue(text, Payment.class));

    read("{\\"sku\\":\\"A1\\",\\"qty\\":2,\\"color\\":\\"red\\"}", Line.class);      // unknown field
    read("{\\"sku\\":\\"A1\\"}", Line.class);                                   // int missing
    read("{\\"sku\\":\\"A1\\",\\"qty\\":\\"two\\"}", Line.class);                   // wrong type
    read("{\\"sku\\":\\"A1\\",\\"qty\\":2", Line.class);                          // not JSON

    var snake = JSON.rebuild().propertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE).build();
    System.out.println(snake.writeValueAsString(Map.of("unitPrice", 1)) + " " + snake.writeValueAsString(new Object() {
      public int getUnitPrice() { return 1; }
    }));
  }
}`, out: `{
  "id" : 7,
  "customer_name" : "Ann",
  "total" : 19.90,
  "status" : "paid-in-full",
  "due" : "2026-12-24",
  "created" : "2026-12-01T10:00:00Z",
  "shipped" : "05.12.2026",
  "lines" : [ {
    "sku" : "A1",
    "qty" : 2
  } ],
  "coupon" : null
}
{"type":"card","last4":"4242"} -> Card[last4=4242]
{"sku":"A1","qty":2,"color":"red"} -> Line[sku=A1, qty=2]
{"sku":"A1"} -> MismatchedInputException
{"sku":"A1","qty":"two"} -> InvalidFormatException
{"sku":"A1","qty":2 -> UnexpectedEndOfInputException
{"unitPrice":1} {"unit_price":1}` },
  codes: [
    { title: 'JAVA', name: 'CsvNegotiation.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, jackson)', note: 'A converter of your own, and what Accept does.', src: `import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.*;
import org.springframework.http.converter.*;
import org.springframework.http.converter.json.JacksonJsonHttpMessageConverter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record Book(String title, int pages) { }
record Books(List<Book> items) { }

class CsvConverter extends AbstractHttpMessageConverter<Books> {
  CsvConverter() { super(StandardCharsets.UTF_8, MediaType.valueOf("text/csv")); }
  protected boolean supports(Class<?> type) { return type == Books.class; }

  protected Books readInternal(Class<? extends Books> type, HttpInputMessage in) throws IOException {
    String text = new String(in.getBody().readAllBytes(), StandardCharsets.UTF_8);
    return new Books(text.lines().map(l -> l.split(";")).map(c -> new Book(c[0], Integer.parseInt(c[1]))).toList());
  }

  protected void writeInternal(Books books, HttpOutputMessage out) throws IOException {
    String text = books.items().stream().map(b -> b.title() + ";" + b.pages()).collect(Collectors.joining("\\n"));
    out.getBody().write(text.getBytes(StandardCharsets.UTF_8));
  }
}

@RestController
class BookController {
  @GetMapping("/books") Books all() { return new Books(List.of(new Book("Dune", 600), new Book("Emma", 400))); }
  @PostMapping("/books") int count(@RequestBody Books books) { return books.items().size(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new BookController())
        .setMessageConverters(new CsvConverter(), new JacksonJsonHttpMessageConverter()).build();
    for (String accept : new String[] {"application/json", "text/csv", "text/csv;q=0.5, application/json", "*/*", "application/xml"}) {
      var r = mvc.perform(get("/books").header("Accept", accept)).andReturn().getResponse();
      System.out.println("Accept: " + accept + "\\n  " + r.getStatus() + " " + r.getContentType() + " "
          + r.getContentAsString().replace("\\n", " | "));
    }
    for (String type : new String[] {"text/csv", "application/json", "application/xml"}) {
      String body = type.equals("text/csv") ? "Dune;600\\nEmma;400\\nIt;1100" : "{\\"items\\":[]}";
      var r = mvc.perform(post("/books").contentType(type).content(body)).andReturn().getResponse();
      System.out.println("Content-Type: " + type + " -> " + r.getStatus() + " " + r.getContentAsString());
    }
  }
}`, out: `Accept: application/json
  200 application/json {"items":[{"title":"Dune","pages":600},{"title":"Emma","pages":400}]}
Accept: text/csv
  200 text/csv;charset=UTF-8 Dune;600 | Emma;400
Accept: text/csv;q=0.5, application/json
  200 application/json {"items":[{"title":"Dune","pages":600},{"title":"Emma","pages":400}]}
Accept: */*
  200 text/csv;charset=UTF-8 Dune;600 | Emma;400
Accept: application/xml
  406 null 
Content-Type: text/csv -> 200 3
Content-Type: application/json -> 200 0
Content-Type: application/xml -> 415` },
    { title: 'JAVA', name: 'Negotiator.java', note: 'Choosing by Accept in plain Java.', src: `import java.util.*;

record Media(String type, String sub, double q) {
  static Media parse(String text) {
    String[] parts = text.trim().split(";");
    String[] t = parts[0].trim().split("/");
    double q = 1;
    for (int i = 1; i < parts.length; i++)
      if (parts[i].trim().startsWith("q=")) q = Double.parseDouble(parts[i].trim().substring(2));
    return new Media(t[0], t[1], q);
  }
  int specificity() { return type.equals("*") ? 0 : sub.equals("*") ? 1 : 2; }
  boolean includes(Media other) { return (type.equals("*") || type.equals(other.type)) && (sub.equals("*") || sub.equals(other.sub)); }
  public String toString() { return type + "/" + sub; }
}

class Negotiator {
  private final List<Media> producible;
  Negotiator(String... types) { producible = Arrays.stream(types).map(Media::parse).toList(); }

  String choose(String accept) {
    List<Media> wanted = new ArrayList<>(Arrays.stream(accept.split(",")).map(Media::parse).toList());
    wanted.sort(Comparator.comparingDouble(Media::q).reversed()
        .thenComparing(Comparator.comparingInt(Media::specificity).reversed()));
    for (Media w : wanted)
      for (Media p : producible)
        if (w.q() > 0 && w.includes(p)) return p.toString();
    return "406 Not Acceptable";
  }
}

public class Main {
  public static void main(String[] args) {
    var n = new Negotiator("application/json", "text/csv");
    for (String accept : List.of("*/*", "text/csv", "text/*, application/json;q=0.9", "text/html, application/xml;q=0.9, */*;q=0.8", "image/png"))
      System.out.println(accept + " -> " + n.choose(accept));
  }
}`, out: `*/* -> application/json
text/csv -> text/csv
text/*, application/json;q=0.9 -> text/csv
text/html, application/xml;q=0.9, */*;q=0.8 -> application/json
image/png -> 406 Not Acceptable` },
  ],
  quiz: [
    ['Which header decides on the format of the response?', ['Content-Type of the request', 'Accept', 'Host', 'Allow'], 1, 'Content-Type describes the body sent along.'],
    ['`{"sku":"A1"}` is read into `record Line(String sku, int qty)` with Jackson 3. What happens?', ['qty = 0', 'qty = null', 'qty = -1', 'An error, so 400'], 3, 'Primitives have to be present since Jackson 3.'],
    ['Why not return JPA entities?', ['Jackson cannot do it', 'It is forbidden by JPA', 'Recursion, lazy loading, and every new column becomes public', 'It would be XML'], 2, 'A DTO contains only what was decided.'],
  ],
  cheat: ['Content-Type → read (415), Accept → write (406), unreadable → 400.', 'A String is written raw, not as JSON.', 'Jackson 3: tools.jackson, JsonMapper, ISO dates, missing int = error.', 'Unknown fields are ignored by default.', 'DTOs instead of entities.', '@JsonTypeInfo(NAME), never CLASS.', 'JsonMapperBuilderCustomizer instead of an own mapper.', 'Ids above 2⁵³ as strings; times as Instant.'],
}),

'responses-status': lesson({
  min: 22,
  learn: ['Choose the appropriate status code without a table', 'Use ResponseEntity where it is needed, and only there', 'Tell 400, 401, 403, 404, 409 and 422 apart', 'Answer creation, deletion and long jobs properly', 'Know which errors a client may repeat', 'Translate results of the service in one place'],
  met: ['Request', 'Result', 'Status'],
  boxes: [['client', 'Client', 'globe', 'decides by number'], ['ctl', 'Controller', 'code', 'translates'], ['svc', 'Service', 'gear', 'domain result'], ['infra', 'Proxy, cache, monitoring', 'layers', 'read only the number']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'RESPONSE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '200 {"error": "not found"}',
      p: ['Some APIs always answer with 200 and write into the body whether it has worked. For the developer this is convenient, for everybody else it is a disaster. The cache stores the error. The load balancer considers the broken instance healthy. The monitoring shows a 100 % success rate while nothing works. And each client has to know your private error format.',
        'The status code is the only part of the answer that **everyone** on the way understands: browser, proxy, retry library, alarm. Three digits decide whether a client repeats, gives up, signs in again or calls you at night. That is why it is worth choosing them deliberately.'],
      c: ['key', 'The status is for machines, the body for details.'], on: ['client', 'infra'], bad: ['ctl'], f: [['ctl', 'infra', 'bad', '200 + error']], o: { mem: { c: ['200', '{"error":"not found"}', 'monitoring: green'], hl: [2] } }, note: 'HTTP/1.1 200 OK   {"success":false}   ✗', m: ['GET /orders/9', 'does not exist', '404, not 200'] },
    { tag: 'CONCEPT', n: 'Five classes', h: 'The first digit says whose turn it is',
      p: ['**2xx**: worked. **3xx**: look elsewhere, or you already have it. **4xx**: the **client** has to change something; repeating the same request is pointless. **5xx**: the **server** has a problem; later it may work. This line between 4 and 5 is the most important: it determines who is woken up.',
        'So if a customer sends nonsense, that is not a 500. And if your database is gone, it is not a 400. Monitoring usually raises the alarm on 5xx rates. Every validation error that slips through as a 500 is a false alarm, and each real failure disguised as a 4xx is one that nobody notices.'],
      c: ['key', '4xx: you. 5xx: me.'], on: ['client', 'ctl'], o: { mem: { c: ['2xx done', '3xx elsewhere', '4xx client', '5xx server'], hl: [2, 3] } }, note: '4xx → fix the request   ·   5xx → alarm, perhaps repeat', m: ['any', 'who is to blame?', 'first digit'], hub: [['rest', 'status-codes']] },
    { tag: 'CONCEPT', n: 'Default', h: 'Without your doing anything: 200',
      p: ['A method which returns normally gives **200**, even with `void` and with `null` (then the body is empty). An exception gives what the exception resolvers make of it, otherwise **500**. Careful with `Optional` as a return value: an empty one does **not** become 404, but 200 with the body `null`.',
        'If the status is fixed, `@ResponseStatus(HttpStatus.CREATED)` on the method is sufficient. If it depends on the result, or headers are needed, you return a `ResponseEntity`. If both are present, the `ResponseEntity` wins. Where neither is necessary, a plain `Order` as return type is the most readable version, and the easiest to test.'],
      c: ['warn', 'Returning null or an empty Optional gives 200, not 404.'], on: ['ctl'], o: { mem: { c: ['Order → 200', 'null → 200, empty', 'Optional.empty → 200 “null”', 'exception → 4xx/5xx'], hl: [1, 2] } }, note: 'return repository.findById(id);   // empty → 200 null ✗', m: ['GET', 'null', '200'] },
    { tag: 'CONCEPT', n: 'ResponseEntity', h: 'Status, headers and body in one object',
      p: ['`ResponseEntity.ok(body)`, `.created(uri).body(x)`, `.accepted()`, `.noContent().build()`, `.notFound().build()`, `.status(409).body(…)`. Between them headers: `.eTag("v1")`, `.cacheControl(…)`, `.header(…)`. `ResponseEntity.of(optional)` is the practical short form for “200 or 404”.',
        'The first program shows these in a small task API. Note the signature `ResponseEntity<?>` at `complete`: as soon as different bodies are possible, the type loses its meaning, and the OpenAPI documentation too. Better to return the good case typed, and to leave errors to **exceptions** with an advice. The lesson after the next but one shows how.'],
      c: ['tip', 'ResponseEntity<?> is a sign that errors should be exceptions.'], on: ['ctl', 'client'], f: [['ctl', 'client', 'good', '201 + Location']], o: { mem: { c: ['status', 'headers', 'body'], hl: [0, 1, 2] } }, note: 'ResponseEntity.created(location).body(task)', m: ['POST /tasks', 'created', '201 + Location'] },
    { tag: 'CONCEPT', n: '201, 202, 204', h: 'More precise than OK',
      p: ['**201 Created**: something new exists; the `Location` header says where. `ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")` builds the address from the request. **202 Accepted**: I have taken note, the work is still to come; `Location` points to the status of the job. **204 No Content**: done, there is nothing to say; typical for DELETE and PUT.',
        'With 204 there must be **no body**; clients that expect JSON must check this, as `response.json()` fails on nothing. Deleting twice gives 204 twice in the program: the aim, “the task is gone”, has been reached. Some teams answer 404 the second time. Both are permitted; what matters is the same choice everywhere.'],
      c: ['key', '201 with Location, 202 with a job address, 204 without a body.'], on: ['ctl', 'client'], o: { mem: { c: ['201 + Location', '202 + job', '204 without body'], hl: [0, 1, 2] } }, note: 'Location: http://localhost/tasks/1', m: ['POST, DELETE', 'created, removed', '201, 204'], hub: [['rest', 'http-methods']] },
    { tag: 'THEORY', n: 'Who are you?', h: '401, 403, 404: three kinds of no',
      p: ['**401 Unauthorized** is unfortunately named: it means **not signed in**; sign in, then try again. **403 Forbidden**: I know you, but you are not allowed to; signing in again does not help. **404**: does not exist.',
        'Between 403 and 404 there is a security question. If a stranger asks for order 7 of another customer, 403 confirms that it **exists**. Whoever counts upwards thus learns how many orders there are. For foreign data, 404 is therefore common: “not there for you”. For an admin area that everyone knows of, 403 is more honest and more helpful.'],
      c: ['tip', 'Foreign data: 404. Known but closed areas: 403.'], on: ['client', 'ctl'], o: { mem: { c: ['401 who are you?', '403 not you', '404 nothing here'], hl: [0, 1, 2] } }, note: 'GET /orders/7 (belongs to someone else) → 404', m: ['GET foreign order', 'hidden', '404'], hub: [['rest', 'client-errors']] },
    { tag: 'CONCEPT', n: '400, 409, 422', h: 'Unreadable, unsuitable, not now',
      p: ['**400**: I cannot read or understand the request: broken JSON, text instead of a number, a compulsory field missing. **422 Unprocessable Content**: perfectly readable but nonsensical in content: zero seats, end before start. **409 Conflict**: sensible in itself, but not in the **current state**: already paid, sold out, e-mail taken, version out of date.',
        'Many APIs use 400 for both of the first two, and that is fine; Spring’s own validation answers 400 too. What counts is consistency, and that 409 is kept apart: there the client can do something, namely reload and decide again. Since Framework 7 the constant is called `UNPROCESSABLE_CONTENT`; the old name `UNPROCESSABLE_ENTITY` is deprecated.'],
      c: ['key', '409: the request is fine, the state is not.'], on: ['ctl', 'svc'], o: { mem: { c: ['400 unreadable', '422 nonsensical', '409 state says no'], hl: [2] } }, note: 'ResponseEntity.unprocessableContent().body(…)', m: ['POST booking', 'sold out', '409'],
      table: [['Situation', 'Status'], ['JSON broken, wrong type', '400'], ['not signed in', '401'], ['signed in, but not allowed', '403'], ['not there, or not for you', '404'], ['already paid, duplicate, old version', '409 (412 with If-Match)'], ['readable but nonsensical', '422 (or 400)'], ['too many requests', '429 + Retry-After']] },
    { tag: 'PROBLEM', n: 'Race', h: 'First check, then insert: two customers, one e-mail',
      p: ['`if (users.existsByEmail(mail)) return 409; users.save(…)`. Two requests arrive at the same moment, both see “not there”, both insert. With a unique constraint in the database the second one throws a `DataIntegrityViolationException`, and the customer gets a **500**. Without the constraint there are now two accounts.',
        'So: the **database** decides, with a unique index; you translate the violation into **409**. The check beforehand can stay, for a friendly message, but it is not a guarantee. The same applies to stock levels and bookings: `UPDATE … WHERE free >= ?` and a look at the number of rows changed, or optimistic locking with a version.'],
      c: ['warn', 'A check before writing is a courtesy; the constraint is the rule.'], bad: ['ctl'], on: ['svc'], f: [['client', 'ctl', 'bad', '2 × at once']], o: { mem: { c: ['A: exists? no', 'B: exists? no', 'A: insert ✓', 'B: insert ✗ → 409'], hl: [3] } }, note: 'catch (DataIntegrityViolationException e) → 409', m: ['POST /users × 2', 'unique index', '201 and 409'] },
    { tag: 'CONCEPT', n: '5xx', h: '500, 502, 503, 504',
      p: ['**500**: something unforeseen, a bug. Never send the stack trace outside, but an id with which you find it in the log. **503 Service Unavailable**: I cannot at the moment: overloaded, maintenance, a circuit breaker is open; with `Retry-After` you say when. **502** and **504** usually come from the **proxy**: your instance answered rubbish, or too late.',
        'If **your** service calls another one that fails, what do you answer? Not 500, because your code is fine: 502 or 503 is more honest, and you log the cause. Never pass on the foreign status blindly: a 401 of the payment provider means that **your** key is wrong, and the customer’s app would sign the customer out.'],
      c: ['warn', 'Do not pass foreign status codes through: their 401 is your 5xx.'], on: ['infra', 'ctl'], o: { mem: { c: ['500 bug', '502 rubbish from behind', '503 not now', '504 too late'], hl: [2] } }, note: '503 Service Unavailable   Retry-After: 30', m: ['any', 'server problem', '5xx'] },
    { tag: 'CODE', n: 'Retry', h: 'What the client makes of your number',
      p: ['The third program is a client which decides by status. 404 is final. **503** and **429** say “refused before processing”: every request may be repeated, after the `Retry-After`. With **502** and **504** it is unknown whether the server did the work: GET, PUT and DELETE can be repeated, POST **not**, since otherwise the customer pays twice.',
        'The waiting time doubles (200, 400, 800 ms), in reality with a random share, so that a thousand clients do not come back in step. If you want POST to be repeatable, you need an **idempotency key**: the client sends a key, and the server recognises the repetition. That is the subject of the last lesson of this module.'],
      c: ['key', '503/429: repeat anything. 502/504: only idempotent methods.'], on: ['client', 'infra'], f: [['client', 'ctl', 'good', 'retry']], o: { mem: { c: ['GET 502 502 200', 'POST 502 stop', 'POST 503 201', 'GET 404 stop'], hl: [1, 2] } }, note: 'wait = 200 ms << (attempt - 1) + jitter', m: ['POST', '504', 'do not repeat'] },
    { tag: 'CONCEPT', n: 'Headers', h: 'What belongs to the answer besides',
      p: ['`Location` with 201 and 202. `Retry-After` with 429 and 503. `Allow` with 405 (Spring does it). `Cache-Control`: say explicitly whether and for how long an answer may be stored; for personal data `no-store` or `private`. `ETag` identifies a version: if the client sends it back in `If-None-Match`, Spring answers **304** without a body.',
        'With `ResponseEntity.ok().eTag("v1")` this works without a line of your own: the framework compares and empties the body. It saves bandwidth, but not the database query, because your method has already run. For that, `request.checkNotModified(etag)` at the beginning helps.'],
      c: ['tip', 'An eTag on the ResponseEntity is sufficient for 304.'], on: ['ctl', 'infra'], o: { mem: { c: ['ETag: "v1"', 'If-None-Match: "v1"', '304, empty'], hl: [2] } }, note: 'ResponseEntity.ok().eTag("v1").cacheControl(maxAge(30 s)).body(x)', m: ['GET again', 'unchanged', '304'], hub: [['rest', 'headers']] },
    { tag: 'TRADE-OFF', n: 'Who translates?', h: 'Sealed result or exception',
      p: ['The service must not know about HTTP. How does it report “sold out”? Version one: a **sealed** result type, as in the second program. The controller translates with a `switch`, and if a new case is added, the compiler complains. Version two: a **domain exception** `SoldOut`, and one `@RestControllerAdvice` translates for all controllers.',
        'Rule of thumb: if the case is an **expected outcome** that the caller decides about, the result type is more honest. If it only has to go to the very top, such as “order not found” in twenty places, the exception is shorter, and the transaction is rolled back automatically. Please do not throw `ResponseStatusException` in the service: that is HTTP in disguise. In a small controller it is all right.'],
      c: ['key', 'Expected outcome → sealed type. Termination → exception + advice.'], on: ['svc', 'ctl'], f: [['svc', 'ctl', 'good', 'SoldOut(1)']], o: { mem: { c: ['Booked → 201', 'SoldOut → 409', 'UnknownShow → 404', 'InvalidSeats → 422'], hl: [1] } }, note: 'return switch (service.book(show, seats)) { case SoldOut s -> …409 }', m: ['service', 'domain result', 'controller: status'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'The questions with traps',
      p: ['“Search without hits: 404?” No: 200 with an empty list; the list exists, it is empty. “PUT on something which does not exist?” Either 201 (the client determines the id) or 404; decide and document. “DELETE twice?” 204 twice or 404 at the second: both are idempotent, because idempotent means the same **state**, not the same answer.',
        '“401 or 403?” Asked in every second interview; say the sentence “who are you” against “not you”. “Business error as 200?” Only if there really is no error. “May I invent codes of my own?” Technically yes (`HttpStatusCode.valueOf(499)`), but unknown ones are treated like x00 of their class, and nobody knows them.'],
      c: ['key', 'Empty list = 200. Missing single resource = 404.'], on: ['client', 'ctl', 'infra'], o: { mem: { c: ['[] → 200', '/orders/9 → 404', 'DELETE × 2 → 204'], hl: [0, 1] } }, note: 'idempotent = same state, not same answer', m: ['interviewer', 'reason', 'number'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['First the class: who has to change something? Then the precise number, if it helps the client to act. 201 brings `Location`, 503 and 429 bring `Retry-After`, 204 has no body.',
        'Normal return values are 200; a `ResponseEntity` only where status or headers vary. The service speaks the language of the domain, and exactly one place translates into HTTP. Uniqueness is guaranteed by the database and reported as 409.'],
      c: ['key', 'Choose the number which lets the client do the right thing.'], on: ['client', 'ctl', 'svc', 'infra'], o: { mem: { c: ['2xx', '3xx', '4xx you', '5xx me'], hl: [2, 3] } }, note: '201 Location · 202 job · 204 empty · 304 ETag · 409 state · 429/503 Retry-After', m: ['client', 'acts by number', 'no guessing'],
      table: [['Case', 'Answer'], ['created', '201 + Location'], ['is still running', '202 + address of the job'], ['deleted', '204'], ['unchanged', '304'], ['empty list', '200 []'], ['state contradicts', '409'], ['dependency down', '503 (or 502)']] },
  ],
  code: { title: 'JAVA', name: 'TaskApi.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, jackson)', src: `import java.net.URI;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.http.*;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record NewTask(String text) { }
record Task(long id, String text, boolean done) { }

@RestController
@RequestMapping("/tasks")
class TaskController {
  private final Map<Long, Task> store = new ConcurrentHashMap<>();
  private final AtomicLong ids = new AtomicLong();

  @PostMapping
  ResponseEntity<Task> create(@RequestBody NewTask in) {
    var task = new Task(ids.incrementAndGet(), in.text(), false);
    store.put(task.id(), task);
    URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}").build(task.id());
    return ResponseEntity.created(location).body(task);                          // 201 + Location
  }

  @GetMapping("/{id}")
  ResponseEntity<Task> one(@PathVariable long id) {
    return ResponseEntity.of(Optional.ofNullable(store.get(id)));                 // 200 or 404
  }

  @GetMapping
  ResponseEntity<Collection<Task>> all() {                                        // an empty list is 200, not 404
    return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofSeconds(30)))
        .header("X-Total-Count", "" + store.size()).body(store.values());
  }

  @PostMapping("/{id}/completion")
  ResponseEntity<?> complete(@PathVariable long id) {
    Task t = store.get(id);
    if (t == null) return ResponseEntity.notFound().build();
    if (t.done()) return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("reason", "already done"));
    store.put(id, new Task(id, t.text(), true));
    return ResponseEntity.ok(store.get(id));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)                                          // fixed status, no body
  void delete(@PathVariable long id) { store.remove(id); }

  @PostMapping("/export")
  ResponseEntity<Void> export() {                                                 // the work runs later
    return ResponseEntity.accepted().location(URI.create("/jobs/1")).build();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new TaskController()).build();
    List<RequestBuilder> calls = List.of(
        post("/tasks").contentType("application/json").content("{\\"text\\":\\"learn\\"}"),
        get("/tasks/1"), get("/tasks/9"), get("/tasks"),
        post("/tasks/1/completion"), post("/tasks/1/completion"),
        delete("/tasks/1"), delete("/tasks/1"), get("/tasks"), post("/tasks/export"));
    for (RequestBuilder call : calls) {
      var r = mvc.perform(call).andReturn();
      var res = r.getResponse();
      System.out.printf("%-6s %-20s %d %s%n", r.getRequest().getMethod(), r.getRequest().getRequestURI(), res.getStatus(), res.getContentAsString());
      for (String h : List.of("Location", "Cache-Control", "X-Total-Count"))
        if (res.getHeader(h) != null) System.out.println("         " + h + ": " + res.getHeader(h));
    }
  }
}`, out: `POST   /tasks               201 {"id":1,"text":"learn","done":false}
         Location: http://localhost/tasks/1
GET    /tasks/1             200 {"id":1,"text":"learn","done":false}
GET    /tasks/9             404 
GET    /tasks               200 [{"id":1,"text":"learn","done":false}]
         Cache-Control: max-age=30
         X-Total-Count: 1
POST   /tasks/1/completion  200 {"id":1,"text":"learn","done":true}
POST   /tasks/1/completion  409 {"reason":"already done"}
DELETE /tasks/1             204 
DELETE /tasks/1             204 
GET    /tasks               200 []
         Cache-Control: max-age=30
         X-Total-Count: 0
POST   /tasks/export        202 
         Location: /jobs/1` },
  codes: [
    { title: 'JAVA', name: 'SealedResult.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, jackson)', note: 'The service without HTTP, the controller as translator.', src: `import java.util.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

sealed interface Booking permits Booked, SoldOut, UnknownShow, InvalidSeats { }
record Booked(String code) implements Booking { }
record SoldOut(int left) implements Booking { }
record UnknownShow(String show) implements Booking { }
record InvalidSeats(int seats) implements Booking { }

class BookingService {                                    // knows nothing about HTTP
  private final Map<String, Integer> free = new HashMap<>(Map.of("hamlet", 3));
  Booking book(String show, int seats) {
    if (seats < 1) return new InvalidSeats(seats);
    Integer left = free.get(show);
    if (left == null) return new UnknownShow(show);
    if (left < seats) return new SoldOut(left);
    free.put(show, left - seats);
    return new Booked(show.toUpperCase() + "-" + seats);
  }
}

@RestController
class BookingController {
  private final BookingService service = new BookingService();

  @PostMapping("/shows/{show}/bookings")
  ResponseEntity<?> book(@PathVariable String show, @RequestParam int seats) {
    return switch (service.book(show, seats)) {           // one place translates, and the compiler checks completeness
      case Booked b -> ResponseEntity.status(201).body(b);
      case SoldOut s -> ResponseEntity.status(409).body(s);
      case UnknownShow u -> ResponseEntity.notFound().build();
      case InvalidSeats i -> ResponseEntity.unprocessableContent().body(i);
    };
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new BookingController()).build();
    for (String url : new String[] {"/shows/hamlet/bookings?seats=2", "/shows/hamlet/bookings?seats=2",
        "/shows/cats/bookings?seats=1", "/shows/hamlet/bookings?seats=0", "/shows/hamlet/bookings?seats=x"}) {
      var r = mvc.perform(post(url)).andReturn().getResponse();
      System.out.println(url + " -> " + HttpStatus.valueOf(r.getStatus()) + " " + r.getContentAsString());
    }
  }
}`, out: `/shows/hamlet/bookings?seats=2 -> 201 CREATED {"code":"HAMLET-2"}
/shows/hamlet/bookings?seats=2 -> 409 CONFLICT {"left":1}
/shows/cats/bookings?seats=1 -> 404 NOT_FOUND 
/shows/hamlet/bookings?seats=0 -> 422 UNPROCESSABLE_CONTENT {"seats":0}
/shows/hamlet/bookings?seats=x -> 400 BAD_REQUEST` },
    { title: 'JAVA', name: 'RetryClient.java', note: 'What a client decides by the status.', src: `import java.util.*;
import java.util.function.*;

record Reply(int status, Map<String, String> headers, String body) {
  Reply(int status) { this(status, Map.of(), ""); }
}

class Client {
  private final int maxTries;
  long waited;                                       // we only add up, we do not sleep
  Client(int maxTries) { this.maxTries = maxTries; }

  static boolean retryable(String method, int status) {
    if (status == 429 || status == 503) return true;                     // refused before processing
    boolean idempotent = Set.of("GET", "HEAD", "PUT", "DELETE", "OPTIONS").contains(method);
    return idempotent && (status == 408 || status == 502 || status == 504);   // unknown whether it was processed
  }

  String call(String method, Supplier<Reply> server) {
    StringBuilder log = new StringBuilder(method);
    for (int attempt = 1; ; attempt++) {
      Reply r = server.get();
      log.append(" ").append(r.status());
      if (!retryable(method, r.status()) || attempt == maxTries) return log.toString();
      String after = r.headers().get("Retry-After");
      waited += after != null ? Long.parseLong(after) * 1000 : 200L << (attempt - 1);      // 200, 400, 800 ms
    }
  }
}

public class Main {
  static Supplier<Reply> script(Reply... replies) {
    Iterator<Reply> it = List.of(replies).iterator();
    return it::next;
  }

  public static void main(String[] args) {
    var ok = new Reply(200);
    record Case(String method, Supplier<Reply> server) { }
    for (Case c : List.of(
        new Case("GET", script(new Reply(502), new Reply(502), ok)),
        new Case("POST", script(new Reply(502), ok)),
        new Case("POST", script(new Reply(503, Map.of("Retry-After", "5"), ""), new Reply(201))),
        new Case("GET", script(new Reply(404), ok)),
        new Case("PUT", script(new Reply(504), new Reply(504), new Reply(504), ok)))) {
      Client client = new Client(3);
      System.out.println(client.call(c.method(), c.server()) + "   waited " + client.waited + " ms");
    }
  }
}`, out: `GET 502 502 200   waited 600 ms
POST 502   waited 0 ms
POST 503 201   waited 5000 ms
GET 404   waited 0 ms
PUT 504 504 504   waited 600 ms` },
  ],
  quiz: [
    ['A search finds nothing. Which answer?', ['404', '204 with []', '200 with an empty list', '400'], 2, 'The list exists; it is just empty.'],
    ['The seat has been sold to someone else in the meantime. Which status?', ['409', '400', '500', '403'], 0, 'The request is sensible, the current state contradicts it.'],
    ['A POST ends with 504. May the client simply repeat it?', ['Yes, always', 'No: it is not known whether it was processed', 'Only over HTTPS', 'Yes, after Retry-After'], 1, 'Only with an idempotency key.'],
  ],
  cheat: ['4xx: the client must act. 5xx: the server must.', '201 + Location, 202 + job, 204 without body.', 'null and Optional.empty → 200, not 404; ResponseEntity.of(optional) does it.', '401 who are you, 403 not you, 404 not there (for you).', '400 unreadable, 422 nonsensical, 409 state.', 'Unique index + 409, not only exists().', '429/503 repeat all; 502/504 only idempotent.', 'Service returns domain results, one place translates.'],
}),

'dtos-mapping': lesson({
  min: 22,
  learn: ['Justify why an API has types of its own', 'Cut request and response DTOs sensibly', 'Map by hand or with MapStruct, knowingly', 'Close the mass assignment hole', 'Implement PATCH with three states', 'Decide in which layer mapping happens'],
  met: ['Direction', 'Type', 'Contains'],
  boxes: [['client', 'Client', 'globe', 'knows only JSON'], ['dto', 'DTO', 'doc', 'the contract'], ['map', 'Mapper', 'gear', 'translates'], ['ent', 'Entity', 'db', 'follows the database']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FIELDS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Why two classes with the same fields?',
      p: ['`Customer` has `id`, `name`, `email`. `CustomerView` has `id`, `name`, `email`. Beginners ask whether that is not duplicated code, and on the first day they are right. Then the entity gets a `passwordHash`, a `version`, a list of invoices, a `deletedAt`; the app wants a short form for the list; and one client still needs the old field name.',
        'The two classes have **different reasons to change**. The entity changes when the database changes. The DTO (data transfer object) changes when the contract with the client changes, and that should happen rarely and deliberately. Whoever uses one class for both lets a database migration break an app.'],
      c: ['key', 'Same fields today, different reasons to change tomorrow.'], on: ['dto', 'ent'], f: [['ent', 'map', 'good', 'toDto'], ['map', 'dto', 'good', 'record'], ['dto', 'client', 'good', 'JSON']], o: { mem: { c: ['entity: id, name, email, passwordHash, version, invoices', 'DTO: id, name'], hl: [1] } }, note: 'Customer (table)  ≠  CustomerView (contract)', m: ['out', 'CustomerView', 'what was promised'] },
    { tag: 'THEORY', n: 'Four gains', h: 'What a DTO protects you from',
      p: ['**Leaks**: new columns do not appear outside automatically. **Coupling**: you may rename a table without asking anybody. **Technology**: no lazy loading while the JSON is being written, no recursion, no proxies. **Mass assignment**: the client can only set what is in the request type.',
        'Plus a fifth, quiet gain: a DTO is **documentation**. `record CreateCustomer(String name, String email, String password)` says everything about the request, and OpenAPI generates the schema from it. The price is mapping code. It is boring, simple, and a compiler checks it; compared with a leaked password hash it is cheap.'],
      c: ['tip', 'Name the four gains in the interview: leak, coupling, lazy loading, mass assignment.'], on: ['dto', 'client'], o: { mem: { c: ['no leak', 'no coupling', 'no lazy loading', 'no mass assignment'], hl: [0, 1, 2, 3] } }, note: 'record CustomerView(long id, String name) { }', m: ['both', 'DTO', 'contract'] },
    { tag: 'CONCEPT', n: 'Records', h: 'Made for this',
      p: ['A record is immutable, has a constructor, `equals` and a readable `toString`, and Jackson reads and writes it without annotations. Validation annotations stand directly on the components. A DTO has **no behaviour**, apart from mapping methods and small normalisations in the compact constructor.',
        'JPA entities, however, cannot be records: Hibernate needs a constructor without arguments and has to be able to change fields and create proxies. The division is thus clear: entity = class with an identity that changes; DTO = record, a **snapshot**. The first program shows this at the end: changing the entity does not touch the finished DTO.'],
      c: ['key', 'DTO = record. Entity = class.'], on: ['dto', 'ent'], o: { mem: { c: ['record: immutable', 'entity: identity, proxy, setters'], hl: [0] } }, note: 'record CustomerRow(long id, String name, int invoiceCount) { }', m: ['both', 'record', 'snapshot'] },
    { tag: 'CONCEPT', n: 'One per purpose', h: 'Create, view, list: three shapes',
      p: ['One DTO for everything is the second-best error: then `id` is compulsory when reading but forbidden when creating, and `password` is always `null` in the response. Cut by **purpose**: `CreateCustomer` (no id), `UpdateCustomer`, `CustomerView` (details), `CustomerRow` (a line in a list).',
        'The list form is not a luxury. For a table with 50 rows you need three columns; with a projection the database query fetches only these, instead of 50 entities with their relations. Names according to the purpose (`CustomerRow`) are more helpful than `CustomerDTO2`. If create and view really are equal, one is fine, until they are not.'],
      c: ['tip', 'If a field is “only sometimes” filled, you need two DTOs.'], on: ['client', 'dto'], o: { mem: { c: ['CreateCustomer', 'CustomerView', 'CustomerRow'], hl: [0, 1, 2] } }, note: 'POST ← CreateCustomer   GET /7 → CustomerView   GET / → [CustomerRow]', m: ['in / out', '3 shapes', 'just enough'],
      table: [['DTO', 'Contains', 'Not contained'], ['CreateCustomer', 'name, email, password', 'id, role'], ['CustomerView', 'id, name, invoices', 'passwordHash'], ['CustomerRow', 'id, name, number', 'invoices']] },
    { tag: 'PROBLEM', n: 'Mass assignment', h: '"role": "ADMIN" in the registration',
      p: ['`@PostMapping void register(@RequestBody Customer customer) { repo.save(customer); }` works, the demo is a success. Then someone sends `{"name":"Eve","role":"ADMIN"}`, and Jackson sets **every** field it finds. With `"id": 1` the attacker even overwrites an existing customer, since `save` with an id means update.',
        'This is how GitHub was taken over in 2012: a user added their key to the Rails organisation. The first program sends precisely this attack to a DTO: `role` and `id` are unknown there and have no effect. The filter is not a black list (“do not allow role”), but the type itself: only what it names can get in.'],
      c: ['warn', 'Never bind a request to an entity.'], bad: ['ent', 'client'], f: [['client', 'ent', 'bad', 'role=ADMIN']], o: { mem: { c: ['name=Eve', 'role=ADMIN', 'id=1'], hl: [1, 2] } }, note: '{"name":"Eve","role":"ADMIN","id":1}', m: ['in', 'entity ✗', 'all fields can be set'] },
    { tag: 'CONCEPT', n: 'By hand', h: 'A static method is a mapper',
      p: ['`static CustomerView from(Customer c) { return new CustomerView(c.id, c.name, …); }` and `repository.findAll().stream().map(CustomerRow::from).toList()`. That is everything. If a component is added to the record, the constructor call no longer compiles: the compiler finds every place that forgot it. No library, no reflection, a debugger goes through it.',
        'The direction of the dependency is important: the DTO knows the entity, **not** the other way round. A `toDto()` in the entity would tie the domain to the API. If translation needs further beans (a price service, a URL builder), you make a small class `CustomerMapper` with `@Component` of it.'],
      c: ['key', 'A record constructor is a complete checklist: forgetting does not compile.'], on: ['map', 'ent', 'dto'], f: [['ent', 'map', 'good', 'from(c)']], o: { mem: { c: ['from(entity)', 'toEntity()', 'compiler checks'], hl: [2] } }, note: 'orders.stream().map(OrderRow::from).toList()', m: ['out', 'static from', '1 line per field'] },
    { tag: 'CONCEPT', n: 'MapStruct', h: 'Let the mapping be generated', v: 'MapStruct 1.6',
      p: ['You declare an interface with `@Mapper` and a method `OrderDto toDto(Order order)`. An **annotation processor** writes the class `OrderMapperImpl` during compilation: ordinary getters and constructor calls, without reflection, readable in `target/generated-sources`. Same names are mapped automatically, types such as numbers and text are converted, lists element by element.',
        'Deviations you describe: `@Mapping(target = "city", source = "address.city")` flattens and checks for `null` on the way; `dateFormat`, `defaultValue`, `expression` and `ignore = true` complete the set. In Spring, `@Mapper(componentModel = "spring")` makes a bean of it which you inject.'],
      c: ['key', 'Generated at compile time: as quick as by hand, and you can read it.'], on: ['map'], o: { mem: { c: ['@Mapper interface', '→ OrderMapperImpl', 'no reflection'], hl: [1] } }, note: '@Mapping(target = "city", source = "address.city")', m: ['both', 'OrderMapper', 'generated code'] },
    { tag: 'PROBLEM', n: 'Silent gap', h: 'lastName is null, and the build is green',
      p: ['The entity calls it `last`, the DTO `lastName`. MapStruct finds no source, prints a **warning** that nobody reads, and fills in `null`. The mistake shows itself in the customer’s app. Therefore the first setting in every project: `unmappedTargetPolicy = ReportingPolicy.ERROR`. Then a forgotten field stops the build, and whoever really does not want it writes `ignore = true`.',
        'A second trap: a `default String up(String s)` in the mapper is **used for every** String → String mapping, since it fits by type. Tie such helpers to a name with `@Named` and `qualifiedByName`. And an expression as a string is not checked until the generated code is compiled.'],
      c: ['warn', 'Without ReportingPolicy.ERROR a forgotten field is null.'], bad: ['dto'], on: ['map'], o: { mem: { c: ['last → ?', 'lastName = null', 'warning in the build log'], hl: [1] } }, note: '@Mapper(unmappedTargetPolicy = ReportingPolicy.ERROR)', m: ['out', 'a name differs', 'null'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'By hand, MapStruct, or ModelMapper',
      p: ['By hand: best up to a few dozen DTOs, or if the shapes differ greatly. MapStruct: pays off with many similar types with many fields, and for updating existing objects. Libraries that map by **reflection at run time** (ModelMapper, BeanUtils.copyProperties) I would avoid: renaming a field breaks them silently, the IDE finds no usages, and they are slower.',
        'An important sign: if the MapStruct interface consists of more `expression` and `qualifiedByName` than ordinary fields, it no longer saves anything; then write Java. Both can live side by side in a project; a uniform place for mappers is more important than a uniform tool.'],
      c: ['tip', 'Few fields or much logic: by hand. Many fields and little logic: MapStruct.'], on: ['map'], o: { mem: { c: ['by hand: clear', 'MapStruct: generated', 'ModelMapper: silent errors'], hl: [0, 1] } }, note: 'BeanUtils.copyProperties(a, b)   // renamed field → silently null', m: ['both', '3 ways', 'errors at build time'],
      table: [['', 'By hand', 'MapStruct', 'Reflection'], ['forgotten field', 'compiler error', 'error (with policy)', 'null'], ['speed', 'full', 'full', 'slower'], ['find usages', 'yes', 'yes', 'no'], ['additional tool', 'no', 'processor', 'library']] },
    { tag: 'CONCEPT', n: 'PATCH', h: 'Not mentioned is not the same as null',
      p: ['`PATCH /profile {"name":"Anna"}` should change the name and leave the phone number. `{"phone":null}` should **delete** it. If you read both into a record, `phone` is `null` in both cases, and the information is lost. You need three states: not mentioned, set to null, set to a value.',
        'The third program builds that with a sealed `Field<T>`. In practice: read into a `JsonNode` or a `Map` and ask `has("phone")`, or use `JsonNullable` from the OpenAPI tools. MapStruct’s `NullValuePropertyMappingStrategy.IGNORE` covers the simple case: null means “do not change”; deleting is then not possible, so document this. The alternative is called PUT: always send everything.'],
      c: ['key', 'PATCH needs three states per field: missing, null, value.'], on: ['client', 'map'], o: { mem: { c: ['{} → keep', '{"phone":null} → delete', '{"phone":"1"} → set'], hl: [0, 1, 2] } }, note: 'void patch(OrderPatch p, @MappingTarget Order order);', m: ['in', 'ProfilePatch', '3 states'], hub: [['rest', 'http-methods']] },
    { tag: 'CONCEPT', n: 'Which layer?', h: 'Map inside the transaction',
      p: ['Two schools. (1) The service returns **DTOs**: mapping takes place inside the transaction, lazy relations are still loadable, and no entity ever reaches the web layer. (2) The service returns domain objects and the controller maps: the service is more neutral, but everything needed must have been loaded before.',
        'For normal applications I recommend (1), with `spring.jpa.open-in-view=false`: then a forgotten relation is noticed at once as an exception and not as a hidden query. A command type going in (`PlaceOrder`) and a result type coming out, and the service can be used equally by REST, Kafka and a scheduled job. With hexagonal architecture there are three shapes: web DTO, domain, entity; worth it only with a real domain.'],
      c: ['tip', 'Map where the data is loaded; switch open-in-view off.'], on: ['map', 'ent'], f: [['ent', 'map', 'good', 'in the transaction']], o: { mem: { c: ['controller: DTO only', 'service: maps', 'repository: entity'], hl: [1] } }, note: 'spring.jpa.open-in-view=false', m: ['out', 'service', 'in the transaction'] },
    { tag: 'CONCEPT', n: 'Projections', h: 'The fastest mapping is none',
      p: ['For reading lists you can do without entities: `select new shop.CustomerRow(c.id, c.name, size(c.invoices)) from Customer c` gives records directly. Spring Data also does it with a record as the return type of a repository method. The database delivers three columns instead of thirty, and Hibernate does not have to manage anything.',
        'Entities are for **changing**: load, change, commit. Projections are for **showing**. This simple division solves most performance problems with lists, including the N+1 query when mapping relations. The details come in the modules about Spring Data and Hibernate.'],
      c: ['key', 'Change with entities, read with projections.'], on: ['ent', 'dto'], f: [['ent', 'dto', 'good', '3 columns']], o: { mem: { c: ['entity → mapper → DTO', 'query → DTO'], hl: [1] } }, note: 'List<CustomerRow> findAllBy();', m: ['out', 'projection', 'no mapper'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'DTO, entity, value object: and why?',
      p: ['“What is the difference?” An entity has an identity and a life; a value object (money, ISBN) is defined by its value and has rules; a DTO is a transport box without rules. “Where do you validate?” Form in the DTO (`@NotBlank`), business rules in the domain. “Do DTOs belong into a shared library for client and server?” Better not: it ties releases together; generate clients from OpenAPI.',
        '“Is that not a lot of boilerplate?” Yes, about one line per field, and in exchange the contract is visible in every code review. For an internal admin tool with three tables you may do without. It is a trade-off; those who can name the risk are allowed to take it.'],
      c: ['key', 'Entity: identity. Value object: rules. DTO: transport.'], on: ['client', 'dto', 'map', 'ent'], o: { mem: { c: ['Customer#7', 'Money(19.90, EUR)', 'CustomerView'], hl: [0, 1, 2] } }, note: 'entity ≠ value object ≠ DTO', m: ['interviewer', '3 terms', '1 reason each'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Requests and responses have types of their own, one per purpose, as records. The request type lists what may be set; everything else has no effect. The DTO knows the entity, never vice versa.',
        'Map by hand or with MapStruct plus `ReportingPolicy.ERROR`; in both cases a forgotten field is noticed at build time. Map in the service, inside the transaction. Lists come from projections, and PATCH distinguishes missing from null.'],
      c: ['key', 'A type per purpose, a place for mapping, an error for each forgotten field.'], on: ['client', 'dto', 'map', 'ent'], o: { mem: { c: ['record', 'from()', 'ERROR policy', 'projection'], hl: [0, 1, 2, 3] } }, note: 'entity → service maps → record → JSON', m: ['both', 'records', 'contract'],
      table: [['Situation', 'Choice'], ['create', 'CreateX without an id'], ['details', 'XView'], ['list', 'XRow from a projection'], ['partial change', 'XPatch with three states'], ['many equal fields', 'MapStruct'], ['much logic', 'by hand']] },
  ],
  code: { title: 'JAVA', name: 'CustomerDtos.java', lib: 'Jackson 3.1 (Spring Boot 4.2)', src: `import java.math.BigDecimal;
import java.util.*;
import tools.jackson.databind.json.JsonMapper;

class Customer {                                  // the entity: changes with the database
  Long id;
  String name, email, passwordHash;
  String role = "USER";
  final List<Invoice> invoices = new ArrayList<>();
}

class Invoice {
  Long id;
  BigDecimal net;
  Customer customer;
  Invoice(long id, String net, Customer customer) { this.id = id; this.net = new BigDecimal(net); this.customer = customer; }
}

record CreateCustomer(String name, String email, String password) {          // what a client may send
  Customer toEntity() {
    var c = new Customer();
    c.name = name.strip();
    c.email = email.toLowerCase(Locale.ROOT);
    c.passwordHash = "hash(" + password.length() + ")";
    return c;
  }
}

record CustomerView(long id, String name, List<InvoiceRow> invoices) {       // what a client gets to see
  record InvoiceRow(long id, BigDecimal net) { }
  static CustomerView from(Customer c) {
    return new CustomerView(c.id, c.name, c.invoices.stream().map(i -> new InvoiceRow(i.id, i.net)).toList());
  }
}

record CustomerRow(long id, String name, int invoiceCount) {                 // a list needs less
  static CustomerRow from(Customer c) { return new CustomerRow(c.id, c.name, c.invoices.size()); }
}

public class Main {
  public static void main(String[] args) {
    var json = JsonMapper.builder().build();
    String attack = "{\\"name\\":\\" Ann \\",\\"email\\":\\"Ann@X.de\\",\\"password\\":\\"geheim\\",\\"role\\":\\"ADMIN\\",\\"id\\":1}";
    Customer c = json.readValue(attack, CreateCustomer.class).toEntity();
    c.id = 7L;                                                                // the database does that
    System.out.println(c.name + "|" + c.email + "|" + c.role + "|" + c.id);

    c.invoices.add(new Invoice(100, "19.90", c));
    c.invoices.add(new Invoice(101, "5.00", c));
    System.out.println(json.writeValueAsString(CustomerView.from(c)));
    System.out.println(json.writeValueAsString(List.of(CustomerRow.from(c))));

    var view = CustomerView.from(c);
    c.name = "Changed";
    System.out.println(view.name() + ", the DTO is a snapshot");
  }
}`, out: `Ann|ann@x.de|USER|7
{"id":7,"name":"Ann","invoices":[{"id":100,"net":19.90},{"id":101,"net":5.00}]}
[{"id":7,"name":"Ann","invoiceCount":2}]
Ann, the DTO is a snapshot` },
  codes: [
    { title: 'JAVA', name: 'OrderMapper.java', lib: 'MapStruct 1.6', note: 'Flattening, renaming, converting and patching; the implementation is generated.', src: `import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import org.mapstruct.*;
import org.mapstruct.factory.Mappers;

class Address { private String city; public Address(String c) { city = c; } public String getCity() { return city; } }

class Order {
  private Long id; private BigDecimal total; private LocalDate placed; private Address address; private String note = "old note";
  private List<Item> items = new ArrayList<>();
  public Long getId() { return id; }                    public void setId(Long v) { id = v; }
  public BigDecimal getTotal() { return total; }        public void setTotal(BigDecimal v) { total = v; }
  public LocalDate getPlaced() { return placed; }       public void setPlaced(LocalDate v) { placed = v; }
  public Address getAddress() { return address; }       public void setAddress(Address v) { address = v; }
  public String getNote() { return note; }              public void setNote(String v) { note = v; }
  public List<Item> getItems() { return items; }        public void setItems(List<Item> v) { items = v; }
}

class Item {
  private final String sku; private final int quantity;
  public Item(String sku, int quantity) { this.sku = sku; this.quantity = quantity; }
  public String getSku() { return sku; }                public int getQuantity() { return quantity; }
}

record ItemDto(String sku, int qty) { }
record OrderDto(Long id, String total, String placed, String city, List<ItemDto> items) { }
record OrderPatch(BigDecimal total, String note) { }

@Mapper(unmappedTargetPolicy = ReportingPolicy.ERROR)                 // a forgotten field stops the build
interface OrderMapper {
  OrderMapper INSTANCE = Mappers.getMapper(OrderMapper.class);

  @Mapping(target = "city", source = "address.city")                  // flatten
  @Mapping(target = "placed", dateFormat = "dd.MM.yyyy")
  @Mapping(target = "total", expression = "java(order.getTotal().setScale(2) + \\" EUR\\")")
  OrderDto toDto(Order order);

  @Mapping(target = "qty", source = "quantity")                       // another name; used for the list too
  ItemDto toDto(Item item);

  @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE, ignoreByDefault = true)
  @Mapping(target = "total")
  @Mapping(target = "note")
  void patch(OrderPatch patch, @MappingTarget Order order);           // only what was given
}

public class Main {
  public static void main(String[] args) {
    var order = new Order();
    order.setId(7L);
    order.setTotal(new BigDecimal("19.9"));
    order.setPlaced(LocalDate.of(2026, 12, 24));
    order.setAddress(new Address("Bonn"));
    order.setItems(List.of(new Item("A1", 2), new Item("B2", 1)));

    OrderMapper mapper = OrderMapper.INSTANCE;
    System.out.println(mapper.toDto(order));
    order.setAddress(null);
    System.out.println(mapper.toDto(order).city());                   // nested null is checked
    mapper.patch(new OrderPatch(new BigDecimal("25"), null), order);
    System.out.println(order.getTotal() + ", " + order.getNote());
    System.out.println(mapper.getClass().getSimpleName() + " " + (mapper.toDto((Order) null) == null));
  }
}`, out: `OrderDto[id=7, total=19.90 EUR, placed=24.12.2026, city=Bonn, items=[ItemDto[sku=A1, qty=2], ItemDto[sku=B2, qty=1]]]
null
25, old note
OrderMapperImpl true` },
    { title: 'JAVA', name: 'Patch.java', note: 'Three states per field in plain Java.', src: `import java.util.*;

class Profile {
  String name = "Ann", phone = "0228", newsletter = "weekly";
  public String toString() { return name + ", " + phone + ", " + newsletter; }
}

/** Three states: not mentioned, set to null, set to a value. */
sealed interface Field<T> {
  record Absent<T>() implements Field<T> { }
  record Given<T>(T value) implements Field<T> { }

  static <T> Field<T> of(Map<String, T> json, String name) {
    return json.containsKey(name) ? new Given<>(json.get(name)) : new Absent<>();
  }
  default T orKeep(T old) { return switch (this) { case Absent<T> a -> old; case Given<T> g -> g.value(); }; }
}

record ProfilePatch(Field<String> name, Field<String> phone) {
  static ProfilePatch from(Map<String, String> json) {
    return new ProfilePatch(Field.of(json, "name"), Field.of(json, "phone"));
  }
  void applyTo(Profile p) {
    p.name = Objects.requireNonNull(name.orKeep(p.name), "name cannot be deleted");
    p.phone = phone.orKeep(p.phone);
  }
}

public class Main {
  public static void main(String[] args) {
    var p = new Profile();
    ProfilePatch.from(Map.of("name", "Anna")).applyTo(p);
    System.out.println(p);

    Map<String, String> remove = new HashMap<>();
    remove.put("phone", null);                              // {"phone": null}
    ProfilePatch.from(remove).applyTo(p);
    System.out.println(p);

    Map<String, String> wrong = new HashMap<>();
    wrong.put("name", null);
    try { ProfilePatch.from(wrong).applyTo(p); }
    catch (NullPointerException e) { System.out.println(e.getMessage()); }
    System.out.println(p);
  }
}`, out: `Anna, 0228, weekly
Anna, null, weekly
name cannot be deleted
Anna, null, weekly` },
  ],
  quiz: [
    ['What is mass assignment?', ['Many inserts at once', 'A client sets fields that were not intended, because the request is bound to the entity', 'A slow mapper', 'A large JSON'], 1, 'A request DTO with only the permitted fields closes the hole.'],
    ['MapStruct finds no source for `lastName`. What happens by default?', ['The build breaks', 'An exception at run time', 'The field is left out of the JSON', 'A warning, and the value is null'], 3, 'Therefore set unmappedTargetPolicy = ERROR.'],
    ['`PATCH {"phone": null}` and `PATCH {}` are read into a record. Why is this a problem?', ['In both cases phone is null: “delete” and “do not touch” cannot be told apart', 'Jackson throws', 'PATCH has no body', 'null is not allowed in JSON'], 0, 'You need a third state: not mentioned.'],
  ],
  cheat: ['Entity changes with the database, DTO with the contract.', 'One record per purpose: Create, View, Row, Patch.', 'Never @RequestBody Entity: role, id.', 'DTO knows entity, not the reverse.', 'MapStruct: generated, unmappedTargetPolicy = ERROR.', 'No reflection mappers.', 'PATCH: missing ≠ null.', 'Map in the service; lists by projection.'],
}),

'validation': lesson({
  min: 24,
  learn: ['Declare rules on records and have them checked', 'Tell @Valid and @Validated apart', 'Validate nested objects and lists', 'Write your own and cross-field constraints', 'Validate parameters and service methods', 'Separate form checks from business rules'],
  met: ['Input', 'Rule', 'Result'],
  boxes: [['req', 'Request', 'globe', 'anything can arrive'], ['dto', 'DTO with rules', 'doc', '@NotBlank, @Min …'], ['val', 'Validator', 'shield', 'Hibernate Validator'], ['svc', 'Service', 'gear', 'business rules']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'VIOLATIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The JSON is valid. The content is nonsense',
      p: ['`{"from":"2026-07-05","to":"2026-07-01","beds":-3,"guests":[]}` is flawless JSON. Jackson makes a `Booking` of it, and the types are right. But departure is before arrival, minus three beds are wanted, and nobody is travelling. Between “readable” and “sensible” there is a step of its own, and it must take place **before** your business code.',
        'You can write it as twenty `if` statements at the beginning of each method. Or you **declare** the rules where the data is: `@Min(1) int beds`. The standard is called Jakarta Validation (formerly Bean Validation), the implementation Hibernate Validator; it has nothing to do with the database. In Boot: `spring-boot-starter-validation`.'],
      c: ['key', 'Type check: Jackson. Form check: validation. Sense: service.'], on: ['req', 'dto'], f: [['req', 'dto', 'good', 'JSON'], ['dto', 'val', 'good', 'check'], ['val', 'svc', 'good', 'only valid ones']], o: { mem: { c: ['beds = -3', 'to < from', 'guests = []'], hl: [0, 1, 2] } }, note: 'record Booking(@NotNull LocalDate from, @Min(1) @Max(6) int beds, …)', m: ['readable', 'is it sensible?', '400'] },
    { tag: 'CONCEPT', n: 'Switching on', h: 'Annotations alone do nothing',
      p: ['`@NotBlank` is only a note on the record. What checks is the `Validator`, and it is started in the controller by **`@Valid`** before the parameter: `book(@Valid @RequestBody Booking b)`. If you forget it, nonsense goes through without a warning. This is the most frequent error of all, and no compiler finds it; a test with an invalid request does.',
        'If there are violations, your method is **not called**. Spring throws `MethodArgumentNotValidException` and answers 400. The exception contains **all** errors at once, with field, message and rejected value. That is an advantage over `if` chains, which stop at the first mistake and make the customer correct the form five times.'],
      c: ['warn', 'Without @Valid on the parameter nothing is checked.'], on: ['dto', 'val'], o: { mem: { c: ['@Valid → check → 400', 'no @Valid → straight through'], hl: [1] } }, note: 'String book(@Valid @RequestBody Booking b)', m: ['Booking', '@Valid', 'all errors at once'] },
    { tag: 'CONCEPT', n: 'The basic stock', h: 'Null, empty, blank: three annotations',
      p: ['For texts: `@NotNull` refuses only `null`, `@NotEmpty` also `""`, `@NotBlank` also `"   "`. For names you nearly always want `@NotBlank`. For numbers `@Min`, `@Max`, `@Positive`, `@DecimalMax`, `@Digits`; for times `@Past`, `@FutureOrPresent`; for texts and lists `@Size`; in addition `@Email` and `@Pattern`.',
        'The important rule: **`null` is valid** for all annotations except the NotXxx family. `@Email String mail` permits a missing address, `@Min(1) Integer n` a missing number. This allows combining: optional but, if present, correct. Compulsory **and** correct needs both. And `@Email` is generous: `a@b` is accepted. Whether an address exists is only shown by a mail.'],
      c: ['key', 'null is valid unless a NotXxx says otherwise.'], on: ['dto', 'val'], o: { mem: { c: ['@NotNull: null ✗', '@NotEmpty: "" ✗', '@NotBlank: "  " ✗'], hl: [2] } }, note: '@NotBlank @Size(max = 80) String name', m: ['null', '@Size, @Email, @Min', 'valid!'],
      table: [['Value', '@NotNull', '@NotEmpty', '@NotBlank'], ['null', '✗', '✗', '✗'], ['""', '✓', '✗', '✗'], ['"  "', '✓', '✓', '✗'], ['"a"', '✓', '✓', '✓']] },
    { tag: 'CONCEPT', n: 'Into the depth', h: '@Valid again, for nested objects',
      p: ['A `Booking` contains a list of `Guest`, and `Guest` has rules of its own. They are **only** checked if you pass the order on: `List<@Valid Guest> guests`, or `@Valid Address address`. Without it the validator stops at the border, and a guest without a name gets through.',
        'The path in the error says exactly where: `guests[0].email`. A front end can thus mark the right input field. The annotations also work on the **elements**: `List<@NotBlank String> tags`, `Map<@Size(max = 20) String, @Positive Integer>`. And `@NotEmpty` on the list itself is another rule: there must be at least one.'],
      c: ['warn', 'Nested rules sleep until @Valid stands in front of them.'], on: ['dto', 'val'], o: { mem: { c: ['guests[0].name', 'guests[0].email', 'tags[1]'], hl: [0, 1] } }, note: '@NotEmpty List<@Valid Guest> guests', m: ['guests[0]', 'cascade with @Valid', 'exact path'] },
    { tag: 'CONCEPT', n: 'Own rule', h: 'An annotation and a class',
      p: ['If `@Pattern` no longer suffices, you write a constraint: an annotation with `@Constraint(validatedBy = …)` and the three compulsory attributes `message`, `groups`, `payload`, plus a class `ConstraintValidator<Annotation, Type>` with `isValid`. Convention: **`null` gives `true`**, since compulsory is the business of `@NotNull`.',
        'In Spring the validators are created by the container: you can inject beans through the constructor. This tempts people to check `emailIsFree` there with a database query. Better not: the check is outside the transaction, can be overtaken by a second request, and makes validating slow. Uniqueness is the job of the unique index, with 409.'],
      c: ['tip', 'For a few rules @Pattern or a value type with a check in its constructor is sufficient.'], on: ['val'], o: { mem: { c: ['@Iban', 'IbanValidator.isValid', 'null → true'], hl: [1, 2] } }, note: 'class IbanValidator implements ConstraintValidator<Iban, String>', m: ['text', '@Iban', 'reusable'] },
    { tag: 'CODE', n: 'Two fields', h: 'Departure after arrival',
      p: ['A rule over two fields cannot stand on one field. Two ways. Long form: a constraint on the **type**, `@DateOrder record Booking(…)`, whose validator sees the whole object. In the first program it also attaches the error to the field `to`, with `addPropertyNode("to")`; otherwise it would belong to no field, would only be in `getGlobalErrors()`, and the front end would not know where to show it.',
        'Short form: a method in the record, `@AssertTrue(message = "…") boolean isOrdered() { return to.isAfter(from); }`. Do not forget `null`: the rules are evaluated in no fixed order, so `from` may be `null` although it carries `@NotNull`. Whoever does not reckon with that produces a 500 from a validator.'],
      c: ['warn', 'In a cross-field rule each field may still be null.'], on: ['dto', 'val'], o: { mem: { c: ['from=07-05', 'to=07-01', '→ to: must not be before the arrival'], hl: [2] } }, note: '@AssertTrue(message = "end before start") boolean isOrdered()', m: ['from + to', '@DateOrder', 'error on “to”'] },
    { tag: 'CONCEPT', n: '@Validated', h: 'Spring’s variant: groups and proxies',
      p: ['`@Valid` comes from the Jakarta standard, `@Validated` from Spring. At a controller parameter both do the same, with one difference: `@Validated` can name **groups**. `@Null(groups = OnCreate.class) @NotNull(groups = OnUpdate.class) Long id`: forbidden when creating, compulsory when updating. The controller chooses: `@Validated(OnCreate.class)`.',
        'Trap: rules **without** a group belong to `Default` and are not checked if you only name `OnCreate`, unless `OnCreate extends Default`, as in the second program. Honestly: groups are hard to read. Two records, `CreateArticle` and `UpdateArticle`, say the same thing more clearly. The second meaning of `@Validated` is on the class: it switches on method validation for beans.'],
      c: ['key', '@Valid cascades. @Validated knows groups and works on classes.'], on: ['val'], o: { mem: { c: ['OnCreate: id null', 'OnUpdate: id present', 'Default: title'], hl: [0, 1] } }, note: 'interface OnCreate extends Default { }', m: ['ArticleForm', 'group', 'or better two records'],
      table: [['', '@Valid', '@Validated'], ['origin', 'Jakarta', 'Spring'], ['cascade to fields', 'yes', 'no'], ['groups', 'no', 'yes'], ['on a class', 'no', 'method validation']] },
    { tag: 'CONCEPT', n: 'Parameters', h: '@Min directly on the page number', v: 'Spring 6.1',
      p: ['`list(@RequestParam @Min(0) int page, @RequestParam @Size(max = 50) String q)`: since Spring Framework 6.1 controllers check this **without** `@Validated` on the class. If it fails, **`HandlerMethodValidationException`** is thrown, also 400. Before that you needed `@Validated` on the controller and got a `ConstraintViolationException`, which without a handler became a 500.',
        'So there are **two** exceptions for “invalid”: `MethodArgumentNotValidException` for an object with `@Valid`, and `HandlerMethodValidationException` as soon as a constraint stands directly on any parameter, also with `@RequestBody List<@Valid In>`. Your error handling has to know both. Remove an old `@Validated` from the controller class, since it switches on the old way.'],
      c: ['warn', 'Two exceptions: MethodArgumentNotValid… and HandlerMethodValidation….'], on: ['req', 'val'], o: { mem: { c: ['page=-1 → 400', 'q too long → 400', 'HandlerMethodValidationException'], hl: [2] } }, note: 'GET /articles?page=-1 → 400', m: ['page=-1', '@Min(0)', '400'] },
    { tag: 'CONCEPT', n: 'Services', h: 'The same rules, one layer deeper',
      p: ['`@Validated` on a `@Service` class, constraints on parameters and return values: `@Positive int discounted(@NotNull String sku, @Max(90) int percent)`. A proxy checks before and after the call and throws `ConstraintViolationException`. This makes sense for services that are called from several directions: REST, Kafka, scheduled jobs.',
        'It is a **proxy**, with the well-known limits: calls within the same class (`this.…`) are not checked. And think about who is to blame: if a value that violates the rules arrives at the service, that is often a **programming error** and deserves a 500 rather than a 400. For simple preconditions, `Objects.requireNonNull` or a check in the constructor of a value type is more direct.'],
      c: ['tip', 'Self-calls bypass the proxy, as with @Transactional.'], on: ['val', 'svc'], f: [['val', 'svc', 'good', 'proxy']], o: { mem: { c: ['before: parameters', 'after: return value', 'this.x(): nothing'], hl: [2] } }, note: 'discounted.<return value>: must be greater than 0', m: ['percent=95', '@Max(90)', 'ConstraintViolationException'] },
    { tag: 'CASE', n: 'Messages', h: 'Texts for people, in their language',
      p: ['`message = "{booking.beds.max}"` refers to `ValidationMessages.properties` (or, in Boot, to your `messages.properties`), in several languages; the language comes from `Accept-Language`. Attributes of the annotation can be inserted: `{min}`, `{max}`. The **rejected value** can also be included with `${validatedValue}`; be careful with this, since passwords then end up in responses and logs.',
        'For programs texts are unsuitable. A client that reacts needs a **code**: `{"field":"beds","code":"Max","message":"…"}`. Spring supplies it in `FieldError.getCode()`. Never build `message` from user input at run time: the template is interpreted, and this was a real security hole with expressions.'],
      c: ['warn', 'Never put user input into a message template.'], on: ['val', 'req'], o: { mem: { c: ['field: beds', 'code: Max', 'message: at most 6'], hl: [1] } }, note: '@Max(value = 6, message = "at most {value} beds")', m: ['beds=9', 'code + text', 'for program and person'], hub: [['rest', 'error-format']] },
    { tag: 'TRADE-OFF', n: 'Where is the limit?', h: 'Form in the DTO, rules in the domain',
      p: ['Into the DTO belongs what can be decided by looking **only at the request**: present, format, length, range, order of two dates. Not into it: is the room free? May this customer order on account? Is the voucher still valid? For that you need state, and it must be checked **in the transaction** that changes it.',
        'Also ask whether the rule always applies. “Amount must be positive” is a truth about money and belongs into the type `Money`, whose constructor refuses nonsense. Then it applies to Kafka messages and tests as well. The DTO check is then a convenience: it collects all errors and gives friendly texts. Duplicated? A little. Different tasks.'],
      c: ['key', 'Decidable from the request alone → DTO. Needs state → service.'], on: ['dto', 'svc'], f: [['dto', 'svc', 'good', 'well-formed']], o: { mem: { c: ['beds 1 to 6 → DTO', 'room free? → service', 'amount > 0 → Money'], hl: [0, 1, 2] } }, note: 'new Money(-5, EUR) → IllegalArgumentException', m: ['rule', 'needs state?', '400 or 409'], hub: [['rest', 'validation']] },
    { tag: 'CODE', n: 'Build your own', h: 'A validator in thirty lines',
      p: ['The third program builds the mechanism: run through the record components, read the annotations, fetch the value, evaluate the rule, collect the error with its path, and at `@Deep` descend into the list. It prints `guests[1].age`, exactly in the format that Spring delivers.',
        'You see two things in it. First, why `null` is “valid” with `@Range`: every annotation checks only its own matter, so errors do not appear twice. Second, why nested objects need an instruction: without it the validator would run through the whole object graph, with relations and cycles. Hibernate Validator does the same, with a cache for the metadata.'],
      c: ['tip', 'Reflection once, then a cached plan: that is how the real one works too.'], on: ['dto', 'val'], o: { mem: { c: ['components', 'annotation?', 'value', 'path + message'], hl: [1, 3] } }, note: 'check(name + "[" + i + "].", child, errors)', m: ['Booking', 'MiniValidator', 'guests[1].name'] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: '@Valid or @Validated, and what else?',
      p: ['“Difference?” The table from step seven. “Why does nothing happen although @NotNull is there?” Four suspects: `@Valid` is missing; the starter is missing on the classpath; the nested object has no `@Valid`; the annotation comes from a wrong package. “Can you access the errors in the controller?” Yes: a `BindingResult` **directly after** the parameter; then no exception is thrown, and you are responsible.',
        '“And the validation in the front end?” It serves comfort. Every request can be sent past it with curl, so the server checks everything again. “At the entity too?” Hibernate also checks constraints there when saving; that is a good last line of defence, but the error comes late, at flush, and as an exception that looks like a 500.'],
      c: ['key', 'The front end checks for comfort, the server for safety.'], on: ['req', 'val'], o: { mem: { c: ['@Valid missing?', 'starter missing?', 'nested?', 'package?'], hl: [0, 1, 2, 3] } }, note: 'book(@Valid @RequestBody Booking b, BindingResult errors)', m: ['interviewer', '4 suspects', 'in this order'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Rules stand on the record, `@Valid` switches them on, and once more for each nested object. `null` is valid, except with the NotXxx family. All errors come together, with a path.',
        'Constraints on parameters work without further effort since 6.1 and throw a different exception. Rules that need state belong in the service, uniqueness in the database. And each endpoint with a body gets one test with an invalid request; that is the only proof that `@Valid` is there.'],
      c: ['key', 'Declare, switch on, descend, test.'], on: ['req', 'dto', 'val', 'svc'], o: { mem: { c: ['@NotBlank', '@Valid', 'List<@Valid X>', '400'], hl: [0, 1, 2, 3] } }, note: '@Valid @RequestBody → 400 with all errors', m: ['every body', '@Valid', '1 negative test'],
      table: [['I want …', 'So'], ['text compulsory', '@NotBlank'], ['optional but correct', '@Email without @NotNull'], ['elements of a list', 'List<@Valid X>'], ['two fields', 'type constraint or @AssertTrue'], ['page ≥ 0', '@RequestParam @Min(0)'], ['check at the service', '@Validated on the class'], ['free or sold out', 'service, 409']] },
  ],
  code: { title: 'JAVA', name: 'BookingValidation.java', lib: 'Spring MVC 7.1 with Hibernate Validator 9 (spring-boot-starter-validation)', src: `import java.lang.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@Target(ElementType.TYPE)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = Main.DateOrderValidator.class)
@interface DateOrder {
  String message() default "must not be before the arrival";
  Class<?>[] groups() default {};
  Class<? extends Payload>[] payload() default {};
}

record Guest(@NotBlank String name, @Email String email) { }

@DateOrder
record Booking(@NotNull LocalDate from, @NotNull LocalDate to,
               @Min(1) @Max(6) int beds,
               @Positive @Digits(integer = 5, fraction = 2) BigDecimal price,
               @NotEmpty List<@Valid Guest> guests,                                       // @Valid goes into the depth
               @Pattern(regexp = "[A-Z]{2}[0-9]{4}") String voucher) { }                   // null is allowed

@RestController
class BookingController {
  @PostMapping("/bookings")
  String book(@Valid @RequestBody Booking b) { return "booked for " + b.guests().size(); }

  @ExceptionHandler
  @ResponseStatus(org.springframework.http.HttpStatus.BAD_REQUEST)
  Map<String, String> invalid(MethodArgumentNotValidException e) {
    var errors = new TreeMap<String, String>();
    e.getFieldErrors().forEach(f -> errors.merge(f.getField(), f.getDefaultMessage(), (a, b) -> a + "; " + b));
    return errors;
  }
}

public class Main {
  public static class DateOrderValidator implements ConstraintValidator<DateOrder, Booking> {
    public boolean isValid(Booking b, ConstraintValidatorContext context) {
      if (b.from() == null || b.to() == null || b.to().isAfter(b.from())) return true;      // null is the business of @NotNull
      context.disableDefaultConstraintViolation();
      context.buildConstraintViolationWithTemplate(context.getDefaultConstraintMessageTemplate())
          .addPropertyNode("to").addConstraintViolation();                                  // attach it to a field
      return false;
    }
  }

  public static void main(String[] args) throws Exception {
    Locale.setDefault(Locale.ENGLISH);
    var mvc = MockMvcBuilders.standaloneSetup(new BookingController()).build();
    for (String json : new String[] {
        "{'from':'2026-07-01','to':'2026-07-05','beds':2,'price':199.90,'guests':[{'name':'Ann','email':'ann@x.de'}]}",
        "{'from':'2026-07-05','to':'2026-07-01','beds':2,'guests':[{'name':'Ann'}]}",
        "{'from':null,'to':'2026-07-01','beds':9,'price':0.001,'guests':[{'name':' ','email':'x'}],'voucher':'ab1'}",
        "{'from':'2026-07-01','to':'2026-07-05','beds':1,'guests':[]}"}) {
      var r = mvc.perform(post("/bookings").contentType("application/json").content(json.replace('\\'', '"'))).andReturn().getResponse();
      System.out.println(r.getStatus() + " " + r.getContentAsString());
    }
  }
}`, out: `200 booked for 1
400 {"to":"must not be before the arrival"}
400 {"beds":"must be less than or equal to 6","from":"must not be null","guests[0].email":"must be a well-formed email address","guests[0].name":"must not be blank","price":"numeric value out of bounds (<5 digits>.<2 digits> expected)","voucher":"must match \\"[A-Z]{2}[0-9]{4}\\""}
400 {"guests":"must not be empty"}` },
  codes: [
    { title: 'JAVA', name: 'GroupsAndMethods.java', lib: 'Spring MVC 7.1 with Hibernate Validator 9', note: 'Groups, parameters, and a service behind a validation proxy.', src: `import java.util.*;
import jakarta.validation.*;
import jakarta.validation.constraints.*;
import jakarta.validation.groups.Default;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.beanvalidation.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.aop.framework.ProxyFactory;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

interface OnCreate extends Default { }
interface OnUpdate extends Default { }

record ArticleForm(@Null(groups = OnCreate.class) @NotNull(groups = OnUpdate.class) Long id, @NotBlank String title) { }

@RestController
class ArticleController {
  @PostMapping("/articles") String create(@Validated(OnCreate.class) @RequestBody ArticleForm f) { return "created"; }
  @PutMapping("/articles") String update(@Validated(OnUpdate.class) @RequestBody ArticleForm f) { return "updated"; }
  @GetMapping("/articles") String list(@RequestParam @Min(0) int page, @RequestParam @Size(max = 3) String q) { return "page " + page; }
}

@Validated
class PriceService {                                     // method validation through a proxy
  @Positive
  public int discounted(@NotNull String sku, @Max(90) int percent) { return 50 - percent; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    Locale.setDefault(Locale.ENGLISH);
    var mvc = MockMvcBuilders.standaloneSetup(new ArticleController()).build();
    for (var call : List.of(
        post("/articles").content("{\\"title\\":\\"a\\"}"), post("/articles").content("{\\"id\\":1,\\"title\\":\\"a\\"}"),
        put("/articles").content("{\\"title\\":\\"a\\"}"), put("/articles").content("{\\"id\\":1,\\"title\\":\\"\\"}"),
        get("/articles?page=0&q=abc"), get("/articles?page=-1&q=abcd"))) {
      var r = mvc.perform(call.contentType("application/json")).andReturn();
      System.out.println(r.getRequest().getMethod() + " " + r.getResponse().getStatus() + " "
          + (r.getResolvedException() == null ? r.getResponse().getContentAsString() : r.getResolvedException().getClass().getSimpleName()));
    }

    try (ValidatorFactory factory = Validation.buildDefaultValidatorFactory()) {
      var proxy = new ProxyFactory(new PriceService());
      proxy.addAdvice(new MethodValidationInterceptor(factory.getValidator()));
      var service = (PriceService) proxy.getProxy();
      System.out.println(service.discounted("A1", 20));
      for (int percent : new int[] {95, 60}) {
        try { service.discounted(null, percent); }
        catch (ConstraintViolationException e) {
          System.out.println(new TreeSet<>(e.getConstraintViolations().stream().map(v -> v.getPropertyPath() + " " + v.getMessage()).toList()));
        }
      }
      try { service.discounted("A1", 60); }
      catch (ConstraintViolationException e) { System.out.println(e.getMessage()); }
    }
  }
}`, out: `POST 200 created
POST 400 MethodArgumentNotValidException
PUT 400 MethodArgumentNotValidException
PUT 400 MethodArgumentNotValidException
GET 200 page 0
GET 400 HandlerMethodValidationException
30
[discounted.percent must be less than or equal to 90, discounted.sku must not be null]
[discounted.sku must not be null]
discounted.<return value>: must be greater than 0` },
    { title: 'JAVA', name: 'MiniValidator.java', note: 'Annotations, reflection and paths in plain Java.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.RECORD_COMPONENT) @interface Required { }
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.RECORD_COMPONENT) @interface Range { int min(); int max(); }
@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.RECORD_COMPONENT) @interface Deep { }

record Guest(@Required String name, @Range(min = 0, max = 120) int age) { }
record Booking(@Required String room, @Range(min = 1, max = 6) int beds, @Required @Deep List<Guest> guests) { }

class MiniValidator {
  static Map<String, String> validate(Record r) {
    var errors = new TreeMap<String, String>();
    check("", r, errors);
    return errors;
  }

  private static void check(String path, Record r, Map<String, String> errors) {
    for (RecordComponent c : r.getClass().getRecordComponents()) {
      String name = path + c.getName();
      Object value;
      try {
        Method accessor = c.getAccessor();
        accessor.setAccessible(true);
        value = accessor.invoke(r);
      } catch (ReflectiveOperationException e) { throw new IllegalStateException(e); }

      if (c.isAnnotationPresent(Required.class) && (value == null || value instanceof String s && s.isBlank()))
        errors.put(name, "is required");
      Range range = c.getAnnotation(Range.class);
      if (range != null && value instanceof Integer n && (n < range.min() || n > range.max()))
        errors.put(name, "must be between " + range.min() + " and " + range.max());
      if (c.isAnnotationPresent(Deep.class) && value instanceof List<?> list)
        for (int i = 0; i < list.size(); i++)
          if (list.get(i) instanceof Record child) check(name + "[" + i + "].", child, errors);
    }
  }
}

public class Main {
  public static void main(String[] args) {
    System.out.println(MiniValidator.validate(new Booking("12", 2, List.of(new Guest("Ann", 30)))));
    System.out.println(MiniValidator.validate(new Booking(" ", 9, List.of(new Guest("Ann", 30), new Guest(null, 130)))));
    System.out.println(MiniValidator.validate(new Booking("12", 1, null)));
  }
}`, out: `{}
{beds=must be between 1 and 6, guests[1].age=must be between 0 and 120, guests[1].name=is required, room=is required}
{guests=is required}` },
  ],
  quiz: [
    ['The DTO has `@NotBlank String name`, yet an empty name gets through. The most likely reason?', ['@Valid is missing on the parameter', 'Jackson removes annotations', '@NotBlank only works on entities', 'The name is too short'], 0, 'Annotations alone do nothing.'],
    ['`@Email String mail` and `mail` is `null`. Valid?', ['No', 'Only with @Validated', 'Yes: null is the business of @NotNull', 'Exception'], 2, 'This makes “optional, but if present correct” possible.'],
    ['Where does “the room must still be free” belong?', ['In a ConstraintValidator', 'In the service, inside the transaction', 'In the front end', 'In a @Pattern'], 1, 'It depends on state that may change at any time.'],
  ],
  cheat: ['@Valid on the parameter, otherwise nothing happens.', '@NotNull < @NotEmpty < @NotBlank.', 'null is valid for all others.', 'Nested: @Valid again, List<@Valid X>.', 'Two fields: constraint on the type or @AssertTrue; mind null.', 'MethodArgumentNotValidException and HandlerMethodValidationException.', '@Validated: groups, method validation by proxy.', 'State-dependent rules: service + database, 409.'],
}),

'error-handling': lesson({
  min: 23,
  learn: ['Handle errors in one place instead of in every method', 'Answer in the standard format problem+json', 'Predict which handler is chosen', 'Never reveal internals, yet find every error again', 'Know which errors the advice does not see', 'Test and document the error contract'],
  met: ['Exception', 'Handler', 'Answer'],
  boxes: [['svc', 'Service', 'gear', 'throws domain exceptions'], ['disp', 'DispatcherServlet', 'route', 'asks the resolvers'], ['adv', '@RestControllerAdvice', 'shield', 'one place'], ['client', 'Client', 'globe', 'problem+json']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PROBLEM', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Seven controllers, nine error formats',
      p: ['One endpoint answers `{"error":"not found"}`, the next `{"message":"…","code":17}`, the third sends HTML, the fourth a complete stack trace with table names. In every method there is the same `try … catch`, and each developer returns something different. The front end has a function `guessErrorMessage(response)`, and nobody dares to touch it.',
        'Errors are part of the contract like the good case. They need **one format**, **one place** where they arise, and one rule as to what goes outside. Spring supplies all three: `@RestControllerAdvice`, `@ExceptionHandler` and `ProblemDetail`. A controller then contains no `catch` at all any more.'],
      c: ['key', 'One format, one place, nothing internal to the outside.'], on: ['svc', 'client'], f: [['svc', 'disp', 'bad', 'exception'], ['disp', 'adv', 'good', 'who handles it?'], ['adv', 'client', 'good', 'problem+json']], o: { mem: { c: ['{"error":…}', '{"message":…}', '<html>…', 'stack trace'], hl: [3] } }, note: 'try { … } catch (Exception e) { return … }   in 40 methods ✗', m: ['anything', '?', 'nine formats'] },
    { tag: 'CONCEPT', n: 'problem+json', h: 'RFC 9457: the standard for errors', v: 'Spring 6',
      p: ['`application/problem+json` has five standard fields. **type**: a URI that names the kind of problem, stable, intended for programs. **title**: a short name of this kind. **status**: the number once again. **detail**: what happened in **this** case, for people. **instance**: a URI for this one occurrence. Further fields are allowed: `orderId`, `errors`, `errorId`.',
        'In Spring the class is called `ProblemDetail`; return it from a handler, and the status and the `Content-Type` are set. `setProperty("orderId", 7)` appears at the top level. The client branches on `type`, **not** on `detail` or `title`, since texts are translated and improved. If `type` is missing, it counts as `about:blank`: no more meaning than the status has.'],
      c: ['key', 'type for the program, detail for the person.'], on: ['adv', 'client'], f: [['adv', 'client', 'good', '404']], o: { mem: { c: ['type', 'title', 'status', 'detail', 'instance', '+ orderId'], hl: [0] } }, note: '{"type":"…/order-not-found","title":"Order not found","status":404,"detail":"Order 7 does not exist","orderId":7}', m: ['OrderNotFound', 'ProblemDetail', '404'], hub: [['rest', 'error-format']],
      table: [['Field', 'For whom', 'Changes?'], ['type', 'program', 'never'], ['title', 'developer', 'hardly'], ['status', 'infrastructure', 'never'], ['detail', 'person', 'per case'], ['own fields', 'program', 'contract']] },
    { tag: 'CONCEPT', n: 'The advice', h: 'Domain exception in, ProblemDetail out',
      p: ['The service throws `OrderNotFound(7)`; it knows no HTTP. In a class with `@RestControllerAdvice` stands `@ExceptionHandler ProblemDetail notFound(OrderNotFound e)`. The parameter type is sufficient, the class does not have to be repeated in the annotation. This holds for **all** controllers.',
        'Read the first program: one method per domain exception, each two lines long, and an auxiliary method for the common part. With many exceptions a common base class is worthwhile, `ShopException` with a code and a status category, or a sealed hierarchy. But do not write one handler per controller: then you have the nine formats again.'],
      c: ['tip', 'The exception carries data (id), not only text. Then the handler can fill fields.'], on: ['svc', 'adv'], f: [['svc', 'adv', 'good', 'OrderNotFound(7)']], o: { mem: { c: ['OrderNotFound → 404', 'AlreadyPaid → 409', 'Exception → 500'], hl: [0, 1] } }, note: '@ExceptionHandler ProblemDetail conflict(AlreadyPaid e) { … }', m: ['AlreadyPaid', 'conflict()', '409'] },
    { tag: 'CONCEPT', n: 'Spring’s own', h: 'ResponseEntityExceptionHandler',
      p: ['Broken JSON, wrong type, unknown method, missing parameter: Spring throws about twenty exceptions of its own. Without further effort they give the right status but an **empty** body or Boot’s format. If your advice extends `ResponseEntityExceptionHandler`, all of them become `problem+json`; look at the last three lines in the output.',
        'In Boot `spring.mvc.problemdetails.enabled=true` does the same without a class of your own (the default is `false`). For single cases you override a method: `handleMethodArgumentNotValid` adds the list of wrong fields in the program. Remember the second one: `handleHandlerMethodValidationException` for constraints on parameters.'],
      c: ['key', 'Extend ResponseEntityExceptionHandler, then 400, 404, 405 and 415 also look the same.'], on: ['disp', 'adv'], o: { mem: { c: ['broken JSON → 400', 'DELETE → 405', 'id=abc → 400', 'errors: [field, code]'], hl: [3] } }, note: 'class ApiErrors extends ResponseEntityExceptionHandler', m: ['MethodArgumentNotValid', 'override', '400 + errors[]'] },
    { tag: 'PROBLEM', n: 'Talkative errors', h: 'password=geheim in the response',
      p: ['`return ResponseEntity.status(500).body(e.getMessage())` is written quickly. The messages of foreign exceptions contain SQL, host names, file paths, class names, sometimes passwords. The second example in the program throws exactly such a one. For an attacker that is a free inventory; for customers it is unintelligible.',
        'So: for everything **unexpected** a fixed text and an **error id**. The id and the complete stack trace go into the log. The customer quotes `E-1001`, and you find the entry in seconds; with tracing you take the trace id for this. Only messages from **your own** domain exceptions, formulated for the outside, may be passed on.'],
      c: ['warn', 'Never pass e.getMessage() of an unknown exception to the outside.'], bad: ['client'], on: ['adv'], o: { mem: { c: ['outside: E-1001', 'log: E-1001 + stack trace'], hl: [0, 1] } }, note: 'log.error("{} unexpected", errorId, e)   →   {"status":500,"errorId":"E-1001"}', m: ['IllegalState…', 'unexpected()', '500 + id'] },
    { tag: 'THEORY', n: 'Who wins?', h: 'Near before far, inside before outside',
      p: ['First the **controller itself** is asked: an `@ExceptionHandler` in it applies only there and comes before every advice. Then the advices in the sequence of their `@Order`. **Within** one class the closest type wins: `FileNotFoundException` before `IOException` before `Exception`. If the exception itself does not fit, its **causes** are tried: a wrapped `FileNotFoundException` is found, provided the class has no handler for `Exception`, since that one already fits the wrapper.',
        'Now the trap: **between** advices the order decides, not the closeness. If an advice with `@ExceptionHandler(Exception.class)` stands in front, it swallows everything, and more precise handlers in later advices are never asked. The second program shows it as the last line. So put the catch-all last (`@Order(Ordered.LOWEST_PRECEDENCE)`), or keep everything in one class.'],
      c: ['warn', 'Closest type only applies within one class. Between advices, @Order counts.'], on: ['disp', 'adv'], bad: ['svc'], o: { mem: { c: ['1. controller', '2. advice by @Order', '3. closest type', '4. cause'], hl: [1] } }, note: 'missing → “missing: a.txt”   ·   with Greedy @Order(0) → “greedy”', m: ['FileNotFound…', 'closest', 'not the general one'] },
    { tag: 'CONCEPT', n: 'Not seen', h: 'What passes the advice by',
      p: ['The advice only works inside the `DispatcherServlet`. It does **not** see: exceptions in **filters**, hence also 401 and 403 from Spring Security (there you configure `AuthenticationEntryPoint` and `AccessDeniedHandler`); errors in `@Async` methods and scheduled jobs; and Tomcat’s own rejections, such as a malformed request line.',
        'For the remainder Boot has the `/error` page, with the familiar JSON `timestamp, status, error, path`. Its messages are hidden by default, and that should remain so. One more limit: if the response has **already begun**, when streaming for example, nobody can change the status any more; the connection just breaks off.'],
      c: ['key', 'Filters, security, async and committed responses: not a case for the advice.'], on: ['disp'], bad: ['adv'], o: { mem: { c: ['filter ✗', '401/403 ✗', '@Async ✗', 'committed ✗'], hl: [0, 1] } }, note: 'http.exceptionHandling(e -> e.authenticationEntryPoint(…))', m: ['filter exception', 'nobody', '/error'] },
    { tag: 'CONCEPT', n: 'Log level', h: 'What wakes you up?',
      p: ['A customer mistypes an id: 404. That is **everyday life** and at most `DEBUG` or `INFO`, without a stack trace. A `NullPointerException`: 500, `ERROR`, with a stack trace. If both stand in the log as ERROR, nobody reads it any more, and the alarm is switched off. 4xx you count as a metric; a sudden increase is interesting, the single case is not.',
        'Log **once**: either you handle an exception, or you throw it on, but not log **and** rethrow; otherwise one error stands in the log four times. The advice is the right place, since it knows the status. Pass the exception as the **last argument**, then SLF4J prints the stack trace with its causes.'],
      c: ['tip', '4xx: counter. 5xx: ERROR with a stack trace and an alarm on the rate.'], on: ['adv'], o: { mem: { c: ['4xx → metric', '5xx → ERROR + id', 'log or throw, not both'], hl: [1] } }, note: 'log.error("{} {} {}", errorId, method, path, e);', m: ['any', 'log once', 'level by status'] },
    { tag: 'TRADE-OFF', n: 'Ways to a status', h: 'Four mechanisms, one recommendation',
      p: ['(1) `@ResponseStatus(NOT_FOUND)` on the exception class: short, but no body, and the domain knows HTTP. (2) `throw new ResponseStatusException(CONFLICT, "…")`: all right directly in a small controller. (3) Extend `ErrorResponseException`: carries its `ProblemDetail` and headers itself, good for **libraries** and for infrastructure such as `Busy` with `Retry-After`. (4) Domain exception plus advice.',
        'Recommendation: (4) as the rule, (3) for technical matters, (2) for prototypes, (1) no longer. The criterion is always: does the service know that there is HTTP? And do all errors come out in the same format? With `ResponseEntityExceptionHandler`, (2) and (3) also become `problem+json`, so mixing does not harm the client.'],
      c: ['key', 'Domain exception + advice; the rest is an exception to the rule.'], on: ['svc', 'adv'], o: { mem: { c: ['@ResponseStatus', 'ResponseStatusException', 'ErrorResponseException', 'domain + advice'], hl: [3] } }, note: 'class Busy extends ErrorResponseException { … getHeaders().set("Retry-After", "30"); }', m: ['4 ways', 'who knows HTTP?', 'the advice'],
      table: [['Way', 'Body', 'Domain free of HTTP'], ['@ResponseStatus', 'no', 'no'], ['ResponseStatusException', 'with handler', 'no'], ['ErrorResponseException', 'ProblemDetail', 'no'], ['domain + advice', 'ProblemDetail', 'yes']] },
    { tag: 'CASE', n: 'From the database', h: 'Foreign exceptions, own meaning',
      p: ['A unique index reports `DataIntegrityViolationException`. Is that 409? Often, but the same exception also comes from a forgotten `NOT NULL`, and that is **your** bug: 500. So translate near the place where the meaning is known: in the service `catch (DataIntegrityViolationException e) { throw new EmailTaken(mail, e); }`, or look at the name of the violated constraint.',
        'Clear, on the other hand: `OptimisticLockingFailureException` → 409 with the invitation to reload. `QueryTimeoutException` and exhausted pools → 503. And always pass the original exception on as the **cause**, as otherwise the only interesting line is missing from the log: the one with `Caused by`.'],
      c: ['warn', 'Not every DataIntegrityViolation is the client’s fault.'], on: ['svc', 'adv'], f: [['svc', 'adv', 'good', 'EmailTaken']], o: { mem: { c: ['unique email → 409', 'not null → 500', 'version → 409', 'pool empty → 503'], hl: [0, 2] } }, note: 'throw new EmailTaken(mail, e);   // e as the cause', m: ['DataIntegrity…', 'translate in the service', '409'], hub: [['rest', 'status-codes']] },
    { tag: 'CODE', n: 'Build your own', h: 'Choosing the closest handler',
      p: ['The third program rebuilds the selection: a map from exception type to handler. Starting from the class of the exception, it goes **up** the hierarchy; the first hit is the closest. If there is none, the cause gets its turn. `EOFException` thus ends up with `IOException`, `NumberFormatException` with `IllegalArgumentException`.',
        'Note the difference from `catch`: there the **written order** counts, and the compiler refuses a subtype after its supertype. Here the distance counts, regardless of the order. Spring calculates it the same way (`ExceptionDepthComparator`) and remembers the result per type, so that the search takes place only once.'],
      c: ['tip', 'catch: first one that fits. @ExceptionHandler: closest one.'], on: ['disp', 'adv'], o: { mem: { c: ['FileNotFound ↑ IO ↑ Exception', 'then getCause()'], hl: [0] } }, note: 'for (Class<?> c = type; c != null; c = c.getSuperclass())', m: ['EOFException', 'upwards', 'IOException handler'] },
    { tag: 'CONCEPT', n: 'As a contract', h: 'Document and test errors',
      p: ['If clients branch on `type` and `errors[].code`, these are **contract**: they belong into OpenAPI, with an example, and the `type` URI should lead to a page that explains the problem. Keep all types in one enum or one class; then you see at a glance what your API can report.',
        'Test with `@WebMvcTest`: one test per kind of error, which checks status, `Content-Type` and `type`. Two tests pay off especially: “an unexpected exception reveals **nothing**” (the message does not appear in the body) and “an invalid body gives 400 with the field name”. They catch precisely the mistakes that otherwise only an attacker or a customer finds.'],
      c: ['tip', 'A test: the text of the internal exception must not appear in the body.'], on: ['adv', 'client'], o: { mem: { c: ['status', 'type', 'errors[].code', 'no internals'], hl: [1, 3] } }, note: 'mvc.perform(get("/orders/13")).andExpect(content().string(not(containsString("jdbc"))))', m: ['each kind', '1 test', 'contract holds'], hub: [['rest', 'openapi']] },
    { tag: 'INTERVIEW', n: 'Typical questions', h: 'How do you handle errors globally?',
      p: ['The short answer: “Domain exceptions without HTTP, one `@RestControllerAdvice` that extends `ResponseEntityExceptionHandler`, `ProblemDetail` as format, a catch-all with an error id, logging by status.” Then the follow-ups: “`@ControllerAdvice` or `@RestControllerAdvice`?” The second one includes `@ResponseBody`. “Only for certain controllers?” `basePackages` or `assignableTypes`.',
        '“Checked or unchecked?” Unchecked: checked ones only clutter the signatures, and `@Transactional` by default rolls back only for unchecked ones. “What about `Error`, such as a `StackOverflowError`?” Spring wraps it in a `ServletException`, so it ends up with the handler for `Exception`, as the program shows. After an `OutOfMemoryError`, though, do not rely on anything: let the process be restarted.'],
      c: ['key', 'Domain exception → advice → ProblemDetail, catch-all with an id.'], on: ['svc', 'disp', 'adv', 'client'], o: { mem: { c: ['5 building blocks', '1 sentence'], hl: [1] } }, note: '@RestControllerAdvice(basePackages = "shop.api")', m: ['interviewer', 'one sentence', 'then details'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['The service throws in the language of the domain, the advice translates, `ProblemDetail` is the only format. Expected errors have a `type` and data, unexpected ones only an id, and the details are in the log.',
        'Within a class the closest handler wins, between classes the order. Filters and security need their own route to the same format. And every kind of error gets a test, because errors are the part of the API that nobody looks at until they matter.'],
      c: ['key', 'Expected: explain. Unexpected: id outside, stack trace inside.'], on: ['svc', 'disp', 'adv', 'client'], o: { mem: { c: ['type', 'status', 'detail', 'errorId'], hl: [0, 3] } }, note: 'OrderNotFound → 404 · AlreadyPaid → 409 · invalid → 400 + errors · Exception → 500 + errorId', m: ['all errors', '1 advice', '1 format'],
      table: [['Error', 'Answer', 'Log'], ['invalid input', '400 + errors[]', '—'], ['not found', '404 + type', '—'], ['state contradicts', '409 + type', 'INFO'], ['dependency down', '503 + Retry-After', 'WARN'], ['unexpected', '500 + errorId', 'ERROR + trace'], ['in the filter', 'own handler, same format', 'by status']] },
  ],
  code: { title: 'JAVA', name: 'ApiErrors.java', lib: 'Spring MVC 7.1 with Hibernate Validator 9', src: `import java.net.URI;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

class OrderNotFound extends RuntimeException {                       // the domain, without HTTP
  final long id;
  OrderNotFound(long id) { super("Order " + id + " does not exist"); this.id = id; }
}
class AlreadyPaid extends RuntimeException { AlreadyPaid(long id) { super("Order " + id + " is already paid"); } }

record NewOrder(@NotBlank String customer, @Min(1) int qty) { }

@RestController
@RequestMapping("/orders")
class OrderController {
  @GetMapping("/{id}") String one(@PathVariable long id) {
    if (id == 13) throw new IllegalStateException("jdbc:postgresql://db-7:5432 password=geheim");
    throw new OrderNotFound(id);
  }
  @PostMapping("/{id}/payment") void pay(@PathVariable long id) { throw new AlreadyPaid(id); }
  @PostMapping String create(@Valid @RequestBody NewOrder o) { return "created"; }
}

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {              // brings Spring's own exceptions along
  @ExceptionHandler
  ProblemDetail notFound(OrderNotFound e) {
    var p = problem(HttpStatus.NOT_FOUND, "order-not-found", "Order not found", e.getMessage());
    p.setProperty("orderId", e.id);
    return p;
  }

  @ExceptionHandler
  ProblemDetail conflict(AlreadyPaid e) { return problem(HttpStatus.CONFLICT, "already-paid", "Already paid", e.getMessage()); }

  @ExceptionHandler
  ProblemDetail unexpected(Exception e) {
    String errorId = "E-1001";                                        // in reality random, and logged with the stack trace
    System.out.println("  LOG " + errorId + " " + e);
    var p = problem(HttpStatus.INTERNAL_SERVER_ERROR, "internal", "Internal error", "Please quote the error id.");
    p.setProperty("errorId", errorId);
    return p;
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e, HttpHeaders headers,
                                                                HttpStatusCode status, WebRequest request) {
    var p = problem(HttpStatus.BAD_REQUEST, "invalid", "Invalid input", e.getErrorCount() + " error(s)");
    p.setProperty("errors", e.getFieldErrors().stream()
        .sorted(Comparator.comparing(f -> f.getField()))
        .map(f -> new TreeMap<>(Map.of("field", f.getField(), "code", f.getCode()))).toList());
    return handleExceptionInternal(e, p, headers, status, request);
  }

  private static ProblemDetail problem(HttpStatus status, String type, String title, String detail) {
    var p = ProblemDetail.forStatusAndDetail(status, detail);
    p.setType(URI.create("https://api.shop.example/problems/" + type));
    p.setTitle(title);
    return p;
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new OrderController()).setControllerAdvice(new ApiErrors()).build();
    for (RequestBuilder call : List.of(get("/orders/7"), post("/orders/7/payment"), get("/orders/13"),
        post("/orders").contentType("application/json").content("{\\"customer\\":\\"\\",\\"qty\\":0}"),
        post("/orders").contentType("application/json").content("{\\"customer\\":"),
        get("/orders/abc"), delete("/orders/7"))) {
      var r = mvc.perform(call).andReturn();
      System.out.println(r.getRequest().getMethod() + " " + r.getRequest().getRequestURI() + " -> "
          + r.getResponse().getStatus() + " " + r.getResponse().getContentType());
      System.out.println("  " + r.getResponse().getContentAsString());
    }
  }
}`, out: `GET /orders/7 -> 404 application/problem+json
  {"detail":"Order 7 does not exist","status":404,"title":"Order not found","type":"https://api.shop.example/problems/order-not-found","orderId":7}
POST /orders/7/payment -> 409 application/problem+json
  {"detail":"Order 7 is already paid","status":409,"title":"Already paid","type":"https://api.shop.example/problems/already-paid"}
  LOG E-1001 java.lang.IllegalStateException: jdbc:postgresql://db-7:5432 password=geheim
GET /orders/13 -> 500 application/problem+json
  {"detail":"Please quote the error id.","status":500,"title":"Internal error","type":"https://api.shop.example/problems/internal","errorId":"E-1001"}
POST /orders -> 400 application/problem+json
  {"detail":"2 error(s)","status":400,"title":"Invalid input","type":"https://api.shop.example/problems/invalid","errors":[{"code":"NotBlank","field":"customer"},{"code":"Min","field":"qty"}]}
POST /orders -> 400 application/problem+json
  {"detail":"Failed to read request","status":400,"title":"Bad Request"}
GET /orders/abc -> 400 application/problem+json
  {"detail":"Failed to convert 'id' with value: 'abc'","status":400,"title":"Bad Request"}
DELETE /orders/7 -> 405 application/problem+json
  {"detail":"Method 'DELETE' is not supported.","status":405,"title":"Method Not Allowed"}` },
  codes: [
    { title: 'JAVA', name: 'WhoWins.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', note: 'Closest type, causes, the controller’s own handler, and a greedy advice.', src: `import java.io.*;
import org.springframework.core.annotation.Order;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController
class FileController {
  @GetMapping("/{kind}")
  String read(@PathVariable String kind) throws Exception {
    throw switch (kind) {
      case "missing" -> new FileNotFoundException("a.txt");
      case "io" -> new IOException("disk");
      case "wrapped" -> new RuntimeException("outer", new FileNotFoundException("b.txt"));
      case "local" -> new UnsupportedOperationException();
      case "error" -> throw new StackOverflowError();
      default -> new IllegalArgumentException(kind);
    };
  }
  @ExceptionHandler(UnsupportedOperationException.class)
  String local() { return "the controller's own handler"; }
}

@RestControllerAdvice
@Order(1)
class IoErrors {
  @ExceptionHandler(IOException.class) String io(IOException e) { return "IO: " + e.getMessage(); }
  @ExceptionHandler(FileNotFoundException.class) String missing(FileNotFoundException e) { return "missing: " + e.getMessage(); }
}

@RestControllerAdvice
@Order(2)
class Fallback {
  @ExceptionHandler(Exception.class) String all(Exception e) { return "fallback: " + e.getClass().getSimpleName(); }
  @ExceptionHandler(UnsupportedOperationException.class) String never() { return "never, the controller comes first"; }
}

@RestControllerAdvice
@Order(0)
class Greedy {                                             // a catch-all in front of everybody
  @ExceptionHandler(Exception.class) String all(Exception e) { return "greedy: " + e.getClass().getSimpleName(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var right = MockMvcBuilders.standaloneSetup(new FileController()).setControllerAdvice(new IoErrors(), new Fallback()).build();
    for (String kind : new String[] {"missing", "io", "wrapped", "local", "other", "error"})
      System.out.println(kind + " -> " + right.perform(get("/" + kind)).andReturn().getResponse().getContentAsString());

    System.out.println("a catch-all with a higher priority:");
    var wrong = MockMvcBuilders.standaloneSetup(new FileController()).setControllerAdvice(new IoErrors(), new Greedy()).build();
    System.out.println("missing -> " + wrong.perform(get("/missing")).andReturn().getResponse().getContentAsString());
  }
}`, out: `missing -> missing: a.txt
io -> IO: disk
wrapped -> missing: b.txt
local -> the controller's own handler
other -> fallback: IllegalArgumentException
error -> fallback: ServletException
a catch-all with a higher priority:
missing -> greedy: FileNotFoundException` },
    { title: 'JAVA', name: 'ErrorMapper.java', note: 'The same selection in plain Java.', src: `import java.io.*;
import java.util.*;
import java.util.function.Function;

record Problem(int status, String title) { }

class ErrorMapper {
  private final Map<Class<? extends Throwable>, Function<Throwable, Problem>> handlers = new LinkedHashMap<>();

  <E extends Throwable> ErrorMapper on(Class<E> type, Function<E, Problem> handler) {
    handlers.put(type, e -> handler.apply(type.cast(e)));
    return this;
  }

  Problem map(Throwable e) {
    for (Throwable t = e; t != null; t = t.getCause()) {              // first the exception, then its causes
      var best = nearest(t.getClass());
      if (best != null) return handlers.get(best).apply(t);
    }
    return new Problem(500, "unhandled");
  }

  private Class<?> nearest(Class<?> type) {                            // upwards in the hierarchy: the closest wins
    for (Class<?> c = type; c != null; c = c.getSuperclass())
      if (handlers.containsKey(c)) return c;
    return null;
  }
}

public class Main {
  public static void main(String[] args) {
    var mapper = new ErrorMapper()
        .on(IOException.class, e -> new Problem(503, "storage: " + e.getMessage()))
        .on(FileNotFoundException.class, e -> new Problem(404, e.getMessage() + " is missing"))
        .on(IllegalArgumentException.class, e -> new Problem(400, e.getMessage()));
    for (Throwable e : List.of(new FileNotFoundException("a.txt"), new EOFException("end"), new NumberFormatException("x"),
        new RuntimeException("outer", new FileNotFoundException("b.txt")), new IllegalStateException("bug")))
      System.out.println(e.getClass().getSimpleName() + " -> " + mapper.map(e));
  }
}`, out: `FileNotFoundException -> Problem[status=404, title=a.txt is missing]
EOFException -> Problem[status=503, title=storage: end]
NumberFormatException -> Problem[status=400, title=x]
RuntimeException -> Problem[status=404, title=b.txt is missing]
IllegalStateException -> Problem[status=500, title=unhandled]` },
  ],
  quiz: [
    ['Which field of problem+json should a client program branch on?', ['detail', 'title', 'type', 'instance'], 2, 'Texts may be translated and changed, the type URI remains.'],
    ['Advice A (@Order 1) handles `Exception`, advice B (@Order 2) `OrderNotFound`. An `OrderNotFound` is thrown. Who answers?', ['A', 'B', 'Both', 'Nobody'], 0, 'Between advices the order counts; closeness only within one class.'],
    ['What should the client see in the case of an unexpected exception?', ['The stack trace', 'e.getMessage()', 'Status 200', 'A fixed text and an error id'], 3, 'The details are in the log under this id.'],
  ],
  cheat: ['@RestControllerAdvice extends ResponseEntityExceptionHandler.', 'ProblemDetail: type, title, status, detail, instance + own fields.', 'Clients branch on type.', 'Catch-all: errorId outside, stack trace in the log.', 'Closest type within a class; @Order between advices; controller first.', 'Not seen: filters, security, @Async, committed responses.', 'Log once, level by status.', 'Cause always passed on.'],
}),

'pagination-sorting': lesson({
  min: 23,
  learn: ['Accept page, size and sort safely with `Pageable`', 'Choose between `Page`, `Slice` and `Window`', 'Explain why a deep OFFSET is slow and shows rows twice', 'Build keyset pagination with a tie-breaker and an opaque cursor', 'Return a stable JSON form instead of `PageImpl`', 'Avoid the sort, limit and fetch-join traps'],
  met: ['Request', 'SQL', 'Cost'],
  boxes: [['client', 'Client', 'globe', '?page=2&size=20&sort=…'], ['ctl', 'Controller', 'route', 'Pageable, limits, allow-list'], ['repo', 'Repository', 'layers', 'Page · Slice · Window'], ['db', 'Database', 'db', 'ORDER BY … LIMIT']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ROWS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '`findAll()` works until the table has two million rows',
      p: ['During development `GET /products` returns twelve products. In production it returns all of them: two million rows travel from the database into the heap, become two million entities, then two million DTOs, then 600 MB of JSON. The garbage collector runs hot, the client gives up after 30 seconds, and three impatient users are enough to bring the service down.',
        'Every list that can grow needs an **upper limit from the first day**, because adding one later breaks all clients that rely on getting everything. Then three questions follow. How does the client ask for the next part? In what order are the rows? And what does the client need to know about the rest: a total, only “there is more”, or nothing?'],
      c: ['key', 'No list endpoint without a limit that the server enforces.'], bad: ['db', 'ctl'], on: ['client'], f: [['client', 'ctl', 'good', 'GET /products'], ['db', 'ctl', 'bad', '2 000 000 rows']], o: { mem: { c: ['row 1', 'row 2', '…', 'row 2 000 000'], hl: [3] } }, note: 'List<Product> all() { return repo.findAll(); }   ✗', m: ['everything', 'SELECT *', '600 MB'], hub: [['rest', 'pagination']] },
    { tag: 'CONCEPT', n: 'Pageable', h: 'Three parameters become one object',
      p: ['Spring Data brings an argument resolver that turns `?page=1&size=20&sort=cents,desc&sort=id` into a `Pageable`. Pages count **from 0**. `sort` may occur several times, each with its own direction. `@PageableDefault(size = 20, sort = "id")` sets what applies if the client says nothing. Boot registers the resolver by itself as soon as Spring Data is on the class path.',
        'A `Pageable` is only a description: page number, size, `Sort`. `getOffset()` multiplies number and size, so page 8 with size 5 means offset 40. `PageRequest.of(1, 20, Sort.by("id"))` creates one by hand, for example in tests. It is immutable: `next()`, `previousOrFirst()` and `withPage(0)` return new objects.'],
      c: ['key', 'page=0 is the first page; offset = page × size.'], on: ['client', 'ctl'], f: [['client', 'ctl', 'good', 'page=1&size=2']], o: { mem: { c: ['page 1', 'size 2', 'sort cents DESC, id ASC', 'offset 2'], hl: [3] } }, note: 'PagedModel<ProductView> list(@PageableDefault(size = 3, sort = "id") Pageable page)', m: ['page=1&size=2', 'OFFSET 2 LIMIT 2', '2 rows'] },
    { tag: 'PROBLEM', n: 'Trust nobody', h: 'size=1000000 and sort=supplierNote',
      p: ['The output of the first program shows how good-natured the resolver is. A negative page becomes 0, `size=abc` becomes the default, and a size above the maximum is silently **cut**. This maximum is **2000** by default; that is far too much for wide rows, so set `spring.data.web.pageable.max-page-size=100`.',
        '`sort` is the more dangerous one. Every property of the entity is permitted, even nested ones such as `customer.address.city`, which add a join. Sorting by a column without an index makes the database sort the whole table for each request. And with `sort=passwordHash` an attacker can draw conclusions from the order about values that are never in the response. An unknown property ends in an exception and, without a handler, in a 500. So: a fixed **allow-list** of sortable fields, everything else is a 400.'],
      c: ['warn', 'Limit the size, allow-list the sort fields.'], bad: ['client'], on: ['ctl'], f: [['client', 'ctl', 'bad', 'sort=supplierNote']], o: { mem: { c: ['id ✓', 'cents ✓', 'supplierNote ✗ 400', 'size 1 000 000 → 5'], hl: [2, 3] } }, note: 'if (!SORTABLE.contains(order.getProperty())) throw new ResponseStatusException(BAD_REQUEST, …);', m: ['size=1000000', 'LIMIT 5', 'capped'] },
    { tag: 'THEORY', n: 'A total order', h: 'Without a unique last key, rows jump between pages',
      p: ['SQL promises an order only for what stands in `ORDER BY`. If 500 products cost 999 cents, then `ORDER BY cents` says nothing about the order among those 500. The database may return them differently for page 1 and page 2, depending on the plan, parallel workers or the page cache. One product appears twice, another never. This happens in production and almost never in a test with ten rows.',
        'The cure costs one word: append a **unique** column as the last sort key, usually the id. The controller does this if the client has not already sorted by id: `page.getSort().and(Sort.by("id"))`. Now any two rows have a fixed order. No `ORDER BY` at all is the same mistake in its strongest form.'],
      c: ['key', 'The last sort key must be unique: ORDER BY cents DESC, id.'], on: ['ctl', 'db'], o: { mem: { c: ['999 #4', '999 #9', '999 #12', '1200 #3'], hl: [0, 1, 2] } }, note: 'ORDER BY cents            → ties in any order ✗      ORDER BY cents, id  ✓', m: ['sort=cents', 'ORDER BY cents, id', 'stable'] },
    { tag: 'CONCEPT', n: 'Page or Slice', h: 'What does the total cost?',
      p: ['`Page<T>` knows the total, so the repository sends a **second query**: `SELECT count(*) …` with the same conditions. On a large table with filters this count is often much more expensive than the ten rows themselves, since it has to visit every match. `Slice<T>` avoids it with a trick: it asks for **size + 1** rows. If the extra row arrives, there is a next page; it is cut off before the answer.',
        'The second program counts the queries. Three pages with `Page` needed two counts, not three: on the last, incomplete page Spring Data can calculate the total from offset and number of rows. Three slices needed none. Infinite scrolling and “load more” need a `Slice`; only page numbers and “45 results” justify a `Page`.'],
      c: ['key', 'Page = rows + count. Slice = one row more, no count.'], on: ['repo', 'db'], f: [['repo', 'db', 'good', 'LIMIT 11']], o: { mem: { c: ['1', '2', '…', '10', '11 → hasNext'], hl: [4] } }, note: 'Page<Product> findByShop(…, Pageable p)     Slice<Product> findByShop(…, Pageable p)', m: ['page 1', 'SELECT + COUNT', '2 queries'],
      table: [['Return type', 'Queries', 'Knows', 'For'], ['List<T>', '1', 'nothing', 'internal batches'], ['Slice<T>', '1 (size + 1)', 'hasNext', 'load more'], ['Page<T>', '2', 'total, pages', 'tables with numbers'], ['Window<T>', '1', 'hasNext + position', 'keyset scrolling']] },
    { tag: 'CONCEPT', n: 'The response', h: 'PagedModel instead of PageImpl', v: 'Spring Data 3.3',
      p: ['If a controller returns `Page<T>` directly, Jackson serialises the class `PageImpl` with all its getters: `pageable`, `sort`, `first`, `last`, `numberOfElements`, `empty`. This form is an accident of the implementation, not a contract, and Spring Data logs a warning that it is not supported. An update of the library can change your public API.',
        '`new PagedModel<>(page)` gives exactly two fields: `content` and `page` with `size`, `number`, `totalElements`, `totalPages`. In a Boot application `@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)` does this for all controllers. `page.map(ProductView::of)` converts the entities into DTOs and keeps the numbers. An own record `PageResponse<T>(List<T> items, String next)` is equally good; what counts is that **you** decide on the form.'],
      c: ['tip', 'page.map(…) to DTOs, then PagedModel. Never return PageImpl.'], on: ['ctl', 'client'], f: [['ctl', 'client', 'good', '{content, page}']], o: { mem: { c: ['content: […]', 'size 3', 'number 0', 'totalElements 45', 'totalPages 15'], hl: [0] } }, note: 'return new PagedModel<>(repo.findAll(page).map(p -> new ProductView(…)));', m: ['GET', '2 queries', '{content, page}'] },
    { tag: 'THEORY', n: 'OFFSET is work', h: 'Page 5000 reads everything before it',
      p: ['`OFFSET 90000 LIMIT 20` sounds like a jump. It is none: the database walks through the index, reads 90 020 entries, and throws 90 000 of them away. An index does not help to jump, because a B-tree does not know how many entries lie to the left of a position. The third program counts it: **90 020** rows read for 20 results. The deeper the page, the slower.',
        'People rarely look at page 5000, but programs do: an export that fetches page after page reads 1 + 2 + 3 + … pages, so the effort grows with the square of the table. Crawlers do the same. Measures: a maximum depth, for example 400 from offset 10 000 on, and keyset for everything that reads to the end.'],
      c: ['warn', 'OFFSET n reads n rows and discards them.'], bad: ['db'], o: { mem: { c: ['1 … 90 000 read and discarded', '20 returned'], hl: [0] } }, note: 'offset 90000: 90020 rows read      keyset there: 21 rows read', m: ['page=4500', 'OFFSET 90000', '90 020 rows'], hub: [['sql', 'btree-indexes'], ['sql', 'query-tuning']] },
    { tag: 'PROBLEM', n: 'Moving rows', h: 'While you read, others write',
      p: ['Asha reads page 1 of the newest posts: 9, 8, 7. In this moment somebody publishes post 10. Asha loads page 2 with `OFFSET 3`. The list has moved down by one, so she gets 7 **again**, then 6 and 5. If a post is **deleted** instead, the list moves up and she misses one without any sign.',
        'In a feed, duplicates are ugly. In an export they are wrong data: an invoice booked twice, a customer missing in the migration. No transaction helps here, since each page is a separate HTTP request. The mistake lies in the question itself: “skip three” refers to a list that no longer exists. Better is: “what comes after post 7?”'],
      c: ['warn', 'Insert during reading → duplicate. Delete during reading → gap.'], bad: ['db', 'client'], o: { mem: { c: ['10 new', '9', '8', '7', '6', '5', '4'], hl: [0, 3] } }, note: 'offset page 1: [9, 8, 7]   + post 10   offset page 2: [7, 6, 5]  ← 7 again', m: ['page=1', 'OFFSET 3', '7 twice'] },
    { tag: 'SOLUTION', n: 'Keyset', h: '“After the last one I saw”',
      p: ['Keyset pagination (also: seek method, cursor pagination) remembers the **sort values of the last row** and asks for the rows behind it: `WHERE (created, id) < (?, ?) ORDER BY created DESC, id DESC LIMIT 21`. With an index on exactly these columns, the database goes straight to the position and reads 21 entries, on page 1 as well as on page 5000. New posts at the top do not matter.',
        'Both columns belong in the condition. Only `created < ?` loses all further posts of the same minute; with `<=` you get them twice. The long form, if a database does not know row comparisons or uses no index for them: `created < ? OR (created = ? AND id < ?)`. In the program, page 2 is `[6, 5, 4]`, although post 10 arrived in between.'],
      c: ['key', 'Same columns in WHERE, ORDER BY and index, the last one unique.'], on: ['repo', 'db'], f: [['repo', 'db', 'good', '(created, id) < (4, 7)']], o: { mem: { c: ['10', '9', '8', '7 ← cursor', '6', '5', '4'], hl: [4, 5, 6] } }, note: 'WHERE (created, id) < (:created, :id) ORDER BY created DESC, id DESC LIMIT 21', m: ['after=NDo3', 'index seek', '21 rows'] },
    { tag: 'CONCEPT', n: 'The cursor', h: 'Opaque for the client, checked by the server',
      p: ['The client receives `"next":"NDo3"` and sends it back unchanged. Behind it is only Base64 for `4:7`. The point is not secrecy but freedom: no client builds cursors itself, so tomorrow you can add a third column. Say in the documentation that the text is **opaque** and may become invalid.',
        'But Base64 is no protection. The server must treat a cursor like any other input: a broken one is a 400, not a 500, and its content only goes into the query as a **parameter**. The tenant or the user id must never come from the cursor, otherwise someone edits it. If filters and sorting belong to it, put them in or a hash of them, because a cursor for “newest first” makes no sense with “cheapest first”. Whoever wants to exclude changes signs it with an HMAC.'],
      c: ['tip', 'Cursor = encoded position. Authorisation always comes from the login.'], on: ['client', 'ctl'], f: [['ctl', 'client', 'good', 'next=NDo3'], ['client', 'ctl', 'good', 'after=NDo3']], o: { mem: { c: ['4:7', '→ Base64url', '→ NDo3'], hl: [2] } }, note: 'GET /posts?limit=20&after=NDo3   →   {"items":[…],"next":"Mjo0"}', m: ['after=NDo3', 'decode, check', 'bind as ?'] },
    { tag: 'CONCEPT', n: 'In Spring Data', h: 'ScrollPosition and Window', v: 'Spring Data 3.1',
      p: ['Spring Data can generate the keyset condition itself. The method takes a `ScrollPosition` and returns a `Window<T>`: `Window<Post> findFirst20ByAuthor(String author, ScrollPosition position, Sort sort)`. Start with `ScrollPosition.keyset()`; the next position is `window.positionAt(window.size() - 1)`. For internal processing `WindowIterator` runs over all windows like an ordinary iterator.',
        'A `KeysetScrollPosition` holds a map with the sort values, from which you make the cursor for outside. Limits: the sort columns must be **not null**, since a comparison with NULL is never true, and the projection must contain them. With JdbcClient or jOOQ you write the condition by hand; that is four lines and often clearer.'],
      c: ['tip', 'Window is for keyset what Slice is for OFFSET.'], on: ['repo'], o: { mem: { c: ['ScrollPosition.keyset()', 'Window 1', 'positionAt(19)', 'Window 2'], hl: [2] } }, note: 'Window<Post> w = repo.findFirst20ByAuthor("asha", ScrollPosition.keyset(), Sort.by("created", "id").descending());', m: ['position', 'generated WHERE', '1 query'] },
    { tag: 'CASE', n: 'Fetch join', h: '“firstResult specified with collection fetch; applying in memory”',
      p: ['An order list needs the items, so someone writes `SELECT o FROM Order o JOIN FETCH o.items` with a `Pageable`. The join delivers one row per **item**. `LIMIT 20` would mean 20 items, not 20 orders, so Hibernate leaves the limit out, loads **all** orders and cuts in memory. It says so only in a warning. With test data nobody notices.',
        'Three ways out. First load the **ids** of the page with a limit, then the orders for these ids with a fetch join; two fast queries. Or load the orders with a limit and let `@BatchSize` / `default_batch_fetch_size` fetch the items in one further query. Or use a projection with exactly the columns the list shows. Set `hibernate.query.fail_on_pagination_over_collection_fetch=true`: then the warning becomes an error during development.'],
      c: ['warn', 'Never combine a collection fetch join with a limit.'], bad: ['repo', 'db'], o: { mem: { c: ['order 1 · item a', 'order 1 · item b', 'order 1 · item c', 'order 2 · item d'], hl: [0, 1, 2] } }, note: 'SELECT o.id … LIMIT 20   →   SELECT o FROM Order o JOIN FETCH o.items WHERE o.id IN (:ids)', m: ['size=20', 'no LIMIT', 'everything loaded'], hub: [['rest', 'n-plus-one']] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Keyset is not always better',
      p: ['Keyset has a price. There is **no jump** to page 17, no “page 3 of 15”, and going backwards needs the reversed comparison and order. Each permitted sort order needs its own index and its own condition. If the sort value of a row changes while someone is reading (`ORDER BY updated_at`), this row can still appear twice or be missed.',
        'Rule of thumb: an administration table with a few thousand rows and page numbers: `Page` and OFFSET, completely sufficient. Feeds, chats, infinite lists, large tables, exports and **public** APIs: keyset. If both are needed, offer an approximate total (`reltuples` in PostgreSQL, or “1000+”) instead of an exact count. And start public APIs with a cursor: from `page` to `after` is a breaking change, the other way nobody wants to go.'],
      c: ['key', 'Page numbers → OFFSET. Going on and on → keyset.'], on: ['ctl', 'repo'], o: { mem: { c: ['jump to page', 'total', 'stable', 'fast when deep'], hl: [2, 3] } }, note: 'admin table: Page   ·   feed: Slice or Window   ·   export: keyset', m: ['?', 'OFFSET / keyset', 'depends on use'],
      table: [['Property', 'OFFSET', 'Keyset'], ['Jump to page 17', 'yes', 'no'], ['Cost on page 5000', 'grows', 'constant'], ['Inserts while reading', 'duplicates', 'stable'], ['Free sorting', 'simple', 'index per order'], ['Total', 'count(*)', 'separately, if at all']] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How do you paginate a large table?',
      p: ['A good answer starts with a question: “Does the user jump to page numbers, or do they scroll?” Then: “With OFFSET the database reads everything before the page, and inserts shift the pages. For feeds and large tables I take keyset: `WHERE (created, id) < (?, ?)` with an index on both columns and a limit of size plus one. The cursor is opaque.”',
        'Typical follow-ups: “Why the id?” Because of equal values; without it, rows are lost or doubled. “Page or Slice?” The count query. “What protects your endpoint?” Maximum size, allow-list for sorting, 400 for a broken cursor. “How do you test it?” With many equal sort values and an insert between two pages: exactly the case that the third program plays through.'],
      c: ['key', 'OFFSET: reads and shifts. Keyset: seeks and stays.'], on: ['client', 'ctl', 'repo', 'db'], o: { mem: { c: ['limit', 'total order', 'keyset', 'opaque cursor'], hl: [2] } }, note: 'index (created DESC, id DESC)', m: ['interviewer', 'first ask', 'then decide'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Every list has a limit, set by the server. Every order ends with a unique column. Sort fields come from an allow-list. `Page` only if somebody really looks at the total; otherwise `Slice`. The JSON form belongs to you and not to `PageImpl`.',
        'For deep or moving lists, keyset: position instead of number, the same columns in condition, order and index, an opaque cursor outside. And no limit together with a fetch join on a collection.'],
      c: ['key', 'Limit, unique order, allow-list, keyset for long lists.'], on: ['client', 'ctl', 'repo', 'db'], o: { mem: { c: ['limit', 'unique key', 'Slice', 'keyset'], hl: [0, 1, 3] } }, note: 'max-page-size=100   ·   ORDER BY x, id   ·   WHERE (x, id) > (?, ?)', m: ['page / after', 'LIMIT n + 1', 'constant'],
      table: [['Situation', 'Use'], ['Table with page numbers', 'Pageable + Page → PagedModel'], ['“Load more”', 'Slice'], ['Feed, export, public API', 'keyset / Window'], ['Sort from the URL', 'allow-list + id'], ['size from the URL', 'max-page-size'], ['Parents with collections', 'ids first, then fetch']] },
  ],
  code: { title: 'JAVA', name: 'PageApi.java', lib: 'Spring MVC 7.1 with Spring Data Commons 4.2', src: `import java.util.*;
import java.util.stream.*;
import org.springframework.data.domain.*;
import org.springframework.data.web.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

record Product(long id, String name, int cents, String supplierNote) { }
record ProductView(long id, String name, int cents) { }

class ProductRepository {                                        // stands in for a JpaRepository
  private final List<Product> rows = IntStream.rangeClosed(1, 45)
      .mapToObj(i -> new Product(i, "P" + i, (i * 37) % 100, "secret " + i)).toList();

  Page<Product> findAll(Pageable page) {
    Comparator<Product> order = page.getSort().stream().map(o -> {
      Comparator<Product> c = o.getProperty().equals("cents") ? Comparator.comparing(Product::cents) : Comparator.comparing(Product::id);
      return o.isAscending() ? c : c.reversed();
    }).reduce(Comparator::thenComparing).orElse((a, b) -> 0);
    var content = rows.stream().sorted(order).skip(page.getOffset()).limit(page.getPageSize()).toList();
    return new PageImpl<>(content, page, rows.size());          // content + request + total (the count query)
  }
}

@RestController
class ProductController {
  private static final Set<String> SORTABLE = Set.of("id", "cents");
  private final ProductRepository repo = new ProductRepository();

  @GetMapping("/products")
  PagedModel<ProductView> list(@PageableDefault(size = 3, sort = "id") Pageable page) {
    for (Sort.Order o : page.getSort())
      if (!SORTABLE.contains(o.getProperty()))
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "cannot sort by " + o.getProperty());
    Sort sort = page.getSort().getOrderFor("id") == null ? page.getSort().and(Sort.by("id")) : page.getSort();   // a unique last key
    var stable = PageRequest.of(page.getPageNumber(), page.getPageSize(), sort);
    System.out.println("  offset " + stable.getOffset() + " limit " + stable.getPageSize() + " order by " + stable.getSort());
    return new PagedModel<>(repo.findAll(stable).map(p -> new ProductView(p.id(), p.name(), p.cents())));
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var pages = new PageableHandlerMethodArgumentResolver();
    pages.setMaxPageSize(5);                                    // default 2000
    var mvc = MockMvcBuilders.standaloneSetup(new ProductController()).setCustomArgumentResolvers(pages).build();
    for (String url : List.of("/products", "/products?page=1&size=2&sort=cents,desc", "/products?page=8&size=1000000",
        "/products?page=99", "/products?page=-1&size=abc", "/products?sort=supplierNote")) {
      System.out.println("GET " + url);
      var r = mvc.perform(get(url)).andReturn().getResponse();
      System.out.println("  " + r.getStatus() + " " + (r.getStatus() == 200 ? r.getContentAsString() : r.getErrorMessage()));
    }
  }
}`, out: `GET /products
  offset 0 limit 3 order by id: ASC
  200 {"content":[{"id":1,"name":"P1","cents":37},{"id":2,"name":"P2","cents":74},{"id":3,"name":"P3","cents":11}],"page":{"size":3,"number":0,"totalElements":45,"totalPages":15}}
GET /products?page=1&size=2&sort=cents,desc
  offset 2 limit 2 order by cents: DESC,id: ASC
  200 {"content":[{"id":35,"name":"P35","cents":95},{"id":16,"name":"P16","cents":92}],"page":{"size":2,"number":1,"totalElements":45,"totalPages":23}}
GET /products?page=8&size=1000000
  offset 40 limit 5 order by id: ASC
  200 {"content":[{"id":41,"name":"P41","cents":17},{"id":42,"name":"P42","cents":54},{"id":43,"name":"P43","cents":91},{"id":44,"name":"P44","cents":28},{"id":45,"name":"P45","cents":65}],"page":{"size":5,"number":8,"totalElements":45,"totalPages":9}}
GET /products?page=99
  offset 297 limit 3 order by id: ASC
  200 {"content":[],"page":{"size":3,"number":99,"totalElements":45,"totalPages":15}}
GET /products?page=-1&size=abc
  offset 0 limit 3 order by id: ASC
  200 {"content":[{"id":1,"name":"P1","cents":37},{"id":2,"name":"P2","cents":74},{"id":3,"name":"P3","cents":11}],"page":{"size":3,"number":0,"totalElements":45,"totalPages":15}}
GET /products?sort=supplierNote
  400 cannot sort by supplierNote` },
  codes: [
    { title: 'JAVA', name: 'PageOrSlice.java', lib: 'Spring Data Commons 4.2', note: 'How many queries do Page and Slice cause? A counting stand-in for the repository.', src: `import java.util.*;
import java.util.stream.*;
import org.springframework.data.domain.*;
import org.springframework.data.support.PageableExecutionUtils;

class Table {
  static final int ROWS = 25;
  int selects, counts;

  List<Integer> select(long offset, int limit) {
    selects++;
    return IntStream.range((int) offset, (int) Math.min(ROWS, offset + limit)).boxed().toList();
  }
  long count() { counts++; return ROWS; }

  Page<Integer> page(Pageable p) {                               // what a repository does for Page
    return PageableExecutionUtils.getPage(select(p.getOffset(), p.getPageSize()), p, this::count);
  }
  Slice<Integer> slice(Pageable p) {                             // and for Slice: one row more than asked for
    var rows = select(p.getOffset(), p.getPageSize() + 1);
    boolean more = rows.size() > p.getPageSize();
    return new SliceImpl<>(more ? rows.subList(0, p.getPageSize()) : rows, p, more);
  }
}

public class Main {
  public static void main(String[] args) {
    var t = new Table();
    for (int n = 0; n < 3; n++) {
      var p = t.page(PageRequest.of(n, 10));
      System.out.println("page " + n + ": " + p.getNumberOfElements() + " rows, total " + p.getTotalElements() + " in " + p.getTotalPages()
          + " pages, next " + p.hasNext() + ", counts so far " + t.counts);
    }
    t = new Table();
    Pageable next = PageRequest.ofSize(10);
    while (next.isPaged()) {
      var s = t.slice(next);
      System.out.println("slice " + s.getNumber() + ": " + s.getNumberOfElements() + " rows, next " + s.hasNext());
      next = s.nextPageable();                                   // Pageable.unpaged() after the last one
    }
    System.out.println("selects " + t.selects + ", counts " + t.counts);

    Sort sort = Sort.by(Sort.Order.desc("price").nullsLast(), Sort.Order.asc("id"));
    var r = PageRequest.of(3, 20, sort);
    System.out.println(r + " | offset " + r.getOffset());
    System.out.println(r.next().getPageNumber() + " " + r.previousOrFirst().getPageNumber() + " " + r.first().getPageNumber() + " " + r.withPage(0).getSort().isSorted());
    for (int[] bad : new int[][] {{-1, 10}, {0, 0}})
      try { PageRequest.of(bad[0], bad[1]); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, out: `page 0: 10 rows, total 25 in 3 pages, next true, counts so far 1
page 1: 10 rows, total 25 in 3 pages, next true, counts so far 2
page 2: 5 rows, total 25 in 3 pages, next false, counts so far 2
slice 0: 10 rows, next true
slice 1: 10 rows, next true
slice 2: 5 rows, next false
selects 3, counts 0
Page request [number: 3, size 20, sort: price: DESC, NULLS_LAST,id: ASC] | offset 60
4 2 0 true
Page index must not be less than zero
Page size must not be less than one` },
    { title: 'JAVA', name: 'Keyset.java', noviz: true, note: 'OFFSET against keyset in plain Java: an insert between two pages, and the number of rows read.', src: `import java.nio.charset.StandardCharsets;
import java.util.*;

record Post(int minute, long id) { }
record Chunk(List<Post> items, String next) { }

class Feed {
  private final TreeSet<Post> index = new TreeSet<>(                // the index (minute desc, id desc)
      Comparator.comparingInt(Post::minute).thenComparingLong(Post::id).reversed());
  int read;                                                          // rows touched

  void add(int minute, long id) { index.add(new Post(minute, id)); }

  List<Post> offset(int offset, int limit) {                         // ORDER BY … OFFSET ? LIMIT ?
    var out = new ArrayList<Post>();
    int i = 0;
    for (Post p : index) {
      if (out.size() == limit) break;
      read++;
      if (i++ >= offset) out.add(p);
    }
    return out;
  }

  Chunk after(String cursor, int limit) {                            // WHERE (minute, id) < (?, ?) ORDER BY … LIMIT ?+1
    var from = cursor == null ? index : index.tailSet(decode(cursor), false);
    var out = new ArrayList<Post>();
    for (Post p : from) {
      read++;
      if (out.size() == limit) return new Chunk(out, encode(out.getLast()));
      out.add(p);
    }
    return new Chunk(out, null);
  }

  static String encode(Post p) {
    return Base64.getUrlEncoder().withoutPadding().encodeToString((p.minute() + ":" + p.id()).getBytes(StandardCharsets.UTF_8));
  }
  static Post decode(String cursor) {
    String[] s = new String(Base64.getUrlDecoder().decode(cursor), StandardCharsets.UTF_8).split(":");
    return new Post(Integer.parseInt(s[0]), Long.parseLong(s[1]));
  }
}

public class Main {
  static List<Long> ids(List<Post> posts) { return posts.stream().map(Post::id).toList(); }

  public static void main(String[] args) {
    var feed = new Feed();
    for (long id = 1; id <= 9; id++) feed.add((int) (id + 1) / 2, id);   // always two posts in the same minute
    System.out.println("offset page 1: " + ids(feed.offset(0, 3)));
    Chunk first = feed.after(null, 3);
    System.out.println("keyset page 1: " + ids(first.items()) + " next=" + first.next());

    feed.add(9, 10);                                                  // somebody posts while we are reading
    System.out.println("offset page 2: " + ids(feed.offset(3, 3)) + "  <- 7 again");
    Chunk second = feed.after(first.next(), 3);
    System.out.println("keyset page 2: " + ids(second.items()) + " next=" + Feed.decode(second.next()));

    var big = new Feed();
    for (long id = 1; id <= 100_000; id++) big.add((int) id / 10, id);
    big.offset(90_000, 20);
    System.out.println("offset 90000: " + big.read + " rows read");
    big.read = 0;
    Post at = big.offset(89_999, 1).getFirst();
    big.read = 0;
    big.after(Feed.encode(at), 20);
    System.out.println("keyset there: " + big.read + " rows read");
  }
}`, out: `offset page 1: [9, 8, 7]
keyset page 1: [9, 8, 7] next=NDo3
offset page 2: [7, 6, 5]  <- 7 again
keyset page 2: [6, 5, 4] next=Post[minute=2, id=4]
offset 90000: 90020 rows read
keyset there: 21 rows read` },
  ],
  quiz: [
    ['Which query does `Slice` save compared with `Page`?', ['The SELECT', 'The count query', 'The ORDER BY', 'The join'], 1, 'Slice asks for size + 1 rows and so only knows whether more follow.'],
    ['Page 1 was read with OFFSET, then a row is inserted at the top. What does page 2 show?', ['An error', 'A gap', 'The last row of page 1 again', 'The new row'], 2, 'Everything moves down by one.'],
    ['Why does the id belong in the keyset condition?', ['For security', 'Because JSON needs it', 'So that the index is smaller', 'Because several rows can have the same sort value'], 3, 'Without a unique key, rows with equal values are lost or come twice.'],
  ],
  cheat: ['Pageable: page from 0, size, sort (several times).', 'spring.data.web.pageable.max-page-size: default 2000, set it lower.', 'Allow-list for sort; last key unique.', 'Page = 2 queries, Slice = size + 1, Window = keyset.', 'PagedModel instead of PageImpl.', 'OFFSET n reads n rows; keyset seeks.', 'WHERE (a, id) < (?, ?) ORDER BY a DESC, id DESC LIMIT n + 1.', 'No limit with a collection fetch join.'],
}),

'api-versioning': lesson({
  min: 21, v: 'Spring 7',
  learn: ['Decide whether a change needs a new version at all', 'Use `version = "1.1+"` in the mapping annotations', 'Configure where the version comes from and what happens without one', 'Mark old versions with Deprecation and Sunset', 'Send versions from RestClient and HTTP interfaces', 'Keep several versions alive without copying the application'],
  met: ['Requested', 'Handler', 'Answer'],
  boxes: [['client', 'Client', 'globe', 'API-Version: 1.1'], ['strat', 'ApiVersionStrategy', 'filter', 'resolve, parse, check'], ['map', 'HandlerMapping', 'route', 'best matching version'], ['h', 'Handler method', 'code', 'version = "1.1+"']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'VERSIONS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '`name` becomes `firstName` and `lastName`',
      p: ['The mobile app in the shops of Google and Apple reads `{"name":"Asha Rao"}`. The new web front end needs first and last name separately. If you change the field, the app crashes on every phone that has not been updated, and some users update after a year or never. If you do not change it, the model remains wrong for ever.',
        'An API with clients that you do not control needs a way to offer **two forms at the same time**. Until Spring 6 everybody built that themselves: `/v1/` in the path, `params = "v=1"`, own media types, own `RequestCondition` classes. Since Spring Framework 7 it is part of the mapping annotations, and Boot 4 has properties for it.'],
      c: ['key', 'Versions are for clients that you cannot update at the same moment.'], on: ['client'], bad: ['h'], f: [['client', 'strat', 'good', '1.0'], ['map', 'h', 'bad', 'name is gone']], o: { mem: { c: ['1.0: name', '1.1: firstName, lastName'], hl: [0, 1] } }, note: '{"name":"Asha Rao"}   →   {"firstName":"Asha","lastName":"Rao"}', m: ['old app', 'new form', 'crash'], hub: [['rest', 'versioning']] },
    { tag: 'THEORY', n: 'Avoid it first', h: 'The best version is the one you do not need',
      p: ['Every version costs: code, tests, documentation, support, for years. So first ask whether the change breaks anything. **Not** breaking: a new field in the response, a new optional parameter, a new endpoint. **Breaking**: removing or renaming a field, another type, a new required field, a stricter check, another meaning of the same value, another default order.',
        'Often an addition is sufficient: deliver `firstName` and `lastName` **in addition** to `name` and mark `name` as deprecated. This works because clients ignore unknown fields (Jackson 3 does so by default). Only when old and new contradict each other, or when the old form has become too expensive, is a version worthwhile.'],
      c: ['key', 'Add, do not change. A version is the last resort.'], on: ['client', 'h'], o: { mem: { c: ['+ field ✓', '+ optional parameter ✓', '− field ✗', 'other type ✗', 'new required field ✗'], hl: [2, 3, 4] } }, note: '{"name":"Asha Rao","firstName":"Asha","lastName":"Rao"}   // both, no version', m: ['any', 'one', 'compatible'], hub: [['rest', 'backward-compat']] },
    { tag: 'CONCEPT', n: 'In the mapping', h: 'version belongs to the mapping', v: 'Spring 7',
      p: ['All mapping annotations have the attribute `version`. `@GetMapping(version = "1.0")` matches exactly 1.0. Two methods may now have the same path, the version distinguishes them, just as `consumes` or `params` do. A method **without** a version serves all versions; that is the normal case, since most endpoints never change.',
        'In the first program `/customers/{id}` exists twice and `/customers/{id}/orders` once. The request with the header `API-Version: 1.2` gets the orders from the method without a version. So you version individual operations, not the whole application, and there is no `V2OrderController` that is a copy of the first one.'],
      c: ['key', 'No version on the method = valid for all versions.'], on: ['map', 'h'], f: [['map', 'h', 'good', '1.0 → v1()']], o: { mem: { c: ['v1(): 1.0', 'v11(): 1.1+', 'orders(): all'], hl: [2] } }, note: '@GetMapping(version = "1.0") String v1()     @GetMapping(version = "1.1+") String v11()', m: ['1.0', 'v1()', '200'] },
    { tag: 'CONCEPT', n: 'The plus', h: 'Baseline: 1.1 and everything after it',
      p: ['`version = "1.1+"` means: from 1.1 on, until something newer exists. A request for 1.2 finds no method with exactly 1.2 and takes the **highest one that is not too new**: `v11()`. If 1.3 later brings a new form of this endpoint, you write one method with `version = "1.3+"`; requests for 1.1 and 1.2 still go to the old one.',
        'Without the plus, every endpoint would have to be extended with each new version. With the plus, a version is a **state of the whole API** (“1.2”), although only a few methods change in each step. Use fixed versions without a plus for dead ends, such as a 1.0 that is to be removed soon.'],
      c: ['key', '“1.1+” = from 1.1 up to the next higher method.'], on: ['map', 'h'], f: [['strat', 'map', 'good', '1.2'], ['map', 'h', 'good', '1.1+']], o: { mem: { c: ['1.0', '1.1+', '← 1.2', '(1.3+)'], hl: [1, 2] } }, note: 'API-Version: 1.2   →   v11()   because 1.1+ is the highest one ≤ 1.2', m: ['1.2', 'v11()', '200'] },
    { tag: 'CODE', n: 'Configuration', h: 'Where does the version come from?',
      p: ['`WebMvcConfigurer.configureApiVersioning` determines the rest. `useRequestHeader("API-Version")`, `useQueryParam("v")`, `useMediaTypeParameter(…)` or `usePathSegment(0)` say where the version is. `setDefaultVersion("1.0")` is used for requests without one. `addSupportedVersions("1.2")` adds versions that stand in no annotation; all versions from annotations are known automatically.',
        'In Boot properties are sufficient: `spring.mvc.apiversion.use.header=API-Version`, `spring.mvc.apiversion.default=1.0`, `spring.mvc.apiversion.supported=1.2`. If nothing is configured, a `version` in an annotation even prevents the start: “no ApiVersionStrategy configured”. Custom parts are beans: an `ApiVersionParser` for dates such as `2026-12-01`, an `ApiVersionResolver` for a version that depends on the account.'],
      c: ['tip', 'In Boot: spring.mvc.apiversion.use.header, .default, .supported.'], on: ['strat'], f: [['client', 'strat', 'good', 'API-Version: 1.1']], o: { mem: { c: ['header', 'query', 'media type', 'path segment'], hl: [0] } }, note: 'c.useRequestHeader("API-Version").setDefaultVersion("1.0").addSupportedVersions("1.2")', m: ['header', 'resolver → parser', '1.1.0'] },
    { tag: 'THEORY', n: 'Comparing', h: 'Semantic, not alphabetical',
      p: ['The standard parser `SemanticApiVersionParser` reads `1`, `1.2`, `v1.2` and `1.2.3` as three numbers; missing parts are 0. That is why `1` in the output finds the method for `1.0`. And 1.10 is newer than 1.9, whereas a comparison of strings would claim the opposite. The letter v in front is ignored, so `/v1/` works.',
        'Publicly, **major** is usually enough: `1`, `2`. Minor versions that only add something need no selection by the client. Some providers take a **date** instead: each account is pinned to the date of its first call, and the client raises it deliberately. This is good for an API with many small changes; in Spring you write a parser for it.'],
      c: ['key', '"1" = 1.0.0, and 1.10 > 1.9.'], on: ['strat'], o: { mem: { c: ['1 → 1.0.0', 'v1.2 → 1.2.0', '1.9 < 1.10'], hl: [2] } }, note: '"1.10".compareTo("1.9") < 0   ✗      new Version(1, 10) > new Version(1, 9)   ✓', m: ['1', '1.0.0', 'v1()'] },
    { tag: 'PROBLEM', n: 'Unknown versions', h: '1.3, 2.0, abc: always 400',
      p: ['If the version is not supported, Spring answers **400** with an `InvalidApiVersionException` (or its subclass), not 404. That is correct: the resource exists, the request is wrong. It also applies to 1.3, although `1.1+` would match it, because 1.3 is **not published**. Otherwise a client could ask for 1.3 today, get the behaviour of 1.1, and break on the day when the real 1.3 arrives.',
        'If the version is missing and no default is set, this is also a 400 (`MissingApiVersionException`). Look at the last line of the second program: with `setVersionRequired(false)` a request without a version gets the **newest** method. That is convenient for a browser and dangerous for programs, since each new version silently breaks them.'],
      c: ['warn', 'Without a version, never give “the newest” to foreign clients. Give the oldest supported one or a 400.'], bad: ['client'], on: ['strat'], f: [['client', 'strat', 'bad', '1.3']], o: { mem: { c: ['1.0', '1.1', '1.2', '1.3 ✗', 'abc ✗'], hl: [3, 4] } }, note: '1.3 -> 400      (none) with a default -> 1.0      (none), not required -> newest', m: ['1.3', '—', '400'] },
    { tag: 'CONCEPT', n: 'Four places', h: 'Path, header, query or media type',
      p: ['The second program serves the same controller in four ways. **Path** `/v1/price`: visible, can be tried in the browser, easy to route and cache; but the URL of a resource changes although the resource is the same, and links get old. **Header** `API-Version`: clean URLs, but invisible in links, and caches need `Vary: API-Version`.',
        '**Query** `?v=2`: simple to try, gets lost when building URLs. **Media type** `Accept: application/json;version=2`: closest to HTTP, hardest to explain. In practice the path is the most frequent for public APIs and the header for internal ones. More important than the choice: the same place everywhere, documented, from the first day.'],
      c: ['key', 'One place for the whole API. Path = visible, header = clean URLs + Vary.'], on: ['client', 'strat'], o: { mem: { c: ['/v2/price', 'API-Version: 2', '?v=2', 'Accept: …;version=2'], hl: [0, 1] } }, note: 'GET /v2/price   ·   GET /price + API-Version: 2   ·   GET /price?v=2', m: ['2', 'two()', '200'],
      table: [['Place', 'Plus', 'Minus'], ['Path', 'visible, easy to route', 'URL changes'], ['Header', 'stable URLs', 'Vary, invisible'], ['Query', 'simple to try', 'easily lost'], ['Media type', 'HTTP idea', 'cumbersome']] },
    { tag: 'PROBLEM', n: 'Path segment', h: 'usePathSegment has side effects',
      p: ['With `usePathSegment(0)` Spring takes the first segment of **every** URL as the version. The mapping must have a variable there: `@GetMapping(path = "/{v}/price", version = "1")`, or a common prefix `/{version}` by `PathMatchConfigurer.addPathPrefix`. The variable does not have to be a method parameter.',
        'But what about `/actuator/health`, `/v3/api-docs` or static files? “actuator” is no version. Actuator and resources do not go through the version check of your controllers, but controllers without a version segment in the path do. So either all controllers lie under `/{version}`, or you take a header. And pay attention to the index: with `/api/v1/…` it is `1`, not `0`; the context path does not count.'],
      c: ['warn', 'Path version: then all controllers need the segment, at the same index.'], bad: ['strat'], on: ['map'], f: [['client', 'strat', 'bad', '/orders/7']], o: { mem: { c: ['/v1/price → v1', '/v3/price → 400', '/orders → “orders”?'], hl: [2] } }, note: 'c.usePathSegment(0)   ·   @GetMapping(path = "/{v}/price", version = "1")', m: ['/v3/price', '—', '400'] },
    { tag: 'CONCEPT', n: 'Deprecation', h: 'Say it in the response', 
      p: ['Nobody reads e-mails about old versions. So put it where the client looks, in the headers. `StandardApiVersionDeprecationHandler` sets three: **Deprecation** (RFC 9745) with the time since when the version is considered outdated, **Sunset** (RFC 8594) with the time of switch-off, and **Link** to the migration guide. In the program, 1.0 gets all three, 1.1 none.',
        'That is only one half. The other is measuring: a counter with the tags version and client shows who still uses 1.0. Then you write to those three customers instead of to everyone. A short planned outage (“brownout”: for ten minutes 410 instead of an answer) wakes the last ones before the final switch-off. Afterwards the version is removed from the code, and requests get 400.'],
      c: ['tip', 'Deprecation + Sunset + Link, and a metric by version and client.'], on: ['h', 'client'], f: [['h', 'client', 'good', 'Sunset: Mon, 01 Mar 2027']], o: { mem: { c: ['Deprecation: @1788220800', 'Sunset: 01 Mar 2027', 'Link: …/migrate'], hl: [1] } }, note: 'Deprecation: @1788220800   (Unix seconds)      Sunset: Mon, 01 Mar 2027 00:00:00 GMT', m: ['1.0', 'v1()', '200 + 3 headers'], hub: [['rest', 'deprecation']] },
    { tag: 'CODE', n: 'On the client', h: 'RestClient and HTTP interfaces send it too',
      p: ['On the other side the client says once **how** the version travels: `RestClient.builder().apiVersionInserter(ApiVersionInserter.useHeader("API-Version")).defaultApiVersion("1.0")`. Then each call can deviate: `client.get().uri("/customers/7").apiVersion("1.2").retrieve()`. `WebClient` has the same methods.',
        'In an HTTP interface it is an attribute: `@GetExchange(url = "/customers/{id}", version = "1.2")`. In tests `MockMvc` and `RestTestClient` accept `.apiVersion("1.2")` if an inserter is configured. Set the version in your clients **explicitly**, even if the server has a default: a default belongs to the server, and it can change.'],
      c: ['key', 'A client always names its version.'], on: ['client', 'strat'], f: [['client', 'strat', 'good', 'apiVersion("1.2")']], o: { mem: { c: ['inserter: header', 'default 1.0', 'this call 1.2'], hl: [2] } }, note: 'client.get().uri("/customers/{id}", 7).apiVersion("1.2").retrieve().body(Customer.class)', m: ['1.2', 'v11()', '200'] },
    { tag: 'CASE', n: 'Inside', h: 'One domain, several shapes at the edge',
      p: ['The worst implementation copies controller, service, entity and table for each version. Then every bug has to be corrected twice. Versions concern the **form**, not the business logic: one service, one entity `Customer(firstName, lastName)`, and per version a DTO with a mapper. `CustomerV1.of(customer)` joins the names to `name`.',
        'For write access the old form must be translated into the new one: where does `"Asha Rao"` get cut? If that is not possible without guessing, the old version can only read. It becomes hard when behaviour changes and not only form, for example prices with and without tax. Then a separate resource is often more honest than a version. And the database migration is independent of all this: expand, migrate, contract.'],
      c: ['key', 'One service, one model; per version only DTO and mapper.'], on: ['h'], o: { mem: { c: ['Customer (domain)', '→ CustomerV1 {name}', '→ CustomerV11 {firstName, lastName}'], hl: [0] } }, note: 'record CustomerV1(String name) { static CustomerV1 of(Customer c) { … } }', m: ['1.0 / 1.1', '2 methods', '1 service'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How do you version a REST API?',
      p: ['Start with the point most candidates forget: “First I try not to. Adding fields and optional parameters breaks nobody. Only for a breaking change do I publish a new version.” Then: “Path for public APIs, header for internal ones, one place for everything. In Spring 7 the mapping annotations have `version`, with `1.1+` as a baseline; unknown versions are 400.”',
        'Then the life cycle: “The old version gets Deprecation and Sunset headers, a metric shows who uses it, and then it is removed.” “How many versions at the same time?” Two, as a rule. “What about events and messages?” There, only compatible changes, as old messages remain in the topic; that is the business of schemas. “How did you do it before Spring 7?” Path prefix or `params`/`headers` in the mapping.'],
      c: ['key', 'Avoid → one place → baseline → deprecate → measure → remove.'], on: ['client', 'strat', 'map', 'h'], o: { mem: { c: ['avoid', 'publish', 'deprecate', 'measure', 'remove'], hl: [0] } }, note: 'before Spring 7: @GetMapping(path = "/price", headers = "API-Version=1")', m: ['interviewer', 'life cycle', 'not only syntax'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Additions need no version. If one is necessary: `version = "1.1+"` on the few methods that change, no version on the others. The strategy says where the version is, which default applies and what is supported; everything else is 400.',
        'A missing version must not mean “the newest”. Old versions say in their headers when they end, and a metric says who is still there. Internally there is only one model; the versions live at the edge as DTOs.'],
      c: ['key', 'Version the operation that changes, not the application.'], on: ['client', 'strat', 'map', 'h'], o: { mem: { c: ['1.0', '1.1+', '1.2 → 1.1+', '1.3 → 400'], hl: [1] } }, note: 'spring.mvc.apiversion.use.header=API-Version   ·   .default=1.0   ·   .supported=1.2', m: ['1.2', 'highest ≤ 1.2', '200'],
      table: [['Request', 'Result'], ['1.0, method 1.0', 'exact match'], ['1.2, method 1.1+', 'baseline'], ['1.3, not published', '400'], ['none, default set', 'default version'], ['none, no default', '400'], ['none, not required', 'newest']] },
  ],
  code: { title: 'JAVA', name: 'Versions.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', src: `import java.net.URI;
import java.time.*;
import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.mock.web.MockServletContext;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.accept.StandardApiVersionDeprecationHandler;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController
@RequestMapping("/customers/{id}")
class CustomerController {
  @GetMapping(version = "1.0")
  String v1() { return "1.0: {name: 'Asha Rao'}"; }

  @GetMapping(version = "1.1+")                                     // baseline: 1.1 and everything later
  String v11() { return "1.1+: {firstName: 'Asha', lastName: 'Rao'}"; }

  @GetMapping(path = "/orders")                                     // no version: serves all of them
  String orders() { return "orders, any version"; }
}

@Configuration
@EnableWebMvc
class WebConfig implements WebMvcConfigurer {
  @Override
  public void configureApiVersioning(ApiVersionConfigurer c) {
    var old = new StandardApiVersionDeprecationHandler();
    old.configureVersion("1.0")
        .setDeprecationDate(ZonedDateTime.of(2026, 9, 1, 0, 0, 0, 0, ZoneOffset.UTC))
        .setSunsetDate(ZonedDateTime.of(2027, 3, 1, 0, 0, 0, 0, ZoneOffset.UTC))
        .setDeprecationLink(URI.create("https://api.shop.example/migrate"));
    c.useRequestHeader("API-Version").setDefaultVersion("1.0").addSupportedVersions("1.2").setDeprecationHandler(old);
  }
  @Bean CustomerController customers() { return new CustomerController(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var ctx = new AnnotationConfigWebApplicationContext();
    ctx.setServletContext(new MockServletContext());
    ctx.register(WebConfig.class);
    ctx.refresh();
    var mvc = MockMvcBuilders.webAppContextSetup(ctx).build();
    for (String v : new String[] {null, "1.0", "1", "1.1", "1.2", "1.3", "2.0", "abc"}) {
      var req = get("/customers/7");
      if (v != null) req.header("API-Version", v);
      var res = mvc.perform(req).andReturn().getResponse();
      System.out.println(v + " -> " + res.getStatus() + " " + res.getContentAsString());
      for (String h : List.of("Deprecation", "Sunset", "Link"))
        if ("1.0".equals(v)) System.out.println("    " + h + ": " + res.getHeader(h));
    }
    System.out.println(mvc.perform(get("/customers/7/orders").header("API-Version", "1.2")).andReturn().getResponse().getContentAsString());
  }
}`, out: `null -> 200 1.0: {name: 'Asha Rao'}
1.0 -> 200 1.0: {name: 'Asha Rao'}
    Deprecation: @1788220800
    Sunset: Mon, 01 Mar 2027 00:00:00 GMT
    Link: <https://api.shop.example/migrate>; rel="deprecation"; type="text/html"
1 -> 200 1.0: {name: 'Asha Rao'}
1.1 -> 200 1.1+: {firstName: 'Asha', lastName: 'Rao'}
1.2 -> 200 1.1+: {firstName: 'Asha', lastName: 'Rao'}
1.3 -> 400 
2.0 -> 400 
abc -> 400 
orders, any version` },
  codes: [
    { title: 'JAVA', name: 'WhereVersion.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', note: 'The same controller, with the version in four different places.', src: `import java.util.function.Consumer;
import org.springframework.context.annotation.*;
import org.springframework.mock.web.MockServletContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;
import org.springframework.web.servlet.config.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@RestController
class PriceController {
  @GetMapping(path = {"/price", "/{v}/price"}, version = "1") String one() { return "100"; }
  @GetMapping(path = {"/price", "/{v}/price"}, version = "2") String two() { return "{amount: 100, currency: INR}"; }
}

@Configuration
@EnableWebMvc
class WebConfig implements WebMvcConfigurer {
  static Consumer<ApiVersionConfigurer> how;
  @Override public void configureApiVersioning(ApiVersionConfigurer c) { how.accept(c); }
  @Bean PriceController prices() { return new PriceController(); }
}

public class Main {
  static void call(String name, Consumer<ApiVersionConfigurer> how, MockHttpServletRequestBuilder... requests) throws Exception {
    WebConfig.how = how;
    var ctx = new AnnotationConfigWebApplicationContext();
    ctx.setServletContext(new MockServletContext());
    ctx.register(WebConfig.class);
    ctx.refresh();
    var mvc = MockMvcBuilders.webAppContextSetup(ctx).build();
    System.out.print(name + ":");
    for (var r : requests) {
      var res = mvc.perform(r).andReturn().getResponse();
      System.out.print("  " + res.getStatus() + " " + res.getContentAsString());
    }
    System.out.println();
    ctx.close();
  }

  public static void main(String[] args) throws Exception {
    call("header", c -> c.useRequestHeader("API-Version"), get("/price").header("API-Version", "2"), get("/price"));
    call("query", c -> c.useQueryParam("v"), get("/price?v=1"), get("/price?v=2"));
    call("media type", c -> c.useMediaTypeParameter(MediaType.APPLICATION_JSON, "version"),
        get("/price").accept("application/json;version=2"));
    call("path", c -> c.usePathSegment(0), get("/v1/price"), get("/v2/price"), get("/v3/price"));
    call("not required", c -> c.useRequestHeader("API-Version").setVersionRequired(false), get("/price"), get("/price").header("API-Version", "1"));
  }
}`, out: `header:  200 {amount: 100, currency: INR}  400 
query:  200 100  200 {amount: 100, currency: INR}
media type:  200 {amount: 100, currency: INR}
path:  200 100  200 {amount: 100, currency: INR}  400 
not required:  200 {amount: 100, currency: INR}  200 100` },
    { title: 'JAVA', name: 'VersionPicker.java', noviz: true, note: 'The selection in plain Java: exact, baseline, unsupported.', src: `import java.util.*;

record Version(int major, int minor) implements Comparable<Version> {
  static Version parse(String s) {                                   // "1", "v1.2" and "1.2.0" are accepted
    String[] p = s.replaceFirst("^[vV]", "").split("\\\\.");
    return new Version(Integer.parseInt(p[0]), p.length > 1 ? Integer.parseInt(p[1]) : 0);
  }
  public int compareTo(Version o) {
    return Comparator.comparingInt(Version::major).thenComparingInt(Version::minor).compare(this, o);
  }
  @Override public String toString() { return major + "." + minor; }
}

class Router {
  private record Route(Version v, boolean baseline, String handler) { }
  private final List<Route> routes = new ArrayList<>();
  private final TreeSet<Version> supported = new TreeSet<>();

  Router add(String version, String handler) {
    boolean baseline = version.endsWith("+");
    Version v = Version.parse(baseline ? version.substring(0, version.length() - 1) : version);
    routes.add(new Route(v, baseline, handler));
    supported.add(v);
    return this;
  }
  Router supports(String version) { supported.add(Version.parse(version)); return this; }

  String route(String requested) {
    Version want = Version.parse(requested);
    if (!supported.contains(want)) return "400 unsupported, known: " + supported;
    return routes.stream()
        .filter(r -> r.v.equals(want) || r.baseline && r.v.compareTo(want) <= 0)
        .max(Comparator.comparing(Route::v))                         // the highest one that is not too new
        .map(Route::handler).orElse("404 no handler for " + want);
  }
}

public class Main {
  public static void main(String[] args) {
    var router = new Router().add("1.0", "one name").add("1.1+", "first and last name").add("2.0+", "name object").supports("1.2");
    for (String v : List.of("1", "v1.1", "1.2", "2.0", "1.3", "3"))
      System.out.println(v + " -> " + router.route(v));
  }
}`, out: `1 -> one name
v1.1 -> first and last name
1.2 -> first and last name
2.0 -> name object
1.3 -> 400 unsupported, known: [1.0, 1.1, 1.2, 2.0]
3 -> 400 unsupported, known: [1.0, 1.1, 1.2, 2.0]` },
  ],
  quiz: [
    ['Methods exist for `1.0` and `1.1+`; supported are 1.0, 1.1, 1.2. Who answers a request for 1.2?', ['Nobody, 400', 'The method with 1.1+', 'The method with 1.0', 'Both'], 1, 'The highest baseline that is not newer than the requested version.'],
    ['Which change is compatible?', ['A new optional field in the response', 'Renaming a field', 'A new required field in the request', 'A number becomes a string'], 0, 'Clients ignore fields they do not know.'],
    ['What does Spring answer for a version that is not supported?', ['404', '406', '200 with the newest version', '400'], 3, 'InvalidApiVersionException: the request is wrong, the resource exists.'],
  ],
  cheat: ['Only breaking changes need a version.', '@GetMapping(version = "1.1+"): baseline; without version: all.', 'configureApiVersioning or spring.mvc.apiversion.*.', 'Missing version: default, or 400. Not “the newest”.', 'Unknown version: 400.', 'Deprecation, Sunset, Link headers + metric by client.', 'Client: apiVersionInserter(…), .apiVersion("1.2").', 'One domain model, a DTO per version.'],
}),

'filters-interceptors': lesson({
  min: 22,
  learn: ['Name the five places for cross-cutting code and their order', 'Write a filter that is called exactly once', 'Use `preHandle` and `afterCompletion`, and know why `postHandle` disappoints', 'Supply own controller parameters with an argument resolver', 'Say when AOP is the right tool instead', 'Find the mistakes: wrong order, double calls, lost responses'],
  met: ['Place', 'Knows', 'Can'],
  boxes: [['filter', 'Filter chain', 'filter', 'Servlet: request + response'], ['inter', 'Interceptor', 'shield', 'MVC: knows the handler'], ['res', 'Argument resolver', 'key', 'one parameter'], ['h', 'Controller', 'code', '(AOP around the bean)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SEQUENCE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Where does the code go that everybody needs?',
      p: ['Each of 60 controller methods is to be measured, logged, given a request id, and checked for a valid token. And many need the current user. If you write that into each method, you have 60 copies, and the 61st method forgets the check. That is not only ugly, it is a security hole.',
        'Spring offers **five** places: servlet filters, handler interceptors, argument resolvers, controller advice and AOP aspects. All of them “do something before and after”. The difference is what each one **knows** and what it **can still change**. Those who choose by feeling end up with a filter that searches for the controller method by the URL, or an interceptor that wants to rewrite the body and cannot.'],
      c: ['key', 'Choose by two questions: what does the code need to know, what does it need to change?'], on: ['filter', 'inter', 'res', 'h'], f: [['filter', 'inter', 'good', 'request'], ['inter', 'res', 'good', 'handler'], ['res', 'h', 'good', 'argument']], o: { mem: { c: ['time', 'log', 'request id', 'token', 'current user'], hl: [3] } }, note: '60 methods × 5 concerns = 300 places ✗', m: ['5 places', '?', '?'] },
    { tag: 'CONCEPT', n: 'The order', h: 'Like an onion, with a list inside',
      p: ['The first program logs everything. On the way in: filter, `A.preHandle`, `B.preHandle`, (arguments are resolved), controller. On the way out: the body advice and the converter, `B.postHandle`, `A.postHandle`, `B.afterCompletion`, `A.afterCompletion`, filter. Inwards in the order of registration, outwards in reverse.',
        'Filters are **nested calls**: each one calls `chain.doFilter(req, res)` and waits until everything inside has finished. Interceptors are a **list**, whose callbacks the `DispatcherServlet` calls one after the other. This explains most differences: a filter can put a `try/finally` around everything and replace request or response; an interceptor can only look and say “no”.'],
      c: ['key', 'Filter: nested. Interceptor: callbacks of the DispatcherServlet.'], on: ['filter', 'inter', 'h'], f: [['filter', 'inter', 'good', 'doFilter'], ['inter', 'h', 'good', 'preHandle = true']], o: { mem: { c: ['filter in', 'A.pre', 'B.pre', 'controller', 'B.post', 'A.post', 'B.after', 'A.after', 'filter out'], hl: [3] } }, note: 'filter( A.pre → B.pre → controller → B.post → A.post → B.after → A.after )', m: ['all', 'sequence', 'in and out'] },
    { tag: 'CONCEPT', n: 'Filter', h: 'The outermost layer: sees every request',
      p: ['A filter belongs to the **servlet container**, not to Spring MVC. It sees everything: controllers, static files, Actuator, requests that end as 404, and Spring Security itself is a filter. But it knows only `HttpServletRequest` and `HttpServletResponse`; which method will answer is not yet decided.',
        'Extend `OncePerRequestFilter`. A request can pass the chain **several times**: for a forward, for the error page `/error`, after an asynchronous start. The class marks the request with an attribute and calls `doFilterInternal` only once; `shouldNotFilter` excludes paths. In Boot a bean is enough to register it for all URLs; `FilterRegistrationBean` sets the URL pattern and the order.'],
      c: ['tip', 'Request id, timing, compression, body logging, security: filter.'], on: ['filter'], f: [['filter', 'inter', 'good', 'chain.doFilter']], o: { mem: { c: ['request ✓', 'response ✓', 'handler ?'], hl: [2] } }, note: 'try { chain.doFilter(req, res); } finally { log(res.getStatus()); }', m: ['filter', 'request, response', 'wrap, replace, stop'] },
    { tag: 'CONCEPT', n: 'Interceptor', h: 'Knows which method will run',
      p: ['A `HandlerInterceptor` runs inside the `DispatcherServlet`, after the mapping. The parameter `handler` is normally a `HandlerMethod`, from which you read the method and its **annotations**: in the second program `@Needs("ADMIN")` stands on the controller method, and the interceptor checks it. A filter would have to know the URL pattern for that.',
        '`preHandle` returns `true` to go on. With `false` it is finished: **you** must have set status and body, otherwise an empty 200 goes out. `afterCompletion` runs at the end even after an exception and is the place for cleaning up. Register it with `registry.addInterceptor(new X()).addPathPatterns("/api/**").excludePathPatterns("/api/health")`. It is not called for requests without a handler.'],
      c: ['key', 'return false = you have already answered yourself.'], on: ['inter'], f: [['inter', 'h', 'bad', '403']], o: { mem: { c: ['handler = delete()', '@Needs("ADMIN")', 'user: ravi', '→ 403'], hl: [1, 3] } }, note: 'if (handler instanceof HandlerMethod m && m.getMethodAnnotation(Needs.class) instanceof Needs n) …', m: ['interceptor', 'handler, annotations', 'stop, look'] },
    { tag: 'PROBLEM', n: 'postHandle', h: 'A header in postHandle: sometimes it arrives',
      p: ['Many tutorials set a response header in `postHandle`. With `@ResponseBody` the body has **already been written** by then, since the converter runs inside the handler adapter. If the response is committed, the header is dropped without any error. Measured with Boot 4.2 and Tomcat: after a `String` result the response was committed and the header was missing; after a small JSON object it was not yet committed and the header **arrived**; after a large body it was missing again.',
        'So it depends on the type and the size of the answer: the worst kind of error, as it works in the test. `postHandle` comes from the time of server-side pages, where you add model data before the view is rendered. For REST: headers in `preHandle`, changes to the body in a `ResponseBodyAdvice`, anything at the very end in a filter with a wrapped response.'],
      c: ['warn', 'Never set headers in postHandle for REST responses.'], bad: ['inter'], o: { mem: { c: ['String → committed ✗', 'small JSON → not yet ✓', '20 kB → committed ✗'], hl: [0, 2] } }, note: 'res.setHeader("X-Time", …) in postHandle   →   depends on type and size', m: ['postHandle', 'response committed?', 'nothing reliable'] },
    { tag: 'THEORY', n: 'If B says no', h: 'afterCompletion only for those who said yes',
      p: ['In the second case of the program, B returns `false`. The controller does not run, no `postHandle` is called. `A.afterCompletion` is called, `B.afterCompletion` is **not**. The rule: cleaning up runs for every interceptor whose `preHandle` returned `true`, in reverse order. So an interceptor that opens something and then returns `false` must close it before returning.',
        'In the third case the controller throws. The `@ExceptionHandler` creates an answer, and `A.afterCompletion` receives `error=null`: the exception counts as **handled**. Only unhandled exceptions arrive there as a parameter. A metric “errors in afterCompletion” therefore remains at zero for ever as soon as there is a catch-all in the advice. Take the status instead.'],
      c: ['warn', 'ex in afterCompletion is null if an @ExceptionHandler has answered.'], on: ['inter'], bad: ['h'], o: { mem: { c: ['A.pre ✓', 'B.pre ✗', 'A.after ✓', 'B.after —'], hl: [1, 3] } }, note: 'handled exception: afterCompletion(…, null), status says the truth', m: ['interceptor', 'status', 'clean up'] },
    { tag: 'CONCEPT', n: 'Argument resolver', h: 'The current user as a parameter',
      p: ['With a `HandlerMethodArgumentResolver` you teach Spring a new kind of parameter. `supportsParameter` says which ones: those with `@CurrentUser` and the type `User`. `resolveArgument` supplies the value. In the second program the method simply reads `me(@CurrentUser User user)`; no `HttpServletRequest`, no attribute name, and in a unit test you call `me(new User("ravi", Set.of()))`.',
        '`Pageable`, `@PathVariable`, `@RequestBody`, `Principal` and `Locale` work in exactly the same way: each is a resolver. Register your own in `WebMvcConfigurer.addArgumentResolvers`. Built-in annotations come **first**, so you cannot replace `@RequestParam` with it. Suitable: user, tenant, device, parsed filter objects. Not suitable: loading entities from the database in the resolver, since then nobody sees where the query comes from.'],
      c: ['key', 'A resolver makes the dependency visible in the signature.'], on: ['res', 'h'], f: [['res', 'h', 'good', 'User[ravi]']], o: { mem: { c: ['X-Token: t2', '→ User[ravi]', '→ me(user)'], hl: [1] } }, note: 'String me(@CurrentUser User user) { return "hello " + user.name(); }', m: ['resolver', 'the parameter', 'supply a value'] },
    { tag: 'CONCEPT', n: 'Body advice', h: 'RequestBodyAdvice and ResponseBodyAdvice',
      p: ['Between the controller and the converter sits a fourth place. A `ResponseBodyAdvice` in a `@RestControllerAdvice` receives the **object** before it becomes JSON, plus the method it comes from. So you can add a header for everything annotated with `@Audited`, or sign a body. `RequestBodyAdvice` does the same for incoming bodies, for example to decrypt them.',
        'A popular misuse: to wrap all answers into `{"success":true,"data":…}`. This duplicates what the status already says, breaks `String` results (the string converter has already been chosen and gets a map: `ClassCastException`), and makes the OpenAPI document wrong. Leave the body as the controller delivers it, and use headers for metadata.'],
      c: ['warn', 'No global envelope through ResponseBodyAdvice. HTTP already has a status.'], on: ['h'], o: { mem: { c: ['return value', '→ beforeBodyWrite', '→ converter', '→ bytes'], hl: [1] } }, note: 'Object beforeBodyWrite(Object body, MethodParameter type, MediaType mt, …)', m: ['body advice', 'object + method', 'change before JSON'] },
    { tag: 'CONCEPT', n: 'AOP', h: 'Around the bean, without HTTP',
      p: ['An aspect encloses **method calls on beans**, no matter where they come from: controller, scheduler, message listener. It knows the arguments and the return value as Java objects and knows nothing of HTTP. `@Transactional`, `@Cacheable`, `@PreAuthorize` and `@Retryable` work like this.',
        'So the dividing line is clear. Is it about the request (header, status, URL)? Then a filter or an interceptor. Is it about a business operation (“every call of `pay` is recorded”)? Then an aspect on the **service**, as otherwise a call from a batch job would go unrecorded. An aspect on controllers is rarely right; and it only works for calls through the proxy, not for `this.method()`.'],
      c: ['key', 'HTTP → filter/interceptor. Business method → aspect.'], on: ['h'], o: { mem: { c: ['controller → proxy → service', 'scheduler → proxy → service', 'listener → proxy → service'], hl: [0, 1, 2] } }, note: '@Around("@annotation(audited)") Object record(ProceedingJoinPoint pjp, Audited audited) { … }', m: ['aspect', 'arguments, result', 'change, retry, stop'],
      table: [['Place', 'Knows', 'Typical'], ['Filter', 'request, response', 'request id, time, CORS, security'], ['Interceptor', '+ handler method', 'annotation check, locale, rate limit per method'], ['Argument resolver', 'one parameter', 'current user, tenant, Pageable'], ['Body advice', 'return object', 'signature, header per type'], ['Aspect', 'Java call', 'transaction, cache, audit']] },
    { tag: 'PROBLEM', n: 'Errors outside', h: 'An exception in a filter does not reach the advice',
      p: ['`@ExceptionHandler` is a part of the `DispatcherServlet`. A filter lies outside: if it throws, nobody in MVC notices. The container makes a 500 of it and Boot forwards to `/error`, which gives another JSON format than your `ProblemDetail`. An exception in `preHandle`, on the other hand, **does** reach the advice, since interceptors run inside.',
        'Solutions for filters: write the answer directly (`res.setStatus(401)` and a small JSON), or inject the `HandlerExceptionResolver` with the qualifier `handlerExceptionResolver` and call `resolveException(req, res, null, e)`. Then your advice also answers for filters. And do not forget: after writing **no** `chain.doFilter`, so `return`.'],
      c: ['warn', 'Filter exception → /error. Interceptor exception → @ExceptionHandler.'], bad: ['filter'], on: ['inter'], o: { mem: { c: ['filter throws → /error', 'preHandle throws → advice ✓', 'controller throws → advice ✓'], hl: [0] } }, note: 'resolver.resolveException(req, res, null, e); return;   // in the filter', m: ['filter', 'no advice', 'answer yourself'] },
    { tag: 'CASE', n: 'The body is gone', h: 'Logging the request body in a filter',
      p: ['Someone reads `req.getInputStream()` in a filter to log the body. After that every `@RequestBody` fails with “Required request body is missing”, because a stream can be read only **once**. The solution is called `ContentCachingRequestWrapper`: it copies what others read. So log **after** `chain.doFilter`, when the controller has read the body.',
        'For the response it is `ContentCachingResponseWrapper`, and the classic mistake is to forget `copyBodyToResponse()` at the end: the client receives an empty answer. Both keep the whole body in memory, so limit the size and leave out downloads and event streams. And think of the content: passwords, tokens, card numbers do not belong in the log. Better log fields than bodies.'],
      c: ['warn', 'A request body can be read only once. Wrap it, log afterwards, copy the response back.'], bad: ['filter', 'h'], o: { mem: { c: ['body (1×)', 'filter reads', 'controller: empty'], hl: [2] } }, note: 'var r = new ContentCachingRequestWrapper(req, 10_000); chain.doFilter(r, res); log(r.getContentAsString());', m: ['filter', 'body', 'only with a wrapper'] },
    { tag: 'PROBLEM', n: 'Order and double', h: 'Three configuration errors',
      p: ['**Double registration.** In Boot every `Filter` bean is registered by itself. If you also add it to the security chain with `addFilterBefore`, it runs in two chains; a `OncePerRequestFilter` hides this, but it then runs at the wrong position. Remedy: a `FilterRegistrationBean` with `setEnabled(false)`, or no bean at all. **Order.** A filter without `@Order` comes late, after security; a request id then is missing in the log entries of refused requests.',
        '**Interceptor on the error page.** With `addPathPatterns("/**")` the interceptor also runs for the internal dispatch to `/error`. A check that calls `sendError(401)` there runs again for the error page, and the actual message can get lost. Exclude `/error`. And: an interceptor is no substitute for security. Paths with a slash at the end or other mappings can slip past the pattern; access rules belong in Spring Security.'],
      c: ['warn', 'Filter bean = registered automatically. Exclude /error from interceptors.'], bad: ['filter', 'inter'], o: { mem: { c: ['bean → container chain', 'addFilterBefore → security chain', '2 chains'], hl: [2] } }, note: 'var reg = new FilterRegistrationBean<>(myFilter); reg.setEnabled(false);   // only in the security chain', m: ['filter', '@Order', 'check the position'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Filter, interceptor or aspect?',
      p: ['The short answer: “A filter belongs to the servlet container, sees every request and can replace request and response, but does not know the controller. An interceptor runs in the DispatcherServlet and knows the handler method with its annotations. An aspect encloses bean methods and knows nothing of HTTP.” Then one example each: request id, annotation check, transaction.',
        'Follow-ups: “Which order?” Filter, `preHandle`, argument resolver, aspect around the controller, controller, and back. “Where does Spring Security sit?” In the filter chain, before the DispatcherServlet; method security is AOP. “What happens with `return false`?” You have to write the answer, `afterCompletion` runs only for the earlier ones. “How do you measure the duration of a request?” Not at all by hand: Boot has `http.server.requests`.'],
      c: ['key', 'Container → MVC → bean: three layers, three tools.'], on: ['filter', 'inter', 'res', 'h'], o: { mem: { c: ['container: filter', 'MVC: interceptor, resolver, advice', 'bean: aspect'], hl: [1] } }, note: 'security chain = filter   ·   @PreAuthorize = aspect', m: ['3 layers', 'one example each', 'done'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Take the innermost place that can do it: a resolver for one parameter, an interceptor if the method matters, a filter only if really **every** request is concerned or the bytes have to be wrapped, an aspect if it is not about HTTP at all.',
        'The mini version in the third program fits on one page: filters as nested lambdas, interceptors as a list with a counter for those who said yes. If you can write that, you will never again look up the order.'],
      c: ['key', 'Knows what? Can do what? Then the place follows by itself.'], on: ['filter', 'inter', 'res', 'h'], o: { mem: { c: ['filter', 'interceptor', 'resolver', 'advice', 'aspect'], hl: [1, 2] } }, note: 'passed++ after every true   →   afterCompletion for passed−1 … 0', m: ['5 places', 'innermost', 'that suffices'],
      table: [['Need', 'Place'], ['Request id in every log line', 'filter, very early'], ['Check an annotation of the method', 'interceptor'], ['User as a parameter', 'argument resolver'], ['Error format', '@ExceptionHandler'], ['Header per return type', 'ResponseBodyAdvice'], ['Audit of business operations', 'aspect on the service'], ['Access rules', 'Spring Security']] },
  ],
  code: { title: 'JAVA', name: 'WholeChain.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', src: `import java.io.IOException;
import java.util.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.core.MethodParameter;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.http.server.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseBodyAdvice;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

class Log { static void it(String s) { System.out.println("  " + s); } }

class TimingFilter extends OncePerRequestFilter {
  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws ServletException, IOException {
    Log.it("filter in: " + req.getRequestURI());
    try { chain.doFilter(req, res); }
    finally { Log.it("filter out: " + res.getStatus()); }
  }
}

class Guard implements HandlerInterceptor {
  final String name; final boolean open;
  Guard(String name, boolean open) { this.name = name; this.open = open; }

  @Override public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
    Log.it(name + ".preHandle " + (handler instanceof HandlerMethod m ? m.getMethod().getName() + "()" : "other"));
    if (!open) res.setStatus(403);
    return open;
  }
  @Override public void postHandle(HttpServletRequest req, HttpServletResponse res, Object handler, ModelAndView mv) { Log.it(name + ".postHandle committed=" + res.isCommitted()); }
  @Override public void afterCompletion(HttpServletRequest req, HttpServletResponse res, Object handler, Exception e) { Log.it(name + ".afterCompletion error=" + e); }
}

@RestControllerAdvice
class Wrap implements ResponseBodyAdvice<Object> {
  @Override public boolean supports(MethodParameter type, Class<? extends HttpMessageConverter<?>> converter) { return true; }
  @Override public Object beforeBodyWrite(Object body, MethodParameter type, MediaType mt, Class<? extends HttpMessageConverter<?>> converter,
                                          ServerHttpRequest req, ServerHttpResponse res) { Log.it("body advice: " + body); return body; }
  @ExceptionHandler String failed(IllegalStateException e) { Log.it("@ExceptionHandler " + e.getMessage()); return "sorry"; }
}

@RestController
class HelloController {
  @GetMapping("/hello") String hello() { Log.it("controller"); return "hi"; }
  @GetMapping("/fail") String fail() { Log.it("controller throws"); throw new IllegalStateException("boom"); }
}

public class Main {
  static void call(String title, String url, HandlerInterceptor... guards) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new HelloController()).setControllerAdvice(new Wrap())
        .addFilters(new TimingFilter()).addInterceptors(guards).build();
    System.out.println(title);
    mvc.perform(get(url));
  }

  public static void main(String[] args) throws Exception {
    call("good case", "/hello", new Guard("A", true), new Guard("B", true));
    call("B says no", "/hello", new Guard("A", true), new Guard("B", false));
    call("the controller throws", "/fail", new Guard("A", true));
  }
}`, out: `good case
  filter in: /hello
  A.preHandle hello()
  B.preHandle hello()
  controller
  body advice: hi
  B.postHandle committed=false
  A.postHandle committed=false
  B.afterCompletion error=null
  A.afterCompletion error=null
  filter out: 200
B says no
  filter in: /hello
  A.preHandle hello()
  B.preHandle hello()
  A.afterCompletion error=null
  filter out: 403
the controller throws
  filter in: /fail
  A.preHandle fail()
  controller throws
  @ExceptionHandler boom
  body advice: sorry
  A.afterCompletion error=null
  filter out: 200` },
  codes: [
    { title: 'JAVA', name: 'CurrentUser.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', note: 'An interceptor that reads annotations, and a resolver for @CurrentUser.', src: `import java.lang.annotation.*;
import java.util.*;
import jakarta.servlet.http.*;
import org.springframework.core.MethodParameter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.method.support.*;
import org.springframework.web.servlet.HandlerInterceptor;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
@interface CurrentUser { }

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@interface Needs { String value(); }

record User(String name, Set<String> roles) { }

class UserInterceptor implements HandlerInterceptor {                 // knows the handler and its annotations
  private static final Map<String, User> TOKENS = Map.of("t1", new User("asha", Set.of("ADMIN")), "t2", new User("ravi", Set.of()));

  @Override public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws Exception {
    User user = TOKENS.get(Objects.requireNonNullElse(req.getHeader("X-Token"), ""));
    if (user == null) { res.sendError(401, "who are you?"); return false; }
    if (handler instanceof HandlerMethod m && m.getMethodAnnotation(Needs.class) instanceof Needs n && !user.roles().contains(n.value())) {
      res.sendError(403, "needs " + n.value());
      return false;
    }
    req.setAttribute("user", user);
    return true;
  }
}

class UserResolver implements HandlerMethodArgumentResolver {         // supplies the parameter
  @Override public boolean supportsParameter(MethodParameter p) {
    return p.hasParameterAnnotation(CurrentUser.class) && p.getParameterType() == User.class;
  }
  @Override public Object resolveArgument(MethodParameter p, ModelAndViewContainer mav, NativeWebRequest req, WebDataBinderFactory f) {
    return req.getAttribute("user", NativeWebRequest.SCOPE_REQUEST);
  }
}

@RestController
class AccountController {
  @GetMapping("/me") String me(@CurrentUser User user) { return "hello " + user.name(); }
  @Needs("ADMIN")
  @DeleteMapping("/accounts/{id}") String delete(@PathVariable long id, @CurrentUser User user) { return user.name() + " deleted " + id; }
  @GetMapping("/health") String health() { return "up"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var mvc = MockMvcBuilders.standaloneSetup(new AccountController())
        .addMappedInterceptors(new String[] {"/me", "/accounts/**"}, new UserInterceptor())
        .setCustomArgumentResolvers(new UserResolver()).build();
    for (var r : List.of(get("/me").header("X-Token", "t2"), get("/me"), delete("/accounts/5").header("X-Token", "t2"),
        delete("/accounts/5").header("X-Token", "t1"), get("/health"))) {
      var x = mvc.perform(r).andReturn();
      System.out.println(x.getRequest().getMethod() + " " + x.getRequest().getRequestURI() + " -> " + x.getResponse().getStatus()
          + " " + (x.getResponse().getErrorMessage() != null ? x.getResponse().getErrorMessage() : x.getResponse().getContentAsString()));
    }
  }
}`, out: `GET /me -> 200 hello ravi
GET /me -> 401 who are you?
DELETE /accounts/5 -> 403 needs ADMIN
DELETE /accounts/5 -> 200 asha deleted 5
GET /health -> 200 up` },
    { title: 'JAVA', name: 'MiniChain.java', note: 'The same two mechanisms in plain Java: nested filters, a list of interceptors.', src: `import java.util.*;
import java.util.function.*;

record Request(String path, Map<String, String> headers) { }
class Response { int status = 200; String body = ""; }

interface Chain { void next(Request req, Response res); }
interface Filter { void filter(Request req, Response res, Chain chain); }

interface Interceptor {
  default boolean before(Request req, Response res) { return true; }
  default void done(Request req, Response res, RuntimeException e) { }
}

class Server {
  private final List<Filter> filters = new ArrayList<>();
  private final List<Interceptor> interceptors = new ArrayList<>();
  private final Function<Request, String> controller;
  Server(Function<Request, String> controller) { this.controller = controller; }
  Server filter(Filter f) { filters.add(f); return this; }
  Server interceptor(Interceptor i) { interceptors.add(i); return this; }

  Response handle(Request req) {
    var res = new Response();
    Chain chain = this::dispatch;                                   // the innermost link
    for (Filter f : filters.reversed()) {                           // filters wrap each other: nested calls
      Chain inner = chain;
      chain = (q, s) -> f.filter(q, s, inner);
    }
    chain.next(req, res);
    return res;
  }

  private void dispatch(Request req, Response res) {                // interceptors are a list with call-backs
    int passed = 0;
    RuntimeException error = null;
    try {
      for (Interceptor i : interceptors) {
        if (!i.before(req, res)) return;                            // finally still runs for those that passed
        passed++;
      }
      res.body = controller.apply(req);
    } catch (RuntimeException e) {
      error = e;
      res.status = 500;
    } finally {
      while (passed-- > 0) interceptors.get(passed).done(req, res, error);
    }
  }
}

public class Main {
  static Interceptor named(String name) {
    return new Interceptor() {
      public boolean before(Request q, Response s) {
        System.out.println("    " + name + " before");
        if (q.headers().containsKey("stop-" + name)) { s.status = 403; return false; }
        return true;
      }
      public void done(Request q, Response s, RuntimeException e) { System.out.println("    " + name + " done " + s.status); }
    };
  }

  public static void main(String[] args) {
    var server = new Server(q -> { if (q.path().equals("/bug")) throw new IllegalStateException(); return "hi"; })
        .filter((q, s, c) -> { System.out.println("  outer in"); c.next(q, s); System.out.println("  outer out " + s.status); })
        .filter((q, s, c) -> { if (q.path().startsWith("/admin")) { s.status = 401; return; } c.next(q, s); })
        .interceptor(named("A")).interceptor(named("B"));
    for (var r : List.of(new Request("/", Map.of()), new Request("/admin", Map.of()), new Request("/", Map.of("stop-B", "")), new Request("/bug", Map.of()))) {
      System.out.println(r.path() + " " + r.headers().keySet());
      server.handle(r);
    }
  }
}`, out: `/ []
  outer in
    A before
    B before
    B done 200
    A done 200
  outer out 200
/admin []
  outer in
  outer out 401
/ [stop-B]
  outer in
    A before
    B before
    A done 403
  outer out 403
/bug []
  outer in
    A before
    B before
    B done 500
    A done 500
  outer out 500` },
  ],
  quiz: [
    ['Which place knows the annotations of the controller method?', ['The filter', 'The interceptor', 'The servlet container', 'None'], 1, 'The handler parameter is a HandlerMethod.'],
    ['A returns true in preHandle, B returns false. Whose afterCompletion is called?', ['Both', 'Only B’s', 'None', 'Only A’s'], 3, 'Only those that returned true are cleaned up.'],
    ['A filter throws `TokenExpired`. Who answers?', ['The /error page', 'The @RestControllerAdvice', 'The controller', 'The interceptor'], 0, 'The advice works only within the DispatcherServlet.'],
  ],
  cheat: ['Order: filter → preHandle → resolver → controller → body advice → postHandle → afterCompletion → filter.', 'OncePerRequestFilter, then chain.doFilter in try/finally.', 'preHandle false: write the response yourself.', 'No headers in postHandle for REST.', 'afterCompletion: ex is null if it was handled.', 'Resolver: supportsParameter + resolveArgument.', 'Filter bean is registered by itself; FilterRegistrationBean for order and URL.', 'Body: ContentCaching…Wrapper, copyBodyToResponse().'],
}),

'cors-multipart-async': lesson({
  min: 24,
  learn: ['Explain what CORS protects and what it does not', 'Configure CORS once, centrally and tightly', 'Accept uploads without filling heap or disk', 'Deliver downloads, ranges and large exports', 'Choose between Callable, DeferredResult, virtual threads and SSE', 'Run SseEmitter with timeout, heartbeat and resuming'],
  met: ['Request', 'Server', 'Result'],
  boxes: [['page', 'Browser page', 'globe', 'https://shop.example'], ['cors', 'CorsFilter', 'shield', 'before everything'], ['ctl', 'Controller', 'route', 'files, async, events'], ['work', 'Work', 'gear', 'disk, other threads']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ON THE WIRE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three things JSON endpoints do not need',
      p: ['The first endpoints are finished, then come three requests. The front end runs on `shop.example`, the API on `api.shop.example`, and the browser says “blocked by CORS policy”. Customers are to upload photos of 8 MB and download invoices. And the order page should show “shipped” immediately, without asking every second.',
        'All three leave the simple pattern “JSON in, JSON out, done”. CORS is a conversation between browser and server **before** your controller. Files do not fit into memory. And open connections no longer fit the model “one request occupies one thread for 20 ms”. Spring has a small tool for each of the three; the difficulty lies in the limits.'],
      c: ['key', 'CORS: who may read. Files: how much. Async: how long.'], on: ['page', 'ctl'], bad: ['cors'], f: [['page', 'cors', 'bad', 'other origin']], o: { mem: { c: ['CORS', 'upload 8 MB', 'download', 'live events'], hl: [0] } }, note: 'Access to fetch at \'https://api.shop.example\' … has been blocked by CORS policy', m: ['JSON', 'one thread, 20 ms', 'no longer enough'] },
    { tag: 'THEORY', n: 'What CORS is', h: 'A relaxation, not a protection of the server',
      p: ['By default a script may not **read** responses from another origin (scheme + host + port). That protects the user: otherwise any page could read your online banking with your cookies. CORS lets a server allow exceptions: “scripts from `https://shop.example` may read my answers”. The **browser** enforces this. curl, Postman, a mobile app and an attacker’s server do not care about CORS.',
        'Case 6 of the third program is the one most people do not know: a simple `POST` with `text/plain` from `evil.example` **is sent and executed**; only the response stays hidden from the script. CORS therefore does not protect against unwanted writing. For that there are CSRF tokens, `SameSite` cookies and the check of the `Content-Type`.'],
      c: ['warn', 'CORS restricts reading in the browser. It replaces neither login nor CSRF protection.'], on: ['page', 'cors'], bad: ['work'], o: { mem: { c: ['GET evil → sent, hidden', 'POST text/plain evil → EXECUTED, hidden'], hl: [1] } }, note: 'origin = scheme + host + port      http://shop.example ≠ https://shop.example', m: ['other origin', 'executed', 'not readable'], hub: [['rest', 'cors']] },
    { tag: 'CONCEPT', n: 'Preflight', h: 'OPTIONS asks first',
      p: ['Everything that a simple HTML form could not send needs a **preflight**: `PUT`, `PATCH`, `DELETE`, the content type `application/json`, own headers such as `Authorization`. The browser first sends `OPTIONS` with `Access-Control-Request-Method` and `…-Headers`. Only if the answer permits origin, method and headers does the real request follow.',
        'Spring answers preflights itself, they never reach your controller. In the first program, the allowed origin gets 200 with `Access-Control-Allow-Origin`, the foreign origin and the method `DELETE` get 403. `setMaxAge(3600)` lets the browser remember the answer, which saves one round trip per call; Chrome caps it at two hours.'],
      c: ['key', 'JSON or Authorization → always a preflight.'], on: ['page', 'cors'], f: [['page', 'cors', 'good', 'OPTIONS'], ['cors', 'page', 'good', '200 + Allow-*']], o: { mem: { c: ['Origin: shop.example', 'Request-Method: POST', '→ Allow-Origin', '→ Max-Age: 3600'], hl: [2] } }, note: 'OPTIONS /files/f1   Origin: https://shop.example   Access-Control-Request-Method: POST', m: ['OPTIONS', 'CorsFilter', '200 / 403'] },
    { tag: 'CODE', n: 'Configure', h: 'One place, exact origins',
      p: ['There are three ways: `@CrossOrigin` on a controller, `WebMvcConfigurer.addCorsMappings`, or a bean `CorsConfigurationSource`. The last one is the best, because **Spring Security** uses it too (`http.cors(withDefaults())`) and then answers preflights before the login check. Without that, the preflight, which never carries a token, gets 401, and the browser reports a CORS error although the cause is security.',
        'List exact origins per environment in the configuration. `@CrossOrigin` without parameters allows **all**. `*` together with `allowCredentials(true)` is refused by Spring with an exception, as the standard forbids it; `allowedOriginPatterns("*")` gets around this and opens your API with cookies to every page in the world. Headers a script is to read, such as `Location`, belong in `exposedHeaders`.'],
      c: ['warn', 'Never allowedOriginPatterns("*") with credentials.'], on: ['cors'], o: { mem: { c: ['origins: exact', 'methods: GET, POST', 'headers: content-type', 'credentials: true'], hl: [0] } }, note: '@Bean CorsConfigurationSource cors() { … source.registerCorsConfiguration("/api/**", c); }', m: ['1 bean', 'MVC + Security', 'same rules'] },
    { tag: 'CONCEPT', n: 'Upload', h: 'MultipartFile is a reference to a temporary file',
      p: ['`multipart/form-data` consists of parts with a name, headers and content. `@RequestPart("file") MultipartFile file` gives you one, `@RequestPart("meta") Meta meta` converts a JSON part into an object. Tomcat writes the parts to a temporary directory and deletes them after the request; with `file-size-threshold` (default 0) small ones stay in memory.',
        'The defaults of Boot are small: **1 MB** per file, **10 MB** per request. Above them there is a `MaxUploadSizeExceededException`, with the status 413. So raise `spring.servlet.multipart.max-file-size` deliberately, and also the limit of the reverse proxy (nginx: 1 MB). Use `transferTo(path)` or copy the stream. `getBytes()` with 200 MB × 20 users is an `OutOfMemoryError`.'],
      c: ['key', 'Limits on three levels: proxy, Boot, your own check.'], on: ['ctl', 'work'], f: [['page', 'ctl', 'good', 'multipart'], ['ctl', 'work', 'good', 'temp file']], o: { mem: { c: ['--boundary', 'name="file"; filename="a.png"', '89 50 4E 47 …', '--boundary--'], hl: [1] } }, note: 'spring.servlet.multipart.max-file-size=10MB   ·   max-request-size=12MB', m: ['8 MB', 'temp file', '201'] },
    { tag: 'PROBLEM', n: 'Trust no file', h: '../../a.png with the type image/png, content <script>',
      p: ['The name comes from the client. `Path.of(dir, file.getOriginalFilename())` with `../../etc/cron.d/x` writes wherever the attacker wants (**path traversal**). So use your own name, as in the program: an id; store the original name only as text. The content type comes from the client too. The program checks the first bytes and refuses the second upload with 415, although it claims `image/png`.',
        'Further rules: store files outside the web root or in an object store, deliver them from another domain or with `Content-Disposition: attachment` and `X-Content-Type-Options: nosniff`, so that HTML or SVG does not run as a script in your origin. Unpack archives only with a limit (zip bomb). Virus scan before other people can download. For large files: a pre-signed URL, so that the browser uploads directly to S3.'],
      c: ['warn', 'Name, type and size from the client are claims.'], bad: ['page'], on: ['ctl'], f: [['page', 'ctl', 'bad', '<script>']], o: { mem: { c: ['name ../../a.png', 'type image/png', 'bytes 3C 73 63 …'], hl: [0, 2] } }, note: 'upload -> 415 not a PNG, although it says image/png', m: ['"image/png"', 'magic bytes', '415'], hub: [['rest', 'file-upload-api']] },
    { tag: 'CONCEPT', n: 'Download', h: 'Return a Resource, get ranges as a gift',
      p: ['If a controller returns `ResponseEntity<Resource>`, Spring copies in small blocks and sets the length. If the client asks for `Range: bytes=0-3`, it answers **206** with exactly this part; you see it in the last line of the output. This makes video seeking and resumed downloads work without a line of code. Use `FileSystemResource` or an `InputStreamResource` for a foreign stream (then without ranges).',
        'Build the file name with `ContentDisposition`, never by string concatenation. It writes two forms, the second in UTF-8 for names such as `invoice € 7.png`, and escapes quotation marks and line breaks. Long delivery occupies a thread and, with an open transaction, also a **database connection**: load the data first, then deliver outside of the transaction.'],
      c: ['tip', 'Resource + ContentDisposition: length, ranges and names are right.'], on: ['ctl', 'page'], f: [['ctl', 'page', 'good', '206 bytes 0-3/8']], o: { mem: { c: ['89 50 4E 47', '0D 0A 1A 0A'], hl: [0] } }, note: "attachment; filename=\"invoice _ 7.png\"; filename*=UTF-8''invoice%20%E2%82%AC%207.png", m: ['Range: 0-3', 'ResourceRegion', '206'] },
    { tag: 'THEORY', n: 'Why async', h: 'A waiting request should not occupy a platform thread',
      p: ['Tomcat has 200 threads by default. If a request waits ten seconds for an event, 200 waiting users are enough, and the server stands still although the CPU does nothing. With **asynchronous requests** the controller returns immediately, the thread goes back to the pool, the connection stays open. Later any thread supplies the result, and Tomcat completes the response.',
        'With **virtual threads** (`spring.threads.virtual.enabled=true`, Java 21) the argument changes: a blocked virtual thread costs some kilobytes, so for slow calls you simply write blocking code. Asynchronous types remain necessary where the result comes from **outside**: another request, a message, or many events on one connection.'],
      c: ['key', 'Slow calls: virtual threads. Results from outside: DeferredResult, SSE.'], on: ['ctl', 'work'], o: { mem: { c: ['200 threads', '200 × waiting', 'request 201 ✗'], hl: [2] } }, note: 'spring.threads.virtual.enabled=true', m: ['201 requests', '200 threads', 'queue'], hub: [['sys', 'realtime-push']] },
    { tag: 'CONCEPT', n: 'Callable, Deferred', h: 'Two ways to answer later',
      p: ['A `Callable<T>` says: “compute that in another thread”. Spring runs it on an executor; the first line in the output proves it. It is the simplest form and, with virtual threads, almost superfluous. A `DeferredResult<T>` says: “I do not know yet who will deliver.” The controller puts it into a queue and returns; `POST /publish` fetches it and calls `setResult`, and the **other** request gets its answer.',
        'This is how long polling works: the client asks, the server answers as soon as there is something, or after the timeout with “nothing new”. The program sets the timeout value in the constructor. Without one, a timeout becomes a **503**. Remove the waiting object in `onCompletion`, otherwise the map grows with every closed browser. And with several instances the message must reach all of them, through Redis or Kafka.'],
      c: ['tip', 'Always: timeout value and clean-up in onCompletion.'], on: ['ctl', 'work'], f: [['page', 'ctl', 'good', 'GET /wait'], ['work', 'ctl', 'good', 'setResult']], o: { mem: { c: ['waiting: [result]', 'POST /publish', '→ “order 7 shipped”'], hl: [2] } }, note: 'new DeferredResult<String>(ms, "timeout, ask again")', m: ['GET /wait', 'no thread', 'later 200'] },
    { tag: 'CONCEPT', n: 'SSE', h: 'One connection, many events',
      p: ['Server-Sent Events are a normal HTTP response that does not end: `text/event-stream` with blocks of `id:`, `event:` and `data:`, separated by an empty line. In the browser `new EventSource("/prices")` is sufficient, and it **reconnects by itself**. It sends the last id in `Last-Event-ID`; the program reads it and continues with event 2 after id 1, so nothing is lost.',
        'In Spring you return an `SseEmitter` and call `send` from another thread. SSE goes in one direction only, as text. That covers notifications, progress, dashboards and the **token stream of language models**. If the client has to send continuously as well, such as in a game or a common editor, take WebSocket.'],
      c: ['key', 'Server → client, text, automatic reconnect: SSE.'], on: ['ctl', 'page'], f: [['ctl', 'page', 'good', 'id:2 … id:3']], o: { mem: { c: ['Last-Event-ID: 1', 'id:2 price 200', 'id:3 price 300'], hl: [1, 2] } }, note: 'id:2\\nevent:price\\ndata:{"cents":200}\\n\\n', m: ['EventSource', 'SseEmitter', 'event stream'], hub: [['rest', 'websockets-sse']] },
    { tag: 'PROBLEM', n: 'SSE in operation', h: 'Works locally, silent behind the proxy',
      p: ['Four typical errors. **Buffering**: nginx collects the response; `X-Accel-Buffering: no` or `proxy_buffering off` helps. **Idle**: proxies close quiet connections after about 60 seconds; send a comment `:ping` as a heartbeat every 15 to 30 seconds. **Timeout**: an emitter without a value uses that of the server (Tomcat: 30 s); set it deliberately.',
        '**Dead clients**: you notice that the browser is gone only when the next `send` throws an `IOException`. So: a thread-safe collection of emitters, remove in `onCompletion`, `onTimeout` and `onError`, and one slow client must not hold up the others. Also note: with HTTP/1.1 a browser opens at most six connections per host, so several tabs block each other; HTTP/2 solves that.'],
      c: ['warn', 'Heartbeat, timeout, remove dead emitters, switch off proxy buffering.'], bad: ['cors'], on: ['ctl'], o: { mem: { c: ['emitter A', 'emitter B ✗ IOException', 'emitter C', ':ping'], hl: [1] } }, note: 'emitter.onCompletion(() -> emitters.remove(emitter)); emitter.send(SseEmitter.event().comment("ping"));', m: ['proxy', '60 s quiet', 'cut'] },
    { tag: 'CASE', n: 'Large export', h: '2 GB of CSV with 20 MB of heap',
      p: ['“Export all orders” with a `List<Order>` and a `StringBuilder` needs several gigabytes. `StreamingResponseBody` gives you the `OutputStream` of the response: read row by row from the database, write row by row. Memory remains constant, and the first bytes arrive at once. Spring runs it on its own executor, not on the Tomcat thread.',
        'Two catches. The status 200 is sent **before** the first row; if row 900 000 fails, you can only break off the connection. The client must recognise this, for example by a final line with the number of rows. And the database must really stream: with JPA `Stream<Order>` in a read-only transaction plus `setFetchSize`, with MySQL special settings. For exports lasting minutes, a job with 202, a status URL and a file in object storage is better.'],
      c: ['warn', 'After the first byte there is no more status 500.'], on: ['ctl', 'work'], f: [['work', 'ctl', 'good', 'row by row'], ['ctl', 'page', 'good', 'chunks']], o: { mem: { c: ['1;row', '2;row', '3;row', '…'], hl: [0] } }, note: 'return out -> rows.forEach(r -> write(out, r));', m: ['GET /export', 'constant heap', 'chunked'],
      table: [['Type', 'Who delivers', 'For'], ['T', 'this thread', 'normal case'], ['Callable<T>', 'executor', 'slow call without virtual threads'], ['DeferredResult<T>', 'anyone, later', 'long polling, messages'], ['SseEmitter', 'anyone, repeatedly', 'events, tokens'], ['StreamingResponseBody', 'you, bytes', 'large export'], ['Resource', 'Spring', 'files, ranges']] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'Four questions that always come',
      p: ['“What does CORS protect?” The user from foreign scripts reading answers; not the server. “Why does it work in Postman but not in the browser?” Because only the browser enforces CORS. “Polling, long polling, SSE or WebSocket?” Rare changes: polling. Server to client: SSE. Both directions: WebSocket. Justify with operation: SSE is ordinary HTTP and goes through proxies and authentication.',
        '“How do you accept 5 GB files?” Not through the application: a pre-signed URL for object storage with multipart upload; the application only checks permission and registers the file. “What happens to async requests on shutdown?” With graceful shutdown the server waits up to `spring.lifecycle.timeout-per-shutdown-phase`; close long streams yourself, `EventSource` reconnects to another instance.'],
      c: ['key', 'CORS: browser. Large files: past the application. Events: SSE.'], on: ['page', 'cors', 'ctl', 'work'], o: { mem: { c: ['CORS', 'pre-signed URL', 'SSE', 'graceful shutdown'], hl: [1, 2] } }, note: 'curl ignores CORS. The browser does not.', m: ['interviewer', '4 questions', 'short answers'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['CORS: one bean, exact origins, also known to Spring Security; it allows reading and is no access protection. Uploads: limits on every level, own names, check the content, nothing completely into memory. Downloads: `Resource` and `ContentDisposition`.',
        'Waiting: virtual threads for slow calls, `DeferredResult` for a result from outside, `SseEmitter` for many events, `StreamingResponseBody` for large outputs. Everything that stays open needs a timeout, a heartbeat and someone who cleans up.'],
      c: ['key', 'Everything open needs an end: limit, timeout, clean-up.'], on: ['page', 'cors', 'ctl', 'work'], o: { mem: { c: ['exact origins', 'limits', 'timeout', 'heartbeat'], hl: [0, 2] } }, note: 'CorsConfigurationSource · max-file-size · SseEmitter(timeout) · :ping', m: ['open', 'limited', 'cleaned up'],
      table: [['Symptom', 'Cause'], ['CORS error with 401 on OPTIONS', 'Security without http.cors()'], ['413', 'max-file-size or proxy'], ['Events arrive in blocks', 'proxy buffers'], ['Stream ends after 30/60 s', 'timeout, no heartbeat'], ['OutOfMemoryError on upload', 'getBytes()'], ['503 after waiting', 'DeferredResult without a timeout value']] },
  ],
  code: { title: 'JAVA', name: 'CorsAndFiles.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test)', src: `import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.core.io.*;
import org.springframework.http.*;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.web.multipart.MultipartFile;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@RestController
class FileController {
  private final Map<String, byte[]> store = new TreeMap<>();

  @PostMapping(path = "/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  ResponseEntity<String> upload(@RequestPart("file") MultipartFile file, @RequestParam(defaultValue = "") String note) throws Exception {
    byte[] b = file.getBytes();                                        // small file: otherwise copy the stream
    boolean png = b.length > 4 && b[0] == (byte) 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G';
    if (!png) return ResponseEntity.status(415).body("not a PNG, although it says " + file.getContentType());
    String id = "f" + (store.size() + 1);                              // own name, never the one from the client
    store.put(id, b);
    return ResponseEntity.status(201).body(id + " from '" + file.getOriginalFilename() + "', " + b.length + " bytes, note=" + note);
  }

  @GetMapping("/files/{id}")
  ResponseEntity<Resource> download(@PathVariable String id) {
    return ResponseEntity.ok().contentType(MediaType.IMAGE_PNG)
        .header("Content-Disposition", ContentDisposition.attachment().filename("invoice € 7.png", StandardCharsets.UTF_8).build().toString())
        .body(new ByteArrayResource(store.get(id)));
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var cors = new CorsConfiguration();
    cors.setAllowedOrigins(List.of("https://shop.example"));
    cors.setAllowedMethods(List.of("GET", "POST"));
    cors.setAllowedHeaders(List.of("content-type"));
    cors.setAllowCredentials(true);
    cors.setMaxAge(3600L);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/files/**", cors);
    var mvc = MockMvcBuilders.standaloneSetup(new FileController()).addFilters(new CorsFilter(source)).build();

    for (String[] q : new String[][] {{"https://shop.example", "POST"}, {"https://evil.example", "POST"}, {"https://shop.example", "DELETE"}}) {
      var r = mvc.perform(options("/files/f1").header("Origin", q[0]).header("Access-Control-Request-Method", q[1])).andReturn().getResponse();
      System.out.println("preflight " + q[0] + " " + q[1] + " -> " + r.getStatus() + " allow-origin=" + r.getHeader("Access-Control-Allow-Origin")
          + " methods=" + r.getHeader("Access-Control-Allow-Methods"));
    }

    byte[] png = {(byte) 0x89, 'P', 'N', 'G', 13, 10, 26, 10};
    for (byte[] content : List.of(png, "<script>".getBytes())) {
      var r = mvc.perform(multipart("/files").file(new MockMultipartFile("file", "../../a.png", "image/png", content)).param("note", "May")).andReturn().getResponse();
      System.out.println("upload -> " + r.getStatus() + " " + r.getContentAsString());
    }
    var all = mvc.perform(get("/files/f1").header("Origin", "https://shop.example")).andReturn().getResponse();
    System.out.println("download -> " + all.getStatus() + " " + all.getContentAsByteArray().length + " bytes, allow-origin=" + all.getHeader("Access-Control-Allow-Origin"));
    System.out.println("  " + all.getHeader("Content-Disposition"));
    var part = mvc.perform(get("/files/f1").header("Range", "bytes=0-3")).andReturn().getResponse();
    System.out.println("range -> " + part.getStatus() + " " + part.getHeader("Content-Range"));
  }
}`, out: `preflight https://shop.example POST -> 200 allow-origin=https://shop.example methods=GET,POST
preflight https://evil.example POST -> 403 allow-origin=null methods=null
preflight https://shop.example DELETE -> 403 allow-origin=null methods=null
upload -> 201 f1 from '../../a.png', 8 bytes, note=May
upload -> 415 not a PNG, although it says image/png
download -> 200 8 bytes, allow-origin=https://shop.example
  attachment; filename="invoice _ 7.png"; filename*=UTF-8''invoice%20%E2%82%AC%207.png
range -> 206 bytes 0-3/8` },
  codes: [
    { title: 'JAVA', name: 'AsyncAndSse.java', lib: 'Spring Boot 4.2 (spring-boot-starter-webmvc)', note: 'A real Tomcat: Callable, long polling with DeferredResult, SSE with Last-Event-ID, a streamed export.', src: `package shop;

import java.net.URI;
import java.net.http.*;
import java.time.Duration;
import java.util.concurrent.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.async.DeferredResult;
import org.springframework.web.servlet.mvc.method.annotation.*;

@RestController
class LiveController {
  private final BlockingQueue<DeferredResult<String>> waiting = new LinkedBlockingQueue<>();

  @GetMapping("/callable") Callable<String> callable() {                // another thread computes, Tomcat's is free again
    String first = Thread.currentThread().getName();
    return () -> "other thread: " + !Thread.currentThread().getName().equals(first);
  }

  @GetMapping("/wait") DeferredResult<String> await(@RequestParam long ms) {      // long polling
    var result = new DeferredResult<String>(ms, "timeout, ask again");
    waiting.add(result);
    return result;
  }
  @PostMapping("/publish") boolean publish(@RequestBody String message) throws InterruptedException {
    return waiting.take().setResult(message);                           // answers the waiting request
  }

  @GetMapping(path = "/prices", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  SseEmitter prices(@RequestHeader(name = "Last-Event-ID", defaultValue = "0") int last) {
    var emitter = new SseEmitter(5000L);
    Thread.ofVirtual().start(() -> {
      try {
        for (int id = last + 1; id <= 3; id++)
          emitter.send(SseEmitter.event().id("" + id).name("price").data("{\\"cents\\":" + id * 100 + "}"));
        emitter.complete();
      } catch (Exception e) { emitter.completeWithError(e); }           // the client has gone
    });
    return emitter;
  }

  @GetMapping("/export") StreamingResponseBody export() {               // large download without a large buffer
    return out -> { for (int i = 1; i <= 3; i++) out.write((i + ";row\\n").getBytes()); };
  }
}

@SpringBootApplication
public class Main {
  public static void main(String[] args) throws Exception {
    var ctx = (WebServerApplicationContext) SpringApplication.run(Main.class, "--server.port=0", "--server.address=127.0.0.1");
    String base = "http://127.0.0.1:" + ctx.getWebServer().getPort();
    var http = HttpClient.newHttpClient();
    HttpResponse.BodyHandler<String> text = HttpResponse.BodyHandlers.ofString();

    System.out.println(http.send(HttpRequest.newBuilder(URI.create(base + "/callable")).build(), text).body());

    var poll = http.sendAsync(HttpRequest.newBuilder(URI.create(base + "/wait?ms=10000")).build(), text);
    http.send(HttpRequest.newBuilder(URI.create(base + "/publish")).POST(HttpRequest.BodyPublishers.ofString("order 7 shipped")).build(), text);
    System.out.println("long poll: " + poll.get(10, TimeUnit.SECONDS).body());
    System.out.println("nobody publishes: " + http.send(HttpRequest.newBuilder(URI.create(base + "/wait?ms=50")).build(), text).body());

    var sse = http.send(HttpRequest.newBuilder(URI.create(base + "/prices")).header("Last-Event-ID", "1").timeout(Duration.ofSeconds(10)).build(), text);
    System.out.println(sse.headers().firstValue("content-type").orElse("") + "\\n" + sse.body().strip());
    System.out.print(http.send(HttpRequest.newBuilder(URI.create(base + "/export")).build(), text).body());
    ((org.springframework.context.ConfigurableApplicationContext) ctx).close();
  }
}`, out: `other thread: true
long poll: order 7 shipped
nobody publishes: timeout, ask again
text/event-stream
id:2
event:price
data: {"cents":200}

id:3
event:price
data: {"cents":300}
1;row
2;row
3;row` },
    { title: 'JAVA', name: 'CorsDecision.java', note: 'What the browser decides, in plain Java. Pay attention to case 6.', src: `import java.util.*;

record Policy(Set<String> origins, Set<String> methods, Set<String> headers, boolean credentials) {
  Policy {
    if (credentials && origins.contains("*")) throw new IllegalArgumentException("credentials need exact origins, not *");
  }
}

class Browser {
  private static final Set<String> SIMPLE_METHODS = Set.of("GET", "HEAD", "POST");
  private static final Set<String> SIMPLE_TYPES = Set.of("text/plain", "multipart/form-data", "application/x-www-form-urlencoded");

  static boolean needsPreflight(String method, Map<String, String> headers) {
    return !SIMPLE_METHODS.contains(method) || headers.entrySet().stream().anyMatch(h ->
        h.getKey().equals("content-type") ? !SIMPLE_TYPES.contains(h.getValue()) : !h.getKey().equals("accept"));
  }

  static String call(String page, String api, Policy policy, String method, Map<String, String> headers) {
    if (page.equals(api)) return "same origin, no CORS";
    boolean origin = policy.origins().contains("*") || policy.origins().contains(page);
    if (needsPreflight(method, headers)) {
      if (!origin) return "OPTIONS refused, the request is never sent";
      if (!SIMPLE_METHODS.contains(method) && !policy.methods().contains(method)) return "OPTIONS refused: " + method;
      for (String h : headers.keySet()) if (!policy.headers().contains(h)) return "OPTIONS refused: header " + h;
      return "OPTIONS ok, then " + method;
    }
    return origin ? method + " sent, response readable" : method + " sent and EXECUTED, response hidden from the script";
  }
}

public class Main {
  public static void main(String[] args) {
    var policy = new Policy(Set.of("https://shop.example"), Set.of("PUT"), Set.of("content-type"), true);
    String api = "https://api.shop.example", shop = "https://shop.example", evil = "https://evil.example";
    var json = new TreeMap<>(Map.of("content-type", "application/json"));
    System.out.println("1 " + Browser.call(api, api, policy, "DELETE", Map.of()));
    System.out.println("2 " + Browser.call(shop, api, policy, "GET", Map.of()));
    System.out.println("3 " + Browser.call(shop, api, policy, "POST", json));
    System.out.println("4 " + Browser.call(shop, api, policy, "DELETE", Map.of()));
    System.out.println("5 " + Browser.call(evil, api, policy, "POST", json));
    System.out.println("6 " + Browser.call(evil, api, policy, "POST", Map.of("content-type", "text/plain")));
    System.out.println("7 " + Browser.call("http://shop.example", api, policy, "PUT", Map.of()));
    try { new Policy(Set.of("*"), Set.of(), Set.of(), true); } catch (IllegalArgumentException e) { System.out.println("8 " + e.getMessage()); }
  }
}`, out: `1 same origin, no CORS
2 GET sent, response readable
3 OPTIONS ok, then POST
4 OPTIONS refused: DELETE
5 OPTIONS refused, the request is never sent
6 POST sent and EXECUTED, response hidden from the script
7 OPTIONS refused, the request is never sent
8 credentials need exact origins, not *` },
  ],
  quiz: [
    ['A page on evil.example sends a `POST` with `text/plain` to your API, which does not allow this origin. What happens?', ['The request is not sent', 'The request is executed, the script cannot read the response', 'The browser asks the user', 'The server never receives it because of CORS'], 1, 'It is a simple request without preflight. Against this, CSRF protection helps.'],
    ['Which type suits “the answer comes as soon as another request publishes something”?', ['Callable', 'Resource', 'DeferredResult', 'StreamingResponseBody'], 2, 'Any thread can call setResult later.'],
    ['Why may `getOriginalFilename()` not be used as a path?', ['It can contain ../', 'It is always null', 'It is too short', 'It is in UTF-16'], 0, 'Path traversal: use your own name.'],
  ],
  cheat: ['CORS restricts reading in the browser, not access.', 'Bean CorsConfigurationSource + http.cors(withDefaults()).', 'No * with credentials.', 'Boot: 1 MB per file, 10 MB per request.', 'Own file names, check magic bytes, transferTo instead of getBytes.', 'Resource: ranges and length by itself.', 'DeferredResult(timeout, value), onCompletion cleans up.', 'SseEmitter: timeout, heartbeat, Last-Event-ID, remove dead ones.'],
}),

'http-clients': lesson({
  min: 24,
  learn: ['Choose between RestClient, WebClient, HTTP interfaces and RestTemplate', 'Build a RestClient with timeouts, headers and interceptors', 'Encode URLs safely with templates', 'Turn error responses into domain exceptions', 'Repeat only what may be repeated', 'Test clients without a network'],
  met: ['Call', 'On the wire', 'Result'],
  boxes: [['svc', 'Service', 'gear', 'knows only an interface'], ['client', 'RestClient', 'globe', 'URL, body, errors'], ['pool', 'HTTP library', 'chip', 'connections, timeouts'], ['api', 'Foreign API', 'server', 'slow, broken, changed']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CALL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One slow partner brings your shop down',
      p: ['Your service calls the payment provider. Normally that takes 80 ms. One evening the provider stops answering: it accepts the connection and says nothing. Your client has **no timeout**, so each call waits for ever. After a minute all 200 Tomcat threads wait for the payment, and the product page, which has nothing to do with payments, does not answer either.',
        'Calling an HTTP API is one line. Calling it so that you survive the failures of others is the actual subject: timeouts, error mapping, repeating, limits. In Spring there are four clients to choose from, and the code in your service should know none of them.'],
      c: ['key', 'A call without a timeout is a bug, even if it works today.'], on: ['svc'], bad: ['api'], f: [['svc', 'client', 'good', 'pay()'], ['client', 'api', 'bad', '… no answer']], o: { mem: { c: ['thread 1 waits', 'thread 2 waits', '…', 'thread 200 waits'], hl: [3] } }, note: 'RestClient.create().get().uri(url).retrieve()   // no timeout at all with the JDK client ✗', m: ['pay()', 'silence', '200 threads blocked'] },
    { tag: 'CONCEPT', n: 'Four clients', h: 'RestClient is the normal case', v: 'RestClient: Spring 6.1',
      p: ['**RestClient** is blocking with a fluent API; together with virtual threads it is the right choice for almost everything. **WebClient** is reactive and comes with WebFlux; you need it for streams of events and for reactive applications. **HTTP interfaces** are not a separate client but a layer above: you describe the API as a Java interface, Spring builds the rest.',
        '**RestTemplate** is the old one with its dozens of overloaded methods. Since Spring 7.1 it is marked `@Deprecated(forRemoval = true)`; new code should not use it. Migration can be gradual: `RestClient.create(restTemplate)` takes over its converters, interceptors and request factory. OpenFeign is in maintenance mode, and HTTP interfaces replace it.'],
      c: ['key', 'New: RestClient or an HTTP interface. RestTemplate: deprecated since 7.1.'], on: ['client'], o: { mem: { c: ['RestClient', 'WebClient', 'HTTP interface', 'RestTemplate †'], hl: [0, 2] } }, note: 'RestClient.create(oldRestTemplate)   // migrate step by step', m: ['which one?', 'same HTTP', 'RestClient'],
      table: [['Client', 'Style', 'For'], ['RestClient', 'blocking, fluent', 'normal case'], ['HTTP interface', 'declarative', 'several endpoints of one API'], ['WebClient', 'reactive', 'streams, WebFlux'], ['RestTemplate', 'blocking, old', 'only existing code'], ['java.net.http.HttpClient', 'JDK', 'without Spring']] },
    { tag: 'CODE', n: 'The fluent API', h: 'Method, URI, body, retrieve, body',
      p: ['`client.get().uri("/quotes/{s}", "INFY").retrieve().body(Quote.class)` reads from left to right. For generic types use `new ParameterizedTypeReference<List<Quote>>() { }`, since `List.class` would give a list of maps (type erasure). `toEntity(Quote.class)` also provides status and headers, `toBodilessEntity()` is for calls without a result.',
        'A trap: `retrieve()` sends **nothing yet**. Only `body`, `toEntity` or `toBodilessEntity` start the request. `client.delete().uri("/orders/7").retrieve();` compiles, does nothing and reports no error. And `body(…)` returns `null` for an empty answer such as 204; `requiredBody(…)` (Spring 7) throws an exception instead.'],
      c: ['warn', 'retrieve() alone sends nothing. End with body, toEntity or toBodilessEntity.'], on: ['client', 'api'], f: [['client', 'api', 'good', 'GET /quotes/INFY'], ['api', 'client', 'good', '200 JSON']], o: { mem: { c: ['get()', 'uri()', 'retrieve()', 'body() ← sends'], hl: [3] } }, note: 'List<Quote> all = client.get().uri("/quotes").retrieve().body(new ParameterizedTypeReference<>() { });', m: ['body(Quote.class)', 'GET', 'Quote'] },
    { tag: 'CONCEPT', n: 'Build once', h: 'One RestClient per foreign API',
      p: ['A `RestClient` is immutable and thread-safe. Build **one per partner** as a bean: base URL, timeouts, default headers, interceptors. In Boot let `RestClient.Builder` be injected instead of writing `RestClient.builder()`: the injected one already has the JSON converters, the metrics, the tracing headers and the SSL settings. It is a prototype bean, so each injection gets its own copy.',
        'An interceptor surrounds every request of this client: logging, a correlation id, a fresh token. The program logs the status in one. Do not read the response body in an interceptor without buffering, otherwise it is gone for the converter. For tokens with OAuth2, Spring Security supplies a finished `OAuth2ClientHttpRequestInterceptor`.'],
      c: ['tip', 'Inject RestClient.Builder: then metrics and tracing are included.'], on: ['client', 'pool'], o: { mem: { c: ['baseUrl', 'timeouts', 'Authorization', 'interceptor'], hl: [1] } }, note: '@Bean RestClient payments(RestClient.Builder b) { return b.baseUrl("https://pay.example").build(); }', m: ['1 bean', 'shared', 'thread-safe'] },
    { tag: 'THEORY', n: 'Timeouts', h: 'Connect, read, and the whole thing',
      p: ['**Connect timeout**: how long until the connection stands; 1 to 2 seconds, since in a data centre it takes milliseconds. **Read timeout**: how long to wait for the answer; derive it from the p99 of the partner plus a reserve, not “30 seconds to be on the safe side”. With a connection pool there is a third one: how long to wait for a **free connection**. If it is missing, a full pool blocks just like a silent server.',
        'In Boot: `spring.http.clients.connect-timeout=2s` and `spring.http.clients.read-timeout=3s` for all injected builders. The program sets 2 seconds and calls a path that sleeps for 6: `ResourceAccessException` with the cause `HttpTimeoutException`. And your own timeouts must be **shorter** than that of your callers; otherwise you work on something nobody waits for any more.'],
      c: ['key', 'Connect short, read by measurement, pool limited, total below that of the caller.'], on: ['pool'], bad: ['api'], f: [['client', 'api', 'bad', '2 s … cut']], o: { mem: { c: ['pool: 0.5 s', 'connect: 2 s', 'read: 2 s'], hl: [2] } }, note: 'spring.http.clients.connect-timeout=2s   ·   spring.http.clients.read-timeout=3s', m: ['/quotes/SLOW', '2 s', 'ResourceAccessException'], hub: [['rest', 'timeouts-retries']] },
    { tag: 'PROBLEM', n: 'Build URLs', h: '“a&b c” becomes three parameters',
      p: ['`"/search?q=" + input` breaks as soon as the input contains `&`, `#`, `+` or a space. In the worst case it is an attack: with the id `../admin/delete` a path is formed that you never wanted to call. So use **templates**: `.uri("/quotes/{s}", input)` encodes each value completely, including `/`.',
        'For query parameters it must also go through a placeholder: `queryParam("q", "{q}").build("a&b c")` gives `q=a%26b%20c`, as the program shows. If you insert the value directly with `queryParam("q", "a+b")`, the plus sign stays as it is, and many servers read it as a space. And never hand over a string that is already encoded: `%20` becomes `%2520`. For finished URLs take `URI.create(…)`.'],
      c: ['warn', 'Values always through {placeholders}, never by concatenation.'], bad: ['svc'], on: ['client'], o: { mem: { c: ['a&b c', '→ a%26b%20c', 'a/b → a%2Fb'], hl: [1, 2] } }, note: 'uri(b -> b.path("/quotes").queryParam("q", "{q}").build("a&b c"))', m: ['q = a&b c', '?q=a%26b%20c', '1 parameter'] },
    { tag: 'CONCEPT', n: 'Error responses', h: '4xx and 5xx become exceptions',
      p: ['By default `retrieve()` throws for every status from 400: `HttpClientErrorException` with subclasses such as `NotFound` and `TooManyRequests`, `HttpServerErrorException` for 5xx. No answer at all (timeout, refused connection, DNS) is a `ResourceAccessException`. If the content type does not match, for example an HTML page of a proxy with status 200, an `UnknownContentTypeException` comes. All extend `RestClientException`.',
        'With `onStatus(predicate, handler)` you translate a status into your own exception, as the program does for 404. `exchange((req, res) -> …)` gives you full control, then **nothing** is thrown automatically. The error body can be read: `e.getResponseBodyAs(ProblemDetail.class)`. An `onStatus` handler that throws nothing means “treat it as a success”.'],
      c: ['key', 'Three groups: 4xx (my mistake), 5xx (theirs), no answer (unknown).'], on: ['client'], bad: ['api'], f: [['api', 'client', 'bad', '404'], ['client', 'svc', 'good', 'UnknownSymbol']], o: { mem: { c: ['404 → NotFound', '503 → HttpServerError…', 'timeout → ResourceAccess…'], hl: [2] } }, note: '.onStatus(s -> s.value() == 404, (req, res) -> { throw new UnknownSymbol(symbol); })', m: ['/quotes/NONE', '404', 'UnknownSymbol'] },
    { tag: 'CONCEPT', n: 'HTTP interface', h: 'Describe the API, Spring writes the client', v: 'Spring 6, groups: Spring 7',
      p: ['The second program contains an interface with `@HttpExchange`, `@GetExchange`, `@PostExchange` and the known parameter annotations. `HttpServiceProxyFactory` creates the implementation: a JDK proxy that builds the request from method and arguments. An optional parameter that is `null` is omitted. The return type decides: object, list, `ResponseEntity`, `void`.',
        'With Spring 7 the factory code disappears: `@ImportHttpServices(group = "pay", types = PaymentApi.class)` registers the bean, and Boot takes base URL and timeouts from `spring.http.serviceclient.pay.base-url`. The same interface may be implemented by a controller; that is tempting, but it couples client and server to one jar. For foreign APIs: one interface with exactly the five methods you need.'],
      c: ['key', 'Interface = documentation, client and seam for tests in one.'], on: ['svc', 'client'], f: [['svc', 'client', 'good', 'api.find("p1")'], ['client', 'api', 'good', 'GET /payments/p1']], o: { mem: { c: ['@GetExchange("/{id}")', 'Payment find(String id)', '→ proxy'], hl: [1] } }, note: '@PostExchange ResponseEntity<Payment> create(@RequestHeader("Idempotency-Key") String key, @RequestBody NewPayment p);', m: ['find("p1")', 'GET /payments/p1', 'Payment'] },
    { tag: 'THEORY', n: 'Retry?', h: 'Only what is temporary and repeatable',
      p: ['Two questions decide. **Is the error temporary?** Timeout, 429, 502, 503, 504: yes. 400, 401, 404, 409: no, the answer will be the same. **May the request be executed twice?** `GET`, `PUT`, `DELETE` yes, they are idempotent. `POST` after a timeout: no, because the first one may have gone through, and you charge the customer twice. Only with an **idempotency key** may it be repeated; the third program shows exactly this difference.',
        'Wait between attempts: 100, 200, 400 ms, plus random **jitter**, so that 1000 clients do not come back at the same instant. Respect `Retry-After`. At most three attempts and a total budget. In Spring 7 `@Retryable` and `RetryTemplate` are in the core. And repeat at **one** level only: three levels with three attempts each make 27 calls out of one.'],
      c: ['warn', 'Never repeat a POST without an idempotency key.'], on: ['client'], bad: ['api'], f: [['client', 'api', 'bad', '503'], ['client', 'api', 'good', '2nd attempt']], o: { mem: { c: ['GET 503 → repeat', 'GET 404 → no', 'POST timeout → no', 'POST + key → repeat'], hl: [2, 3] } }, note: 'wait = base · 2ⁿ + jitter   ·   at most 3 attempts   ·   total budget', m: ['3 attempts', '100 + 200 ms', 'ok'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'PROBLEM', n: 'Protect yourself', h: 'Circuit breaker and bulkhead',
      p: ['If the partner is down for half an hour, retries make it worse: each of your requests waits for the full timeout several times. A **circuit breaker** counts errors; if more than half of the last calls fail, it opens and refuses immediately for some time, then lets a few test calls through. You save threads, the partner can recover. Resilience4j supplies it.',
        'A **bulkhead** limits how many calls run to one partner at the same time, for example 20. Then at most 20 threads hang, and the product page lives. With virtual threads this is more important than before, as no thread pool limits them any longer. And think about the **answer without the partner**: an old price from the cache, “payment will be confirmed later”, or an honest 503.'],
      c: ['key', 'Timeout + limit + circuit breaker + fallback.'], on: ['client', 'svc'], bad: ['api'], o: { mem: { c: ['closed: all through', 'open: refused at once', 'half-open: test'], hl: [1] } }, note: 'timeout → retry (few) → circuit breaker → bulkhead → fallback', m: ['partner down', '0 ms instead of 3 s', 'fallback'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'CASE', n: 'Connections', h: '“Connection reset” every morning at 7',
      p: ['Creating a connection with TLS costs two to three round trips, so clients keep connections open and reuse them. The firewall or the load balancer silently discards quiet ones after some minutes. At 7 o’clock the first request takes such a dead connection from the pool and fails with “Connection reset” or hangs. Set the keep-alive time **below** that of the other side.',
        'Which library does the work? Boot takes Apache HttpClient, Jetty, Reactor Netty or the **JDK client**, depending on what is on the class path; `spring.http.clients.imperative.factory` fixes it. With Apache the pool has only **5 connections per host** by default, which under load looks like a slow partner. The JDK client speaks HTTP/2 and multiplexes. And always read or close the response with `exchange`, otherwise connections leak.'],
      c: ['tip', 'Slow calls although the partner is fast? Look at the waiting time for a connection.'], on: ['pool'], bad: ['api'], o: { mem: { c: ['conn 1 dead', 'conn 2', 'conn 3', 'conn 4', 'conn 5', 'request 6 waits'], hl: [0, 5] } }, note: 'Apache HttpClient: maxPerRoute = 5, maxTotal = 25 by default', m: ['request 6', 'waits for the pool', 'looks slow'] },
    { tag: 'CODE', n: 'Testing', h: 'MockRestServiceServer, WireMock, contract',
      p: ['`MockRestServiceServer.bindTo(builder)` replaces the network layer: the second program checks URL, method, header and body and returns prepared answers. Fast, without a port, but timeouts and connections are not tested. In Boot `@RestClientTest(PaymentClient.class)` sets this up. For **real** HTTP there is WireMock, or the JDK server of the first program: delays, broken connections, 503 twice and then 200.',
        'Test above all what does not occur in the happy case: timeout, 500 with HTML, an empty body, an unknown enum value, additional fields. For the question whether the **partner** still answers as your mock claims, a contract test or a nightly test against the sandbox helps. In the service test you replace only your own interface `PaymentGateway`.'],
      c: ['tip', 'Unit: your own interface. Client: mock server. Error cases: WireMock.'], on: ['svc', 'client'], o: { mem: { c: ['expect(requestTo …)', 'andExpect(header …)', 'andRespond(withSuccess …)', 'verify()'], hl: [3] } }, note: 'var server = MockRestServiceServer.bindTo(builder).build();   …   server.verify();', m: ['api.find("p9")', 'no network', 'NotFound 404'] },
    { tag: 'TRADE-OFF', n: 'An adapter', h: 'Foreign names do not belong in your domain',
      p: ['If `StripePaymentIntentResponse` appears in your `OrderService`, every change of the provider wanders through your whole application. Put an **interface of your own** in between: `interface PaymentGateway { Receipt charge(Order o); }`. The adapter knows the foreign records, the URL, the status codes and the errors, and translates: foreign JSON into your types, `TooManyRequests` into `PaymentUnavailable`.',
        'This costs two small classes per partner and pays back quickly: the provider can be replaced, the test needs no HTTP, and the decision on retries has one place. For an internal service with three calls an HTTP interface alone is enough. One more rule: never call a foreign API within an open **database transaction**. It holds the connection for as long as the partner takes.'],
      c: ['key', 'Own interface inside, foreign details in the adapter, no HTTP in the transaction.'], on: ['svc', 'client'], f: [['svc', 'client', 'good', 'charge(order)']], o: { mem: { c: ['OrderService', 'PaymentGateway', 'StripeAdapter', 'RestClient'], hl: [1] } }, note: 'class StripeAdapter implements PaymentGateway { private final StripeApi api; … }', m: ['charge(order)', 'adapter', 'Receipt'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'What do you pay attention to when calling another service?',
      p: ['A list in the right order: “Timeouts for connect and read, shorter than my caller’s. A limit on simultaneous calls. Retries only for temporary errors and idempotent requests, with backoff and jitter. A circuit breaker for longer failures, with a fallback. Errors translated into my own exceptions. Metrics per partner: rate, errors, duration.”',
        'Then the Spring part: “RestClient with an injected builder, or an HTTP interface; RestTemplate is deprecated since 7.1.” “When WebClient?” For streams and reactive applications. “What if you need five calls?” In parallel, with virtual threads and structured concurrency or `CompletableFuture`, with a common deadline. “The POST timed out, what now?” Unknown state: repeat with the same key or query the status.'],
      c: ['key', 'A timeout does not mean “it failed”. It means “I do not know”.'], on: ['svc', 'client', 'pool', 'api'], o: { mem: { c: ['timeout', 'limit', 'retry', 'breaker', 'fallback', 'metrics'], hl: [0] } }, note: 'http.client.requests{uri="/quotes/{s}",status="503"}', m: ['interviewer', '6 points', 'in order'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['One `RestClient` per partner, built from the injected builder, with timeouts. Values through placeholders. Exceptions translated at the edge. An HTTP interface if the API has several endpoints. `retrieve()` needs an ending.',
        'Repeat only temporary errors of repeatable requests, few times, with growing pauses and at one level. Limit simultaneous calls, and know what your application does without the partner.'],
      c: ['key', 'Expect every call to hang, fail, or answer nonsense.'], on: ['svc', 'client', 'pool', 'api'], o: { mem: { c: ['timeouts', '{placeholders}', 'own exceptions', 'idempotent retries'], hl: [0, 3] } }, note: 'RestClient.Builder injected · spring.http.clients.read-timeout · onStatus · RetryTemplate', m: ['every call', 'can fail', 'prepared'],
      table: [['Event', 'Reaction'], ['400, 404, 409', 'domain exception, no retry'], ['401', 'renew the token once'], ['429, 503', 'wait (Retry-After), retry'], ['502, 504, timeout', 'retry only if idempotent'], ['down for longer', 'circuit breaker, fallback'], ['200 with nonsense', 'treat as a failure of the partner']] },
  ],
  code: { title: 'JAVA', name: 'RestClientTour.java', lib: 'Spring Boot 4.2 (spring-web, Jackson 3)', src: `import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.http.HttpClient;
import java.time.Duration;
import java.util.*;
import com.sun.net.httpserver.*;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.*;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.*;

record Quote(String symbol, int cents) { }
class UnknownSymbol extends RuntimeException { UnknownSymbol(String s) { super("no quote for " + s); } }

class FakeApi {                                                       // a small server of the JDK, so everything is real HTTP
  final HttpServer http = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 50);
  FakeApi() throws IOException {
    http.createContext("/", ex -> {
      String path = ex.getRequestURI().toString(), body = new String(ex.getRequestBody().readAllBytes());
      System.out.println("  > " + ex.getRequestMethod() + " " + path + " auth=" + ex.getRequestHeaders().getFirst("Authorization") + (body.isEmpty() ? "" : " " + body));
      if (path.endsWith("/SLOW")) try { Thread.sleep(6000); } catch (InterruptedException e) { return; }
      int status = path.endsWith("/NONE") ? 404 : path.endsWith("/DOWN") ? 503 : 200;
      String json = status != 200 ? "{\\"detail\\":\\"status " + status + "\\"}"
          : path.startsWith("/quotes?") ? "[{\\"symbol\\":\\"INFY\\",\\"cents\\":100},{\\"symbol\\":\\"TCS\\",\\"cents\\":200}]" : "{\\"symbol\\":\\"INFY\\",\\"cents\\":100,\\"extra\\":true}";
      ex.getResponseHeaders().set("Content-Type", "application/json");
      ex.sendResponseHeaders(status, json.length());
      ex.getResponseBody().write(json.getBytes());
      ex.close();
    });
    http.setExecutor(Runnable::run);
    http.start();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var api = new FakeApi();
    var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build());
    factory.setReadTimeout(Duration.ofSeconds(2));
    RestClient client = RestClient.builder()
        .baseUrl("http://127.0.0.1:" + api.http.getAddress().getPort())
        .requestFactory(factory)
        .defaultHeader("Authorization", "Bearer t1")
        .requestInterceptor((req, body, next) -> { var res = next.execute(req, body); System.out.println("  < " + res.getStatusCode().value()); return res; })
        .build();

    System.out.println(client.get().uri("/quotes/{s}", "INFY").retrieve().body(Quote.class));
    List<Quote> all = client.get().uri(b -> b.path("/quotes").queryParam("q", "{q}").build("a&b c"))
        .retrieve().body(new ParameterizedTypeReference<>() { });
    System.out.println(all.getLast());
    var created = client.post().uri("/quotes").contentType(MediaType.APPLICATION_JSON).body(new Quote("WIT", 5)).retrieve().toBodilessEntity();
    System.out.println(created.getStatusCode());

    try { client.get().uri("/quotes/NONE").retrieve().body(Quote.class); }
    catch (HttpClientErrorException.NotFound e) { System.out.println(e.getMessage() + " | " + e.getResponseBodyAs(Map.class)); }
    try {
      client.get().uri("/quotes/NONE").retrieve()
          .onStatus(s -> s.value() == 404, (req, res) -> { throw new UnknownSymbol("NONE"); }).body(Quote.class);
    } catch (UnknownSymbol e) { System.out.println(e.getMessage()); }
    try { client.get().uri("/quotes/DOWN").retrieve().body(Quote.class); }
    catch (HttpServerErrorException e) { System.out.println(e.getStatusCode() + " -> a retry may help"); }
    try { client.get().uri("/quotes/SLOW").retrieve().body(Quote.class); }
    catch (ResourceAccessException e) { System.out.println("no answer: " + e.getCause().getClass().getSimpleName()); }
    api.http.stop(0);
    System.exit(0);
  }
}`, out: `  > GET /quotes/INFY auth=Bearer t1
  < 200
Quote[symbol=INFY, cents=100]
  > GET /quotes?q=a%26b%20c auth=Bearer t1
  < 200
Quote[symbol=TCS, cents=200]
  > POST /quotes auth=Bearer t1 {"symbol":"WIT","cents":5}
  < 200
200 OK
  > GET /quotes/NONE auth=Bearer t1
  < 404
404 Not Found: "{"detail":"status 404"}" | {detail=status 404}
  > GET /quotes/NONE auth=Bearer t1
  < 404
no quote for NONE
  > GET /quotes/DOWN auth=Bearer t1
  < 503
503 SERVICE_UNAVAILABLE -> a retry may help
  > GET /quotes/SLOW auth=Bearer t1
no answer: HttpTimeoutException` },
  codes: [
    { title: 'JAVA', name: 'HttpInterface.java', lib: 'Spring Boot 4.2 (spring-web, spring-test, Jackson 3)', note: 'An interface becomes a client; MockRestServiceServer checks what would go over the network.', src: `import java.util.*;
import org.springframework.http.*;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.*;
import static org.springframework.test.web.client.response.MockRestResponseCreators.*;

record Payment(String id, int cents, String state) { }
record NewPayment(int cents) { }

@HttpExchange(url = "/payments", accept = "application/json")
interface PaymentApi {                                                // no implementation: Spring builds a proxy
  @GetExchange("/{id}")
  Payment find(@PathVariable String id);

  @GetExchange
  List<Payment> search(@RequestParam String state, @RequestParam(required = false) Integer min);

  @PostExchange
  ResponseEntity<Payment> create(@RequestHeader("Idempotency-Key") String key, @RequestBody NewPayment payment);
}

public class Main {
  public static void main(String[] args) {
    RestClient.Builder builder = RestClient.builder().baseUrl("https://pay.example");
    var server = MockRestServiceServer.bindTo(builder).build();       // replaces the network, checks the requests
    PaymentApi api = HttpServiceProxyFactory.builderFor(RestClientAdapter.create(builder.build())).build().createClient(PaymentApi.class);

    server.expect(requestTo("https://pay.example/payments/p1")).andExpect(method(HttpMethod.GET))
        .andRespond(withSuccess("{\\"id\\":\\"p1\\",\\"cents\\":500,\\"state\\":\\"PAID\\"}", MediaType.APPLICATION_JSON));
    server.expect(requestTo("https://pay.example/payments?state=OPEN"))
        .andRespond(withSuccess("[]", MediaType.APPLICATION_JSON));
    server.expect(requestTo("https://pay.example/payments")).andExpect(header("Idempotency-Key", "k-1")).andExpect(content().string("{\\"cents\\":700}"))
        .andRespond(withStatus(HttpStatus.CREATED).contentType(MediaType.APPLICATION_JSON).body("{\\"id\\":\\"p2\\",\\"cents\\":700,\\"state\\":\\"OPEN\\"}"));
    server.expect(requestTo("https://pay.example/payments/p9")).andRespond(withResourceNotFound());

    System.out.println(api.find("p1"));
    System.out.println(api.search("OPEN", null));
    var created = api.create("k-1", new NewPayment(700));
    System.out.println(created.getStatusCode() + " " + created.getBody());
    try { api.find("p9"); } catch (RestClientResponseException e) { System.out.println(e.getClass().getSimpleName() + " " + e.getStatusCode().value()); }
    server.verify();                                                  // all expected requests were sent
    System.out.println("proxy: " + java.lang.reflect.Proxy.isProxyClass(api.getClass()));
  }
}`, out: `Payment[id=p1, cents=500, state=PAID]
[]
201 CREATED Payment[id=p2, cents=700, state=OPEN]
NotFound 404
proxy: true` },
    { title: 'JAVA', name: 'RetryPolicyDemo.java', note: 'Who may be repeated? The decision in plain Java, with waiting times added up instead of slept.', src: `import java.util.*;
import java.util.function.*;

class HttpFailure extends RuntimeException {
  final int status;                                                  // 0 = no answer (timeout, connection lost)
  HttpFailure(int status) { super("status " + status); this.status = status; }
}

record Call(String method, boolean idempotencyKey) {
  boolean repeatable() { return !method.equals("POST") && !method.equals("PATCH") || idempotencyKey; }
}

class Retry {
  private final int attempts; private final long base, budgetMs;
  long waited;                                                       // instead of sleeping the demo adds up
  Retry(int attempts, long baseMs, long budgetMs) { this.attempts = attempts; this.base = baseMs; this.budgetMs = budgetMs; }

  <T> T run(Call call, Supplier<T> action) {
    for (int n = 1; ; n++) {
      try { return action.get(); }
      catch (HttpFailure e) {
        boolean transientError = e.status == 0 || e.status == 429 || e.status == 502 || e.status == 503 || e.status == 504;
        boolean safe = call.repeatable() || e.status == 429 || e.status == 503;      // these were not processed
        long pause = base << (n - 1);                                // 100, 200, 400 … plus jitter in reality
        if (!transientError || !safe || n == attempts || waited + pause > budgetMs) throw e;
        waited += pause;
        System.out.println("    attempt " + n + " failed (" + e.status + "), wait " + pause + " ms");
      }
    }
  }
}

public class Main {
  static Supplier<String> script(Integer... statuses) {              // answers one after the other, 200 = good
    var queue = new ArrayDeque<>(List.of(statuses));
    return () -> { int s = queue.remove(); if (s != 200) throw new HttpFailure(s); return "ok"; };
  }

  static void show(String title, Call call, Supplier<String> action) {
    System.out.println(title);
    var retry = new Retry(4, 100, 500);
    try { System.out.println("  " + retry.run(call, action) + " after " + retry.waited + " ms of waiting"); }
    catch (HttpFailure e) { System.out.println("  gave up: " + e.getMessage()); }
  }

  public static void main(String[] args) {
    show("GET, twice unavailable", new Call("GET", false), script(503, 0, 200));
    show("GET, not found", new Call("GET", false), script(404));
    show("POST, timeout", new Call("POST", false), script(0, 200));
    show("POST with a key, timeout", new Call("POST", true), script(0, 200));
    show("GET, down for longer", new Call("GET", false), script(503, 503, 503, 503));
  }
}`, out: `GET, twice unavailable
    attempt 1 failed (503), wait 100 ms
    attempt 2 failed (0), wait 200 ms
  ok after 300 ms of waiting
GET, not found
  gave up: status 404
POST, timeout
  gave up: status 0
POST with a key, timeout
    attempt 1 failed (0), wait 100 ms
  ok after 100 ms of waiting
GET, down for longer
    attempt 1 failed (503), wait 100 ms
    attempt 2 failed (503), wait 200 ms
  gave up: status 503` },
  ],
  quiz: [
    ['`client.delete().uri("/orders/7").retrieve();` What happens?', ['The order is deleted', 'Nothing is sent', 'A compile error', 'An exception'], 1, 'Only body, toEntity or toBodilessEntity trigger the request.'],
    ['A POST without an idempotency key runs into a read timeout. What is right?', ['Repeat immediately', 'Repeat with backoff', 'Do not repeat blindly: query the state', 'Treat it as a success'], 2, 'The server may have processed it.'],
    ['Which client should new blocking Spring code use?', ['RestTemplate', 'HttpURLConnection', 'OpenFeign', 'RestClient or an HTTP interface'], 3, 'RestTemplate is deprecated for removal since Spring 7.1.'],
  ],
  cheat: ['RestClient: one bean per partner, builder injected.', 'spring.http.clients.connect-timeout / read-timeout.', 'retrieve() + body/toEntity/toBodilessEntity.', 'ParameterizedTypeReference for List<T>.', 'Values through {placeholders}.', '4xx/5xx → RestClientResponseException, no answer → ResourceAccessException.', '@HttpExchange + @ImportHttpServices(group, types).', 'Retry: temporary AND idempotent; backoff + jitter; one level.'],
}),

'openapi-springdoc': lesson({
  min: 21,
  learn: ['Read an OpenAPI document: paths, schemas, responses', 'Generate it from controllers with springdoc', 'Correct what the generator cannot know', 'Detect breaking changes in the pipeline', 'Decide between code first and contract first', 'Generate clients and protect the documentation'],
  met: ['Source', 'Document', 'Consumer'],
  boxes: [['code', 'Controllers + records', 'code', 'annotations, types'], ['gen', 'springdoc', 'gear', 'reads the mappings'], ['doc', '/v3/api-docs', 'doc', 'OpenAPI 3.1 JSON'], ['use', 'Consumers', 'user', 'Swagger UI, generators, diff']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'DOCUMENT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The wiki page says `price`, the API says `cents`',
      p: ['An API is documented in a wiki. Page and code were equal on the day they were written. Since then a field has been renamed, an enum has received a value, and the 409 was never mentioned. The front end developer tries things out until it works, the partner company opens a ticket, and nobody trusts the page any more.',
        'The cure is a description that **machines** can read and that comes from the same source as the code, or the code from it. The standard for this is **OpenAPI**: one JSON or YAML file that lists all operations, parameters, bodies and responses. From it arise documentation, clients, mocks and tests. In Spring Boot, the library **springdoc** generates it from your controllers.'],
      c: ['key', 'Documentation that is not checked by anything is wrong after three months.'], on: ['code'], bad: ['doc'], f: [['code', 'gen', 'good', 'mappings'], ['gen', 'doc', 'good', 'OpenAPI'], ['doc', 'use', 'good', 'JSON']], o: { mem: { c: ['wiki: price', 'code: cents'], hl: [0, 1] } }, note: 'GET /v3/api-docs   ·   GET /swagger-ui.html', m: ['wiki', 'outdated', 'guessing'], hub: [['rest', 'openapi']] },
    { tag: 'CONCEPT', n: 'The document', h: 'paths, components, info',
      p: ['Three blocks are enough to read any OpenAPI document. **info**: title and version of the API. **paths**: per path and method an *operation* with `operationId`, `parameters`, `requestBody` and `responses` by status. **components/schemas**: the types, referenced by `$ref`, so that `Shirt` is described only once. Since version 3.1 the schemas are ordinary **JSON Schema**.',
        'A schema says `type`, `format` (`int64`, `date`, `uuid`), limits such as `maxLength` and `minimum`, `enum`, and in `required` the list of fields that must be there. Note: `required` means “present”, not “not null”. The first program starts an application, fetches the document and prints exactly these parts.'],
      c: ['key', 'paths = what one can do. components/schemas = how the data look.'], on: ['doc'], o: { mem: { c: ['info', 'paths', 'components/schemas', '$ref'], hl: [1, 2] } }, note: '{"openapi":"3.1.0","paths":{"/shirts/{id}":{"get":{"operationId":"one","responses":{"200":…}}}}}', m: ['GET /shirts/{id}', 'operation “one”', 'Shirt'] },
    { tag: 'CODE', n: 'springdoc', h: 'One dependency, two URLs',
      p: ['Add `springdoc-openapi-starter-webmvc-ui` (version 3.x for Boot 4) and start: the document lies under `/v3/api-docs` and as YAML under `/v3/api-docs.yaml`, the **Swagger UI** to click through under `/swagger-ui.html`. If you need only the document, take `…-webmvc-api`. Title and version you set with a bean of the type `OpenAPI`.',
        'springdoc reads the **mappings** of Spring MVC (path, method, parameters, return type), the **types** through Jackson and the **Bean Validation** annotations: `@NotBlank`, `@Size(max = 40)`, `@Min(1)` and `@Max(100)` appear as `required`, `maxLength`, `minimum`, `maximum` in the output. Good records and constraints are therefore already half the documentation, without a single Swagger annotation.'],
      c: ['tip', 'Precise types and constraints document themselves.'], on: ['code', 'gen', 'doc'], f: [['code', 'gen', 'good', '@Size(max = 40)'], ['gen', 'doc', 'good', 'maxLength: 40']], o: { mem: { c: ['@NotBlank → required', '@Size → maxLength', '@Min → minimum', 'enum → enum'], hl: [0] } }, note: '@Bean OpenAPI api() { return new OpenAPI().info(new Info().title("Shirt API").version("1.4")); }', m: ['records', 'schemas', 'Swagger UI'] },
    { tag: 'PROBLEM', n: 'What is wrong', h: 'The generated document lies in four places',
      p: ['Look closely at the output. `required ["name","size"]`: **`cents` is missing**, because `int` with `@Min` is not marked as required; Jackson 3, however, refuses a missing `int`. A client that follows the document gets 400. Remedy: `@Schema(requiredMode = REQUIRED)`, or `@NotNull Integer`. Second: the 201 of `create` is right only because of `@ResponseStatus`; a `ResponseEntity.status(201)` in the code cannot be seen, and the document says 200.',
        'Third: two methods with the same name in one controller become `one` and `one_1`, and the order can change. Generated clients then have swapped methods after a harmless refactoring. Give every operation a stable `operationId`. Fourth: if a method returns `Object` or `ResponseEntity<?>`, there is only `type: object`, which is worthless. So: precise return types.'],
      c: ['warn', 'A generator sees signatures, not behaviour. Read the result once.'], bad: ['doc'], on: ['code'], o: { mem: { c: ['cents: not required ✗', '201 invisible', 'one_1', 'ResponseEntity<?>'], hl: [0] } }, note: 'record NewShirt(@Schema(requiredMode = REQUIRED) @Min(1) int cents, …)', m: ['int cents', 'optional?!', '400 at run time'] },
    { tag: 'CONCEPT', n: 'Annotations', h: 'Add only what the code cannot say',
      p: ['`@Operation(summary = "One shirt", operationId = "getShirt")` describes the purpose. `@ApiResponse(responseCode = "404", description = "unknown id")` names the errors; as soon as you write one `@ApiResponse`, you should also name the success. `@Schema(description, example)` explains fields, `@Parameter` parameters, `@Tag` groups. `@Hidden` takes internal endpoints out, such as `DELETE /shirts/all` in the program.',
        'The controller quickly disappears under annotations. Countermeasures: put them on an **interface** which the controller implements; write descriptions as Javadoc (with the therapi processor springdoc reads them); describe common things **once** in an `OpenApiCustomizer` or `OperationCustomizer`, such as a header for all operations. And no repetition: `@Schema(description = "The name")` on `name` helps nobody. An `example` usually does.'],
      c: ['tip', 'Error cases, meaning and examples: that is what people look for.'], on: ['code', 'gen'], o: { mem: { c: ['@Operation', '@ApiResponse', '@Schema(example)', '@Hidden'], hl: [1, 2] } }, note: '@ApiResponse(responseCode = "404", description = "unknown id")', m: ['404', '+ description', 'prepared client'] },
    { tag: 'CONCEPT', n: 'Errors', h: 'ProblemDetail once for all',
      p: ['springdoc also reads `@RestControllerAdvice`: an `@ExceptionHandler` **with** `@ResponseStatus(NOT_FOUND)` appears as a 404 with the schema `ProblemDetail`, but on **every** operation, including those that never give a 404. A handler without `@ResponseStatus` does not appear at all. You switch this automatism off with `springdoc.override-with-generic-response=false` and then describe errors deliberately.',
        'One more inaccuracy: the schema of `ProblemDetail` shows a field `properties`, whereas Jackson writes the additional fields at the **top level**. If clients are generated from it, they look for `properties.orderId` and find nothing. Define an own record as the schema, `record ApiProblem(String type, String title, int status, String detail, String errorId)`, and refer to it in `@ApiResponse(content = …)`.'],
      c: ['warn', 'The advice ends up on all operations, and “properties” does not exist in the JSON.'], bad: ['doc'], on: ['gen'], o: { mem: { c: ['404 on everything', 'properties: {…}', 'real: orderId at the top'], hl: [0, 1] } }, note: 'springdoc.override-with-generic-response=false', m: ['advice', '404 everywhere', 'check it'], hub: [['rest', 'error-format']] },
    { tag: 'CODE', n: 'Swagger UI', h: 'Try it out, also with a login',
      p: ['The Swagger UI is a page that loads the document and shows a form for each operation. “Try it out” sends real requests, from your browser, against the server from the `servers` list. Behind a proxy there is often the wrong address; set `server.forward-headers-strategy=framework` or declare the servers yourself.',
        'For protected APIs declare a **security scheme**: `@SecurityScheme(name = "bearer", type = HTTP, scheme = "bearer", bearerFormat = "JWT")` and `@SecurityRequirement(name = "bearer")` globally. Then the button “Authorize” appears. That is only a description, it protects nothing. And with Spring Security the paths `/v3/api-docs/**` and `/swagger-ui/**` must be released, otherwise the page stays empty.'],
      c: ['key', 'A @SecurityScheme describes the protection, it does not provide it.'], on: ['doc', 'use'], f: [['use', 'code', 'good', 'Try it out']], o: { mem: { c: ['servers', 'Authorize', 'Bearer eyJ…'], hl: [1] } }, note: '@SecurityScheme(name = "bearer", type = SecuritySchemeType.HTTP, scheme = "bearer")', m: ['UI', 'real request', 'with a token'] },
    { tag: 'PROBLEM', n: 'In production', h: 'Who is allowed to see the document?',
      p: ['For an internal API, a public `/v3/api-docs` is a map for attackers: all paths, parameters and types, including forgotten admin endpoints. Switch it off in the production profile: `springdoc.api-docs.enabled=false` (then the path gives 404), or protect it with a login. For public APIs the opposite applies, but you publish a **checked file**, not whatever the server generates at the moment.',
        'Separate what does not belong together: with `GroupedOpenApi` there are several documents, for example `public` with `/api/**` and `internal` with `/admin/**`. Or lay the documentation on the management port. Remember: hiding is no protection. An endpoint that nobody may call needs a rule in Spring Security, not `@Hidden`.'],
      c: ['warn', '@Hidden hides the endpoint in the document, not from attackers.'], bad: ['use'], on: ['doc'], o: { mem: { c: ['/api/** → public', '/admin/** → internal', 'prod: 404'], hl: [2] } }, note: 'springdoc.api-docs.enabled=false   # application-prod.properties', m: ['prod', 'switched off', '404'] },
    { tag: 'SOLUTION', n: 'Diff in the build', h: 'A breaking change fails the pipeline',
      p: ['The greatest benefit is not the pretty page. Store the document as `openapi.yaml` in the repository. In the build a test generates the current one (the Maven and Gradle plugins of springdoc do this, or `MockMvc` with `GET /v3/api-docs.yaml`) and compares. If it differs, the file must be updated, and the change becomes **visible in the review**.',
        'A tool such as `openapi-diff` or `oasdiff` also judges the difference. The rules are in the second program: in the **request** you may not demand more, in the **response** not deliver less. New optional field: fine. Required field in the request, removed field in the response, changed type: breaking. Remarkably, the opposite direction is judged differently: what is harmless in a request breaks in a response.'],
      c: ['key', 'Request: not stricter. Response: not less.'], on: ['doc', 'use'], f: [['doc', 'use', 'bad', '6 breaking changes']], o: { mem: { c: ['openapi.yaml (git)', 'generated now', 'diff → red'], hl: [2] } }, note: 'POST /shirts: new required request field size      POST /shirts: response field name removed', m: ['old ↔ new', 'diff', 'build fails'], hub: [['rest', 'backward-compat']] },
    { tag: 'TRADE-OFF', n: 'Who comes first?', h: 'Code first or contract first',
      p: ['**Code first**: you write controllers, springdoc writes the document. Fast, always in step with the code, and natural for a team that builds both sides. The danger: the API follows the code, such as an entity that shimmers through, and the front end has to wait until something is there. **Contract first**: the YAML is agreed upon first, then both sides begin at the same time, the front end against a mock server.',
        'From the contract the `openapi-generator` creates interfaces for Spring (`interfaceOnly=true`), which your controller implements; if the contract changes, the code no longer compiles. For public APIs, several teams or partners: contract first. For an internal service with one front end: code first plus diff. Both work, as long as a machine checks that they agree.'],
      c: ['key', 'Several teams → contract first. One team → code first with a diff.'], on: ['code', 'doc'], f: [['code', 'doc', 'good', 'code first'], ['doc', 'code', 'good', 'contract first']], o: { mem: { c: ['controller → yaml', 'yaml → interface'], hl: [0, 1] } }, note: 'openapi-generator generate -g spring -p interfaceOnly=true -i openapi.yaml', m: ['?', 'one truth', 'checked'], hub: [['rest', 'api-first']],
      table: [['', 'Code first', 'Contract first'], ['Start', 'immediately', 'after agreement'], ['Front end waits', 'yes', 'no, mock'], ['Drift', 'excluded', 'compiler or test'], ['Design', 'follows the code', 'deliberate'], ['Suited to', 'one team', 'partners, public']] },
    { tag: 'CONCEPT', n: 'Generated clients', h: 'From the document to TypeScript and Java',
      p: ['The same file feeds generators: TypeScript types for the front end, a Java client for other services. A renamed field is then a **compile error** in the front end and not an `undefined` on the screen. For TypeScript, `openapi-typescript` with types only is often better than a complete generated client that nobody can read.',
        'What determines the quality is the document: a stable `operationId` becomes the method name, `required` decides on `?`, enums become union types. An enum with a new value breaks clients with exhaustive checks, so document that unknown values are possible. Generated code is not edited and not checked in by hand, but created in the build from a **released version** of the file.'],
      c: ['tip', 'Types from the document: then the compiler finds API changes.'], on: ['doc', 'use'], f: [['doc', 'use', 'good', 'getShirt(id): Shirt']], o: { mem: { c: ['operationId → method name', 'required → no “?”', 'enum → union type'], hl: [0] } }, note: "type Shirt = { id: number; name: string; cents: number; size: 'S' | 'M' | 'L' }", m: ['openapi.yaml', 'generator', 'typed client'], hub: [['rest', 'docs-sdks']] },
    { tag: 'THEORY', n: 'How it works', h: 'Forty lines of reflection',
      p: ['The third program is a tiny springdoc: it walks over the methods with `@Get`, reads the **generic** return type, and turns records into schemas. Two details are instructive. `List<Shirt>` is available only through `getGenericReturnType()`; `getReturnType()` gives a bare `List`. And each type is registered **before** its fields are processed, otherwise a `Category` that contains a `Category` would never end.',
        'The result is stored under the **simple** class name. Two records `Address` in different packages therefore overwrite each other, also in the real springdoc, and the document shows the wrong fields. Remedy: `@Schema(name = "BillingAddress")` or `springdoc.use-fqn=true`. The scan happens on the first call, not at the start; that is why the first call of the document is slow, and `springdoc.pre-loading-enabled=true` moves it.'],
      c: ['warn', 'Two classes with the same simple name: one schema wins.'], on: ['gen'], bad: ['doc'], o: { mem: { c: ['shop.Address', 'billing.Address', '→ one “Address”'], hl: [2] } }, note: 'm.getGenericReturnType()   →   java.util.List<Shirt>', m: ['2 × Address', '1 schema', 'wrong fields'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How do you document an API?',
      p: ['“With OpenAPI, generated by springdoc from controllers, records and Bean Validation. I add descriptions, examples and error responses by annotation. The file is in the repository, and the build compares it: breaking changes fail.” That is already more than “we have Swagger”. Name the difference: **OpenAPI** is the specification, **Swagger** a family of tools for it, **springdoc** the generator for Spring.',
        '“What about Springfox?” Abandoned since 2020 and incompatible with Boot 3 and 4. “How do you know that the document is right?” Contract tests check real responses against the schema. “And asynchronous APIs?” For Kafka and AMQP there is **AsyncAPI**, in Spring with Springwolf. “GraphQL, gRPC?” They bring their own schema, so OpenAPI is unnecessary there.'],
      c: ['key', 'Specification: OpenAPI. Tools: Swagger. Generator: springdoc.'], on: ['code', 'gen', 'doc', 'use'], o: { mem: { c: ['generate', 'complete', 'version', 'compare'], hl: [3] } }, note: 'Springfox → springdoc   ·   Kafka → AsyncAPI', m: ['interviewer', 'the diff', 'is the point'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Precise records and constraints are the best documentation, annotations add meaning, errors and examples. Read the generated document once with the eyes of a client: are `required`, the status codes and the `operationId`s right?',
        'The document belongs in version control, and a diff decides about breaking changes. In production it is switched off, protected or published deliberately. And whether code or contract comes first is secondary, as long as a machine compares the two.'],
      c: ['key', 'Generate, complete, store, compare.'], on: ['code', 'gen', 'doc', 'use'], o: { mem: { c: ['types', 'annotations', 'openapi.yaml', 'diff'], hl: [3] } }, note: '/v3/api-docs · /swagger-ui.html · springdoc.api-docs.enabled', m: ['code', 'openapi.yaml', 'clients'],
      table: [['Problem', 'Solution'], ['int not in required', 'requiredMode = REQUIRED'], ['Status 200 instead of 201', '@ResponseStatus or @ApiResponse'], ['one_1', 'operationId'], ['Internal paths visible', 'groups, @Hidden, and security'], ['Wrong server URL', 'forward-headers-strategy'], ['API breaks unnoticed', 'diff in the build']] },
  ],
  code: { title: 'JAVA', name: 'OpenApiApp.java', lib: 'Spring Boot 4.2 with springdoc-openapi 3.3', src: `package shop;

import java.net.URI;
import java.net.http.*;
import java.util.*;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

enum Size { S, M, L }
record NewShirt(@NotBlank @jakarta.validation.constraints.Size(max = 40) @Schema(example = "Blue polo") String name,
                @Min(1) int cents, @NotNull Size size, String note) { }
record Shirt(long id, String name, int cents, Size size) { }

@RestController
@RequestMapping("/shirts")
class ShirtController {
  @Operation(summary = "One shirt")
  @ApiResponse(responseCode = "200")
  @ApiResponse(responseCode = "404", description = "unknown id")
  @GetMapping("/{id}") Shirt one(@PathVariable long id) { return new Shirt(id, "Polo", 900, Size.M); }

  @ResponseStatus(HttpStatus.CREATED)
  @PostMapping Shirt create(@Valid @RequestBody NewShirt s) { return new Shirt(1, s.name(), s.cents(), s.size()); }

  @GetMapping List<Shirt> list(@RequestParam(required = false) Size size, @RequestParam(defaultValue = "20") @Max(100) int limit) { return List.of(); }

  @Hidden
  @DeleteMapping("/all") void internal() { }
}

@SpringBootApplication
public class Main {
  @Bean OpenAPI api() { return new OpenAPI().info(new Info().title("Shirt API").version("1.4")); }

  public static void main(String[] args) throws Exception {
    var ctx = (ConfigurableApplicationContext) SpringApplication.run(Main.class, "--server.port=0", "--server.address=127.0.0.1",
        "--springdoc.writer-with-order-by-keys=true");
    var url = URI.create("http://127.0.0.1:" + ((WebServerApplicationContext) ctx).getWebServer().getPort() + "/v3/api-docs");
    String json = HttpClient.newHttpClient().send(HttpRequest.newBuilder(url).build(), HttpResponse.BodyHandlers.ofString()).body();
    ctx.close();

    JsonNode doc = JsonMapper.shared().readTree(json);
    System.out.println("openapi " + doc.get("openapi").asString() + ", " + doc.at("/info/title").asString() + " " + doc.at("/info/version").asString());
    doc.get("paths").properties().forEach(path -> path.getValue().properties().forEach(op ->
        System.out.println(op.getKey().toUpperCase() + " " + path.getKey() + " " + op.getValue().get("operationId").asString()
            + " -> " + new TreeSet<>(op.getValue().get("responses").propertyNames()))));
    for (JsonNode p : doc.at("/paths/~1shirts/get/parameters")) System.out.println("  parameter " + p);
    JsonNode schema = doc.at("/components/schemas/NewShirt");
    System.out.println("required " + schema.get("required"));
    schema.get("properties").properties().forEach(p -> System.out.println("  " + p.getKey() + " " + p.getValue()));
  }
}`, out: `openapi 3.1.0, Shirt API 1.4
GET /shirts list -> [200]
POST /shirts create -> [201]
GET /shirts/{id} one -> [200, 404]
  parameter {"in":"query","name":"size","required":false,"schema":{"type":"string","enum":["S","M","L"]}}
  parameter {"in":"query","name":"limit","required":false,"schema":{"type":"integer","format":"int32","default":20,"maximum":100}}
required ["name","size"]
  cents {"type":"integer","format":"int32","minimum":1}
  name {"type":"string","example":"Blue polo","maxLength":40,"minLength":0}
  note {"type":"string"}
  size {"type":"string","enum":["S","M","L"]}` },
  codes: [
    { title: 'JAVA', name: 'SpecDiff.java', noviz: true, note: 'The rules of a diff tool: what breaks in the request, what in the response.', src: `import java.util.*;

record Field(String type, boolean required) { }
record Operation(Map<String, Field> request, Map<String, Field> response) { }

class SpecDiff {
  static List<String> breaking(Map<String, Operation> before, Map<String, Operation> after) {
    var out = new ArrayList<String>();
    new TreeMap<>(before).forEach((name, old) -> {
      Operation now = after.get(name);
      if (now == null) { out.add(name + ": operation removed"); return; }
      // what the client SENDS: the server must not become stricter
      new TreeMap<>(now.request()).forEach((f, n) -> {
        Field o = old.request().get(f);
        if (o == null && n.required()) out.add(name + ": new required request field " + f);
        if (o != null && !o.required() && n.required()) out.add(name + ": request field " + f + " became required");
        if (o != null && !o.type().equals(n.type())) out.add(name + ": request field " + f + " " + o.type() + " → " + n.type());
      });
      // what the client READS: the server must not deliver less
      new TreeMap<>(old.response()).forEach((f, o) -> {
        Field n = now.response().get(f);
        if (n == null) out.add(name + ": response field " + f + " removed");
        else if (!o.type().equals(n.type())) out.add(name + ": response field " + f + " " + o.type() + " → " + n.type());
        else if (o.required() && !n.required()) out.add(name + ": response field " + f + " may now be missing");
      });
    });
    return out;
  }
}

public class Main {
  static Field need(String type) { return new Field(type, true); }
  static Field may(String type) { return new Field(type, false); }

  public static void main(String[] args) {
    var v1 = Map.of(
        "POST /shirts", new Operation(Map.of("name", need("string"), "note", may("string")), Map.of("id", need("integer"), "name", need("string"))),
        "GET /shirts/{id}", new Operation(Map.of(), Map.of("id", need("integer"))),
        "DELETE /shirts/{id}", new Operation(Map.of(), Map.of()));
    var v2 = Map.of(
        "POST /shirts", new Operation(Map.of("name", need("string"), "note", need("string"), "color", may("string"), "size", need("string")),
            Map.of("id", need("string"), "color", may("string"))),
        "GET /shirts/{id}", new Operation(Map.of(), Map.of("id", may("integer"), "name", need("string"))),
        "PUT /shirts/{id}", new Operation(Map.of("name", need("string")), Map.of()));
    SpecDiff.breaking(v1, v2).forEach(System.out::println);
    System.out.println("the other way round: " + SpecDiff.breaking(v2, v1).size());
    System.out.println("unchanged: " + SpecDiff.breaking(v1, v1));
  }
}`, out: `DELETE /shirts/{id}: operation removed
GET /shirts/{id}: response field id may now be missing
POST /shirts: request field note became required
POST /shirts: new required request field size
POST /shirts: response field id integer → string
POST /shirts: response field name removed
the other way round: 4
unchanged: []` },
    { title: 'JAVA', name: 'MiniSpec.java', note: 'A tiny springdoc: from methods and records to paths and schemas.', src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Get { String value(); String summary() default ""; }
@Retention(RetentionPolicy.RUNTIME) @interface Required { }
@Retention(RetentionPolicy.RUNTIME) @interface Max { int value(); }

enum Size { S, M, L }
record Maker(@Required String name) { }
record Shirt(@Required long id, @Required @Max(40) String name, Size size, List<String> tags, Maker maker) { }

class ShirtApi {
  @Get(value = "/shirts/{id}", summary = "One shirt") Shirt one(long id) { return null; }
  @Get("/shirts") List<Shirt> all() { return null; }
}

class SpecWriter {                                                    // what springdoc does, in 40 lines
  final Map<String, Object> schemas = new TreeMap<>();

  Map<String, Object> schema(Type type) {
    if (type instanceof ParameterizedType p && p.getRawType() == List.class)
      return map("type", "array", "items", schema(p.getActualTypeArguments()[0]));
    Class<?> c = (Class<?>) type;
    if (c == String.class) return map("type", "string");
    if (c == int.class || c == long.class) return map("type", "integer");
    if (c.isEnum()) return map("type", "string", "enum", Arrays.toString(c.getEnumConstants()));
    if (!schemas.containsKey(c.getSimpleName())) {
      schemas.put(c.getSimpleName(), "…");                            // placeholder first: recursive types would never end
      var properties = new LinkedHashMap<String, Object>();
      var required = new ArrayList<String>();
      for (RecordComponent r : c.getRecordComponents()) {
        var s = schema(r.getGenericType());
        if (r.getAccessor().getAnnotation(Max.class) instanceof Max m) s.put("maxLength", m.value());
        properties.put(r.getName(), s);
        if (r.getAccessor().isAnnotationPresent(Required.class)) required.add(r.getName());
      }
      schemas.put(c.getSimpleName(), map("type", "object", "required", required, "properties", properties));
    }
    return map("$ref", "#/components/schemas/" + c.getSimpleName());
  }

  Map<String, Object> paths(Class<?> api) {
    var out = new TreeMap<String, Object>();
    for (Method m : api.getDeclaredMethods())
      if (m.getAnnotation(Get.class) instanceof Get g)
        out.put("GET " + g.value(), map("operationId", m.getName(), "summary", g.summary(), "200", schema(m.getGenericReturnType())));
    return out;
  }
  private static Map<String, Object> map(Object... kv) {
    var m = new LinkedHashMap<String, Object>();
    for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
    return m;
  }
}

public class Main {
  public static void main(String[] args) {
    var w = new SpecWriter();
    w.paths(ShirtApi.class).forEach((path, op) -> System.out.println(path + " " + op));
    w.schemas.forEach((name, s) -> System.out.println(name + " " + s));
  }
}`, out: `GET /shirts {operationId=all, summary=, 200={type=array, items={$ref=#/components/schemas/Shirt}}}
GET /shirts/{id} {operationId=one, summary=One shirt, 200={$ref=#/components/schemas/Shirt}}
Maker {type=object, required=[name], properties={name={type=string}}}
Shirt {type=object, required=[id, name], properties={id={type=integer}, name={type=string, maxLength=40}, size={type=string, enum=[S, M, L]}, tags={type=array, items={type=string}}, maker={$ref=#/components/schemas/Maker}}}` },
  ],
  quiz: [
    ['Which change breaks clients?', ['A new optional request field', 'A removed request field', 'A new response field', 'A request field that becomes required'], 3, 'Old clients do not send it. In the request, the server must not become stricter.'],
    ['What is springdoc?', ['A library that generates the OpenAPI document from Spring controllers', 'The successor of OpenAPI', 'A page for trying out APIs', 'A validator for JSON'], 0, 'The page is the Swagger UI, the specification is OpenAPI.'],
    ['`record New(@Min(1) int cents)`: what does the generated schema say about `cents`?', ['required', 'nullable', 'minimum 1, but not required', 'nothing'], 2, 'For primitives, add requiredMode = REQUIRED yourself.'],
  ],
  cheat: ['springdoc-openapi-starter-webmvc-ui 3.x for Boot 4.', '/v3/api-docs, /v3/api-docs.yaml, /swagger-ui.html.', 'Bean Validation → required, maxLength, minimum.', '@Operation(operationId), @ApiResponse, @Schema(example), @Hidden.', 'Primitive fields: requiredMode = REQUIRED.', 'springdoc.api-docs.enabled=false in production.', 'openapi.yaml in git + diff in the build.', 'Request not stricter, response not less.'],
}),

'idempotency-etags': lesson({
  min: 23,
  learn: ['Explain which requests may arrive twice without harm', 'Make a POST repeatable with an idempotency key', 'Store key and effect in one transaction', 'Save bandwidth with ETag and 304', 'Prevent lost updates with If-Match and 412', 'Distinguish the statuses 304, 409, 412, 422 and 428'],
  met: ['Request', 'Check', 'Answer'],
  boxes: [['client', 'Client', 'globe', 'repeats after a timeout'], ['net', 'Network', 'route', 'loses answers'], ['api', 'API', 'shield', 'key or ETag'], ['db', 'Database', 'db', 'unique key, version']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The customer has paid twice',
      p: ['A customer presses “Pay”. The server books 500 rupees, but the answer gets lost, because the phone changes from Wi-Fi to mobile data at this moment. The app sees a timeout. Was it booked or not? It **cannot know**. If it repeats, the customer pays twice; if it does not, perhaps not at all.',
        'A second case: Asha and Ravi open the same document. Asha saves, then Ravi saves. Ravi’s version contains the old text in Asha’s paragraph; her work has vanished, without any message. Both cases have the same root: between request and effect lies a network, and in between the world moves on. For both, HTTP has the means, and Spring supports them.'],
      c: ['key', 'A timeout says nothing about whether something has happened.'], on: ['client'], bad: ['net'], f: [['client', 'api', 'good', 'POST 500'], ['api', 'db', 'good', 'booked'], ['api', 'net', 'bad', 'answer lost']], o: { mem: { c: ['booked: 500', 'client: ???', 'booked again: 500'], hl: [2] } }, note: 'POST /payments {"cents":500}   … timeout …   POST /payments {"cents":500}', m: ['POST', 'twice', '1000 booked'] },
    { tag: 'THEORY', n: 'Idempotent', h: 'Executed twice, the same state',
      p: ['A request is **idempotent** if carrying it out several times leaves the same **state** as once. `GET` changes nothing. `PUT /orders/7` with the complete object: the second time writes the same. `DELETE /orders/7`: afterwards it is gone, the second time too. The **answer** may differ (204, then 404), it is the state that counts.',
        '`POST /payments` is not idempotent, each call creates something. `PATCH` depends: “set the price to 900” yes, “add 5 to the stock” no. This is important because not only your code repeats: browsers, proxies, gateways, service meshes and libraries automatically repeat `GET`, `PUT` and `DELETE` after a broken connection. A `GET /orders/7/cancel` that changes something is therefore a trap.'],
      c: ['key', 'Idempotent refers to the state of the server, not to the same answer.'], on: ['client', 'api'], o: { mem: { c: ['GET ✓', 'PUT ✓', 'DELETE ✓', 'POST ✗', 'PATCH ?'], hl: [3, 4] } }, note: 'stock = 95   ✓ idempotent        stock = stock − 5   ✗', m: ['PUT × 2', 'same state', '204, 204'], hub: [['rest', 'safe-idempotent']],
      table: [['Method', 'Idempotent', 'May be repeated'], ['GET, HEAD', 'yes', 'yes'], ['PUT', 'yes', 'yes'], ['DELETE', 'yes', 'yes'], ['PATCH', 'it depends', 'only if absolute'], ['POST', 'no', 'only with a key']] },
    { tag: 'SOLUTION', n: 'The key', h: 'Idempotency-Key: the client gives the operation a name',
      p: ['Before the **first** attempt the client generates a random key (UUID) and sends it with every repetition of the same operation. The server remembers: key → answer. If the key is new, it works and stores the answer. If it is known, it returns the **stored answer** without doing anything. In the second program the repeated `k1` gets the same receipt number 1 and the header `Idempotent-Replayed`.',
        'The key belongs to the **intention**, not to the HTTP request. Whoever creates a new UUID in each attempt, for example in an interceptor of the client, has gained nothing. Create it when the user opens the payment page or presses the button, and keep it until there is a final answer.'],
      c: ['key', 'One key per intention. The same key for every repetition.'], on: ['client', 'api'], f: [['client', 'api', 'good', 'k1 again'], ['api', 'client', 'good', 'stored 201']], o: { mem: { c: ['k1 → 201 {no: 1}'], hl: [0] } }, note: 'k1 500 -> 201 {"no":1,"cents":500}      k1 500 -> 201 {"no":1,"cents":500} replayed=true', m: ['POST + k1', 'key known', 'old answer'], hub: [['rest', 'idempotency-keys']] },
    { tag: 'CONCEPT', n: 'Four cases', h: 'New, finished, running, misused',
      p: ['**New**: insert the key, work, store the answer. **Finished**: return the stored answer. **Running**: the repetition arrives while the first one is still working; a second execution would be exactly the mistake we want to avoid. Answer **409** with `Retry-After`, or wait. **Same key, other content**: a bug in the client. Compare a fingerprint of the request and answer **422**.',
        'In the program, `putIfAbsent` makes the first decision **atomic**: two threads with the same key cannot both be “new”. A `get` followed by a `put` would have a gap in between. And the key is completed with the account: `a1/k1`. Otherwise a customer could read the receipt of another one by guessing a key.'],
      c: ['warn', 'Key per user, atomic insertion, and a fingerprint of the content.'], on: ['api'], bad: ['client'], o: { mem: { c: ['a1/k1 finished', 'a1/k2 running → 409', 'a1/k1 + 900 → 422'], hl: [1, 2] } }, note: 'Entry old = entries.putIfAbsent(key, new Entry(request, null));', m: ['k1, 900', 'fingerprint ≠', '422'],
      table: [['Key', 'Content', 'Answer'], ['new', '—', 'execute, 201'], ['finished', 'same', 'stored answer'], ['running', 'same', '409 + Retry-After'], ['known', 'different', '422'], ['missing', '—', '400']] },
    { tag: 'PROBLEM', n: 'One transaction', h: 'A map in memory is not enough',
      p: ['The program uses a map; after a restart or with a second instance everything is forgotten. In production it is a **table** with a unique key on `(account, key)`. Now the order counts. If you first book and then store the key, a crash in between leads to a double booking. If you first store the key and then book, a crash means: key there, nothing booked, and the client is refused for ever.',
        'The solution: key, booking and answer in the **same database transaction**. `INSERT INTO idempotency … ON CONFLICT DO NOTHING`; 0 rows means: known. Everything else follows, then one commit. Either everything is there or nothing. The unique index also settles the race between two instances: the second one waits for the commit of the first. That is why Redis alone is a weaker solution: it does not take part in the transaction.'],
      c: ['key', 'Key and effect in one transaction: both or neither.'], on: ['api', 'db'], f: [['api', 'db', 'good', 'INSERT key + booking, COMMIT']], o: { mem: { c: ['key a1/k1', 'booking #1', 'answer 201', 'COMMIT'], hl: [3] } }, note: 'INSERT INTO idempotency(account, key, hash) VALUES (?,?,?) ON CONFLICT DO NOTHING', m: ['POST + k1', '1 transaction', 'both or neither'] },
    { tag: 'THEORY', n: 'Foreign effects', h: 'What if the booking is at another service?',
      p: ['If you charge the card through a payment provider, your transaction does not include it. Pass the key **on**: Stripe, Adyen and Razorpay accept one themselves. Store the state first: `PENDING` with the key, commit; call the provider with the same key; store the result. After a crash a job finds the `PENDING` rows and repeats the call; thanks to the key the provider does not charge again.',
        'The same idea works for **messages**. Kafka and RabbitMQ deliver at least once, so each consumer sees duplicates. Store the message id in the transaction of the processing, and skip known ones (“inbox”). “Exactly once” is, seen precisely, “at least once, plus a receiver that recognises repetitions”.'],
      c: ['key', 'At least once + recognising duplicates = effectively once.'], on: ['api', 'db'], bad: ['net'], o: { mem: { c: ['PENDING k1', '→ provider (k1)', 'PAID k1'], hl: [0] } }, note: 'PENDING → call with the same key → PAID      job: repeat everything that is PENDING > 1 min', m: ['provider', 'key passed on', '1 charge'], hub: [['sys', 'delivery-semantics']] },
    { tag: 'TRADE-OFF', n: 'Details', h: 'Which answers do you store, and for how long?',
      p: ['**Success** and permanent errors (400, 422 from the business logic): store them, as a repetition leads to the same thing. **Temporary errors** (503, timeout of the database): do not store them, otherwise the client is stuck on a failure that has long passed. In the program `k2` gets a 503 at first and then, with the **same** key, a 201; the `catch` removes the entry.',
        'Retention: 24 hours is usual, as the client repeats within seconds or minutes. A job deletes old rows. Large answers you do not store, but the id of the result, and you read it again. Sometimes a **natural key** is better than a header: “one invoice per order” is a unique index on `order_id`, needs no additional table, and protects against two different keys too.'],
      c: ['tip', 'First look for a natural unique key. Only then a header.'], on: ['api', 'db'], o: { mem: { c: ['201 store', '422 store', '503 do not store', '24 h'], hl: [2] } }, note: 'k2 70 -> 503 bank down      k2 70 -> 201 {"no":2,"cents":70}', m: ['k2 again', 'entry removed', '201'] },
    { tag: 'CONCEPT', n: 'ETag', h: 'A name for this state of the resource',
      p: ['Now the second half. An **ETag** is a text in quotation marks that changes as soon as the representation changes: `ETag: "v1"`. The client stores it with the data and asks next time `If-None-Match: "v1"`, that is “give it to me only if you have something else”. If nothing has changed, the server answers **304 Not Modified** without a body.',
        'In Spring `ResponseEntity.ok().eTag("\\"v1\\"").body(doc)` is sufficient: Spring compares with the header itself and turns the response into a 304. `Cache-Control: no-cache` belongs to it. It does not mean “do not store” but “ask before each use”; “do not store” is `no-store`. Browsers do all this by themselves, so a single header makes your front end faster.'],
      c: ['key', 'If-None-Match + ETag → 304: data only if something is new.'], on: ['client', 'api'], f: [['client', 'api', 'good', 'If-None-Match: "v1"'], ['api', 'client', 'good', '304']], o: { mem: { c: ['ETag "v1"', '→ 304, 0 bytes', 'later "v2" → 200'], hl: [1] } }, note: 'GET, I have v1 -> 304 "v1"', m: ['GET + "v1"', 'same', '304'], hub: [['rest', 'conditional-requests'], ['rest', 'http-caching']] },
    { tag: 'PROBLEM', n: 'What does 304 save?', h: 'Bandwidth yes, work only if you pay attention',
      p: ['`ShallowEtagHeaderFilter` makes an ETag for every response without touching the controller: it buffers the body and calculates an MD5 hash. Look at the last line of the output: the repeated request gets 304 with 0 bytes, **but the report was computed again**. The filter saves the network, not the server. In addition it keeps the whole response in memory, so do not use it for streams.',
        'You save work with a cheap tag. In `cheap`, `request.checkNotModified(etag)` is the **first** statement: if it is true, return `null`, and the expensive part does not run. For this you need something that is quick to obtain: the `@Version` column, an `updated_at`, a `SELECT max(version), count(*)` for lists. For `Last-Modified` the resolution is one second, therefore an ETag is safer.'],
      c: ['warn', 'ShallowEtagHeaderFilter: 304 at the end, full work before.'], bad: ['api'], on: ['client'], o: { mem: { c: ['filter: compute → hash → 304', 'cheap: version → 304'], hl: [1] } }, note: 'if (req.checkNotModified(doc.etag())) return null;   // before the expensive part', m: ['GET + tag', 'computed 1×', '304, 0 bytes'] },
    { tag: 'CONCEPT', n: 'If-Match', h: 'Save only if nobody was faster',
      p: ['For writing the same tag serves as protection. Asha and Ravi have both read `"v1"`. Asha sends `PUT` with `If-Match: "v1"`; the server compares, writes, and the tag becomes `"v2"`. Ravi also sends `"v1"`, but the current one is `"v2"`: **412 Precondition Failed**. His changes have not overwritten anything; the interface can show both versions.',
        'This is **optimistic locking** over HTTP: no lock while somebody is thinking, only a check when writing. If the header is missing, answer **428 Precondition Required**, otherwise the first careless client overwrites everything. The successful answer contains the **new** ETag, so that the next save works without reading again. The third program shows the effect in plain Java: 95 instead of 94.'],
      c: ['key', '412: your state is outdated. 428: you forgot to name your state.'], on: ['api', 'db'], bad: ['client'], f: [['client', 'api', 'bad', 'If-Match: "v1"'], ['api', 'client', 'bad', '412, now "v2"']], o: { mem: { c: ['Asha v1 → v2 ✓', 'Ravi v1 ≠ v2 ✗ 412'], hl: [1] } }, note: 'Ravi saves over v1 -> 412 "v2" changed in the meantime', m: ['PUT + "v1"', '"v1" ≠ "v2"', '412'], hub: [['rest', 'optimistic-locking']] },
    { tag: 'PROBLEM', n: 'The gap', h: 'First compare, then write: not atomic',
      p: ['In the controller stands `if (!ifMatch.equals(doc.etag())) return 412; … save`. Two requests can pass the comparison at the same time, and both write. In the example that does not matter, in production it does. The comparison must happen **in the database**: `UPDATE doc SET text = ?, version = version + 1 WHERE id = ? AND version = ?`. 0 changed rows mean: somebody was faster.',
        'With JPA a field with `@Version` does this; the failed write is an `OptimisticLockingFailureException`, which the advice translates to 412 (if the client sent `If-Match`) or 409. But be careful: if you load the entity **freshly** in the request and change it, `@Version` only protects against simultaneous requests and not against Ravi, who has been looking at an old page for ten minutes. You must compare the version **of the client**.'],
      c: ['warn', '@Version alone does not notice that the client has read an old state.'], bad: ['api'], on: ['db'], f: [['api', 'db', 'good', 'WHERE version = 1']], o: { mem: { c: ['WHERE id = 7 AND version = 1', '→ 1 row ✓', '→ 0 rows = 412'], hl: [2] } }, note: 'int rows = jdbc.sql("UPDATE … WHERE id = ? AND version = ?").update();   if (rows == 0) → 412', m: ['2 × PUT', '1 row / 0 rows', '204 / 412'] },
    { tag: 'CONCEPT', n: 'Strong and weak', h: 'W/"v1" and the traps with the text',
      p: ['A **strong** ETag promises byte equality, a **weak** one, `W/"v1"`, only equal meaning. For `If-None-Match` weak is sufficient. For `If-Match` only strong ones count. Trap: if nginx compresses the response, it turns `"v1"` into `W/"v1"`, and suddenly every `PUT` fails with 412. Then compare the version inside, or send the version as a field in the body.',
        'Further traps: the quotation marks belong to the value; Spring adds them if they are missing, a string comparison of your own does not. The ETag must depend on **everything** that influences the response: if the same URL gives different contents depending on language, role or API version, the tag needs this too, or `Vary`. And never use `hashCode()`: it may change with every start, and instances disagree.'],
      c: ['tip', 'Derive the tag from the version column: cheap, stable, equal on all instances.'], on: ['api'], bad: ['net'], f: [['api', 'net', 'bad', 'gzip → W/"v1"']], o: { mem: { c: ['"v1" strong', 'W/"v1" weak', '*'], hl: [1] } }, note: 'If-Match: *   =   “any state, as long as it exists”      If-None-Match: *   =   “only if it does not exist yet”', m: ['W/"v1"', 'If-Match', '412'] },
    { tag: 'CASE', n: 'Front end', h: 'The double click and the closed tab',
      p: ['Disabling the button after the click is kind to the user but no protection: the user reloads the page, opens a second tab, or the network repeats. Only the server can decide. Good front ends therefore do both: the button is disabled, **and** the key is created when the form opens and kept in `sessionStorage` until the answer is there.',
        'And what does the user see with a 412? Not “error 412”, but “Asha changed this document two minutes ago. Show the difference?” with the choices *take over mine*, *take theirs*, *merge*. Automatic solutions such as “last one wins” are a business decision; for a shopping basket it may be fine, for a medical record it is not. Ask the specialist department, not the framework.'],
      c: ['tip', 'The technology recognises the conflict. People or rules resolve it.'], on: ['client', 'api'], o: { mem: { c: ['button off', 'key in sessionStorage', '412 → show the difference'], hl: [1] } }, note: "const key = sessionStorage.payKey ??= crypto.randomUUID();", m: ['click, click', '1 key', '1 booking'] },
    { tag: 'INTERVIEW', n: 'In the interview', h: 'How do you prevent a double payment?',
      p: ['The answer in four sentences: “The client creates one idempotency key per payment intention and sends it with every repetition. The server inserts it with a unique constraint in the same transaction as the booking and stores the answer. A repetition gets the stored answer; a running one 409; another content 422. The key is passed on to the payment provider.”',
        'Follow-ups: “Why not Redis?” No common transaction; good as a quick first check, not as the truth. “What if the server crashes after charging?” The `PENDING` state and a job that repeats with the same key. “Optimistic or pessimistic?” Optimistic for rare conflicts and long thinking times, pessimistic (`SELECT … FOR UPDATE`) for short transactions with frequent conflicts. “409 or 412?” 412 if the client named a condition, otherwise 409.'],
      c: ['key', 'Key + unique index + one transaction + pass it on.'], on: ['client', 'api', 'db'], o: { mem: { c: ['key', 'unique index', 'transaction', 'stored answer'], hl: [1, 2] } }, note: 'UNIQUE (account_id, idempotency_key)', m: ['interviewer', '4 sentences', 'then the crash'] },
    { tag: 'RECAP', n: 'The rules', h: 'What to remember',
      p: ['Every request can arrive twice. `GET`, `PUT` and `DELETE` bear that if you implement them as meant; a `POST` needs a key or a natural unique index. Key and effect belong in one transaction, temporary errors are not stored.',
        'ETags give a state a name. When reading it saves data (304), when writing it protects against overwriting (412). The comparison for writing happens in the database, with the version the client has seen.'],
      c: ['key', 'Expect repetition, name the state, decide in the database.'], on: ['client', 'api', 'db'], o: { mem: { c: ['Idempotency-Key', 'If-None-Match → 304', 'If-Match → 412'], hl: [0, 1, 2] } }, note: 'POST + key   ·   GET + If-None-Match   ·   PUT + If-Match', m: ['twice', 'recognised', 'one effect'],
      table: [['Status', 'Meaning'], ['304', 'you have the current state'], ['409', 'conflict with the state, or still running'], ['412', 'your If-Match no longer applies'], ['422', 'key used for something else'], ['428', 'If-Match is missing'], ['400', 'Idempotency-Key is missing']] },
  ],
  code: { title: 'JAVA', name: 'IdempotentPayments.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, Jackson 3)', src: `import java.util.*;
import java.util.concurrent.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

record Pay(String account, int cents) { }
record Receipt(int no, int cents) { }

class IdempotencyStore {                                              // in production a table with a unique key
  private record Entry(Object fingerprint, ResponseEntity<?> response) { }
  private final ConcurrentMap<String, Entry> entries = new ConcurrentHashMap<>();

  ResponseEntity<?> once(String key, Object request, Callable<ResponseEntity<?>> action) throws Exception {
    Entry old = entries.putIfAbsent(key, new Entry(request, null));   // INSERT … ON CONFLICT DO NOTHING
    if (old != null) {
      if (!old.fingerprint.equals(request)) return ResponseEntity.unprocessableContent().body("key was used for another request");
      if (old.response == null) return ResponseEntity.status(409).header("Retry-After", "1").body("still running");
      return ResponseEntity.status(old.response.getStatusCode()).header("Idempotent-Replayed", "true").body(old.response.getBody());
    }
    try {
      ResponseEntity<?> response = action.call();
      entries.put(key, new Entry(request, response));
      return response;
    } catch (Exception e) {
      entries.remove(key);                                            // nothing happened: the client may try again
      throw e;
    }
  }
}

@RestController
class PayController {
  private final IdempotencyStore store = new IdempotencyStore();
  final List<Pay> booked = new ArrayList<>();
  boolean bankDown;

  @PostMapping("/payments")
  ResponseEntity<?> pay(@RequestHeader("Idempotency-Key") String key, @RequestBody Pay pay) throws Exception {
    return store.once(pay.account() + "/" + key, pay, () -> {
      if (bankDown) throw new IllegalStateException("bank down");
      booked.add(pay);
      return ResponseEntity.status(201).body(new Receipt(booked.size(), pay.cents()));
    });
  }
  @ExceptionHandler ResponseEntity<String> down(IllegalStateException e) { return ResponseEntity.status(503).body(e.getMessage()); }
}

public class Main {
  static void pay(MockMvc mvc, String key, int cents) throws Exception {
    var req = post("/payments").contentType("application/json").content("{\\"account\\":\\"a1\\",\\"cents\\":" + cents + "}");
    if (key != null) req.header("Idempotency-Key", key);
    var r = mvc.perform(req).andReturn().getResponse();
    System.out.println(key + " " + cents + " -> " + r.getStatus() + " " + r.getContentAsString() + " replayed=" + r.getHeader("Idempotent-Replayed"));
  }

  public static void main(String[] args) throws Exception {
    var api = new PayController();
    var mvc = MockMvcBuilders.standaloneSetup(api).build();
    pay(mvc, "k1", 500);
    pay(mvc, "k1", 500);                                              // the answer was lost, the client repeats
    pay(mvc, "k1", 900);                                              // a bug in the client
    api.bankDown = true;
    pay(mvc, "k2", 70);
    api.bankDown = false;
    pay(mvc, "k2", 70);
    pay(mvc, null, 10);
    System.out.println("booked: " + api.booked.size());
  }
}`, out: `k1 500 -> 201 {"no":1,"cents":500} replayed=null
k1 500 -> 201 {"no":1,"cents":500} replayed=true
k1 900 -> 422 key was used for another request replayed=null
k2 70 -> 503 bank down replayed=null
k2 70 -> 201 {"no":2,"cents":70} replayed=null
null 10 -> 400  replayed=null
booked: 2` },
  codes: [
    { title: 'JAVA', name: 'EtagApi.java', lib: 'Spring MVC 7.1 (spring-webmvc, spring-test, Jackson 3)', note: 'Reading with If-None-Match, writing with If-Match, and what ShallowEtagHeaderFilter does not save.', src: `import java.util.*;
import org.springframework.http.*;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.filter.ShallowEtagHeaderFilter;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

record Doc(String text, int version) { String etag() { return "\\"v" + version + "\\""; } }

@RestController
class DocController {
  private Doc doc = new Doc("draft", 1);
  int loads;

  @GetMapping("/doc")
  ResponseEntity<Doc> read() {                                        // Spring compares If-None-Match with the ETag
    loads++;
    return ResponseEntity.ok().eTag(doc.etag()).cacheControl(CacheControl.noCache()).body(doc);
  }

  @GetMapping("/doc/cheap")
  Doc cheap(WebRequest req) {
    if (req.checkNotModified(doc.etag())) return null;                // 304 before the expensive part
    loads++;
    return doc;
  }

  @PutMapping("/doc")
  ResponseEntity<?> write(@RequestHeader(value = "If-Match", required = false) String ifMatch, @RequestBody String text) {
    if (ifMatch == null) return ResponseEntity.status(428).body("If-Match is missing");
    if (!ifMatch.equals(doc.etag())) return ResponseEntity.status(412).eTag(doc.etag()).body("changed in the meantime");
    doc = new Doc(text, doc.version() + 1);                           // in the database: UPDATE … WHERE id = ? AND version = ?
    return ResponseEntity.noContent().eTag(doc.etag()).build();
  }

  @GetMapping("/report") String report() { loads++; return "a long report"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var api = new DocController();
    var mvc = MockMvcBuilders.standaloneSetup(api).addFilter(new ShallowEtagHeaderFilter(), "/report").build();
    var calls = new LinkedHashMap<String, MockHttpServletRequestBuilder>();
    calls.put("first GET", get("/doc"));
    calls.put("GET, I have v1", get("/doc").header("If-None-Match", "\\"v1\\""));
    calls.put("cheap GET, I have v1", get("/doc/cheap").header("If-None-Match", "\\"v1\\""));
    calls.put("PUT without If-Match", put("/doc").content("x"));
    calls.put("Asha saves over v1", put("/doc").header("If-Match", "\\"v1\\"").content("Asha's text"));
    calls.put("Ravi saves over v1", put("/doc").header("If-Match", "\\"v1\\"").content("Ravi's text"));
    calls.put("GET, I have v1 again", get("/doc").header("If-None-Match", "\\"v1\\""));
    calls.put("report", get("/report"));
    for (var c : calls.entrySet()) {
      var r = mvc.perform(c.getValue()).andReturn().getResponse();
      System.out.println(c.getKey() + " -> " + r.getStatus() + " " + r.getHeader("ETag") + " " + r.getContentAsString());
    }
    String tag = mvc.perform(get("/report")).andReturn().getResponse().getHeader("ETag");
    int before = api.loads;
    var again = mvc.perform(get("/report").header("If-None-Match", tag)).andReturn().getResponse();
    System.out.println("report again -> " + again.getStatus() + ", " + again.getContentAsByteArray().length + " bytes, but computed " + (api.loads - before) + " time");
  }
}`, out: `first GET -> 200 "v1" {"text":"draft","version":1}
GET, I have v1 -> 304 "v1" 
cheap GET, I have v1 -> 304 "v1" 
PUT without If-Match -> 428 null If-Match is missing
Asha saves over v1 -> 204 "v2" 
Ravi saves over v1 -> 412 "v2" changed in the meantime
GET, I have v1 again -> 200 "v2" {"text":"Asha's text","version":2}
report -> 200 "0e3ba4e1d7a6ab8adbff83ce9ea0b0bff" a long report
report again -> 304, 0 bytes, but computed 1 time` },
    { title: 'JAVA', name: 'LostUpdate.java', local: 'thread pool', noviz: true, note: 'The lost update in plain Java, and compare-and-set as the cure.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

record Row(int stock, long version) { }

class Shelf {
  private final AtomicReference<Row> row = new AtomicReference<>(new Row(100, 1));
  Row read() { return row.get(); }
  void blindWrite(int stock) { row.updateAndGet(r -> new Row(stock, r.version() + 1)); }
  boolean writeIf(long version, int stock) {                         // UPDATE … SET … WHERE version = ?  → 1 or 0 rows
    Row now = row.get();
    return now.version() == version && row.compareAndSet(now, new Row(stock, version + 1));
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var shelf = new Shelf();
    Row asha = shelf.read(), ravi = shelf.read();                     // both see 100
    shelf.blindWrite(asha.stock() - 1);
    shelf.blindWrite(ravi.stock() - 5);
    System.out.println("blind: " + shelf.read().stock() + " instead of 94");

    shelf = new Shelf();
    asha = shelf.read();
    ravi = shelf.read();
    System.out.println("Asha: " + shelf.writeIf(asha.version(), asha.stock() - 1));
    System.out.println("Ravi: " + shelf.writeIf(ravi.version(), ravi.stock() - 5) + " (412)");
    ravi = shelf.read();                                              // reload, decide again, save again
    System.out.println("Ravi again: " + shelf.writeIf(ravi.version(), ravi.stock() - 5) + " " + shelf.read());

    var shared = new Shelf();
    var conflicts = new AtomicInteger();
    try (var pool = Executors.newFixedThreadPool(8)) {
      for (int i = 0; i < 80; i++) pool.submit(() -> {
        while (true) {
          Row r = shared.read();
          if (shared.writeIf(r.version(), r.stock() - 1)) return;
          conflicts.incrementAndGet();
        }
      });
    }
    System.out.println("80 writers: " + shared.read() + ", nothing lost");
  }
}`, out: `blind: 95 instead of 94
Asha: true
Ravi: false (412)
Ravi again: true Row[stock=94, version=3]
80 writers: Row[stock=20, version=81], nothing lost` },
  ],
  quiz: [
    ['When does the client create the idempotency key?', ['For each HTTP attempt', 'Once per intention, before the first attempt', 'After the first error', 'The server creates it'], 1, 'With a new key per attempt the server cannot recognise repetitions.'],
    ['Ravi sends `If-Match: "v1"`, the current state is `"v2"`. What is the answer?', ['200', '304', '412', '428'], 2, 'Precondition Failed: his state is outdated.'],
    ['What does `ShallowEtagHeaderFilter` save?', ['Bandwidth only', 'Database queries', 'The call of the controller', 'Memory'], 0, 'The response is completely generated and then hashed.'],
  ],
  cheat: ['Idempotent = same state after repetition.', 'Idempotency-Key per intention, per user, with a fingerprint.', 'Unique index + same transaction as the effect.', 'Do not store temporary errors; delete after 24 h.', 'ETag + If-None-Match → 304.', 'ETag + If-Match → 412; missing → 428.', 'UPDATE … WHERE version = ? → 0 rows = conflict.', 'checkNotModified before the expensive part.'],
}),
};
