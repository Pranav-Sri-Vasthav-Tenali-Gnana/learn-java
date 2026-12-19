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
};
