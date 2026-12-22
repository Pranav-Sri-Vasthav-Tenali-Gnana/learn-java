import { lesson } from '../mk.js';

export default {
'security-architecture': lesson({
min: 24,
  learn: ['Follow a request from Tomcat to the controller through the security filters', 'Explain DelegatingFilterProxy, FilterChainProxy and SecurityFilterChain', 'Configure several chains and predict which one answers', 'Tell 401 from 403 and say which filter decides', 'Use SecurityContextHolder correctly, also in other threads', 'Add your own filter in the right place'],
  met: ['Request', 'Decided by', 'Answer'],
  boxes: [['tom', 'Tomcat', 'server', 'servlet filters'], ['proxy', 'FilterChainProxy', 'shield', 'chooses one chain'], ['chain', 'SecurityFilterChain', 'filter', '11–15 filters'], ['ctl', 'DispatcherServlet', 'code', 'your controllers']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SECURITY CONTEXT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'You add one dependency and everything is locked',
      p: ['You add `spring-boot-starter-security` and start the application. Without a line of code every URL asks for a login, there is a login page that you never wrote, a random password stands in the log, and a `POST` that worked yesterday answers 403. For many developers the relationship with Spring Security begins with switching all of this off.',
        'That is the wrong start, because the framework is simpler than it looks. It is **a list of servlet filters** in front of your controllers. Once you know which filters there are, in which order they run and who decides at the end, you can predict every 401, 403 and redirect. This lesson builds that picture. The later lessons fill in the individual stations.'],
      c: ['key', 'Spring Security for web applications = filters in front of the DispatcherServlet.'], on: ['tom', 'ctl'], bad: ['chain'], f: [['tom', 'proxy', 'good', 'GET /orders'], ['proxy', 'chain', 'bad', '?']], o: { mem: { c: ['who?', 'allowed?'], hl: [0, 1] } }, note: 'implementation("org.springframework.boot:spring-boot-starter-security")', m: ['GET /orders', '?', '401 / 302'] },
    { tag: 'THEORY', n: 'Bridge', h: 'DelegatingFilterProxy: from Tomcat into the Spring context',
      p: ['Tomcat knows servlet filters, but it knows nothing about Spring beans. So a bridge is registered with Tomcat: the `DelegatingFilterProxy`. It is a normal servlet filter without any logic of its own. At the first request it looks in the application context for a bean named `springSecurityFilterChain` and passes every request on to it.',
        'The bridge has two advantages. The real filter may be a bean, with injected services and a normal life cycle. And Tomcat may start its filters before the application context is completely ready. With Spring Boot you never see this class in your code: `SecurityFilterAutoConfiguration` registers it at order -100, thus before most filters of your own.'],
      c: ['key', 'Servlet container → DelegatingFilterProxy → bean “springSecurityFilterChain”.'], on: ['tom', 'proxy'], f: [['tom', 'proxy', 'good', 'getBean(…)']], o: { mem: { c: ['filter in Tomcat', 'bean in Spring'], hl: [1] } }, note: 'ctx.getBean("springSecurityFilterChain")', m: ['every', 'nobody yet', '—'] },
    { tag: 'THEORY', n: 'FilterChainProxy', h: 'One proxy, several chains, only one is used',
      p: ['Behind the bean name stands the `FilterChainProxy`. It has a list of `SecurityFilterChain` objects. Each consists of two parts: a **matcher** (“am I responsible for this request?”) and a **list of filters**. The proxy goes through the list and takes the **first** chain whose matcher says yes. All the other chains are then irrelevant for this request.',
        'If no chain matches, the request goes to the controller **without any protection**. The proxy also does housekeeping: a `StrictHttpFirewall` refuses suspicious URLs, for example with `//`, `;` or encoded slashes, with 400. And in a `finally` block it clears the `SecurityContextHolder`. If you want to debug Spring Security, a breakpoint in `FilterChainProxy.doFilterInternal` is the best place to begin.'],
      c: ['warn', 'The first matching chain wins. No matching chain means no security at all.'], on: ['proxy', 'chain'], f: [['proxy', 'chain', 'good', 'first match']], o: { mem: { c: ['chain 1: /api/**', 'chain 2: any request'], hl: [0] } }, note: 'for (SecurityFilterChain c : chains) if (c.matches(request)) return c.getFilters();', m: ['/api/orders', 'chain 1', '—'] },
    { tag: 'CODE', n: 'Configuration', h: 'A chain is a bean that HttpSecurity builds',
      p: ['Since version 5.7 you write a `@Bean` method that receives `HttpSecurity` and returns a `SecurityFilterChain`; the old base class `WebSecurityConfigurerAdapter` was removed in 6.0. Each call on `http` configures one or more filters: `formLogin(…)` adds the `UsernamePasswordAuthenticationFilter` and the generated login page, `httpBasic(…)` the `BasicAuthenticationFilter`, `csrf(c -> c.disable())` removes the `CsrfFilter`.',
        'Since 7.0 only the **lambda style** exists: `.and()` is gone, as are `authorizeRequests` and `antMatchers`. If you find these in a tutorial, it is about version 5. As soon as you define a chain of your own, Boot’s default chain disappears completely. So the login form disappears too, unless you ask for it.'],
      v: 'Security 7', c: ['tip', 'Tutorials with .and(), antMatchers or WebSecurityConfigurerAdapter are outdated.'], on: ['chain'], o: { mem: { c: ['formLogin', 'httpBasic', 'csrf', 'authorizeHttpRequests'], hl: [3] } }, note: 'http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).formLogin(withDefaults()).build()', m: ['—', 'your bean', '—'] },
    { tag: 'CONCEPT', n: 'The filters', h: 'The order is fixed, and it makes sense',
      p: ['The first program prints the filters of two chains. Read the list as a story: `SecurityContextHolderFilter` fetches a login from the session. `HeaderWriterFilter` sets the security headers. `CorsFilter` and `CsrfFilter` sort out foreign origins. `LogoutFilter` handles `/logout`. Then come the **login filters**: form, Basic, bearer token, OAuth 2.',
        '`RequestCacheAwareFilter` continues the request that was interrupted by the login. `AnonymousAuthenticationFilter` puts a guest into the empty context, so that nobody has to check for `null`. At the end stand the two that decide: `ExceptionTranslationFilter` and `AuthorizationFilter`. The order comes from a fixed table in the framework, not from the order of your calls on `http`.'],
      c: ['key', 'Load the context → headers → CORS/CSRF → logout → login → anonymous → translate errors → authorize.'], on: ['chain'], o: { mem: { c: ['context', 'headers', 'CSRF', 'login', 'anonymous', 'translate', 'authorize'], hl: [6] } }, note: 'proxy.getFilterChains().get(0).getFilters().forEach(f -> …)', m: ['any', 'the last filter', '—'],
      table: [['Filter', 'Task'], ['SecurityContextHolderFilter', 'loads the login, clears at the end'], ['CsrfFilter', 'token check for POST, PUT, DELETE'], ['UsernamePasswordAuthenticationFilter', 'POST /login'], ['BasicAuthenticationFilter', 'Authorization: Basic …'], ['AnonymousAuthenticationFilter', 'guest instead of null'], ['ExceptionTranslationFilter', 'exception → 401, 403 or login page'], ['AuthorizationFilter', 'checks your URL rules']] },
    { tag: 'CONCEPT', n: '401 or 403', h: 'Who are you? versus: you may not',
      p: ['The `AuthorizationFilter` only throws: `AccessDeniedException`, a subclass of `RuntimeException`. The `ExceptionTranslationFilter`, one place further out, catches it and asks a single question: is the current user **anonymous**? If yes, a login could help, so it calls the `AuthenticationEntryPoint`: 302 to the login page, or 401 with `WWW-Authenticate`. If not, the `AccessDeniedHandler` answers with 403.',
        'In the output you see this: `/account` leads to `/login`, `/api/orders` gives 401, and in the second program the reader with key `k-1` gets 403 for `/admin`. The name “401 Unauthorized” is misleading; it means *unauthenticated*. An application with neither form nor Basic has no suitable entry point and therefore answers anonymous users with **403**, too.'],
      c: ['key', 'Anonymous + denied → entry point (401 or login page). Known + denied → 403.'], on: ['chain'], bad: ['ctl'], f: [['chain', 'tom', 'bad', '401 / 403']], o: { mem: { c: ['AccessDeniedException', 'anonymous? → EntryPoint', 'known? → AccessDeniedHandler'], hl: [1, 2] } }, note: 'exceptionHandling(e -> e.authenticationEntryPoint(…).accessDeniedHandler(…))', m: ['/admin with k-1', 'AccessDeniedHandler', '403'] },
    { tag: 'CONCEPT', n: 'The context', h: 'SecurityContextHolder: who is it at the moment?',
      p: ['The result of a login is an object of the type `Authentication`: principal (who), credentials (the proof, usually erased afterwards) and authorities (what the user may do). It is kept in a `SecurityContext`, and this in the `SecurityContextHolder`, by default a **`ThreadLocal`**. That is why any code in the same request can ask who the user is, without passing a parameter.',
        'In controllers prefer an injected parameter: `@AuthenticationPrincipal`, `Authentication` or `Principal`; this is easier to test. If you set a login by hand, always create a **new** context with `createEmptyContext()`. With `getContext().setAuthentication(…)` you change an object that another thread with the same session may be using at that moment.'],
      c: ['key', 'SecurityContextHolder → SecurityContext → Authentication → principal, authorities.'], on: ['chain', 'ctl'], f: [['chain', 'ctl', 'good', 'ThreadLocal']], o: { mem: { c: ['principal: ana', 'credentials: null', 'authorities: ROLE_USER'], hl: [0] } }, note: 'SecurityContextHolder.getContext().getAuthentication().getName()', m: ['/me with k-1', 'client-reader', '200'] },
    { tag: 'PROBLEM', n: 'Other threads', h: 'In the thread pool nobody is logged in',
      p: ['A `ThreadLocal` belongs to one thread. If a controller submits a task to an `ExecutorService`, the task runs in another thread, whose context is empty. The second program shows it in one line: `request thread: client-reader, plain pool: nobody, wrapped pool: client-reader`. The typical symptom is an `AuthenticationCredentialsNotFoundException` in an `@Async` method with `@PreAuthorize`.',
        'The remedy is wrapping: `DelegatingSecurityContextExecutorService` copies the context at `submit` and removes it after the task. For `@Async` you define a `DelegatingSecurityContextAsyncTaskExecutor`. Do not use `MODE_INHERITABLETHREADLOCAL` with pools: there the context is inherited only when the thread is **created**, so later tasks run as the user who happened to be first.'],
      c: ['warn', 'Inheritable thread locals plus a pool = tasks with somebody else’s identity.'], on: ['ctl'], bad: ['chain'], o: { mem: { c: ['request thread: ana', 'pool-1: nobody', 'wrapped: ana'], hl: [1] } }, note: 'new DelegatingSecurityContextExecutorService(pool)', m: ['/threads', 'ThreadLocal', 'nobody'] },
    { tag: 'CODE', n: 'Several chains', h: 'An API and a web page in one application',
      p: ['A browser wants a login page, a session and CSRF protection. A program wants 401, no session and no CSRF token. In one single chain these wishes contradict each other, so you write two. The first gets `http.securityMatcher("/api/**")` and `@Order(1)`, the second no matcher and `@Order(2)`: it catches everything else.',
        'Do not confuse two methods with similar names. `securityMatcher` decides **whether the chain is responsible at all**. `requestMatchers` inside `authorizeHttpRequests` decides **which rule applies** within the chain. If a chain that catches everything stands before a special one, the special one is never reached; since 6.x Spring Security refuses to start in the obvious cases.'],
      c: ['tip', 'securityMatcher selects the chain, requestMatchers selects the rule.'], on: ['proxy', 'chain'], f: [['proxy', 'chain', 'good', '/api/** → 1']], o: { mem: { c: ['@Order(1) /api/**: Basic, 401', '@Order(2) rest: form, 302'], hl: [0, 1] } }, note: '@Bean @Order(1) SecurityFilterChain api(HttpSecurity http) { return http.securityMatcher("/api/**")… }', m: ['/api/orders', 'chain 1', '401'] },
    { tag: 'CODE', n: 'Own filter', h: 'An API key filter in thirty lines',
      p: ['The second program accepts a header `X-Api-Key`. The filter extends `OncePerRequestFilter`, looks up the key and, if it is valid, sets an authenticated token. If there is no key, it does **nothing** and calls `chain.doFilter`: another filter may know the user, and the `AuthorizationFilter` closes the door at the end anyway. `/public` works without a key for this reason.',
        'You choose the place with `addFilterBefore` or `addFilterAfter` and a known filter class. Login filters belong before the `AnonymousAuthenticationFilter`, checks that need to know the user before the `AuthorizationFilter`. A filter that writes an error answer must not call `doFilter` afterwards, otherwise the controller runs all the same.'],
      c: ['key', 'A login filter identifies. It does not decide about URLs.'], on: ['chain'], f: [['proxy', 'chain', 'good', 'X-Api-Key: k-1']], o: { mem: { c: ['key ok → set context', 'no key → go on', 'AuthorizationFilter decides'], hl: [2] } }, note: '.addFilterBefore(new ApiKeyFilter(), UsernamePasswordAuthenticationFilter.class)', m: ['/me with k-1', 'ApiKeyFilter', '200'] },
    { tag: 'PROBLEM', n: 'Filter as bean', h: 'Why the filter must not be a @Component',
      p: ['Spring Boot registers **every bean of the type `Filter`** directly with Tomcat, for all URLs. If your security filter is a `@Component` and also part of a chain, it is registered twice: once in Tomcat, outside the chain, and once inside. `OncePerRequestFilter` then prevents a second run, so of all things the run at the right place can be left out.',
        'The symptoms are strange: the filter runs for URLs that belong to another chain, or the context it set is overwritten by the `SecurityContextHolderFilter`. There are two solutions. Create the filter with `new` inside the configuration, as in the program. Or keep the bean and add a `FilterRegistrationBean` with `setEnabled(false)`, which switches off only the registration with Tomcat.'],
      c: ['warn', 'Filter bean + addFilterBefore = registered twice.'], on: ['tom', 'chain'], bad: ['tom'], f: [['tom', 'proxy', 'bad', 'filter runs outside']], o: { mem: { c: ['Tomcat: ApiKeyFilter', 'chain: ApiKeyFilter'], hl: [0] } }, note: 'var r = new FilterRegistrationBean<>(filter); r.setEnabled(false);', m: ['every URL', 'Tomcat', 'too early'] },
    { tag: 'TRADE-OFF', n: 'permitAll or none', h: 'Public pages still belong in the chain',
      p: ['For static files you sometimes see `WebSecurityCustomizer` with `web.ignoring()`. This creates a chain with **no filters**. The request is then faster by microseconds, but it gets no security headers, no firewall for the response and no user in the context. And if somebody later adds a controller below that path, it is open without a warning.',
        'The recommended way is `requestMatchers("/css/**").permitAll()`. Since version 6 this costs almost nothing, because the session is only read when somebody asks for the user. `permitAll` does not mean “no filters”: a wrong Basic header leads to 401 on public URLs too, and a `POST` without a CSRF token to 403.'],
      c: ['tip', 'permitAll instead of ignoring: same freedom, but with headers and context.'], on: ['chain', 'ctl'], f: [['chain', 'ctl', 'good', 'permitAll']], o: { mem: { c: ['ignoring: 0 filters', 'permitAll: all filters, rule = yes'], hl: [1] } }, note: 'a.requestMatchers("/", "/css/**").permitAll().anyRequest().authenticated()', m: ['/css/a.css', 'permitAll', '200'] },
    { tag: 'CASE', n: 'Debugging', h: 'Three switches when nobody understands the 403',
      p: ['A 403 without a message has about five possible causes: missing CSRF token, wrong role, a different chain than expected, CORS, or an error page that is itself protected. Guessing takes hours. With `logging.level.org.springframework.security=DEBUG` the log names the reason, for example “Invalid CSRF token found for …”. With `TRACE` you see each filter that is called.',
        '`@EnableWebSecurity(debug = true)` prints the chain for every request, including headers with passwords; so only on your own machine. And at start-up Boot writes the list of filters of each chain into the log at `DEBUG`. The most important question remains always the same: **which chain** and **which filter** answered? The third program shows the mechanism in plain Java, without any framework.'],
      c: ['tip', 'Set the log to DEBUG first, then think. The reason for a 403 is written there.'], on: ['chain'], bad: ['ctl'], o: { mem: { c: ['CSRF?', 'role?', 'other chain?', 'CORS?', '/error protected?'], hl: [0] } }, note: 'logging.level.org.springframework.security=DEBUG', m: ['POST /orders', 'CsrfFilter', '403'] },
    { tag: 'RECAP', n: 'Rules', h: 'The architecture on one page',
      p: ['A request comes through `DelegatingFilterProxy` to the `FilterChainProxy`. That one chooses the first `SecurityFilterChain` whose matcher fits. Its filters load the context, check origin and token, try to identify the user, and at the end the `AuthorizationFilter` decides. If it throws, the `ExceptionTranslationFilter` makes 401, 403 or a redirect out of it.',
        'In an interview draw exactly this picture and name the two questions: *who are you* (authentication) and *what may you do* (authorization). Then add the thread: the context lies in a `ThreadLocal`, is cleared after the request and does not travel into a pool by itself. With this, most follow-up questions answer themselves.'],
      c: ['key', 'First matching chain, fixed filter order, the last filter decides.'], on: ['tom', 'proxy', 'chain', 'ctl'], f: [['tom', 'proxy', 'good', ''], ['proxy', 'chain', 'good', ''], ['chain', 'ctl', 'good', '']], o: { mem: { c: ['who?', 'allowed?', 'clear'], hl: [0, 1, 2] } }, note: 'DelegatingFilterProxy → FilterChainProxy → SecurityFilterChain → AuthorizationFilter → controller', m: ['any', 'first chain', '200 / 401 / 403'],
      table: [['Symptom', 'Look at'], ['302 to /login for an API', 'own chain with Basic or bearer token'], ['403 for a POST', 'CSRF token'], ['403 instead of 401', 'no entry point configured'], ['user is null in a task', 'DelegatingSecurityContext…'], ['filter runs twice or too early', 'Filter bean registered with Tomcat'], ['rule has no effect', 'order of chains and rules']] },
  ],
  code: { title: 'JAVA', name: 'Chains.java', note: 'Two chains in one application: the filters of each, and what they answer.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import java.util.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.mock.web.*;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;

@SpringBootApplication
class App {
  @Bean @Order(1)
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.securityMatcher("/api/**")
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .httpBasic(Customizer.withDefaults())
        .csrf(c -> c.disable())
        .build();
  }
  @Bean @Order(2)
  SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a.requestMatchers("/", "/css/**").permitAll().anyRequest().authenticated())
        .formLogin(Customizer.withDefaults())
        .build();
  }
}

@RestController
class Pages {
  @GetMapping("/") String home() { return "home"; }
  @GetMapping("/api/orders") String orders() {
    return "orders of " + SecurityContextHolder.getContext().getAuthentication().getName();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      Object f = ctx.getBean("springSecurityFilterChain");
      System.out.println("bean springSecurityFilterChain: " + f.getClass().getName());
      var proxy = ctx.getBean(FilterChainProxy.class);
      int i = 0;
      for (SecurityFilterChain c : proxy.getFilterChains()) {
        System.out.println("chain " + ++i);
        for (Filter x : c.getFilters()) System.out.println("  " + x.getClass().getSimpleName());
      }
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      for (var r : List.of(get("/"), get("/api/orders"), get("/account"), get("/account").accept("text/html"), get("/api/orders").with(httpBasic("ana","pw")), get("/api/orders").with(httpBasic("ana","no")))) {
        var res = mvc.perform(r).andReturn().getResponse();
        System.out.println(res.getStatus() + " " + res.getContentAsString() + " " + res.getHeader("Location") + " " + res.getHeader("WWW-Authenticate"));
      }
      System.out.println(SecurityContextHolder.getContext().getAuthentication());
    }
  }
}`,
    out: `bean springSecurityFilterChain: org.springframework.security.config.annotation.web.configuration.WebSecurityConfiguration$CompositeFilterChainProxy
chain 1
  DisableEncodeUrlFilter
  WebAsyncManagerIntegrationFilter
  SecurityContextHolderFilter
  HeaderWriterFilter
  LogoutFilter
  BasicAuthenticationFilter
  RequestCacheAwareFilter
  SecurityContextHolderAwareRequestFilter
  AnonymousAuthenticationFilter
  ExceptionTranslationFilter
  AuthorizationFilter
chain 2
  DisableEncodeUrlFilter
  WebAsyncManagerIntegrationFilter
  SecurityContextHolderFilter
  HeaderWriterFilter
  CsrfFilter
  LogoutFilter
  UsernamePasswordAuthenticationFilter
  DefaultResourcesFilter
  DefaultLoginPageGeneratingFilter
  DefaultLogoutPageGeneratingFilter
  RequestCacheAwareFilter
  SecurityContextHolderAwareRequestFilter
  AnonymousAuthenticationFilter
  ExceptionTranslationFilter
  AuthorizationFilter
200 home null null
401  null Basic realm="Realm", charset="UTF-8"
302  /login null
302  /login null
200 orders of ana null null
401  null Basic realm="Realm", charset="UTF-8"
null` },
  codes: [
    { title: 'JAVA', name: 'ApiKeyFilter.java', note: 'A filter of your own, 401 and 403, and the context in other threads. Real HTTP requests.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.concurrent.DelegatingSecurityContextExecutorService;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.filter.OncePerRequestFilter;

class ApiKeyFilter extends OncePerRequestFilter {                    // not a @Component: see the text
  static final Map<String, String> KEYS = Map.of("k-1", "READER", "k-2", "ADMIN");

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain) throws IOException, ServletException {
    String role = KEYS.get(Objects.requireNonNullElse(req.getHeader("X-Api-Key"), ""));
    if (role != null) {
      var context = SecurityContextHolder.createEmptyContext();      // a new context, never change the shared one
      context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated("client-" + role.toLowerCase(), null, AuthorityUtils.createAuthorityList("ROLE_" + role)));
      SecurityContextHolder.setContext(context);
    }
    chain.doFilter(req, res);                                        // no key: go on, the last filter decides
  }
}

@SpringBootApplication
class App {
  @Bean SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http
        .addFilterBefore(new ApiKeyFilter(), UsernamePasswordAuthenticationFilter.class)
        .authorizeHttpRequests(a -> a
            .requestMatchers("/public").permitAll()
            .requestMatchers("/admin").hasRole("ADMIN")
            .anyRequest().authenticated())
        .exceptionHandling(e -> e
            .authenticationEntryPoint((req, res, ex) -> { res.setStatus(401); res.getWriter().print("who are you?"); })
            .accessDeniedHandler((req, res, ex) -> { res.setStatus(403); res.getWriter().print("not allowed"); }))
        .csrf(c -> c.disable())
        .build();
  }
}

@RestController
class Endpoints {
  private final ExecutorService plain = Executors.newSingleThreadExecutor(r -> { var t = new Thread(r); t.setDaemon(true); return t; });
  private final ExecutorService secured = new DelegatingSecurityContextExecutorService(plain);

  static String who() {
    Authentication a = SecurityContextHolder.getContext().getAuthentication();
    return a == null ? "nobody" : a.getName();
  }
  @GetMapping("/public") String open() { return "public for " + who(); }
  @GetMapping("/me") String me() { return who(); }
  @GetMapping("/admin") String admin() { return "admin area"; }
  @GetMapping("/threads") String threads() throws Exception {
    return "request thread: " + who() + ", plain pool: " + plain.submit(Endpoints::who).get() + ", wrapped pool: " + secured.submit(Endpoints::who).get();
  }
}

public class Main {
  static int port;
  static String get(String path, String key) throws Exception {
    var b = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path));
    if (key != null) b.header("X-Api-Key", key);
    var r = HttpClient.newHttpClient().send(b.build(), HttpResponse.BodyHandlers.ofString());
    return r.statusCode() + " " + r.body();
  }
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0").run()) {
      port = Integer.parseInt(ctx.getEnvironment().getProperty("local.server.port"));
      System.out.println("/public  no key  " + get("/public", null));
      System.out.println("/me      no key  " + get("/me", null));
      System.out.println("/me      k-1     " + get("/me", "k-1"));
      System.out.println("/admin   k-1     " + get("/admin", "k-1"));
      System.out.println("/admin   k-2     " + get("/admin", "k-2"));
      System.out.println("/nothing no key  " + get("/nothing", null));
      System.out.println("/threads k-1     " + get("/threads", "k-1"));
    }
  }
}`,
    out: `/public  no key  200 public for anonymousUser
/me      no key  401 who are you?
/me      k-1     200 client-reader
/admin   k-1     403 not allowed
/admin   k-2     200 admin area
/nothing no key  401 who are you?
/threads k-1     200 request thread: client-reader, plain pool: nobody, wrapped pool: client-reader` },
    { title: 'JAVA', name: 'MiniChain.java', note: 'The idea of FilterChainProxy and ExceptionTranslationFilter in plain Java.',
    src: `import java.util.*;
import java.util.function.*;

class Request {
  final String path; final Map<String, String> headers;
  Request(String path, Map<String, String> headers) { this.path = path; this.headers = headers; }
}
class Response { int status = 200; String body = ""; }
class Denied extends RuntimeException { }

interface Chain { void next(Request q, Response r); }
interface Filter { void run(Request q, Response r, Chain chain); }
record SecurityChain(Predicate<Request> matcher, List<Filter> filters) { }

class ChainProxy implements Filter {                                 // the idea of FilterChainProxy
  private final List<SecurityChain> chains;
  ChainProxy(List<SecurityChain> chains) { this.chains = chains; }
  public void run(Request q, Response r, Chain app) {
    try {
      for (SecurityChain c : chains)
        if (c.matcher().test(q)) { walk(c.filters(), 0, q, r, app); return; }   // the first match only
      app.next(q, r);                                                // no chain: no protection at all
    } finally { Holder.USER.remove(); }                              // threads are reused: always clean up
  }
  private void walk(List<Filter> fs, int i, Request q, Response r, Chain app) {
    if (i == fs.size()) app.next(q, r);
    else fs.get(i).run(q, r, (q2, r2) -> walk(fs, i + 1, q2, r2, app));
  }
}
class Holder { static final ThreadLocal<String> USER = new ThreadLocal<>(); }

public class Main {
  public static void main(String[] args) {
    Filter translate = (q, r, chain) -> {
      try { chain.next(q, r); }
      catch (Denied e) {                                             // thrown further inside, translated out here
        if (Holder.USER.get() == null) { r.status = 401; r.body = "log in first"; }
        else { r.status = 403; r.body = "not for " + Holder.USER.get(); }
      }
    };
    Filter authenticate = (q, r, chain) -> {
      String token = q.headers.get("token");
      if (token != null) Holder.USER.set(token);
      chain.next(q, r);
    };
    Function<Predicate<String>, Filter> authorize = rule -> (q, r, chain) -> {
      if (!rule.test(Holder.USER.get())) throw new Denied();
      chain.next(q, r);
    };
    var proxy = new ChainProxy(List.of(
        new SecurityChain(q -> q.path.startsWith("/admin"), List.of(authenticate, translate, authorize.apply("root"::equals))),
        new SecurityChain(q -> q.path.startsWith("/api"), List.of(authenticate, translate, authorize.apply(Objects::nonNull)))));

    Chain controller = (q, r) -> r.body = "hello " + Holder.USER.get();
    for (String[] c : new String[][] {{"/api/x", null}, {"/api/x", "ana"}, {"/admin", "ana"}, {"/admin", "root"}, {"/docs", null}}) {
      var res = new Response();
      proxy.run(new Request(c[0], c[1] == null ? Map.of() : Map.of("token", c[1])), res, controller);
      System.out.println(c[0] + " as " + c[1] + " -> " + res.status + " " + res.body);
    }
    System.out.println("left in the thread: " + Holder.USER.get());
  }
}`,
    out: `/api/x as null -> 401 log in first
/api/x as ana -> 200 hello ana
/admin as ana -> 403 not for ana
/admin as root -> 200 hello root
/docs as null -> 200 hello null
left in the thread: null` },
  ],
  quiz: [
    ['Two chains match a request. What happens?', ['Both run one after the other', 'Only the first one in the order runs', 'The more specific one runs', 'The application answers 500'], 1, 'FilterChainProxy takes the first match and ignores the rest.'],
    ['A logged-in user without the needed role calls /admin. Which component answers?', ['The AuthenticationEntryPoint', 'The controller', 'The AccessDeniedHandler', 'Tomcat'], 2, 'The user is known, so a login would not help: 403.'],
    ['Why is there nobody in the SecurityContext of a pool thread?', ['The context lies in a ThreadLocal of the request thread', 'Pools delete it', 'Because of CSRF', 'It is stored in the session only'], 0, 'Wrap the executor with DelegatingSecurityContextExecutorService.'],
  ],
  cheat: ['DelegatingFilterProxy → FilterChainProxy → first matching SecurityFilterChain.', 'securityMatcher = which chain, requestMatchers = which rule.', 'Anonymous + denied → 401 or login page; known + denied → 403.', 'SecurityContextHolder = ThreadLocal, cleared after each request.', 'New login by hand: createEmptyContext(), never change the old one.', 'Security filter as a bean is also registered with Tomcat.', 'permitAll instead of web.ignoring().', 'logging.level.org.springframework.security=DEBUG explains the 403.'],
}),
'authentication': lesson({
min: 24,
  learn: ['Name the roles of AuthenticationManager, provider, UserDetailsService and PasswordEncoder', 'Trace a login from the form to the session', 'Store passwords with bcrypt or Argon2 and change the method later', 'Say which exceptions a failed login gives and what the user may see', 'Write your own UserDetailsService and provider', 'Avoid the typical traps around the AuthenticationManager bean'],
  met: ['Input', 'Station', 'Result'],
  boxes: [['flt', 'Login filter', 'filter', 'reads name and password'], ['mgr', 'ProviderManager', 'route', 'asks the providers'], ['dao', 'DaoAuthenticationProvider', 'user', 'loads and compares'], ['db', 'User table', 'db', 'hash, never the password']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'AUTHENTICATION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What happens between the button and “Hello Ana”?',
      p: ['A user types name and password and presses the button. A moment later the application knows her, on this page and on all the following ones. Between the two moments at least five objects have worked together, and each can be exchanged: where the users are stored, how the password is compared, what counts as proof at all.',
        'Interviewers like this question because it separates people who copied a configuration from people who understand it. We follow one login from the filter to the session. Then we look at the most delicate part, the storage of passwords, and at the exceptions, which must tell *you* a lot and the *attacker* nothing.'],
      c: ['key', 'Authentication: proving who you are. What you may do comes afterwards.'], on: ['flt', 'db'], f: [['flt', 'mgr', 'good', 'ana / ••']], o: { mem: { c: ['name: ana', 'password: ••', 'authenticated: false'], hl: [2] } }, note: 'POST /login   username=ana&password=pw&_csrf=…', m: ['ana / pw', '?', '?'] },
    { tag: 'THEORY', n: 'The token', h: 'One type for the question and for the answer',
      p: ['`Authentication` is used twice. As a **question** it carries the claim: `UsernamePasswordAuthenticationToken.unauthenticated("ana", "pw")`, with `isAuthenticated() == false`. As an **answer** it carries the result: the principal is now a `UserDetails` object, the authorities are filled in, `isAuthenticated()` is true. The two static factory methods make the difference visible in the code.',
        'In the output of the second program you see that the credentials are `null` after success: the `ProviderManager` erases them, so that the password does not stay in memory and does not land in the session. Since 7.0 the answer also contains a `FactorGrantedAuthority` such as `FACTOR_PASSWORD`. It records **how** and when the user logged in; the lesson on MFA builds on that.'],
      v: 'Security 7', c: ['key', 'unauthenticated(name, password) goes in, authenticated(principal, null, authorities) comes out.'], on: ['flt', 'mgr'], f: [['flt', 'mgr', 'good', 'unauthenticated'], ['mgr', 'flt', 'good', 'authenticated']], o: { mem: { c: ['principal: UserDetails', 'credentials: null', 'ROLE_USER', 'FACTOR_PASSWORD'], hl: [1, 3] } }, note: 'Authentication result = authenticationManager.authenticate(token);', m: ['token', 'manager', 'fuller token'] },
    { tag: 'CONCEPT', n: 'The manager', h: 'ProviderManager asks one provider after the other',
      p: ['`AuthenticationManager` is an interface with a single method. The implementation `ProviderManager` holds a list of `AuthenticationProvider`s. Each says with `supports(Class)` which kind of token it understands. The first one that supports the type and returns a result wins. So passwords, LDAP and one-time codes can stand next to each other in one application.',
        'If a provider throws `BadCredentialsException`, the next one is asked; the last exception is thrown at the end. If the account is **locked or disabled**, the search stops immediately. If nobody supports the token, there is a `ProviderNotFoundException`, as with the `TestingAuthenticationToken` in the program. A manager can have a parent that is asked when its own providers do not suffice.'],
      c: ['key', 'supports() → authenticate() → result, null (“not mine”) or exception.'], on: ['mgr', 'dao'], f: [['mgr', 'dao', 'good', 'supports? yes']], o: { mem: { c: ['PinProvider: no', 'DaoAuthenticationProvider: yes'], hl: [1] } }, note: 'new ProviderManager(new PinProvider(), dao)', m: ['PinLogin', 'PinProvider', 'ROLE_DEVICE'] },
    { tag: 'CONCEPT', n: 'Loading users', h: 'UserDetailsService: one method, your table',
      p: ['The `DaoAuthenticationProvider` needs two helpers. The `UserDetailsService` has one method, `loadUserByUsername`, and returns a `UserDetails`: name, password hash, authorities and four switches (locked, disabled, account expired, password expired). It does **not** check the password. It only loads, and throws `UsernameNotFoundException` if there is no such user.',
        'In a real application you read an entity and convert it, or your own class implements `UserDetails` and additionally carries the user id and the tenant. In Boot one bean of this type is enough; everything else is wired. Without such a bean, Boot creates one user named `user` with a random password in the log, a sign that nothing has been configured yet.'],
      c: ['key', 'UserDetailsService loads. The provider compares.'], on: ['dao', 'db'], f: [['dao', 'db', 'good', 'select … where name = ?']], o: { mem: { c: ['ana', '{bcrypt}$2a$10$…', 'ROLE_USER', 'locked: no'], hl: [1] } }, note: 'UserDetails loadUserByUsername(String name)', m: ['ana', 'UserDetailsService', 'UserDetails'] },
    { tag: 'THEORY', n: 'Why hashing', h: 'A stolen table must be worthless',
      p: ['Assume that your user table is stolen; it happens to large companies too. If it contains passwords, or passwords encrypted with a key from the same server, everything is lost, also for other sites, because people reuse passwords. That is why a **one-way function** is stored: from the hash there is no way back, only trying.',
        'The third program shows that SHA-256 is not enough. Two users with the same password have the same hash, and a prepared table finds “sunshine” immediately. Two things are missing: a **salt**, a random value per user that makes prepared tables useless, and **slowness**. A graphics card calculates billions of SHA-256 values per second. A password function must be expensive on purpose.'],
      c: ['key', 'Password hash = one-way + salt per user + deliberately slow.'], on: ['db'], bad: ['db'], o: { mem: { c: ['ana a941a4…', 'bob a941a4…', '→ sunshine'], hl: [2] } }, note: 'sha256("sunshine") is the same for every user in the world', m: ['stolen table', 'SHA-256', 'sunshine'], hub: [['fast', 'password-hashing']] },
    { tag: 'CONCEPT', n: 'bcrypt, Argon2', h: 'Which function, with which cost?',
      p: ['**bcrypt** is the default: 60 characters which contain version, cost, salt and hash. Cost 10 means 2¹⁰ rounds, and each step more doubles the time. Aim at about one second per check on your server at most, rather less. **Argon2id** additionally needs a lot of memory (16 MB in Spring’s default), which slows down graphics cards; it needs Bouncy Castle on the class path.',
        'Note the limit of bcrypt: only 72 bytes are used. Spring no longer truncates silently but throws `password cannot be more than 72 bytes`, as the program shows. `matches(raw, hash)` takes the salt from the hash and compares in constant time. Comparing two `encode` results with `equals` never works, because each has a new salt.'],
      c: ['tip', 'Never compare encode(a).equals(encode(b)). Always matches(raw, stored).'], on: ['dao', 'db'], o: { mem: { c: ['$2a$', '10$', 'salt (22)', 'hash (31)'], hl: [1] } }, note: 'new BCryptPasswordEncoder(12)   // four times as slow as 10', m: ['s3cret', 'bcrypt', '60 characters'],
      table: [['Function', 'Expensive in', 'Remark'], ['bcrypt', 'time', 'default, 72 bytes'], ['Argon2id', 'time and memory', 'first choice of OWASP'], ['scrypt', 'time and memory', 'older alternative'], ['PBKDF2', 'time', 'if FIPS is required'], ['SHA-256, MD5', 'nothing', 'never for passwords']] },
    { tag: 'SOLUTION', n: 'Prefix', h: '{bcrypt}: changing the method without a reset',
      p: ['In ten years another function will be recommended. The `DelegatingPasswordEncoder`, Spring’s default, therefore writes the **name of the method** in front of the hash: `{bcrypt}$2a$10$…`. New passwords use the current method, old ones are recognised by their prefix. `{noop}pw` means plain text and is allowed only in tests.',
        'The upgrade happens at the login, because only then you have the password. If `upgradeEncoding(hash)` returns true and there is a `UserDetailsPasswordService`, the provider stores a new hash. In the program Ana logs in with `{noop}pw`, and immediately afterwards `store {bcrypt}…` appears. The best-known error message in this area says that a hash **without** a prefix was found.'],
      c: ['tip', 'Old table without prefixes: setDefaultPasswordEncoderForMatches(…) or put “{bcrypt}” in front with SQL.'], on: ['dao', 'db'], f: [['dao', 'db', 'good', 'store new hash']], o: { mem: { c: ['{noop}pw', '→ login →', '{bcrypt}$2a$10$…'], hl: [2] } }, note: 'PasswordEncoderFactories.createDelegatingPasswordEncoder()', m: ['{noop}pw', 'upgradeEncoding', '{bcrypt}…'] },
    { tag: 'PROBLEM', n: 'Error messages', h: 'What the attacker must not find out',
      p: ['For `zoe`, who does not exist, the program prints the same exception as for a wrong password: `BadCredentialsException: Bad credentials`. The provider hides the `UsernameNotFoundException` deliberately, otherwise anyone could test which e-mail addresses are customers. It even calculates a hash for unknown names, so that the **response time** does not give it away either.',
        'But look at `bob` with a **wrong** password: `User account is locked`. The provider checks lock and status before the password. Whoever shows this message in the browser betrays that the account exists. So write one text for all cases (“Name or password is wrong”) and put the details only into the log. The same applies to “forgot password” and to the registration.'],
      c: ['warn', 'One message for every failed login. The exact reason belongs in the log.'], on: ['dao'], bad: ['flt'], f: [['dao', 'mgr', 'bad', 'LockedException']], o: { mem: { c: ['zoe → Bad credentials', 'ana/nope → Bad credentials', 'bob/nope → locked!'], hl: [2] } }, note: 'dao.setHideUserNotFoundExceptions(true);   // default', m: ['zoe / pw', 'provider', 'Bad credentials'],
      table: [['Exception', 'Reason'], ['BadCredentialsException', 'wrong password or unknown user'], ['LockedException', 'isAccountNonLocked() == false'], ['DisabledException', 'isEnabled() == false'], ['CredentialsExpiredException', 'password expired, checked after the comparison'], ['ProviderNotFoundException', 'nobody supports the token']] },
    { tag: 'CONCEPT', n: 'After success', h: 'Four things that follow a correct login',
      p: ['The login filter (`AbstractAuthenticationProcessingFilter`) now does several things: it changes the session id against fixation, puts the `Authentication` into a new `SecurityContext`, **saves** it in the `SecurityContextRepository`, normally the HTTP session, and publishes an `InteractiveAuthenticationSuccessEvent`. Then the `AuthenticationSuccessHandler` sends the user back to the page she originally wanted.',
        'At the next request the `SecurityContextHolderFilter` only reads the session. The password is not checked again, the user is **not loaded again**. This has a consequence that surprises many: if you take a role away from a user in the database, she keeps it until she logs in again. For immediate effect you must end her sessions, for example through the `SessionRegistry`.'],
      c: ['warn', 'Changed roles take effect at the next login, not at the next request.'], on: ['flt'], f: [['mgr', 'flt', 'good', 'Authentication']], o: { mem: { c: ['new session id', 'context saved', 'event', 'redirect'], hl: [1] } }, note: 'securityContextRepository.saveContext(context, request, response);', m: ['ok', 'login filter', '302 to /account'] },
    { tag: 'CODE', n: 'Own provider', h: 'When the password is not the proof',
      p: ['A cash register logs in with device and PIN, a partner with a signed header. For this you write an `AuthenticationProvider`: check the proof, return an authenticated token, otherwise throw a subclass of `AuthenticationException`. In the program the `PinProvider` stands before the DAO provider and supports only `PinLogin`; normal logins are not affected.',
        'Before you do it, check whether a `UserDetailsService` is sufficient. If only the **place** of the users is different, you need no provider. If the **check** is different, you do. As a bean the provider replaces the automatic one: as soon as you publish an `AuthenticationProvider`, Boot no longer creates a DAO provider from your `UserDetailsService`, so add both.'],
      c: ['tip', 'Other storage → UserDetailsService. Other proof → AuthenticationProvider.'], on: ['mgr'], f: [['mgr', 'dao', 'good', 'next provider']], o: { mem: { c: ['PinLogin(till-3, 4711)', '→ device:till-3', 'ROLE_DEVICE'], hl: [1] } }, note: 'public boolean supports(Class<?> type) { return PinLogin.class.isAssignableFrom(type); }', m: ['till-3 / 4711', 'PinProvider', 'device:till-3'] },
    { tag: 'PROBLEM', n: 'The bean trap', h: 'StackOverflowError at the first login',
      p: ['For a JSON login you need the `AuthenticationManager` in a controller. The usual line is `@Bean AuthenticationManager m(AuthenticationConfiguration c) { return c.getAuthenticationManager(); }`. If there is no `UserDetailsService` bean of your own, this ends in a `StackOverflowError`: Boot’s default user backs off **because** an `AuthenticationManager` bean exists, and the manager finds only itself as its parent.',
        'The cure is simple: always define a `UserDetailsService` (or a provider) together with this bean. Even clearer is building the manager yourself: `new ProviderManager(new DaoAuthenticationProvider(users))`. Then you see in the code what is asked. And remember that a login in a controller must save the context itself, as the lesson on sessions shows.'],
      c: ['warn', 'AuthenticationManager bean without a UserDetailsService bean: endless recursion.'], on: ['mgr'], bad: ['mgr'], f: [['mgr', 'mgr', 'bad', 'parent = itself']], o: { mem: { c: ['manager → parent', '→ manager → parent', '→ …'], hl: [2] } }, note: '@Bean AuthenticationManager manager(UserDetailsService u, PasswordEncoder e) { … }', m: ['login', 'manager', 'StackOverflowError'] },
    { tag: 'TRADE-OFF', n: 'Brute force', h: 'Slow hashes protect the table, not the login form',
      p: ['Against millions of attempts from outside a slow hash helps little; it can even be a weapon, because each attempt costs *your* CPU 100 ms. So limit the attempts **before** the comparison: by IP address and by account, with growing waiting times. The lesson on OWASP builds such a filter with Bucket4j.',
        'Locking an account after five errors is easy, but anyone can then lock out any customer. A delay or a second factor is better. `CompromisedPasswordChecker` (since 6.3) refuses passwords from known leaks; `HaveIBeenPwnedRestApiPasswordChecker` sends only the first five characters of a SHA-1 hash. Length and leak checks do more than rules about special characters, and NIST advises against regular forced changes.'],
      v: 'Security 6.3', c: ['tip', 'Long passwords, leak check, rate limit and a second factor. No forced change every 90 days.'], on: ['flt', 'dao'], bad: ['flt'], o: { mem: { c: ['limit per IP', 'limit per account', 'leak check', 'MFA'], hl: [0, 1] } }, note: '@Bean CompromisedPasswordChecker checker() { return new HaveIBeenPwnedRestApiPasswordChecker(); }', m: ['10,000 attempts', 'rate limit', '429'] },
    { tag: 'CASE', n: 'Migration', h: '200,000 MD5 hashes in the old table',
      p: ['You take over a shop with MD5 hashes without a salt. You cannot calculate bcrypt from them, because you do not know the passwords. Waiting until all users have logged in leaves the inactive ones unprotected for years. The usual trick is **wrapping**: calculate `bcrypt(md5hash)` for each row in a batch job and store it with a prefix of its own such as `{md5-bcrypt}`.',
        'For this prefix you register a small `PasswordEncoder` that first applies MD5 and then `bcrypt.matches`. `upgradeEncoding` returns true for it, because its id is not the current one, and so each login produces a clean `{bcrypt}` hash. The dangerous old column is deleted on the first day. This answer shows in an interview that you have understood encoder, prefix and upgrade.'],
      c: ['key', 'Wrap old hashes at once, replace them at the next login.'], on: ['dao', 'db'], f: [['dao', 'db', 'good', 'bcrypt(md5)']], o: { mem: { c: ['md5', '{md5-bcrypt}…', 'login', '{bcrypt}…'], hl: [1, 3] } }, note: 'new DelegatingPasswordEncoder("bcrypt", Map.of("bcrypt", bcrypt, "md5-bcrypt", wrapped))', m: ['old table', 'batch + prefix', 'safe today'] },
    { tag: 'RECAP', n: 'Rules', h: 'The login on one page',
      p: ['The filter builds an unauthenticated token. The `ProviderManager` looks for a provider that supports it. The `DaoAuthenticationProvider` loads the user with the `UserDetailsService`, checks lock and status and then the password with the `PasswordEncoder`. Out comes a token with authorities, the filter saves it in the session, and the next request needs no password.',
        'If you have to explain it in one minute, tell it in this order and add two sentences about passwords: bcrypt or Argon2id with a salt, and a prefix so that the method can be changed. Whoever then mentions the uniform error message and the roles that only change at the next login has convinced the interviewer.'],
      c: ['key', 'Filter → manager → provider → UserDetailsService + PasswordEncoder → context.'], on: ['flt', 'mgr', 'dao', 'db'], f: [['flt', 'mgr', 'good', ''], ['mgr', 'dao', 'good', ''], ['dao', 'db', 'good', '']], o: { mem: { c: ['load', 'compare', 'save'], hl: [0, 1, 2] } }, note: 'filter → AuthenticationManager → AuthenticationProvider → UserDetailsService', m: ['ana / pw', 'all', 'ROLE_USER'],
      table: [['Task', 'Type to implement'], ['users from your own table', 'UserDetailsService'], ['another proof than a password', 'AuthenticationProvider'], ['another hash function', 'PasswordEncoder'], ['store upgraded hashes', 'UserDetailsPasswordService'], ['refuse leaked passwords', 'CompromisedPasswordChecker']] },
  ],
  code: { title: 'JAVA', name: 'Login.java', note: 'Two providers, five accounts, all the exceptions, and a hash that is upgraded at the login.', lib: 'Spring Security 7.2',
    src: `import java.util.*;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.*;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;

class Accounts implements UserDetailsService, UserDetailsPasswordService {   // your table
  final Map<String, UserDetails> rows = new HashMap<>();
  Accounts() {
    add(User.withUsername("ana").password("{noop}pw").roles("USER"));
    add(User.withUsername("bob").password("{noop}pw").roles("USER").accountLocked(true));
    add(User.withUsername("eve").password("{noop}pw").roles("USER").disabled(true));
    add(User.withUsername("old").password("{noop}pw").roles("USER").credentialsExpired(true));
  }
  private void add(User.UserBuilder b) { var u = b.build(); rows.put(u.getUsername(), u); }

  public UserDetails loadUserByUsername(String name) {
    System.out.println("    load " + name);
    var u = rows.get(name);
    if (u == null) throw new UsernameNotFoundException("no row for " + name);
    return User.withUserDetails(u).build();                          // a copy: the manager erases the password in it
  }
  public UserDetails updatePassword(UserDetails u, String hash) {    // called after a login with an old hash
    System.out.println("    store " + hash.substring(0, 8) + "… for " + u.getUsername());
    var now = User.withUserDetails(u).password(hash).build();
    rows.put(u.getUsername(), now);
    return User.withUserDetails(now).build();
  }
}

class PinProvider implements AuthenticationProvider {                // a second way to log in
  public Authentication authenticate(Authentication a) {
    if (!"4711".equals(a.getCredentials())) throw new BadCredentialsException("wrong pin");
    return UsernamePasswordAuthenticationToken.authenticated("device:" + a.getName(), null, AuthorityUtils.createAuthorityList("ROLE_DEVICE"));
  }
  public boolean supports(Class<?> type) { return PinLogin.class.isAssignableFrom(type); }
}
class PinLogin extends UsernamePasswordAuthenticationToken { PinLogin(String d, String pin) { super(d, pin); } }

public class Main {
  public static void main(String[] args) {
    var accounts = new Accounts();
    var dao = new DaoAuthenticationProvider(accounts);
    dao.setPasswordEncoder(PasswordEncoderFactories.createDelegatingPasswordEncoder());
    dao.setUserDetailsPasswordService(accounts);
    var manager = new ProviderManager(new PinProvider(), dao);       // asked in this order

    var logins = new ArrayList<Authentication>();
    for (String n : List.of("ana", "ana", "bob", "eve", "old", "zoe")) logins.add(UsernamePasswordAuthenticationToken.unauthenticated(n, "pw"));
    logins.add(UsernamePasswordAuthenticationToken.unauthenticated("ana", "nope"));
    logins.add(UsernamePasswordAuthenticationToken.unauthenticated("bob", "nope"));
    logins.add(new PinLogin("till-3", "4711"));
    logins.add(new TestingAuthenticationToken("x", "y"));
    for (Authentication in : logins) {
      System.out.println(in.getClass().getSimpleName() + " " + in.getName() + " authenticated=" + in.isAuthenticated());
      try {
        Authentication out = manager.authenticate(in);
        System.out.println("  ok " + out.getName() + " " + out.getAuthorities().stream().map(GrantedAuthority::getAuthority).sorted().toList() + " authenticated=" + out.isAuthenticated() + " credentials=" + out.getCredentials());
      } catch (AuthenticationException e) {
        System.out.println("  " + e.getClass().getSimpleName() + ": " + e.getMessage());
      }
    }
  }
}`,
    out: `UsernamePasswordAuthenticationToken ana authenticated=false
    load ana
    store {bcrypt}… for ana
  ok ana [FACTOR_PASSWORD, ROLE_USER] authenticated=true credentials=null
UsernamePasswordAuthenticationToken ana authenticated=false
    load ana
  ok ana [FACTOR_PASSWORD, ROLE_USER] authenticated=true credentials=null
UsernamePasswordAuthenticationToken bob authenticated=false
    load bob
  LockedException: User account is locked
UsernamePasswordAuthenticationToken eve authenticated=false
    load eve
  DisabledException: User is disabled
UsernamePasswordAuthenticationToken old authenticated=false
    load old
  CredentialsExpiredException: User credentials have expired
UsernamePasswordAuthenticationToken zoe authenticated=false
    load zoe
  BadCredentialsException: Bad credentials
UsernamePasswordAuthenticationToken ana authenticated=false
    load ana
  BadCredentialsException: Bad credentials
UsernamePasswordAuthenticationToken bob authenticated=false
    load bob
  LockedException: User account is locked
PinLogin till-3 authenticated=false
  ok device:till-3 [ROLE_DEVICE] authenticated=true credentials=null
TestingAuthenticationToken x authenticated=false
  ProviderNotFoundException: No AuthenticationProvider found for org.springframework.security.authentication.TestingAuthenticationToken` },
  codes: [
    { title: 'JAVA', name: 'Encoders.java', note: 'bcrypt, Argon2 and the prefix in front of the hash.', lib: 'Spring Security 7.2',
    src: `import java.util.*;
import org.springframework.security.crypto.argon2.Argon2PasswordEncoder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.*;

public class Main {
  static String attempt(java.util.function.Supplier<Object> s) {
    try { return String.valueOf(s.get()); } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }
  }
  public static void main(String[] args) {
    var bcrypt = new BCryptPasswordEncoder(10);                      // 2^10 rounds
    String a = bcrypt.encode("s3cret"), b = bcrypt.encode("s3cret");
    System.out.println("bcrypt: " + a.substring(0, 7) + "… " + a.length() + " characters");
    System.out.println("same password, same hash: " + a.equals(b));
    System.out.println("matches: " + bcrypt.matches("s3cret", a) + " " + bcrypt.matches("s3cret", b) + " " + bcrypt.matches("S3cret", a));
    System.out.println("80 characters: " + attempt(() -> bcrypt.encode("x".repeat(80)).length()));

    PasswordEncoder delegating = PasswordEncoderFactories.createDelegatingPasswordEncoder();
    String stored = delegating.encode("s3cret");
    System.out.println("delegating: " + stored.substring(0, stored.indexOf('}') + 1));
    System.out.println("old hash with prefix: " + delegating.matches("s3cret", "{noop}s3cret"));
    System.out.println("upgrade {noop}? " + delegating.upgradeEncoding("{noop}s3cret") + ", upgrade fresh? " + delegating.upgradeEncoding(stored));
    System.out.println("no prefix: " + attempt(() -> delegating.matches("s3cret", a)));

    var stronger = new BCryptPasswordEncoder(12);
    System.out.println("cost 10 seen by cost 12: matches " + stronger.matches("s3cret", a) + ", upgrade " + stronger.upgradeEncoding(a));

    var argon = Argon2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    String h = argon.encode("s3cret");
    System.out.println("argon2: " + h.substring(0, h.lastIndexOf('$', h.lastIndexOf('$') - 1)) + ", matches " + argon.matches("s3cret", h));

    var own = new DelegatingPasswordEncoder("argon2", Map.of("argon2", argon, "bcrypt", new BCryptPasswordEncoder()));
    own.setDefaultPasswordEncoderForMatches(new BCryptPasswordEncoder());   // hashes from before the prefixes
    System.out.println("own table: new " + own.encode("x").substring(0, 8) + ", old without prefix " + own.matches("s3cret", a) + ", upgrade " + own.upgradeEncoding(a));
  }
}`,
    out: `bcrypt: $2a$10$… 60 characters
same password, same hash: false
matches: true true false
80 characters: IllegalArgumentException: password cannot be more than 72 bytes
delegating: {bcrypt}
old hash with prefix: true
upgrade {noop}? true, upgrade fresh? false
no prefix: IllegalArgumentException: Given that there is no default password encoder configured, each password must have a password encoding prefix. Please either prefix this password with '{noop}' or set a default password encoder in \`DelegatingPasswordEncoder\`.
cost 10 seen by cost 12: matches true, upgrade true
argon2: $argon2id$v=19$m=16384,t=2,p=1, matches true
own table: new {argon2}, old without prefix true, upgrade true` },
    { title: 'JAVA', name: 'PasswordHash.java', note: 'Why SHA-256 is not enough, and a salted PBKDF2 hash with an adjustable cost in plain Java.',
    src: `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

class Passwords {                                                    // $pbkdf2$<rounds>$<salt>$<hash>
  private static final Base64.Encoder B64 = Base64.getEncoder().withoutPadding();
  private final int rounds;
  Passwords(int rounds) { this.rounds = rounds; }

  static byte[] derive(String pw, byte[] salt, int rounds) {
    try {
      return SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(new PBEKeySpec(pw.toCharArray(), salt, rounds, 256)).getEncoded();
    } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  String encode(String pw) { byte[] salt = new byte[16]; new SecureRandom().nextBytes(salt); return encode(pw, salt); }
  String encode(String pw, byte[] salt) { return "$pbkdf2$" + rounds + "$" + B64.encodeToString(salt) + "$" + B64.encodeToString(derive(pw, salt, rounds)); }
  boolean matches(String pw, String stored) {
    String[] p = stored.split("\\\\$");                                // "", pbkdf2, rounds, salt, hash
    byte[] want = Base64.getDecoder().decode(p[4]);
    byte[] got = derive(pw, Base64.getDecoder().decode(p[3]), Integer.parseInt(p[2]));
    return MessageDigest.isEqual(want, got);                         // compares all bytes, whatever differs
  }
  boolean upgrade(String stored) { return Integer.parseInt(stored.split("\\\\$")[2]) < rounds; }
}

public class Main {
  static String sha(String s) throws Exception {
    return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8))).substring(0, 12);
  }
  public static void main(String[] args) throws Exception {
    // 1. A plain hash is a lookup table for the attacker
    Map<String, String> stolen = new TreeMap<>(Map.of("ana", sha("sunshine"), "bob", sha("sunshine"), "eve", sha("x9!kQ2")));
    Map<String, String> table = new HashMap<>();
    for (String w : List.of("123456", "password", "sunshine", "qwerty")) table.put(sha(w), w);
    stolen.forEach((user, h) -> System.out.println(user + " " + h + " -> " + table.getOrDefault(h, "?")));

    // 2. With a salt equal passwords look different, and the cost is part of the stored text
    var p = new Passwords(1000);
    String a = p.encode("sunshine", new byte[16]), b = p.encode("sunshine");
    System.out.println(a);
    System.out.println("equal: " + a.equals(b) + ", both match: " + (p.matches("sunshine", a) && p.matches("sunshine", b)));
    System.out.println("wrong: " + p.matches("Sunshine", a));

    // 3. Raise the cost later: old hashes still work and are replaced at the next login
    var now = new Passwords(5000);
    System.out.println("old hash matches: " + now.matches("sunshine", a) + ", upgrade: " + now.upgrade(a));
  }
}`,
    out: `ana a941a4c4fd0c -> sunshine
bob a941a4c4fd0c -> sunshine
eve b4351ebc27da -> ?
$pbkdf2$1000$AAAAAAAAAAAAAAAAAAAAAA$Rz6JE9aGZNFng1U8f0dqbYQsYvIB63Pq1vqVqt9GAEY
equal: false, both match: true
wrong: false
old hash matches: true, upgrade: true` },
  ],
  quiz: [
    ['Who compares the entered password with the hash?', ['UserDetailsService', 'AuthenticationProvider with a PasswordEncoder', 'SecurityContextRepository', 'The database'], 1, 'The UserDetailsService only loads the row.'],
    ['An unknown user name is entered. What does the DaoAuthenticationProvider throw by default?', ['UsernameNotFoundException', 'Nothing', 'BadCredentialsException', 'AccessDeniedException'], 2, 'So nobody can find out which names exist.'],
    ['What does `{bcrypt}` in front of a hash mean?', ['Which encoder must check it', 'The name of the user group', 'The salt', 'It is encrypted twice'], 0, 'DelegatingPasswordEncoder reads the id and chooses the method.'],
  ],
  cheat: ['Filter → ProviderManager → AuthenticationProvider → UserDetailsService + PasswordEncoder.', 'unauthenticated(name, pw) in, authenticated(principal, null, authorities) out.', 'bcrypt: 60 characters, cost 10 = 2^10, at most 72 bytes.', 'matches(raw, stored), never equals on two encodes.', '{id}hash allows changing the method; upgrade at the login.', 'Lock and status are checked before the password: do not show it.', 'Roles are read at the login, not per request.', 'AuthenticationManager bean needs your own UserDetailsService bean.'],
}),
'authorization': lesson({
min: 24,
  learn: ['Write URL rules that close what was forgotten', 'Explain the difference between role and authority', 'Protect service methods with @PreAuthorize and @PostAuthorize', 'Check ownership of a single object', 'Use a role hierarchy without listing every role', 'Avoid self-invocation and other gaps in method security'],
  met: ['Request', 'Rule', 'Answer'],
  boxes: [['req', 'Request', 'user', 'Authentication + URL'], ['url', 'URL rules', 'filter', 'AuthorizationFilter'], ['svc', 'Method rules', 'shield', 'proxy around the service'], ['obj', 'Object', 'db', 'whose is it?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'AUTHORITIES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ana is logged in. May she read Bob’s order?',
      p: ['The login has answered who somebody is. Now comes the question that causes more damage in practice: **what may this person do?** In the OWASP list “Broken Access Control” has been in first place since 2021. Usually it is not a sophisticated attack but a forgotten rule: `/orders/17` belongs to Ana, she changes the address to `/orders/18` and reads Bob’s order.',
        'Spring Security checks at three levels, and you need all three. The **URL** says roughly which area is allowed. The **method** protects the business operation, no matter who calls it. The **object** decides whether this particular row belongs to this user. The programs of this lesson show each level and the gaps between them.'],
      c: ['key', 'URL, method, object: three levels, three different questions.'], on: ['req', 'obj'], bad: ['obj'], f: [['req', 'url', 'good', 'GET /orders/18']], o: { mem: { c: ['ana', 'ROLE_USER', 'order 18 → bob'], hl: [2] } }, note: 'GET /orders/18   as ana', m: ['/orders/18', '?', '?'], hub: [['rest', 'authorization']] },
    { tag: 'CONCEPT', n: 'URL rules', h: 'From top to bottom, the first match counts',
      p: ['`authorizeHttpRequests` is a list. For each request the `AuthorizationFilter` goes through it from top to bottom and takes the **first** rule whose pattern fits; the ones after it are not looked at. So special rules stand above general ones. In the first program `DELETE /books/**` stands before `/books/**`; swapped, any staff member could delete.',
        'The patterns come from Spring’s `PathPattern`: `*` for one segment, `**` for any number at the end, `{name}` for a variable. A pattern without an HTTP method applies to all methods. If your application has a servlet path or a context path, the pattern is written without the context path. Spring Security refuses rules after `anyRequest()` with an exception at the start.'],
      c: ['key', 'First match wins: special rules on top, anyRequest() at the bottom.'], on: ['req', 'url'], f: [['req', 'url', 'good', 'DELETE /books/1']], o: { mem: { c: ['1 GET /books/** → all', '2 DELETE /books/** → book:delete', '3 /books/** → STAFF', '4 any → deny'], hl: [1] } }, note: 'requestMatchers(HttpMethod.DELETE, "/books/**").hasAuthority("book:delete")', m: ['DELETE /books/1', 'rule 2', '403 for ADMIN'] },
    { tag: 'CONCEPT', n: 'Close by default', h: 'What nobody thought of must be closed',
      p: ['The last line decides about everything you forgot. `anyRequest().permitAll()` opens each new controller to the world until someone notices. `anyRequest().authenticated()` is the usual choice. `anyRequest().denyAll()` is the strictest: every new URL needs a rule of its own, otherwise even the administrator gets 403, as the line `/forgotten` shows.',
        'With `denyAll` a missing rule is found in the first test, not in the newspaper. Remember the technical paths: `/error` is also a request (a forward) and is checked since version 6, as are JSP forwards. If `/error` is closed, an anonymous user sees 401 or a redirect instead of the real 400 or 404, a popular riddle.'],
      c: ['tip', 'denyAll at the end turns a forgotten rule into a failing test.'], on: ['url'], bad: ['req'], f: [['url', 'req', 'bad', '403']], o: { mem: { c: ['permitAll: open', 'authenticated: any user', 'denyAll: nobody'], hl: [2] } }, note: '.anyRequest().denyAll()', m: ['/forgotten', 'anyRequest', '403'] },
    { tag: 'CONCEPT', n: 'Role, authority', h: 'A role is an authority with a prefix',
      p: ['Technically there is only one thing: `GrantedAuthority`, a string. `hasAuthority("book:delete")` compares it exactly. `hasRole("STAFF")` looks for `ROLE_STAFF`, so the prefix is added. `User.withUsername("ana").roles("STAFF")` adds it too, `authorities("STAFF")` does not. In the output `/reports` gives 403 for a user with the authority `AUDIT` and 200 for one with `ROLE_AUDIT`.',
        'In terms of content there is a useful distinction. A **role** describes a person: staff, administrator. An **authority** or permission describes an action: `invoice:read`. Rules in the code should ask for the action, and which roles contain the action is configured in one place. Then a new role does not require changes in fifty annotations.'],
      c: ['warn', 'hasRole("ROLE_ADMIN") is an error; hasRole("ADMIN") looks for ROLE_ADMIN.'], on: ['req', 'url'], o: { mem: { c: ['ROLE_STAFF', 'book:delete', 'SCOPE_orders:read'], hl: [0] } }, note: 'hasRole("STAFF")  ==  hasAuthority("ROLE_STAFF")', m: ['AUDIT', 'hasRole("AUDIT")', '403'],
      table: [['Expression', 'Looks for'], ['hasRole("A")', 'ROLE_A'], ['hasAuthority("A")', 'A'], ['hasAnyRole("A", "B")', 'ROLE_A or ROLE_B'], ['hasAuthority("SCOPE_x")', 'scope x from a token'], ['authenticated()', 'anyone who is not anonymous'], ['access(manager)', 'your own code']] },
    { tag: 'CONCEPT', n: 'Hierarchy', h: 'ADMIN includes STAFF, STAFF includes USER',
      p: ['Without a hierarchy you write `hasAnyRole("USER", "STAFF", "ADMIN")` everywhere and forget one of them at some point. With a `RoleHierarchy` bean you say once: `role("ADMIN").implies("STAFF")`. In the program the administrator therefore may `POST /books` although the rule only mentions `STAFF`. Since 6.x the bean is used by URL rules and method security alike.',
        'The hierarchy works at the check, not at the login: `getAuthorities()` still contains only `ROLE_ADMIN`. If you check by hand with `contains("ROLE_STAFF")`, you get the wrong answer. And note what the output says about `DELETE`: the administrator has no `book:delete`, since nobody included it. Permissions can be part of the hierarchy, as the third program shows.'],
      c: ['tip', 'Check through Spring (hasRole), not by hand in the list of authorities.'], on: ['url'], o: { mem: { c: ['ROLE_ADMIN', '→ ROLE_STAFF', '→ ROLE_USER'], hl: [0] } }, note: 'RoleHierarchyImpl.withDefaultRolePrefix().role("ADMIN").implies("STAFF").build()', m: ['POST /books', 'STAFF ← ADMIN', '200'] },
    { tag: 'THEORY', n: 'Manager', h: 'AuthorizationManager: the one interface behind everything',
      p: ['All the checks are based on `AuthorizationManager<T>`: a function that receives a `Supplier<Authentication>` and an object (request or method call) and returns a decision. `hasRole` creates such an object, `permitAll` as well. Your own is a lambda, as with `/users/{name}/**` in the program, where the user name is compared with the path variable.',
        'The `Supplier` is an important detail: only when you call `get()` is the user loaded from the session. For `permitAll` nobody does, so public pages do not cost a session access. The older types `AccessDecisionManager` and `AccessDecisionVoter` were moved into a separate module in version 7. In interviews it is enough to know that several voters used to vote.'],
      v: 'Security 7', c: ['key', '(who, what) → granted or not. Combine them with AuthorizationManagers.allOf / anyOf.'], on: ['url', 'svc'], o: { mem: { c: ['Supplier<Authentication>', 'RequestAuthorizationContext', 'AuthorizationDecision'], hl: [2] } }, note: '.access((who, ctx) -> new AuthorizationDecision(who.get().getName().equals(ctx.getVariables().get("name"))))', m: ['/users/ana/cart', 'own lambda', 'ana 200, bob 403'] },
    { tag: 'CONCEPT', n: 'Method security', h: '@PreAuthorize protects the operation itself',
      p: ['URL rules protect only the way through the web. The same service is perhaps also called by a scheduler, a message listener or a second controller. With `@EnableMethodSecurity` Spring puts a proxy around beans that have annotations: `@PreAuthorize` checks **before** the call, `@PostAuthorize` afterwards, when the return value is known.',
        'The expressions are SpEL: `hasRole`, `hasAuthority`, `authentication.name`, method parameters with `#id`, the result with `returnObject`, and other beans with `@docs.isOwner(#id, authentication.name)`. A violation throws an `AuthorizationDeniedException`, a subclass of `AccessDeniedException`; in a web request 403 comes out of it. The old `@EnableGlobalMethodSecurity` is replaced; `prePostEnabled` is on by default now.'],
      c: ['key', 'URL rules for areas, method rules for operations.'], on: ['svc'], f: [['url', 'svc', 'good', 'proxy checks']], o: { mem: { c: ['hasRole(…)', '#id', 'authentication.name', '@bean.method(…)', 'returnObject'], hl: [3] } }, note: '@PreAuthorize("hasRole(\'ADMIN\') or @docs.isOwner(#id, authentication.name)")', m: ['delete(2) as ana', '@PreAuthorize', 'denied'] },
    { tag: 'CODE', n: 'Own annotation', h: 'A rule gets a name',
      p: ['Long expressions in strings are hard to read, are copied and are not checked by the compiler. Put them on an annotation of your own: `@OwnerOrAdmin` in the program carries the `@PreAuthorize`. In the service there is then a word from the business domain, and a change happens in one place. With a bean such as `AnnotationTemplateExpressionDefaults` the annotation can even have parameters.',
        'Move logic into a bean and call it in the expression; there you can set a breakpoint and write a normal unit test. The bean’s method must be `public`: SpEL otherwise throws an `IllegalArgumentException`, which looks like a programming error and is one. A typing error in the expression appears only at the first call, so each rule needs a test.'],
      c: ['tip', 'Expression short, logic in a bean, name as an annotation.'], on: ['svc'], o: { mem: { c: ['@OwnerOrAdmin', '→ @PreAuthorize(…)', '→ @docs.isOwner'], hl: [0] } }, note: '@OwnerOrAdmin public String delete(long id)', m: ['delete(1) as ana', '@OwnerOrAdmin', 'deleted 1'] },
    { tag: 'PROBLEM', n: 'After the call', h: '@PostAuthorize runs when it has already happened',
      p: ['`@PostAuthorize("returnObject.owner == authentication.name")` is convenient if you know the owner only after loading. Look at the output: for `ana reads 2` the line `row 2 was loaded` appears first and only then the refusal. For reading that is acceptable. For a **changing** method it is dangerous: the change has happened, and only the exception together with a transaction may undo it.',
        '`@PostFilter` removes elements from a returned list. It works, but it loads everything first: with 100,000 rows to show 20, this is a performance error, and paging becomes wrong, because a page of 20 suddenly contains 3. Put the condition into the query: `where owner = ?`. Spring Data can use `?#{authentication.name}` in `@Query` for this.'],
      c: ['warn', 'Never @PostAuthorize on writing methods, never @PostFilter on large lists.'], on: ['svc', 'obj'], bad: ['obj'], f: [['svc', 'obj', 'good', 'load'], ['obj', 'svc', 'bad', 'refused too late']], o: { mem: { c: ['row 2 loaded', 'owner = bob', 'denied'], hl: [0] } }, note: '@Query("select d from Doc d where d.owner = ?#{authentication.name}")', m: ['read(2) as ana', '@PostAuthorize', 'loaded, then denied'] },
    { tag: 'PROBLEM', n: 'Self-invocation', h: 'this.secret() walks past the guard',
      p: ['`secret()` has `@PreAuthorize("denyAll")`: nobody may call it. The method `shortcut()` of the same class calls it, and the output says `top secret`. The reason is the proxy: only a call **from outside** passes through it. Inside the object `this` is the real object, and annotations on its methods are just comments.',
        'The same trap exists with `@Transactional`, `@Cacheable` and `@Async`. Remedies: put the protected method into another bean, or protect the public entry points and not the helpers. Private and final methods cannot be protected, and objects you create with `new` have no proxy at all. A test that calls the public method with a wrong role discovers the gap.'],
      c: ['warn', 'Annotations take effect only for calls through the proxy.'], on: ['svc'], bad: ['svc'], f: [['svc', 'svc', 'bad', 'this.secret()']], o: { mem: { c: ['proxy.secret() → denied', 'this.secret() → top secret'], hl: [1] } }, note: 'public String shortcut() { return secret(); }   // no check', m: ['shortcut()', 'none', 'top secret'] },
    { tag: 'SOLUTION', n: 'The object', h: 'Ownership belongs in the query',
      p: ['Back to Ana and order 18. No role helps, because she may see orders, only not this one. The safest form is a query that contains the owner: `findByIdAndOwner(id, user)`. If nothing comes out, answer **404**, not 403; otherwise the attacker learns that order 18 exists. This protection cannot be forgotten in the calling code, because without the user name there is no result.',
        'For companies with several customers in one database the **tenant** comes on top: each query needs `tenant_id`. Hibernate has `@TenantId` for this, PostgreSQL row-level security. Always take the tenant from the login, never from a parameter or header the client can choose. The third program combines tenant, owner and permission.'],
      c: ['key', 'where id = ? and owner = ? → 404. The check is part of the data access.'], on: ['obj'], f: [['svc', 'obj', 'good', 'id + owner']], o: { mem: { c: ['id = 18', 'owner = ana', '0 rows → 404'], hl: [2] } }, note: 'orders.findByIdAndOwner(id, auth.getName()).orElseThrow(NotFound::new)', m: ['/orders/18 as ana', 'query', '404'] },
    { tag: 'TRADE-OFF', n: 'Models', h: 'RBAC, ABAC, ACL: how fine is fine enough?',
      p: ['**RBAC** (roles) is easy to explain and to audit, but it knows no context: “staff may approve invoices” becomes “staff may approve invoices below 1,000 euros of their own department”. **ABAC** decides by attributes of user, object and situation; that is what the rules in the third program do. **ACLs** store for each object who may do what, like folders in Google Drive; `spring-security-acl` offers tables for that.',
        'Start with roles plus ownership; this is sufficient for most applications. If rules change often or several services need the same ones, look at policy engines such as Open Policy Agent or at relationship-based systems such as OpenFGA. They cost an additional network call per check, and lists (“show me everything I may see”) become a problem of their own.'],
      c: ['tip', 'Roles for areas, permissions for actions, ownership for objects. More only if required.'], on: ['url', 'svc', 'obj'], o: { mem: { c: ['RBAC: role', 'ABAC: attributes', 'ACL: entry per object', 'ReBAC: relation'], hl: [0, 1] } }, note: 'sameTenant.and(owner.or(authority("invoice:read")))', m: ['invoice 7', 'tenant + owner', 'depends'],
      table: [['Model', 'Good for', 'Price'], ['RBAC', 'areas, few roles', 'role explosion'], ['ABAC', 'limits, departments, time', 'harder to audit'], ['ACL', 'sharing single documents', 'many rows'], ['Policy engine', 'many services, frequent changes', 'operation, latency']] },
    { tag: 'CASE', n: 'Hidden button', h: 'The interface hides, the server forbids',
      p: ['A team hides the “Delete” button for normal users and considers the function protected. A curious user opens the developer tools, sees the address `DELETE /api/books/1` and sends it with curl. The server answers 200. Everything the browser does is a suggestion; the server must check **every** request as if it came from an attacker.',
        'The other way round the interface may ask the server what is allowed, so that nobody clicks in vain: a field such as `"actions": ["edit"]` in the answer, calculated with the same rules. In Thymeleaf `sec:authorize="hasRole(\'STAFF\')"` serves the same purpose. This is comfort, not security. Both use one source for the rule, best the same bean.'],
      c: ['warn', 'A hidden button is not a protected function.'], on: ['req', 'url'], bad: ['req'], f: [['req', 'url', 'bad', 'curl -X DELETE']], o: { mem: { c: ['button hidden', 'URL open', '→ 200'], hl: [1] } }, note: 'curl -X DELETE https://shop.example/api/books/1 -b cookie', m: ['DELETE /books/1', 'forgotten', '200!'] },
    { tag: 'RECAP', n: 'Rules', h: 'Authorization on one page',
      p: ['URL rules are read from top to bottom, the first match counts, and the last line closes the rest. A role is an authority with the prefix `ROLE_`. A hierarchy saves long lists. Method rules protect operations independently of the way in, but only through the proxy. The question “whose is it?” belongs in the query and is answered with 404.',
        'In an interview begin with the three levels and give the example of order 18: it shows immediately why roles alone are not enough. Then name the two traps, `@PostAuthorize` with changes and self-invocation. And mention tests: a table of role × URL with the expected status, as in the lesson on security testing, finds more errors than any review.'],
      c: ['key', 'Roles decide about areas, the query decides about rows.'], on: ['url', 'svc', 'obj'], f: [['req', 'url', 'good', ''], ['url', 'svc', 'good', ''], ['svc', 'obj', 'good', '']], o: { mem: { c: ['area', 'operation', 'row'], hl: [0, 1, 2] } }, note: 'URL → @PreAuthorize → where owner = ?', m: ['any', 'three levels', '200 / 403 / 404'],
      table: [['Question', 'Place'], ['May this user enter /admin?', 'authorizeHttpRequests'], ['May he delete at all?', '@PreAuthorize("hasAuthority(…)")'], ['Is it his document?', 'query with owner, or a bean in the expression'], ['Same tenant?', 'filter in every query'], ['Forgotten URL', 'anyRequest().denyAll()'], ['Show the button?', 'comfort only, same rule']] },
  ],
  code: { title: 'JAVA', name: 'UrlRules.java', note: 'Order of the rules, role hierarchy, path variables and a closed rest.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import java.util.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.security.access.hierarchicalroles.*;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean static RoleHierarchy hierarchy() { return RoleHierarchyImpl.withDefaultRolePrefix().role("ADMIN").implies("STAFF").role("STAFF").implies("USER").build(); }

  @Bean SecurityFilterChain rules(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a                         // read from top to bottom, first match wins
            .requestMatchers(HttpMethod.GET, "/books/**").permitAll()
            .requestMatchers(HttpMethod.DELETE, "/books/**").hasAuthority("book:delete")
            .requestMatchers("/books/**").hasRole("STAFF")
            .requestMatchers("/users/{name}/**").access((who, ctx) -> new AuthorizationDecision(
                who.get().getName().equals(ctx.getVariables().get("name"))))
            .requestMatchers("/reports").hasAnyRole("ADMIN", "AUDIT")
            .anyRequest().denyAll())                                 // forgotten URLs are closed
        .csrf(c -> c.disable())
        .build();
  }
}

@RestController
class Everything { @RequestMapping("/**") String ok() { return "ok"; } }

public class Main {
  static MockMvc mvc;
  static void ask(String label, MockHttpServletRequestBuilder r) throws Exception {
    System.out.println(label + " -> " + mvc.perform(r).andReturn().getResponse().getStatus());
  }
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0").run()) {
      mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      ask("GET    /books/1        anonymous          ", get("/books/1"));
      ask("POST   /books          anonymous          ", post("/books"));
      ask("POST   /books          ROLE_USER          ", post("/books").with(user("u").roles("USER")));
      ask("POST   /books          ROLE_STAFF         ", post("/books").with(user("s").roles("STAFF")));
      ask("POST   /books          ROLE_ADMIN         ", post("/books").with(user("a").roles("ADMIN")));
      ask("DELETE /books/1        ROLE_ADMIN         ", delete("/books/1").with(user("a").roles("ADMIN")));
      ask("DELETE /books/1        book:delete        ", delete("/books/1").with(user("d").authorities(() -> "book:delete")));
      ask("GET    /users/ana/cart ana                ", get("/users/ana/cart").with(user("ana")));
      ask("GET    /users/ana/cart bob                ", get("/users/ana/cart").with(user("bob")));
      ask("GET    /reports        authority AUDIT    ", get("/reports").with(user("x").authorities(() -> "AUDIT")));
      ask("GET    /reports        ROLE_AUDIT         ", get("/reports").with(user("x").roles("AUDIT")));
      ask("GET    /forgotten      ROLE_ADMIN         ", get("/forgotten").with(user("a").roles("ADMIN")));
    }
  }
}`,
    out: `GET    /books/1        anonymous           -> 200
POST   /books          anonymous           -> 403
POST   /books          ROLE_USER           -> 403
POST   /books          ROLE_STAFF          -> 200
POST   /books          ROLE_ADMIN          -> 200
DELETE /books/1        ROLE_ADMIN          -> 403
DELETE /books/1        book:delete         -> 200
GET    /users/ana/cart ana                 -> 200
GET    /users/ana/cart bob                 -> 403
GET    /reports        authority AUDIT     -> 403
GET    /reports        ROLE_AUDIT          -> 200
GET    /forgotten      ROLE_ADMIN          -> 403` },
  codes: [
    { title: 'JAVA', name: 'MethodSecurity.java', note: '@PreAuthorize with a bean, @PostAuthorize, @PostFilter and the gap of self-invocation.', lib: 'Spring Security 7.2',
    src: `import java.lang.annotation.*;
import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.*;

record Doc(long id, String owner, String text) { }

@Retention(RetentionPolicy.RUNTIME)
@PreAuthorize("hasRole('ADMIN') or @docs.isOwner(#id, authentication.name)")
@interface OwnerOrAdmin { }                                          // the rule gets a name

@Component("docs")
class DocRules {
  public boolean isOwner(long id, String name) { return Documents.ROWS.get(id).owner().equals(name); }
}

@Service
class Documents {
  static final Map<Long, Doc> ROWS = new TreeMap<>(Map.of(1L, new Doc(1, "ana", "plan"), 2L, new Doc(2, "bob", "salary"), 3L, new Doc(3, "ana", "notes")));

  @OwnerOrAdmin
  public String delete(long id) { return "deleted " + id; }

  @PostAuthorize("returnObject.owner == authentication.name")
  public Doc read(long id) { System.out.println("    row " + id + " was loaded"); return ROWS.get(id); }

  @PostFilter("filterObject.owner == authentication.name")
  public List<Doc> all() { return new ArrayList<>(ROWS.values()); }

  @PreAuthorize("denyAll")
  public String secret() { return "top secret"; }

  public String shortcut() { return secret(); }                      // this.secret(): no proxy, no check
}

@Configuration
@EnableMethodSecurity
@Import({Documents.class, DocRules.class})
class Config { }

public class Main {
  static void as(String name, String role, String what, Supplier s) {
    SecurityContextHolder.getContext().setAuthentication(name == null ? null : new TestingAuthenticationToken(name, null, role));
    try { System.out.println(name + " " + what + ": " + s.get()); }
    catch (RuntimeException e) { System.out.println(name + " " + what + ": " + e.getClass().getSimpleName()); }
  }
  interface Supplier { Object get(); }

  public static void main(String[] args) {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Documents d = ctx.getBean(Documents.class);
      as("ana", "ROLE_USER", "deletes 1", () -> d.delete(1));
      as("ana", "ROLE_USER", "deletes 2", () -> d.delete(2));
      as("root", "ROLE_ADMIN", "deletes 2", () -> d.delete(2));
      as("ana", "ROLE_USER", "reads 1", () -> d.read(1));
      as("ana", "ROLE_USER", "reads 2", () -> d.read(2));
      as("ana", "ROLE_USER", "lists", () -> d.all().stream().map(Doc::id).toList());
      as("root", "ROLE_ADMIN", "calls secret()", d::secret);
      as("root", "ROLE_ADMIN", "calls shortcut()", d::shortcut);
      as(null, null, "deletes 1", () -> d.delete(1));
    }
  }
}`,
    out: `ana deletes 1: deleted 1
ana deletes 2: AuthorizationDeniedException
root deletes 2: deleted 2
    row 1 was loaded
ana reads 1: Doc[id=1, owner=ana, text=plan]
    row 2 was loaded
ana reads 2: AuthorizationDeniedException
ana lists: [1, 3]
root calls secret(): AuthorizationDeniedException
root calls shortcut(): top secret
null deletes 1: AuthenticationCredentialsNotFoundException` },
    { title: 'JAVA', name: 'Rules.java', note: 'Roles, permissions, ownership and tenants as small combinable functions, in plain Java.',
    src: `import java.util.*;
import java.util.function.*;

record Who(String name, Set<String> authorities) { }
record Invoice(int id, String owner, String tenant, int cents) { }

interface Rule<T> {                                                  // the shape of AuthorizationManager<T>
  boolean allows(Who who, T target);
  default Rule<T> or(Rule<T> o) { return (w, t) -> allows(w, t) || o.allows(w, t); }
  default Rule<T> and(Rule<T> o) { return (w, t) -> allows(w, t) && o.allows(w, t); }
  static <T> Rule<T> role(String r) { return (w, t) -> w.authorities().contains("ROLE_" + r); }
  static <T> Rule<T> authority(String a) { return (w, t) -> w.authorities().contains(a); }
}

class Hierarchy {                                                    // ADMIN > STAFF > USER
  private final Map<String, List<String>> implies = new HashMap<>();
  Hierarchy add(String high, String... low) { implies.put(high, List.of(low)); return this; }
  Set<String> reachable(Collection<String> have) {
    var out = new TreeSet<String>();
    var todo = new ArrayDeque<>(have);
    while (!todo.isEmpty()) { String a = todo.pop(); if (out.add(a)) todo.addAll(implies.getOrDefault(a, List.of())); }
    return out;
  }
}

public class Main {
  public static void main(String[] args) {
    var h = new Hierarchy().add("ROLE_ADMIN", "ROLE_STAFF", "invoice:delete").add("ROLE_STAFF", "ROLE_USER", "invoice:read");
    System.out.println("admin really has " + h.reachable(List.of("ROLE_ADMIN")));

    Map<String, String> tenants = Map.of("ana", "acme", "sam", "acme", "zed", "other", "root", "acme");
    Rule<Invoice> owner = (w, i) -> i.owner().equals(w.name());
    Rule<Invoice> sameTenant = (w, i) -> i.tenant().equals(tenants.get(w.name()));
    Rule<Invoice> read = sameTenant.and(owner.or(Rule.authority("invoice:read")));
    Rule<Invoice> delete = sameTenant.and(Rule.authority("invoice:delete")).and((w, i) -> i.cents() < 100_000);

    var invoice = new Invoice(7, "ana", "acme", 5_000);
    var big = new Invoice(8, "ana", "acme", 900_000);
    var people = new LinkedHashMap<String, String>();
    people.put("ana", "ROLE_USER"); people.put("sam", "ROLE_STAFF"); people.put("zed", "ROLE_ADMIN"); people.put("root", "ROLE_ADMIN");
    people.forEach((name, role) -> {
      var who = new Who(name, h.reachable(List.of(role)));
      System.out.println(name + " " + role + ": read 7 " + read.allows(who, invoice) + ", delete 7 " + delete.allows(who, invoice) + ", delete 8 " + delete.allows(who, big));
    });
  }
}`,
    out: `admin really has [ROLE_ADMIN, ROLE_STAFF, ROLE_USER, invoice:delete, invoice:read]
ana ROLE_USER: read 7 true, delete 7 false, delete 8 false
sam ROLE_STAFF: read 7 true, delete 7 false, delete 8 false
zed ROLE_ADMIN: read 7 false, delete 7 false, delete 8 false
root ROLE_ADMIN: read 7 true, delete 7 true, delete 8 false` },
  ],
  quiz: [
    ['`hasRole("STAFF")` corresponds to …', ['hasAuthority("STAFF")', 'hasAuthority("ROLE_STAFF")', 'hasScope("STAFF")', 'authenticated()'], 1, 'The prefix ROLE_ is added.'],
    ['Ana asks for an order that belongs to Bob. What is the best answer?', ['200 with empty fields', '403 with “belongs to Bob”', '404, the query contains the owner', '500'], 2, '404 does not even betray that the order exists.'],
    ['Why is `@PreAuthorize` ignored for `this.secret()`?', ['The call does not go through the proxy', 'SpEL is switched off', 'The method is too short', 'Because of the transaction'], 0, 'Only calls from outside reach the proxy.'],
  ],
  cheat: ['First matching rule wins; end with anyRequest().denyAll() or authenticated().', 'hasRole("X") = hasAuthority("ROLE_X").', 'RoleHierarchy: role("ADMIN").implies("STAFF").', '@EnableMethodSecurity + @PreAuthorize("… @bean.check(#id, authentication.name)").', '@PostAuthorize: the method has already run.', 'Self-invocation, private and final methods: no check.', 'Ownership in the query, answer 404.', 'A hidden button protects nothing.'],
}),
'sessions-csrf-cors': lesson({
min: 25,
  learn: ['Explain how a session login works and how it is attacked', 'Say when CSRF protection is needed and when it is not', 'Send the CSRF token from a form and from a single-page application', 'Configure CORS in Spring Security and read a preflight', 'Choose between sessions and stateless configuration', 'Name the security headers that Spring sets'],
  met: ['Request', 'Carries', 'Answer'],
  boxes: [['br', 'Browser', 'globe', 'cookies per site'], ['evil', 'evil.example', 'bug', 'another tab'], ['sec', 'Security filters', 'shield', 'CORS, CSRF, session'], ['app', 'Shop', 'server', 'JSESSIONID → user']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BROWSER STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The browser is helpful, even to the wrong people',
      p: ['Ana is logged in to her bank. In another tab she opens a page with cat pictures. That page contains an invisible form that sends itself to `https://bank.example/transfer`. The browser does what it always does: it attaches the **cookie of the bank**. The bank sees a valid session and transfers the money. Ana has clicked on nothing.',
        'Three terms belong to this scene, and they are constantly confused in interviews. The **session** is what the cookie stands for. **CSRF** is the attack just described. **CORS** is a rule about which foreign pages may *read* answers. CORS is not a protection against CSRF, and CSRF tokens do not help against CORS errors. We take them one after the other.'],
      c: ['key', 'A cookie proves which browser it is, not who wrote the request.'], on: ['br', 'app'], bad: ['evil'], f: [['evil', 'br', 'bad', 'hidden form'], ['br', 'app', 'bad', 'POST + cookie']], o: { mem: { c: ['cookie bank.example: S1', 'tab 1: bank', 'tab 2: cats'], hl: [0] } }, note: '<form action="https://bank.example/transfer" method="post"> … <script>document.forms[0].submit()</script>', m: ['POST /transfer', 'cookie', '?'], hub: [['rest', 'sessions-tokens']] },
    { tag: 'THEORY', n: 'Session', h: 'The cookie is only a number',
      p: ['After the login the server stores the `SecurityContext` in the `HttpSession` and sends `Set-Cookie: JSESSIONID=…`. The browser returns this number with each request, and the `SecurityContextHolderFilter` finds the context again. Whoever knows the number **is** the user. That is why the cookie needs three attributes: `HttpOnly` (not readable for JavaScript), `Secure` (only via HTTPS) and `SameSite`.',
        '`SameSite=Lax` means that the cookie is not sent with a `POST` that another site triggers. Most browsers treat cookies without this attribute like that nowadays, but not all of them, and not for the first two minutes in Chrome. In Boot you set it with `server.servlet.session.cookie.same-site=lax` or `strict`. It is a good second line of defence, not a replacement for the token.'],
      c: ['tip', 'HttpOnly, Secure, SameSite=Lax: set all three explicitly.'], on: ['br', 'sec', 'app'], f: [['br', 'app', 'good', 'JSESSIONID=S1']], o: { mem: { c: ['JSESSIONID=S1', 'HttpOnly', 'Secure', 'SameSite=Lax'], hl: [1, 2, 3] } }, note: 'server.servlet.session.cookie.same-site=lax', m: ['GET /balance', 'cookie S1', 'balance of ana'] },
    { tag: 'PROBLEM', n: 'Fixation', h: 'Why the session number changes at the login',
      p: ['Imagine that the attacker opens the shop, receives session `S1` and manages to plant exactly this number in Ana’s browser. Ana logs in, and the server writes her identity into `S1`. Now the attacker, who has known the number all along, is logged in as Ana. This is **session fixation**.',
        'The solution is simple: at the login the server assigns a new number. Spring Security does this by default with `changeSessionId`; the contents are kept, so a shopping cart survives. In the output of the first program it says `session id changed: true`. If you write a login controller of your own, you must do it yourself, for example with `request.changeSessionId()`.'],
      c: ['key', 'New identity, new session id. Default in Spring, your task in your own login code.'], on: ['app'], bad: ['evil'], f: [['evil', 'br', 'bad', 'S1 planted'], ['app', 'br', 'good', 'new: S2']], o: { mem: { c: ['before: S1', 'after: S2'], hl: [1] } }, note: 'sessionManagement(s -> s.sessionFixation(f -> f.changeSessionId()))   // default', m: ['POST /login', 'S1', 'S2'] },
    { tag: 'SOLUTION', n: 'CSRF token', h: 'A secret that the foreign page cannot know',
      p: ['The protection against the attack from the first step: for each session the server creates a random **token** and puts it into its own forms. A changing request is accepted only if it brings the token along. The cookie is attached by the browser, but the token must be read from the page, and a foreign page may not read it: the same-origin policy forbids this.',
        'The `CsrfFilter` checks all methods except `GET`, `HEAD`, `TRACE` and `OPTIONS`. The consequence is important: **a GET must never change anything**. A link `/delete?id=5` is unprotected. In the output you see 403 for `cookie only`, and also for the token from before the login, because it is renewed at the login.'],
      c: ['key', 'Cookie comes by itself, token does not. That is the whole idea.'], on: ['br', 'sec'], bad: ['evil'], f: [['br', 'sec', 'good', 'cookie + token'], ['evil', 'sec', 'bad', 'cookie only']], o: { mem: { c: ['session: token T', 'form: _csrf = T', 'evil: ?'], hl: [1] } }, note: '<input type="hidden" name="_csrf" value="…">', m: ['POST /transfer', 'cookie only', '403'], hub: [['fast', 'cors-csrf']] },
    { tag: 'CONCEPT', n: 'Masked token', h: 'Why the token looks different on every page',
      p: ['In the output it says `token looks different on each page: true`, and yet both are valid. The reason is the BREACH attack: with compressed answers an attacker can guess a constant secret character by character from the length of the answer. Therefore Spring masks the token at each delivery: random bytes, followed by the token XOR the random bytes.',
        'The server reverses it and compares in constant time. The third program does this in ten lines of plain Java. For your own code only one thing follows: always take the token from the current page or from the cookie and do not store it, and never compare it with the value of a previous page.'],
      c: ['tip', 'Different texts, same token: XOR with a random value each time.'], on: ['sec'], o: { mem: { c: ['random R', 'R XOR T', 'sent: R ‖ (R XOR T)'], hl: [2] } }, note: 'out[i] = pad[i]; out[16 + i] = (byte) (pad[i] ^ token[i]);', m: ['two pages', 't1 ≠ t2', 'both valid'] },
    { tag: 'CODE', n: 'SPA', h: 'A React page has no hidden field',
      p: ['A single-page application gets JSON, not forms. For it the token is put in a **second cookie**, `XSRF-TOKEN`, deliberately readable by JavaScript. The page copies the value into the header `X-XSRF-TOKEN`. A foreign page can neither read the cookie nor set such a header. Since version 7 one line does all of this: `csrf(c -> c.spa())`.',
        'In the second program: cookie and header together 200, only the cookie 403. Angular does the copying itself, axios with `withXSRFToken`, for `fetch` you write three lines. After login and logout there is a new token, so read the cookie anew before each request. Before version 7 you needed `CookieCsrfTokenRepository.withHttpOnlyFalse()` plus a handler of your own.'],
      v: 'Security 7', c: ['tip', 'Server-side pages: hidden field. SPA with cookies: csrf(c -> c.spa()).'], on: ['br', 'sec'], f: [['sec', 'br', 'good', 'XSRF-TOKEN'], ['br', 'sec', 'good', 'X-XSRF-TOKEN']], o: { mem: { c: ['cookie XSRF-TOKEN', 'header X-XSRF-TOKEN'], hl: [1] } }, note: 'http.csrf(c -> c.spa())', m: ['POST /login', 'cookie + header', '200'] },
    { tag: 'TRADE-OFF', n: 'CSRF off?', h: 'When you may switch the protection off',
      p: ['The most frequent line in tutorials is `csrf(c -> c.disable())`. It is right in exactly one case: the browser does **not send the proof automatically**. If an API expects `Authorization: Bearer …`, a foreign page cannot attach this header, so there is nothing to forge. The same applies to programs without a browser.',
        'It is wrong as soon as a cookie identifies the user, no matter whether the cookie contains a session number or a **JWT**. “We are stateless, so CSRF does not matter” is a popular error. HTTP Basic is also affected, since browsers send stored Basic data automatically. Two chains in one application are the clean solution: off for `/api/**` with bearer tokens, on for the pages.'],
      c: ['warn', 'JWT in a cookie = CSRF protection needed. JWT in the header = not needed.'], on: ['br', 'sec'], bad: ['evil'], o: { mem: { c: ['cookie → automatic → CSRF', 'header → by hand → no CSRF'], hl: [0] } }, note: 'http.securityMatcher("/api/**").csrf(c -> c.disable()).oauth2ResourceServer(…)', m: ['POST /api', 'Bearer header', 'no token needed'],
      table: [['Proof', 'CSRF protection'], ['session cookie', 'yes'], ['JWT in a cookie', 'yes'], ['HTTP Basic in the browser', 'yes'], ['Authorization: Bearer', 'no'], ['API key in a header, service to service', 'no']] },
    { tag: 'THEORY', n: 'CORS', h: 'A relaxation, not a protection',
      p: ['By default a script from `https://shop.example` may not read an answer from `https://api.example`: that is the same-origin policy of the browser. **CORS** is the way in which the server allows exceptions: `Access-Control-Allow-Origin: https://shop.example`. For anything beyond simple requests the browser first asks with `OPTIONS`, the preflight.',
        'Three misunderstandings: CORS does not protect the server, since curl ignores it. The request is often **executed** all the same, only the answer remains hidden from the script; hence CORS does not prevent CSRF. And the message “blocked by CORS policy” comes from the browser although the server has possibly answered with a normal 500 without the header. The details are in the REST course.'],
      c: ['key', 'CORS tells the browser which foreign scripts may read the answer.'], on: ['br', 'sec'], f: [['br', 'sec', 'good', 'OPTIONS'], ['sec', 'br', 'good', 'Allow-Origin']], o: { mem: { c: ['origin = scheme + host + port'], hl: [0] } }, note: 'Access-Control-Allow-Origin: https://shop.example', m: ['OPTIONS /balance', 'Origin: shop', '200 + header'], hub: [['rest', 'cors']] },
    { tag: 'PROBLEM', n: 'Preflight 401', h: 'Why CORS must be configured in Security',
      p: ['The preflight carries **no cookies and no Authorization header**. If the security chain sees it as a normal request, it answers 401, and the browser reports a CORS error although `@CrossOrigin` is on the controller. The solution is `http.cors(withDefaults())`: the `CorsFilter` then stands before all login filters and answers the preflight itself.',
        'It looks for a bean named `corsConfigurationSource`; without it, it uses the configuration of Spring MVC. In the output `https://evil.example` gets a 403 without a header. With `allowCredentials(true)` the value `*` for origins is forbidden, and Spring throws an exception. If you really need patterns, use `allowedOriginPatterns("https://*.shop.example")`, never one that simply reflects every origin.'],
      c: ['warn', 'Missing http.cors(…): preflight → 401 → “CORS error” in the browser.'], on: ['sec'], bad: ['br'], f: [['br', 'sec', 'bad', 'OPTIONS without login'], ['sec', 'br', 'bad', '401']], o: { mem: { c: ['no cookie', 'no Authorization', '→ must be answered before the login'], hl: [2] } }, note: '@Bean CorsConfigurationSource corsConfigurationSource() { … }', m: ['OPTIONS from evil', 'CorsFilter', '403'] },
    { tag: 'CONCEPT', n: 'Stateless', h: 'SessionCreationPolicy.STATELESS and what it means',
      p: ['For an API with tokens you set `sessionCreationPolicy(STATELESS)`. Spring Security then neither creates a session nor reads one; every request must identify itself. The second program confirms this: `session created: false`. The word refers only to **Spring Security**: if your controller calls `request.getSession()`, there is a session all the same.',
        'Sessions are not old-fashioned. They can be revoked at once, their cookie contains no readable data, and the browser handles everything. Their price is a memory shared by several servers: sticky sessions at the load balancer or Spring Session with Redis or JDBC. For a web application with its own server a session cookie is usually the simplest and the safest solution.'],
      c: ['key', 'Browser application → session cookie. Many services or foreign clients → tokens.'], on: ['sec', 'app'], o: { mem: { c: ['IF_REQUIRED (default)', 'NEVER', 'ALWAYS', 'STATELESS'], hl: [3] } }, note: 'sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))', m: ['/api/me', 'Basic', 'no session'] },
    { tag: 'PROBLEM', n: 'Forgotten save', h: 'Logged in, and anonymous again at the next request',
      p: ['The second program contains two login endpoints. Both check the password, both set the `SecurityContextHolder`, both answer “logged in”. With `/forgetful` the next request gets 403, with `/login` it says `ana`. The difference is one line: `repository.saveContext(context, request, response)`.',
        'Up to version 5 a filter saved the context automatically at the end of each request. Since 6.0 saving is **explicit**: whoever changes the login saves it. This avoids unnecessary session accesses and race conditions, but it broke countless custom login controllers. The built-in mechanisms such as `formLogin` do it themselves. Only your own code is affected.'],
      v: 'Security 6', c: ['warn', 'SecurityContextHolder.setContext applies to this request. For the next one: saveContext.'], on: ['sec', 'app'], bad: ['app'], f: [['sec', 'app', 'bad', 'not saved']], o: { mem: { c: ['holder: ana', 'session: —', 'next request: anonymous'], hl: [1] } }, note: 'repository.saveContext(context, request, response);', m: ['/forgetful, /me', 'session empty', '403'] },
    { tag: 'CONCEPT', n: 'Headers', h: 'What Spring writes into every answer',
      p: ['The `HeaderWriterFilter` sets a sensible basis: `X-Content-Type-Options: nosniff` prevents the browser from guessing file types. `X-Frame-Options: DENY` prevents your page from lying invisibly in a foreign frame (clickjacking). `Cache-Control: no-store` keeps private pages out of caches. `Strict-Transport-Security` comes only over HTTPS, hence the dash in the output. `X-XSS-Protection: 0` switches off an old browser filter that did harm.',
        'The most effective header is **missing**, because Spring cannot guess it: the `Content-Security-Policy`. It determines from where scripts may come and takes the edge off most XSS attacks. Begin with `Content-Security-Policy-Report-Only`, look at the reports, then switch it on for real.'],
      c: ['tip', 'Add a Content-Security-Policy yourself; everything else is on by default.'], on: ['sec', 'br'], f: [['sec', 'br', 'good', '5 headers']], o: { mem: { c: ['nosniff', 'DENY', 'no-store', 'HSTS (HTTPS)', 'CSP: missing'], hl: [4] } }, note: 'headers(h -> h.contentSecurityPolicy(c -> c.policyDirectives("default-src \'self\'")))', m: ['GET /balance', 'headers', 'CSP missing'],
      table: [['Header', 'Against'], ['X-Content-Type-Options', 'guessed file types'], ['X-Frame-Options', 'clickjacking'], ['Cache-Control: no-store', 'private data in caches'], ['Strict-Transport-Security', 'fallback to HTTP'], ['Content-Security-Policy', 'foreign scripts (set it yourself)']] },
    { tag: 'CASE', n: 'A puzzling 302', h: 'The login without a token redirects instead of 403',
      p: ['Look at the second line of the first output: a `POST /login` without a CSRF token gives `302 to /login`, not 403. What happens? The `CsrfFilter` calls `sendError(403)`. Tomcat then forwards internally to `/error`. This forward runs through the security chain again, `/error` is protected, the user is anonymous, and so the login page follows. The original reason has disappeared.',
        'After the login the same error is a visible 403, because Ana may see `/error`. If you allow `/error` with `permitAll`, you see the real status immediately. The same riddle exists with 404 and 400: “My API returns 401 for a wrong JSON.” Since you know the way of the request now, you find the reason in the log in one minute.'],
      c: ['tip', 'Unexpected 401 or 302? Perhaps it is the answer for /error.'], on: ['sec'], bad: ['br'], f: [['sec', 'sec', 'bad', 'forward /error']], o: { mem: { c: ['403', '→ /error', '→ anonymous', '→ 302 /login'], hl: [1] } }, note: 'a.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()', m: ['POST /login', 'no token', '302 to /login'] },
    { tag: 'RECAP', n: 'Rules', h: 'Sessions, CSRF and CORS on one page',
      p: ['A session cookie identifies the browser; give it `HttpOnly`, `Secure` and `SameSite`, and a new number at the login. Because it is sent automatically, changing requests need a CSRF token. If the proof is in a header set by your code, they do not. CORS is something else: it allows foreign scripts to read, and it must be answered before the login.',
        'The interview question “What is the difference between CSRF and CORS?” now has a short answer: CSRF is an attack in which a foreign page **triggers** something in your name. CORS is a permission for a foreign page to **read** something. The one is prevented with a token, the other is granted with a header.'],
      c: ['key', 'CSRF: foreign page writes. CORS: foreign page reads.'], on: ['br', 'sec', 'app'], bad: ['evil'], f: [['br', 'sec', 'good', 'cookie + token'], ['sec', 'app', 'good', '']], o: { mem: { c: ['session', 'CSRF', 'CORS', 'headers'], hl: [0, 1, 2, 3] } }, note: 'cookie → CSRF token   ·   bearer header → STATELESS, csrf off', m: ['any', 'cookie or header', 'decides about CSRF'],
      table: [['Application', 'Session', 'CSRF', 'CORS'], ['Thymeleaf pages', 'yes', 'on', 'not needed'], ['SPA on the same site', 'yes', 'spa()', 'not needed'], ['SPA on another domain with cookies', 'yes', 'spa()', 'origin + credentials'], ['API with bearer tokens', 'STATELESS', 'off', 'if browsers call it'], ['service to service', 'STATELESS', 'off', 'not needed']] },
  ],
  code: { title: 'JAVA', name: 'Browser.java', note: 'A browser simulated with HttpClient: login, CSRF token, preflight, headers, logout.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import java.net.*;
import java.net.http.*;
import java.util.*;
import java.util.regex.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpHeaders;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.cors.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a.requestMatchers("/visit").permitAll().anyRequest().authenticated())
        .formLogin(Customizer.withDefaults())
        .cors(Customizer.withDefaults())                             // uses the bean below, before authentication
        .build();
  }
  @Bean CorsConfigurationSource corsConfigurationSource() {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of("https://shop.example"));
    c.setAllowedMethods(List.of("GET", "POST"));
    c.setAllowCredentials(true);
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", c);
    return source;
  }
}

@RestController
class Bank {
  @GetMapping("/visit") String visit(jakarta.servlet.http.HttpSession s) { return "visited"; }
  @GetMapping("/balance") String balance(java.security.Principal p) { return "balance of " + p.getName(); }
  @PostMapping("/transfer") String transfer() { return "money sent"; }
}

public class Main {
  static String base;
  static final CookieManager COOKIES = new CookieManager();
  static final HttpClient HTTP = HttpClient.newBuilder().cookieHandler(COOKIES).build();   // a browser without redirects

  static HttpResponse<String> send(String method, String path, String form, String... headers) throws Exception {
    var b = HttpRequest.newBuilder(URI.create(base + path)).header("Content-Type", "application/x-www-form-urlencoded");
    if (headers.length > 0) b.headers(headers);
    return HTTP.send(b.method(method, HttpRequest.BodyPublishers.ofString(form)).build(), HttpResponse.BodyHandlers.ofString());
  }
  static String show(HttpResponse<?> r) { return r.statusCode() + r.headers().firstValue("Location").map(l -> " to " + l.replace(base, "")).orElse(""); }
  static String session() { return COOKIES.getCookieStore().getCookies().stream().filter(c -> c.getName().equals("JSESSIONID")).findFirst().orElseThrow().getValue(); }
  static String token(String html) { Matcher m = Pattern.compile("name=\\"_csrf\\"[^>]*value=\\"([^\\"]+)\\"").matcher(html); return m.find() ? URLEncoder.encode(m.group(1), java.nio.charset.StandardCharsets.UTF_8) : "none"; }

  public static void main(String[] args) throws Exception {
    System.setProperty("jdk.httpclient.allowRestrictedHeaders", "origin");
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      base = "http://localhost:" + ctx.getEnvironment().getProperty("local.server.port");
      send("GET", "/visit", "");
      String before = session();
      String t1 = token(send("GET", "/login", "").body()), t2 = token(send("GET", "/login", "").body());
      System.out.println("token looks different on each page: " + !t1.equals(t2));
      System.out.println("login without token: " + show(send("POST", "/login", "username=ana&password=pw")));
      System.out.println("GET /balance: " + show(send("GET", "/balance", "")));   // remembered for after the login
      var login = send("POST", "/login", "username=ana&password=pw&_csrf=" + t1);
      System.out.println("login with token: " + show(login));
      System.out.println("session id changed: " + !session().equals(before));
      System.out.println("GET /balance: " + send("GET", "/balance", "").body());

      System.out.println("POST /transfer, cookie only: " + send("POST", "/transfer", "").statusCode());
      System.out.println("POST /transfer, token from before the login: " + send("POST", "/transfer", "_csrf=" + t1).statusCode());
      String fresh = token(send("GET", "/logout", "").body());       // the default logout page contains a form
      System.out.println("POST /transfer, fresh token: " + send("POST", "/transfer", "_csrf=" + fresh).body());

      for (String origin : List.of("https://shop.example", "https://evil.example")) {
        var pre = send("OPTIONS", "/balance", "", "Origin", origin, "Access-Control-Request-Method", "GET");
        System.out.println("preflight from " + origin + ": " + pre.statusCode() + " " + pre.headers().firstValue(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN).orElse("no header"));
      }
      var h = send("GET", "/balance", "").headers();
      for (String n : List.of("X-Content-Type-Options", "X-Frame-Options", "Cache-Control", "X-XSS-Protection", "Strict-Transport-Security", "Content-Security-Policy"))
        System.out.println("  " + n + ": " + h.firstValue(n).orElse("-"));
      var out = send("POST", "/logout", "_csrf=" + fresh);
      System.out.println("logout: " + show(out) + ", then GET /balance: " + show(send("GET", "/balance", "")));
    }
  }
}`,
    out: `token looks different on each page: true
login without token: 302 to /login
GET /balance: 302 to /login
login with token: 302 to /balance?continue
session id changed: true
GET /balance: balance of ana
POST /transfer, cookie only: 403
POST /transfer, token from before the login: 403
POST /transfer, fresh token: money sent
preflight from https://shop.example: 200 https://shop.example
preflight from https://evil.example: 403 no header
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Cache-Control: no-cache, no-store, max-age=0, must-revalidate
  X-XSS-Protection: 0
  Strict-Transport-Security: -
  Content-Security-Policy: -
logout: 302 to /login?logout, then GET /balance: 302 to /login` },
  codes: [
    { title: 'JAVA', name: 'SpaAndApi.java', note: 'JSON login with and without saving the context, csrf.spa(), and a stateless chain.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import jakarta.servlet.http.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.annotation.*;
import org.springframework.security.core.context.*;
import org.springframework.security.core.session.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.*;
import org.springframework.security.authentication.*;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.core.annotation.Order;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean @Order(1) SecurityFilterChain token(HttpSecurity http) throws Exception {   // for programs: no session at all
    return http.securityMatcher("/api/**").authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .httpBasic(b -> { }).csrf(c -> c.disable())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS)).build();
  }
  @Bean SecurityFilterChain spa(HttpSecurity http) throws Exception {               // for a JavaScript page with JSON login
    return http.authorizeHttpRequests(a -> a.requestMatchers("/login", "/forgetful").permitAll().anyRequest().authenticated())
        .csrf(c -> c.spa())
        .sessionManagement(s -> s.maximumSessions(1).maxSessionsPreventsLogin(false))
        .build();
  }
  @Bean AuthenticationManager manager(AuthenticationConfiguration c) { return c.getAuthenticationManager(); }
  @Bean UserDetailsService users() { return new InMemoryUserDetailsManager(User.withUsername("ana").password("{noop}pw").roles("USER").build()); }
  @Bean SessionRegistry registry() { return new SessionRegistryImpl(); }
}

@RestController
class JsonLogin {
  private final AuthenticationManager manager;
  private final SecurityContextRepository repository = new HttpSessionSecurityContextRepository();
  JsonLogin(AuthenticationManager manager) { this.manager = manager; }

  record Login(String name, String password) { }

  private SecurityContext check(Login l) {
    var context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(manager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(l.name(), l.password())));
    SecurityContextHolder.setContext(context);
    return context;
  }
  @PostMapping("/login") String login(@RequestBody Login l, HttpServletRequest q, HttpServletResponse r) {
    repository.saveContext(check(l), q, r);                          // since 6.0 nobody does this for you
    return "logged in";
  }
  @PostMapping("/forgetful") String forgetful(@RequestBody Login l) { check(l); return "logged in"; }
  @GetMapping({"/me", "/api/me"}) String me(@AuthenticationPrincipal UserDetails u) { return u.getUsername(); }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      String json = "{\\"name\\":\\"ana\\",\\"password\\":\\"pw\\"}";
      var page = mvc.perform(get("/me")).andReturn().getResponse();
      Cookie xsrf = page.getCookie("XSRF-TOKEN");
      System.out.println("GET /me anonymous: " + page.getStatus() + ", XSRF-TOKEN cookie: " + (xsrf != null) + ", readable by JavaScript: " + !xsrf.isHttpOnly());
      var with = mvc.perform(post("/login").cookie(xsrf).header("X-XSRF-TOKEN", xsrf.getValue()).contentType("application/json").content(json)).andReturn().getResponse();
      var without = mvc.perform(post("/login").cookie(xsrf).contentType("application/json").content(json)).andReturn().getResponse();
      System.out.println("cookie + header: " + with.getStatus() + ", cookie only: " + without.getStatus());
      for (String url : new String[] {"/forgetful", "/login"}) {
        var session = new MockHttpSession();
        var r = mvc.perform(post(url).session(session).with(csrf()).contentType("application/json").content(json)).andReturn().getResponse();
        var me = mvc.perform(get("/me").session(session)).andReturn().getResponse();
        System.out.println(url + ": " + r.getStatus() + " " + r.getContentAsString() + ", next request: " + me.getStatus() + " " + me.getContentAsString());
      }
      var api = mvc.perform(get("/api/me").with(httpBasic("ana", "pw"))).andReturn();
      System.out.println("/api/me: " + api.getResponse().getContentAsString() + ", session created: " + (api.getRequest().getSession(false) != null));
    }
  }
}`,
    out: `GET /me anonymous: 403, XSRF-TOKEN cookie: true, readable by JavaScript: true
cookie + header: 200, cookie only: 403
/forgetful: 200 logged in, next request: 403 
/login: 200 logged in, next request: 200 ana
/api/me: ana, session created: false` },
    { title: 'JAVA', name: 'CsrfToken.java', note: 'The attack and the masked token in plain Java.',
    src: `import java.security.*;
import java.util.*;

class CsrfTokens {
  private static final SecureRandom RANDOM = new SecureRandom();
  static byte[] fresh() { byte[] b = new byte[16]; RANDOM.nextBytes(b); return b; }

  static String mask(byte[] token) {                                 // random || (random XOR token): new text on every page
    byte[] pad = fresh(), out = new byte[32];
    for (int i = 0; i < 16; i++) { out[i] = pad[i]; out[16 + i] = (byte) (pad[i] ^ token[i]); }
    return Base64.getUrlEncoder().withoutPadding().encodeToString(out);
  }
  static boolean valid(byte[] token, String sent) {
    if (sent == null) return false;
    byte[] b;
    try { b = Base64.getUrlDecoder().decode(sent); } catch (IllegalArgumentException e) { return false; }
    if (b.length != 32) return false;
    byte[] got = new byte[16];
    for (int i = 0; i < 16; i++) got[i] = (byte) (b[i] ^ b[16 + i]);
    return MessageDigest.isEqual(token, got);
  }
}

class Site {                                                         // a server with cookie sessions
  final Map<String, byte[]> sessions = new HashMap<>();              // session id → CSRF token
  String login() { String id = "S" + (sessions.size() + 1); sessions.put(id, CsrfTokens.fresh()); return id; }
  String form(String cookie) { return CsrfTokens.mask(sessions.get(cookie)); }
  String transfer(String cookie, String token, boolean check) {
    byte[] want = sessions.get(cookie);
    if (want == null) return "401";
    if (check && !CsrfTokens.valid(want, token)) return "403";
    return "200 money sent";
  }
}

public class Main {
  public static void main(String[] args) {
    Site bank = new Site();
    String ana = bank.login(), eve = bank.login();
    // The browser attaches Ana's cookie to every request to the bank, also to one caused by evil.example
    System.out.println("attack, no protection:  " + bank.transfer(ana, null, false));
    System.out.println("attack, with check:     " + bank.transfer(ana, null, true));
    System.out.println("attack with Eve's token:" + " " + bank.transfer(ana, bank.form(eve), true));
    String t1 = bank.form(ana), t2 = bank.form(ana);
    System.out.println("Ana's own form:         " + bank.transfer(ana, t1, true));
    System.out.println("two pages, same text:   " + t1.equals(t2) + ", both valid: " + (CsrfTokens.valid(bank.sessions.get(ana), t1) && CsrfTokens.valid(bank.sessions.get(ana), t2)));
    System.out.println("garbage:                " + bank.transfer(ana, "%%%", true));
  }
}`,
    out: `attack, no protection:  200 money sent
attack, with check:     403
attack with Eve's token: 403
Ana's own form:         200 money sent
two pages, same text:   false, both valid: true
garbage:                403` },
  ],
  quiz: [
    ['An API expects its JWT in a cookie. Is CSRF protection necessary?', ['No, JWTs are signed', 'No, the API is stateless', 'Yes, the browser sends the cookie automatically', 'Only for GET'], 2, 'What counts is whether the browser attaches the proof by itself.'],
    ['What does CORS prevent?', ['That a foreign script reads the answer without permission', 'That a foreign page triggers a POST', 'SQL injection', 'That curl calls the API'], 0, 'The request itself is often executed anyway.'],
    ['Your own login controller works, but the next request is anonymous. What is missing?', ['A CSRF token', 'A second filter chain', 'A CORS header', '`saveContext` on the SecurityContextRepository'], 3, 'Since 6.0 the context is saved explicitly.'],
  ],
  cheat: ['Cookie: HttpOnly, Secure, SameSite=Lax; new session id at the login.', 'Proof sent automatically (cookie, Basic) → CSRF token.', 'Bearer header → csrf off + STATELESS.', 'SPA: csrf(c -> c.spa()), cookie XSRF-TOKEN → header X-XSRF-TOKEN.', 'GET must not change anything.', 'http.cors(…) or the preflight ends with 401.', 'Own login: setContext AND saveContext.', 'Set a Content-Security-Policy yourself.'],
}),
'jwt-resource-server': lesson({
min: 25,
  learn: ['Read the three parts of a JWT and say what the signature proves', 'Configure a resource server and predict its 401 and 403', 'Validate issuer, audience and expiry, not only the signature', 'Turn claims into authorities', 'Combine short access tokens with rotating refresh tokens', 'Answer the question how a JWT is revoked'],
  met: ['Token', 'Check', 'Result'],
  boxes: [['cli', 'Client', 'user', 'Authorization: Bearer'], ['rs', 'Resource server', 'server', 'checks every token'], ['as', 'Authorization server', 'key', 'signs with private key'], ['jwk', 'JWK set', 'globe', 'public keys']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TOKEN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Ten services, one user, no common session',
      p: ['A shop consists of ten services. Ana logs in once. How does the stock service know who is asking? It could look up each request in a central session store. Then this store is called ten times per click and is a single point of failure. The other idea: Ana receives a **document** that each service can check for itself, like an identity card with a hologram.',
        'This document is the **JSON Web Token**. A service that only checks tokens and delivers data is called a **resource server** in OAuth 2. This lesson shows what is in the token, what Spring Security checks, and what price you pay: a document that has been handed out is hard to take back. The protocol itself is in the next lesson.'],
      c: ['key', 'Session: the server remembers. JWT: the client carries it, the server only checks.'], on: ['cli', 'rs'], bad: ['as'], f: [['cli', 'rs', 'good', 'Bearer eyJ…']], o: { mem: { c: ['header', 'payload', 'signature'], hl: [2] } }, note: 'Authorization: Bearer eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJhbmEifQ.…', m: ['Bearer …', '?', '?'], hub: [['rest', 'jwt']] },
    { tag: 'THEORY', n: 'Three parts', h: 'Header, payload, signature: readable, but not changeable',
      p: ['A JWT is `base64url(header).base64url(payload).base64url(signature)`. The header names algorithm and key (`alg`, `kid`). The payload contains **claims**: `sub` (who), `iss` (issued by), `aud` (for whom), `exp` (until when), `iat`, `scope`. Base64 is **not encryption**: whoever has the token can read it. So never put in passwords, health data or internal remarks.',
        'The signature covers header and payload. If one character changes, it no longer fits. In the output of the third program you see a complete token; paste it into any decoder and read `{"sub":"ana","exp":1000}`. The signature proves two things: the content is unchanged, and it was created by somebody who has the key.'],
      c: ['warn', 'Signed, not encrypted. Everybody can read the payload.'], on: ['cli'], o: { mem: { c: ['{"alg":"RS256","kid":"k1"}', '{"sub":"ana","exp":…}', '256 bytes'], hl: [1] } }, note: 'base64url(header) + "." + base64url(payload) + "." + base64url(signature)', m: ['eyJ….eyJ….sig', 'decode', 'sub = ana'],
      table: [['Claim', 'Meaning', 'Who must check it'], ['iss', 'issuer', 'resource server'], ['sub', 'user id', 'your code'], ['aud', 'intended recipient', 'resource server'], ['exp, nbf', 'validity', 'resource server'], ['scope', 'what the client may do', 'your rules'], ['jti', 'unique number', 'block list']] },
    { tag: 'CONCEPT', n: 'HS256 or RS256', h: 'One shared secret or a pair of keys',
      p: ['With **HS256** the same secret signs and checks. This is fast and simple, but each of the ten services that can check tokens can also **create** them. If one is taken over, all are. HS256 fits when issuer and checker are the same application. The secret must have at least 32 random bytes; “secret123” is guessed offline in seconds.',
        'With **RS256** or **ES256** only the authorization server has the private key. All the others get the public one and can only check. They download it from an address, the JWK set, and find the right key by means of `kid`. So the server can exchange keys: publish the new one, sign with it, remove the old one when its last token has expired.'],
      c: ['key', 'Several services → asymmetric. Checking must not mean being able to issue.'], on: ['as', 'jwk', 'rs'], f: [['as', 'jwk', 'good', 'public key'], ['jwk', 'rs', 'good', 'kid = k1']], o: { mem: { c: ['private key: 1 place', 'public key: 10 services'], hl: [0] } }, note: 'GET https://id.example/oauth2/jwks → {"keys":[{"kid":"k1","kty":"RSA","n":"…"}]}', m: ['kid k1', 'public key', 'signature ok'] },
    { tag: 'CODE', n: 'Configuration', h: 'One property, and Spring does the rest',
      p: ['In Boot you add `spring-boot-starter-security-oauth2-resource-server` and set `spring.security.oauth2.resourceserver.jwt.issuer-uri`. Spring reads the metadata of the issuer, finds the JWK address, loads the keys at the first token, caches them, and creates a `JwtDecoder`. In the filter chain it says `oauth2ResourceServer(o -> o.jwt(withDefaults()))`.',
        'At a request the `BearerTokenAuthenticationFilter` takes the token out of the header, the `JwtAuthenticationProvider` asks the decoder, and the result is a `JwtAuthenticationToken` with the `Jwt` as principal. In the controller you get it with `@AuthenticationPrincipal Jwt jwt`. For an API you also set `STATELESS` and switch CSRF off, because no cookie is involved.'],
      c: ['tip', 'Never write your own JWT filter. Three lines of configuration replace the 200 lines from tutorials.'], on: ['cli', 'rs'], f: [['cli', 'rs', 'good', 'Bearer'], ['rs', 'jwk', 'good', 'keys, cached']], o: { mem: { c: ['BearerTokenAuthenticationFilter', 'JwtDecoder', 'JwtAuthenticationToken'], hl: [1] } }, note: 'spring.security.oauth2.resourceserver.jwt.issuer-uri=https://id.example', m: ['GET /orders', 'JwtDecoder', '200 orders of ana'] },
    { tag: 'CONCEPT', n: 'Validation', h: 'A valid signature is only half the check',
      p: ['The first program sends eight tokens. A changed payload, a foreign key and `alg: none` fail at the signature. But a token for the **billing** service has a perfect signature, from the same issuer. Without a check of `aud` the order service would accept it, and any service that receives your token could use it elsewhere.',
        'With `issuer-uri` Spring checks signature, `exp`, `nbf` and `iss`. **It checks the audience only if you ask for it**: `spring.security.oauth2.resourceserver.jwt.audiences=orders`. Also look at `expired 30 s ago: ok`. The validator allows a deviation of 60 seconds, because clocks are never exactly equal. If you test expiry with two seconds, you wonder why nothing happens.'],
      c: ['warn', 'Set the audience. Otherwise tokens for other services are valid with you.'], on: ['rs'], bad: ['cli'], f: [['cli', 'rs', 'bad', 'aud = billing']], o: { mem: { c: ['signature ✓', 'exp ✓ (± 60 s)', 'iss ✓', 'aud ✗'], hl: [3] } }, note: 'spring.security.oauth2.resourceserver.jwt.audiences=orders', m: ['aud = billing', 'JwtClaimValidator', 'invalid'] },
    { tag: 'PROBLEM', n: 'alg none', h: 'Never let the token decide how it is checked',
      p: ['The best-known JWT gap: early libraries read the algorithm from the header and believed it. An attacker wrote `"alg":"none"`, left out the signature and was an administrator. In a second variant a server expected RS256, the attacker sent HS256 and signed with the **public** key as the secret, which everybody knows.',
        'The rule is: **the server** determines which algorithms are allowed. Spring’s `NimbusJwtDecoder` does this; for `alg none` it says `Unsupported algorithm of none`. In your own code, as in the third program, you compare first the algorithm, then the signature with `MessageDigest.isEqual`, and only then read the claims. Whoever decodes the payload without checking has no security at all.'],
      c: ['key', 'Algorithm fixed on the server → signature → claims. In this order.'], on: ['rs'], bad: ['cli'], f: [['cli', 'rs', 'bad', 'alg: none']], o: { mem: { c: ['header.alg = none', 'expected: RS256', '→ 401'], hl: [1] } }, note: 'NimbusJwtDecoder.withPublicKey(key).signatureAlgorithm(SignatureAlgorithm.RS256).build()', m: ['alg none', 'algorithm', 'refused'] },
    { tag: 'CONCEPT', n: 'Authorities', h: 'From scope to SCOPE_, from roles to ROLE_',
      p: ['By default Spring reads the claim `scope` (or `scp`) and turns `orders:read profile` into the authorities `SCOPE_orders:read` and `SCOPE_profile`. Other claims such as `roles` are ignored. So `hasRole("AUDITOR")` fails although the role is visible in the token. That is the most frequent question about resource servers.',
        'The second program solves it with a `JwtAuthenticationConverter` that adds the roles to the scopes. Keep the difference in mind: a **scope** limits what the *application* may do on behalf of the user. A **role** says what the *user* may do. Often both are needed: the app has `orders:write`, but Ana is not a member of staff. Since 7.0 the list also contains `FACTOR_BEARER`.'],
      c: ['tip', 'hasAuthority("SCOPE_orders:read") works at once, hasRole needs a converter.'], on: ['rs'], o: { mem: { c: ['SCOPE_orders:read', 'SCOPE_profile', 'ROLE_AUDITOR', 'FACTOR_BEARER'], hl: [2] } }, note: 'converter.setJwtGrantedAuthoritiesConverter(jwt -> scopes + roles)', m: ['roles: [AUDITOR]', 'converter', 'ROLE_AUDITOR'] },
    { tag: 'CONCEPT', n: '401 and 403', h: 'The answer explains itself in the header',
      p: ['Read the output of the second program. Without a token: 401 and `WWW-Authenticate: Bearer`. With an expired or damaged token: 401 and `error="invalid_token"` with a description. With a valid token but too small a scope: 403 and `error="insufficient_scope"`. This is defined in RFC 6750, and clients can react to it: a new token for 401, giving up for 403.',
        'Since version 7 there is also `resource_metadata`, a link under which a client finds which authorization server is responsible. This is used by AI agents with the Model Context Protocol, for example. Note that a wrong token gives 401 even on a URL with `permitAll`: the token was presented, so it is checked. Therefore do not send an old token to public pages.'],
      v: 'Security 7', c: ['key', 'invalid_token → get a new one. insufficient_scope → no chance with this one.'], on: ['cli', 'rs'], bad: ['cli'], f: [['rs', 'cli', 'bad', '401 invalid_token']], o: { mem: { c: ['none → 401', 'expired → 401 invalid_token', 'scope → 403 insufficient_scope'], hl: [1, 2] } }, note: 'WWW-Authenticate: Bearer error="insufficient_scope", …', m: ['sam: profile', 'SCOPE_orders:read', '403'] },
    { tag: 'PROBLEM', n: 'Revocation', h: 'The identity card cannot be called back',
      p: ['Ana’s account is locked at 10:00. Her token is valid until 10:15, and no service asks anyone. That is the price of independence. “How do you log out with a JWT?” is therefore a favourite question, and “delete it in the browser” is only half an answer: a copied token goes on working.',
        'There are three building blocks. **Short life**: 5 to 15 minutes limit the damage. A **block list** with the `jti` of revoked tokens in Redis, with the remaining life as TTL; it is small, but it is a common store again. Or **opaque tokens** with introspection: each check asks the authorization server, exact but slower. Many systems use short tokens everywhere and introspection only for dangerous actions.'],
      c: ['warn', 'A signed token is valid until it expires. Keep the time short.'], on: ['rs'], bad: ['as'], f: [['cli', 'rs', 'bad', 'locked, but valid']], o: { mem: { c: ['10:00 locked', '10:15 exp', '15 min gap'], hl: [2] } }, note: 'SET revoked:<jti> 1 EX <remaining seconds>', m: ['locked user', 'signature ok', '200!'],
      table: [['Method', 'Effective', 'Price'], ['short exp', 'after minutes', 'more refreshes'], ['block list (jti)', 'at once', 'a store, one lookup'], ['opaque token', 'at once', 'a call per request'], ['change the key', 'at once', 'everyone logs in again']] },
    { tag: 'SOLUTION', n: 'Refresh tokens', h: 'A short ticket and a long one with rotation',
      p: ['Nobody wants to log in every ten minutes. So there are two tokens. The **access token** is short-lived and goes to all services. The **refresh token** lives for days, goes only to the authorization server and is checked there in the database, so it can be revoked. When the access token expires, the client exchanges the refresh token for a new pair.',
        'With **rotation** each refresh token is valid only once. The third program shows what this is good for: a thief uses the old `r1` which Ana has already exchanged. The server sees a used token twice, does not know who is genuine, and ends the whole family. Ana must log in again, the thief is out. Her phone, a separate login, keeps running.'],
      c: ['key', 'Reuse of a rotated token = theft. Revoke the whole family.'], on: ['cli', 'as'], f: [['cli', 'as', 'good', 'r1'], ['as', 'cli', 'good', 'r3 + access']], o: { mem: { c: ['F1: r1 used', 'F1: r3', 'F2: r2 (phone)'], hl: [0] } }, note: 'POST /oauth2/token   grant_type=refresh_token&refresh_token=r1', m: ['r1 again', 'already used', 'family revoked'] },
    { tag: 'TRADE-OFF', n: 'Where in the browser?', h: 'localStorage, cookie, or not at all',
      p: ['In `localStorage` every script on the page can read the token, also one from a hijacked npm package. In an `HttpOnly` cookie no script can read it, but the browser sends it automatically, so you need CSRF protection. In memory it is gone after a reload. No place is perfect, which is why the question has been discussed for years.',
        'The current recommendation of the IETF for browser applications is the **backend for frontend**: the tokens never reach the browser. A small server of its own carries out the login, keeps the tokens in its session and gives the browser an ordinary session cookie. Spring supports this with `oauth2Login` and the gateway’s `TokenRelay`. For mobile apps the secure storage of the operating system is available.'],
      c: ['tip', 'Browser: session cookie to your own backend, which holds the tokens.'], on: ['cli'], bad: ['cli'], o: { mem: { c: ['localStorage: XSS', 'cookie: CSRF', 'BFF: no token in the browser'], hl: [2] } }, note: 'browser —cookie→ BFF —Bearer→ services', m: ['XSS', 'localStorage', 'token stolen'] },
    { tag: 'CASE', n: 'Between services', h: 'Pass the token on, or use your own?',
      p: ['The order service has to ask the stock service. It may pass on Ana’s token (**token relay**): simple, and the stock service knows for whom. But the token then needs all scopes of all services, and `aud` must contain them all. Or it uses its **own** token (`client_credentials`): “I am the order service”, but the user is lost.',
        'The clean middle way is **token exchange** (RFC 8693): the order service exchanges Ana’s token for one with `aud = stock` and a smaller scope, in which both identities are recorded. Spring Security supports this on both sides since 6.3. In practice many begin with relay inside a trusted network and use exchange where data is sensitive.'],
      c: ['key', 'Relay: user, too broad. Client credentials: service, without user. Exchange: both, narrow.'], on: ['rs', 'as'], f: [['rs', 'as', 'good', 'token exchange']], o: { mem: { c: ['relay', 'client_credentials', 'token exchange'], hl: [2] } }, note: 'grant_type=urn:ietf:params:oauth:grant-type:token-exchange&subject_token=…&audience=stock', m: ['orders → stock', 'exchange', 'aud = stock'] },
    { tag: 'PROBLEM', n: 'Own issuer', h: '“I issue the JWT in my login controller”',
      p: ['Thousands of tutorials build `/auth/login` with a self-written filter, a secret in `application.properties` and a library call. The result often lacks: a check of the algorithm, key exchange, a refresh with revocation, protection against brute force. And with a single application it brings nothing compared to a session.',
        'If you must issue tokens yourself, use the building blocks: `JwtEncoder` with a key from a key store, and on the receiving side the normal resource server configuration instead of a filter of your own. As soon as there are several applications, use an authorization server; the lesson after next builds one with Spring. In an interview you score by saying **when you would not use a JWT**.'],
      c: ['warn', 'One application, one browser: a session is simpler and safer than your own JWT.'], on: ['as'], bad: ['rs'], o: { mem: { c: ['own filter', 'secret in Git', 'no revocation'], hl: [0, 1, 2] } }, note: 'new NimbusJwtEncoder(new ImmutableJWKSet<>(jwkSet)).encode(JwtEncoderParameters.from(claims))', m: ['/auth/login', 'self-made', 'gaps'] },
    { tag: 'RECAP', n: 'Rules', h: 'JWT on one page',
      p: ['A JWT is a signed, readable document. The resource server fixes the algorithm, checks the signature with a public key, then expiry, issuer and audience. Scopes become `SCOPE_…`, other claims need a converter. A bad token gives 401, too few rights 403. Because tokens cannot be called back, access tokens are short and refresh tokens rotate.',
        'If you are asked “session or JWT?”, first ask about the clients. One web application: session. Many services, foreign clients, mobile apps: tokens from an authorization server. This weighing up, plus a clear sentence about revocation, is worth more than knowing all claim names by heart.'],
      c: ['key', 'Short access token, rotating refresh token, audience checked.'], on: ['cli', 'rs', 'as', 'jwk'], f: [['as', 'cli', 'good', 'tokens'], ['cli', 'rs', 'good', 'Bearer']], o: { mem: { c: ['alg', 'signature', 'exp', 'iss', 'aud', 'scope'], hl: [0, 1, 2, 3, 4, 5] } }, note: 'issuer-uri + audiences + oauth2ResourceServer(o -> o.jwt(…))', m: ['Bearer …', '6 checks', '200 / 401 / 403'],
      table: [['Symptom', 'Cause'], ['401 for every token', 'wrong issuer-uri or clock'], ['403 with the right role', 'converter for roles is missing'], ['token from another service accepted', 'audience not checked'], ['expired token still valid', '60 s clock skew'], ['start fails or first request slow', 'issuer not reachable'], ['logout without effect', 'exp too long, no block list']] },
  ],
  code: { title: 'JAVA', name: 'ResourceServer.java', note: 'A resource server with scopes and roles, and its answers to six kinds of tokens.', lib: 'Spring Security 7.2 with OAuth2 (Spring Boot 4.2)',
    src: `package shop;

import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.stream.*;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@SpringBootApplication
@EnableMethodSecurity
class App {
  static final SecretKeySpec KEY = new SecretKeySpec("a-demo-secret-of-32-bytes-or-more!".getBytes(StandardCharsets.UTF_8), "HmacSHA256");

  @Bean SecurityFilterChain rules(HttpSecurity http) throws Exception {
    return http
        .authorizeHttpRequests(a -> a.requestMatchers("/orders").hasAuthority("SCOPE_orders:read").anyRequest().authenticated())
        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())                                      // no cookie, so nothing to forge
        .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter())))
        .build();
  }
  @Bean JwtDecoder decoder() { return NimbusJwtDecoder.withSecretKey(KEY).macAlgorithm(MacAlgorithm.HS256).build(); }
  // in a real service only: spring.security.oauth2.resourceserver.jwt.issuer-uri=https://id.example

  static JwtAuthenticationConverter converter() {
    var scopes = new JwtGrantedAuthoritiesConverter();               // scope "a b" → SCOPE_a, SCOPE_b
    var c = new JwtAuthenticationConverter();
    c.setJwtGrantedAuthoritiesConverter(jwt -> {
      Stream<GrantedAuthority> roles = Optional.ofNullable(jwt.getClaimAsStringList("roles")).orElse(List.of()).stream().map(r -> new SimpleGrantedAuthority("ROLE_" + r));
      return Stream.concat(scopes.convert(jwt).stream(), roles).toList();
    });
    return c;
  }
}

@RestController
class Orders {
  @GetMapping("/orders") String list(@AuthenticationPrincipal Jwt jwt) { return "orders of " + jwt.getSubject(); }
  @GetMapping("/me") String me(JwtAuthenticationToken a) { return a.getName() + " " + a.getAuthorities().stream().map(GrantedAuthority::getAuthority).sorted().toList(); }
  @GetMapping("/audit") @PreAuthorize("hasRole('AUDITOR')") String audit() { return "audit log"; }
}

public class Main {
  static MockMvc mvc;
  static final JwtEncoder ENCODER = new NimbusJwtEncoder(new ImmutableSecret<>(App.KEY));

  static String token(String sub, long seconds, String scope, String... roles) {
    Instant now = Instant.now().plusSeconds(Math.min(0, seconds - 60));
    var claims = JwtClaimsSet.builder().subject(sub).issuedAt(now).expiresAt(Instant.now().plusSeconds(seconds)).claim("scope", scope).claim("roles", List.of(roles)).build();
    return ENCODER.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
  }
  static void ask(String label, String url, String token) throws Exception {
    var r = mvc.perform(token == null ? get(url) : get(url).header("Authorization", "Bearer " + token)).andReturn();
    var res = r.getResponse();
    String why = res.getHeader("WWW-Authenticate");
    System.out.println(label + " GET " + url + " -> " + res.getStatus() + " " + res.getContentAsString()
        + (why == null ? "" : why.replaceAll("Jwt expired at [^\\"]*", "Jwt expired at …").replaceAll(", error_uri.*", "")) + (r.getRequest().getSession(false) == null ? "" : " SESSION"));
  }
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0").run()) {
      mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      String ana = token("ana", 300, "orders:read profile"), sam = token("sam", 300, "profile", "AUDITOR");
      ask("ana", "/orders", ana);
      ask("ana", "/me", ana);
      ask("ana", "/audit", ana);
      ask("sam", "/orders", sam);
      ask("sam", "/me", sam);
      ask("sam", "/audit", sam);
      ask("none", "/orders", null);
      ask("expired", "/orders", token("ana", -120, "orders:read"));
      ask("damaged", "/orders", ana.substring(0, ana.length() - 4) + "AAAA");
    }
  }
}`,
    out: `ana GET /orders -> 200 orders of ana
ana GET /me -> 200 ana [FACTOR_BEARER, SCOPE_orders:read, SCOPE_profile]
ana GET /audit -> 403 Bearer error="insufficient_scope", error_description="The request requires higher privileges than provided by the access token."
sam GET /orders -> 403 Bearer error="insufficient_scope", error_description="The request requires higher privileges than provided by the access token."
sam GET /me -> 200 sam [FACTOR_BEARER, ROLE_AUDITOR, SCOPE_profile]
sam GET /audit -> 200 audit log
none GET /orders -> 401 Bearer resource_metadata="http://localhost/.well-known/oauth-protected-resource"
expired GET /orders -> 401 Bearer error="invalid_token", error_description="An error occurred while attempting to decode the Jwt: Jwt expired at …"
damaged GET /orders -> 401 Bearer error="invalid_token", error_description="An error occurred while attempting to decode the Jwt: Signed JWT rejected: Invalid signature"` },
  codes: [
    { title: 'JAVA', name: 'Validate.java', note: 'Signing with RSA, and eight tokens that are checked for signature, time, issuer and audience.', lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)',
    src: `import java.time.*;
import java.util.*;
import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.oauth2.jwt.*;

public class Main {
  static final Instant NOW = Instant.now();
  static NimbusJwtDecoder decoder;

  static void check(String label, String token) {
    try {
      Jwt j = decoder.decode(token);
      System.out.println(label + ": ok, sub=" + j.getSubject() + ", scope=" + j.getClaimAsString("scope"));
    } catch (JwtValidationException e) {
      System.out.println(label + ": invalid, " + e.getErrors().stream().map(OAuth2Error::getDescription).toList().toString().replaceAll("\\\\d{4}-[^\\\\]]*", "…"));
    } catch (JwtException e) {
      System.out.println(label + ": " + e.getClass().getSimpleName() + ", " + e.getMessage());
    }
  }
  static JwtClaimsSet.Builder claims() {
    return JwtClaimsSet.builder().issuer("https://id.example").subject("ana").audience(List.of("orders"))
        .issuedAt(NOW).expiresAt(NOW.plus(Duration.ofMinutes(5))).claim("scope", "orders:read");
  }
  public static void main(String[] args) throws Exception {
    RSAKey key = new RSAKeyGenerator(2048).keyID("k1").generate(), other = new RSAKeyGenerator(2048).keyID("k1").generate();
    var encoder = new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key)));                 // private key: identity server
    var forger = new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(other)));

    decoder = NimbusJwtDecoder.withPublicKey(key.toRSAPublicKey()).build();                     // public key: every service
    decoder.setJwtValidator(JwtValidators.createDefaultWithValidators(
        new JwtIssuerValidator("https://id.example"),
        new JwtClaimValidator<List<String>>("aud", aud -> aud != null && aud.contains("orders"))));

    String good = encoder.encode(JwtEncoderParameters.from(claims().build())).getTokenValue();
    String[] p = good.split("\\\\.");
    var url = Base64.getUrlDecoder();
    System.out.println("header  " + new TreeMap<>(com.nimbusds.jose.util.JSONObjectUtils.parse(new String(url.decode(p[0])))));
    System.out.println("payload " + new TreeMap<>(com.nimbusds.jose.util.JSONObjectUtils.parse(new String(url.decode(p[1])))).keySet() + " (readable by everyone)");
    System.out.println("signature " + url.decode(p[2]).length + " bytes");

    check("good", good);
    String admin = Base64.getUrlEncoder().withoutPadding().encodeToString(new String(url.decode(p[1])).replace("ana", "root").getBytes());
    check("changed payload", p[0] + "." + admin + "." + p[2]);
    check("alg none", Base64.getUrlEncoder().withoutPadding().encodeToString("{\\"alg\\":\\"none\\"}".getBytes()) + "." + admin + ".");
    check("other key", forger.encode(JwtEncoderParameters.from(claims().build())).getTokenValue());
    check("expired 30 s ago", encoder.encode(JwtEncoderParameters.from(claims().issuedAt(NOW.minusSeconds(330)).expiresAt(NOW.minusSeconds(30)).build())).getTokenValue());
    check("expired 5 min ago", encoder.encode(JwtEncoderParameters.from(claims().issuedAt(NOW.minusSeconds(600)).expiresAt(NOW.minusSeconds(300)).build())).getTokenValue());
    check("for another service", encoder.encode(JwtEncoderParameters.from(claims().audience(List.of("billing")).build())).getTokenValue());
    check("not a token", "abc");
  }
}`,
    out: `header  {alg=RS256, kid=k1}
payload [aud, exp, iat, iss, scope, sub] (readable by everyone)
signature 256 bytes
good: ok, sub=ana, scope=orders:read
changed payload: BadJwtException, An error occurred while attempting to decode the Jwt: Signed JWT rejected: Invalid signature
alg none: BadJwtException, Unsupported algorithm of none
other key: BadJwtException, An error occurred while attempting to decode the Jwt: Signed JWT rejected: Invalid signature
expired 30 s ago: ok, sub=ana, scope=orders:read
expired 5 min ago: invalid, [Jwt expired at …]
for another service: invalid, [The aud claim is not valid]
not a token: BadJwtException, An error occurred while attempting to decode the Jwt: Malformed token` },
    { title: 'JAVA', name: 'JwtByHand.java', note: 'HS256 and refresh token rotation with reuse detection in plain Java.',
    src: `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

class Jwts {
  private static final Base64.Encoder ENC = Base64.getUrlEncoder().withoutPadding();
  private final byte[] key;
  Jwts(String secret) { key = secret.getBytes(StandardCharsets.UTF_8); }

  private static String b64(String s) { return ENC.encodeToString(s.getBytes(StandardCharsets.UTF_8)); }
  private byte[] sign(String text) {
    try { Mac m = Mac.getInstance("HmacSHA256"); m.init(new SecretKeySpec(key, "HmacSHA256")); return m.doFinal(text.getBytes(StandardCharsets.UTF_8)); }
    catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  String issue(String sub, long exp) {
    String head = b64("{\\"alg\\":\\"HS256\\",\\"typ\\":\\"JWT\\"}"), body = b64("{\\"sub\\":\\"" + sub + "\\",\\"exp\\":" + exp + "}");
    return head + "." + body + "." + ENC.encodeToString(sign(head + "." + body));
  }
  String verify(String token, long now) {                            // the order matters: signature first, then claims
    String[] p = token.split("\\\\.", -1);
    if (p.length != 3) return "malformed";
    String head = new String(Base64.getUrlDecoder().decode(p[0]), StandardCharsets.UTF_8);
    if (!head.contains("\\"alg\\":\\"HS256\\"")) return "algorithm not accepted";   // we decide, not the token
    if (!MessageDigest.isEqual(sign(p[0] + "." + p[1]), Base64.getUrlDecoder().decode(p[2]))) return "bad signature";
    String body = new String(Base64.getUrlDecoder().decode(p[1]), StandardCharsets.UTF_8);
    long exp = Long.parseLong(body.replaceAll(".*\\"exp\\":(\\\\d+).*", "$1"));
    return now >= exp ? "expired" : "valid " + body;
  }
}

class RefreshTokens {                                                // rotation with reuse detection
  record Row(String user, String family, boolean used) { }
  final Map<String, Row> rows = new HashMap<>();                     // in reality: hash of the token → row
  private int n, made;

  String login(String user) { return add(user, "F" + (++n)); }
  private String add(String user, String family) { String t = "r" + (++made); rows.put(t, new Row(user, family, false)); return t; }
  String refresh(String token) {
    Row r = rows.get(token);
    if (r == null) return "denied: unknown";
    if (r.used()) {                                                  // two people hold this token: end the whole family
      rows.values().removeIf(x -> x.family().equals(r.family()));
      return "denied: reuse, family " + r.family() + " revoked";
    }
    rows.put(token, new Row(r.user(), r.family(), true));
    return add(r.user(), r.family());
  }
}

public class Main {
  public static void main(String[] args) {
    var jwts = new Jwts("0123456789abcdef0123456789abcdef");
    String t = jwts.issue("ana", 1_000);
    System.out.println(t);
    System.out.println(jwts.verify(t, 900) + " | " + jwts.verify(t, 1_000));
    String[] p = t.split("\\\\.");
    String evil = Base64.getUrlEncoder().withoutPadding().encodeToString("{\\"sub\\":\\"root\\",\\"exp\\":9999}".getBytes());
    System.out.println(jwts.verify(p[0] + "." + evil + "." + p[2], 900));
    System.out.println(jwts.verify(Base64.getUrlEncoder().encodeToString("{\\"alg\\":\\"none\\"}".getBytes()) + "." + evil + ".", 900));

    var store = new RefreshTokens();
    String r1 = store.login("ana"), phone = store.login("ana");
    String r2 = store.refresh(r1);
    System.out.println(r1 + " -> " + r2);
    System.out.println("thief uses " + r1 + ": " + store.refresh(r1));
    System.out.println("ana uses " + r2 + ": " + store.refresh(r2));
    System.out.println("her phone " + phone + " -> " + store.refresh(phone));
  }
}`,
    out: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmEiLCJleHAiOjEwMDB9.t0UE6ntubiqOPMcUGG7tKvBj1OV0asvhWLkVF0LmNWU
valid {"sub":"ana","exp":1000} | expired
bad signature
algorithm not accepted
r1 -> r3
thief uses r1: denied: reuse, family F1 revoked
ana uses r3: denied: unknown
her phone r2 -> r4` },
  ],
  quiz: [
    ['What does the signature of a JWT prove?', ['That nobody can read the content', 'That the content is unchanged and comes from the owner of the key', 'That the user is still active', 'That the token has not expired'], 1, 'Expiry and status must be checked separately.'],
    ['The token has `"roles":["ADMIN"]`, but `hasRole("ADMIN")` gives 403. Why?', ['Only the scope claim is converted by default', 'Roles are forbidden in JWTs', 'The signature is wrong', 'CSRF'], 0, 'A JwtAuthenticationConverter must turn roles into ROLE_ authorities.'],
    ['A refresh token that was already exchanged is presented again. What should the server do?', ['Accept it', 'Ignore it silently', 'Extend its life', 'Revoke the whole token family'], 3, 'Two parties hold the token, so one of them is a thief.'],
  ],
  cheat: ['header.payload.signature: readable, not changeable.', 'HS256: whoever checks can issue. RS256/ES256 for several services.', 'issuer-uri checks signature, exp, nbf, iss; set audiences yourself.', 'scope → SCOPE_x; roles need a JwtAuthenticationConverter.', '401 invalid_token, 403 insufficient_scope.', '60 s clock skew are allowed.', 'Access token 5–15 min, refresh token rotates, reuse → revoke the family.', 'Browser: BFF with a session cookie instead of localStorage.'],
}),
'oauth2-oidc': lesson({
min: 25,
  learn: ['Name the four roles in OAuth 2 and what each knows', 'Walk through the Authorization Code flow with PKCE', 'Explain what state, nonce and code_verifier protect against', 'Say what OpenID Connect adds to OAuth 2', 'Configure login and client with Spring Security', 'Choose the right grant for users, services and devices'],
  met: ['Step', 'Who', 'Sees'],
  boxes: [['usr', 'Browser', 'user', 'Ana'], ['cli', 'Client application', 'code', 'the shop'], ['as', 'Authorization server', 'key', 'login and tokens'], ['rs', 'Resource server', 'db', 'the API']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IN TRANSIT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A printing service wants your photos',
      p: ['You want to have photos printed that are stored with a cloud provider. In 2007 the printing service simply asked for your cloud **password**. It could then do everything: read mails, delete photos, change the password. And you could only withdraw the permission by changing the password for everybody.',
        '**OAuth 2.0** solves exactly this: an application gets a limited permission, the access token, without ever seeing the password. **OpenID Connect** (OIDC) puts a login on top: “Sign in with Google”. The two are constantly mixed up. OAuth answers *what may this application do for me*, OIDC answers *who is this person*.'],
      c: ['key', 'OAuth 2: delegated permission. OpenID Connect: login on top of it.'], on: ['usr', 'cli'], bad: ['cli'], f: [['usr', 'cli', 'bad', 'password?']], o: { mem: { c: ['password: everything', 'token: photos, read, 1 hour'], hl: [1] } }, note: 'scope=photos:read', m: ['2007', 'printing service', 'the password'], hub: [['rest', 'oauth2']] },
    { tag: 'THEORY', n: 'Four roles', h: 'Who is who',
      p: ['The **resource owner** is the user. The **client** is the application that wants something, here the shop; the word does not mean the browser. The **authorization server** knows the users, asks for the password and issues tokens: Keycloak, Entra ID, Auth0, Okta or your own. The **resource server** has the data and checks tokens, as in the previous lesson.',
        'Clients come in two kinds. A **confidential** one runs on a server and can keep a secret. A **public** one, a single-page application or a mobile app, cannot, because anybody can take it apart. Each client is registered in advance with a `client_id` and its exact **redirect URIs**. This list is one of the most important protections of all.'],
      c: ['key', 'The password goes only to the authorization server, never to the client.'], on: ['usr', 'cli', 'as', 'rs'], o: { mem: { c: ['resource owner', 'client', 'authorization server', 'resource server'], hl: [2] } }, note: 'client_id=shop, redirect_uri=https://shop.example/login/oauth2/code/idp', m: ['registration', 'administrator', 'client_id, redirect URIs'] },
    { tag: 'CONCEPT', n: 'Code flow', h: 'Authorization Code: two channels',
      p: ['The shop sends the browser to `/authorize`. There Ana logs in, and the server sends the browser back with a **code** in the URL. This is the front channel: visible in the address bar, in the history, in logs. That is why no token travels here, only a code that is valid once and for about a minute.',
        'Then the shop calls `/token` **directly**, from server to server, and exchanges the code for tokens. This is the back channel, protected by TLS and the client’s secret. The separation is the heart of the matter: what passes through the browser is worthless on its own. The first program plays through the flow in plain Java, including all the attempts of a thief.'],
      c: ['key', 'Front channel: code. Back channel: tokens.'], on: ['usr', 'cli', 'as'], f: [['usr', 'as', 'good', '1 authorize'], ['as', 'usr', 'good', '2 code'], ['cli', 'as', 'good', '3 code → token']], o: { mem: { c: ['code: once, 60 s', 'access token', 'refresh token'], hl: [0] } }, note: 'GET /authorize?response_type=code&client_id=shop&redirect_uri=…&scope=…&state=…&code_challenge=…', m: ['1–3', 'browser, then server', 'only the code'] },
    { tag: 'CONCEPT', n: 'PKCE', h: 'Proof that you began it yourself',
      p: ['On a phone another app can register the same address and intercept the code. Without a secret it could redeem it. **PKCE** (“pixy”) closes this. The client invents a random `code_verifier`, sends only its SHA-256 hash at the beginning, the `code_challenge`, and shows the original when exchanging. The thief sees the code and the hash, but cannot calculate back.',
        'In the output: `thief without verifier: 400 invalid_grant (PKCE)`. PKCE was invented for mobile apps, but it is recommended for **all** clients today, and OAuth 2.1 makes it mandatory, since it also helps against injected codes. In the second program Spring sends `code_challenge_method = S256` without any configuration, although the client has a secret.'],
      c: ['key', 'challenge = BASE64URL(SHA-256(verifier)). First the hash, later the original.'], on: ['cli', 'as'], f: [['cli', 'as', 'good', 'challenge'], ['cli', 'as', 'good', 'verifier']], o: { mem: { c: ['verifier dBjftJ…', 'challenge E9Melh…'], hl: [1] } }, note: 'code_challenge=E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM&code_challenge_method=S256', m: ['stolen code', 'no verifier', '400'] },
    { tag: 'CONCEPT', n: 'state, nonce', h: 'Three random values, three attacks',
      p: ['**`state`** protects the client: the value it sent must come back. Otherwise an attacker could foist *his* code on Ana, and she would unknowingly work in his account (login CSRF). In the program the callback with a foreign `state` leads to `/login?error`. **`nonce`** belongs to OIDC: it is in the signed ID token and prevents an old ID token from being used again.',
        '**`code_verifier`** protects the exchange, as just seen. In the interview it is enough to be able to assign them: state ↔ callback, nonce ↔ ID token, verifier ↔ code. Spring generates and checks all three and keeps them in the session in the meantime. That is why the login fails if the session cookie is lost between departure and return, for example with `SameSite=Strict`.'],
      c: ['tip', 'state: is this my answer? nonce: is this ID token fresh? verifier: am I the one who began?'], on: ['cli'], bad: ['usr'], f: [['usr', 'cli', 'bad', 'state = forged']], o: { mem: { c: ['state', 'nonce', 'code_verifier'], hl: [0] } }, note: '/login/oauth2/code/idp?code=abc&state=forged → /login?error', m: ['forged callback', 'client', 'refused'],
      table: [['Value', 'Checked by', 'Against'], ['state', 'client, at the callback', 'foisted code, CSRF'], ['nonce', 'client, in the ID token', 'replayed ID token'], ['code_verifier', 'authorization server', 'stolen code'], ['redirect_uri', 'authorization server', 'code sent to a foreign address']] },
    { tag: 'CONCEPT', n: 'OIDC', h: 'The ID token: a login with proof',
      p: ['OAuth 2 alone is no login. An access token says “may read photos”, not who is sitting there, and it is meant for the API. OpenID Connect adds the scope `openid` and an **ID token**: a JWT for the client with `sub`, `iss`, `aud = client_id`, `exp`, `nonce` and optionally name and e-mail. Further data comes from `/userinfo`.',
        'Two rules. The ID token is for the **client**, the access token for the **API**; never send an ID token to an API as an authorization. And identify users by `iss` + `sub`, not by the e-mail address: addresses change, are reassigned, and some providers deliver unverified ones. Look at `email_verified` before you link an account.'],
      c: ['warn', 'ID token → client. Access token → API. Do not mix them up.'], on: ['cli', 'as'], f: [['as', 'cli', 'good', 'id_token']], o: { mem: { c: ['sub: 7f3c', 'aud: shop', 'nonce: n1', 'email_verified'], hl: [0, 1] } }, note: 'user key = (iss, sub)', m: ['scope=openid', 'client', 'who it is'] },
    { tag: 'CODE', n: 'oauth2Login', h: 'Login via a provider in four properties',
      p: ['With `spring-boot-starter-security-oauth2-client` you configure a registration: `client-id`, `client-secret`, `scope`, and the `issuer-uri` of the provider. For Google, GitHub and a few others, id and secret are sufficient. `oauth2Login(withDefaults())` sets up two addresses: `/oauth2/authorization/{id}` starts the flow, `/login/oauth2/code/{id}` receives the answer.',
        'In the output of the second program you see the parameters of the redirect. With a single provider an anonymous user is sent straight there, without a selection page. The result is an `OAuth2AuthenticationToken` with an `OidcUser`. You map roles with a `GrantedAuthoritiesMapper` or a custom `OidcUserService`, typically together with creating your own user row at the first login.'],
      c: ['tip', 'The redirect URI registered with the provider must match exactly, including port and path.'], on: ['usr', 'cli', 'as'], f: [['usr', 'cli', 'good', '/account'], ['cli', 'usr', 'good', '302 /oauth2/authorization/idp']], o: { mem: { c: ['/oauth2/authorization/idp', '/login/oauth2/code/idp'], hl: [0, 1] } }, note: 'spring.security.oauth2.client.registration.idp.client-id=shop', m: ['GET /account', 'shop', '302 to the provider'] },
    { tag: 'CONCEPT', n: 'Client credentials', h: 'When there is no user at all',
      p: ['At night a job fetches stock levels. There is nobody who could click on “Allow”. With the grant `client_credentials` the service itself is the subject: it sends id and secret to `/token` and receives an access token. No browser, no refresh token, no ID token. Client authentication by a signed JWT or by mTLS is safer than a secret.',
        'The second program does this with a `RestClient` and the `OAuth2ClientHttpRequestInterceptor`. The provider’s log shows the point: two calls to `/stock`, but only **one** to `/token`. The `OAuth2AuthorizedClientManager` keeps the token and renews it shortly before the expiry. Whoever writes this by hand usually fetches a new token for each call and overloads the provider.'],
      c: ['key', 'Service to service → client_credentials. Tokens are cached by the manager.'], on: ['cli', 'as', 'rs'], f: [['cli', 'as', 'good', 'id + secret'], ['cli', 'rs', 'good', 'Bearer t-1']], o: { mem: { c: ['/token 1×', '/stock 2×'], hl: [0] } }, note: '.attributes(clientRegistrationId("stock"))', m: ['nightly job', 'service', 'own token'] },
    { tag: 'CONCEPT', n: 'Other grants', h: 'Device, refresh, exchange, and two that are dead',
      p: ['A television has no keyboard: with the **device** grant it shows a code, and you confirm on the phone. **refresh_token** exchanges an old ticket for a new one. **Token exchange** serves for passing on between services. All three are supported by Spring Security.',
        'Two grants are found in old books and must no longer be used. **Implicit** delivered the token directly in the URL, for lack of CORS in the browsers of that time. **Password** handed the user’s password to the client, that is, exactly what OAuth was to prevent; Spring Security 7 has removed the support. OAuth 2.1 deletes both. If an interviewer asks for the “five grants”, name them with this remark.'],
      v: 'Security 7', c: ['warn', 'Implicit and password grant are obsolete. Everything with a user → Authorization Code + PKCE.'], on: ['as'], bad: ['cli'], o: { mem: { c: ['authorization_code', 'client_credentials', 'device_code', 'refresh_token', 'implicit ✗', 'password ✗'], hl: [0] } }, note: 'grant_type=urn:ietf:params:oauth:grant-type:device_code', m: ['TV app', 'device code', 'confirm on the phone'],
      table: [['Situation', 'Grant'], ['web application, SPA, mobile app', 'authorization_code + PKCE'], ['service without a user', 'client_credentials'], ['TV, command line', 'device_code'], ['access token expired', 'refresh_token'], ['pass on the user between services', 'token exchange'], ['implicit, password', 'no longer']] },
    { tag: 'THEORY', n: 'Scope, consent', h: 'What does Ana agree to?',
      p: ['`scope` is a list of permissions which the client requests: `openid profile orders:read`. For foreign applications the authorization server shows a **consent page**. For your own applications it is usually omitted, since Ana trusts the shop anyway. The token contains the scopes actually granted; these can be fewer than requested.',
        'The most frequent error of thinking: a scope does not give the user any rights. With `orders:delete` the application may delete orders **for Ana**, but only those that Ana herself may delete. The API must therefore check both, the scope of the token and the rights of the user. An access token with all scopes is as dangerous as the password in the first step.'],
      c: ['key', 'Effective right = scope of the client ∩ rights of the user.'], on: ['usr', 'as'], f: [['as', 'usr', 'good', 'Allow orders:read?']], o: { mem: { c: ['requested: 3 scopes', 'granted: 2', 'user rights: own orders'], hl: [1, 2] } }, note: 'scope=openid profile orders:read', m: ['consent', 'Ana', 'list of scopes'] },
    { tag: 'PROBLEM', n: 'Redirect URI', h: 'Why a wildcard is a disaster',
      p: ['If the server allows `https://*.shop.example/*`, one forgotten subdomain or an open redirect on any page is enough: the attacker starts the flow with this address, and the code lands with him. That is why the comparison is **exact**, character by character. In the first program a foreign address leads to an error page, **without** any redirect.',
        'The last part is important: if the redirect URI is wrong, the server must not even send the error there. Typical everyday problem: behind a load balancer Spring builds `http://10.0.0.5:8080/login/…` instead of the public address. Then `server.forward-headers-strategy=framework` is missing. The message “redirect_uri_mismatch” means almost always this or a missing slash.'],
      c: ['warn', 'Register exact redirect URIs. No wildcards, no exceptions for convenience.'], on: ['as'], bad: ['usr'], f: [['usr', 'as', 'bad', 'redirect_uri = evil']], o: { mem: { c: ['registered: https://shop.example/callback', 'sent: https://evil.example/cb'], hl: [1] } }, note: 'server.forward-headers-strategy=framework', m: ['evil.example', 'exact comparison', 'error page'] },
    { tag: 'TRADE-OFF', n: 'SPA or BFF', h: 'Where should the client run?',
      p: ['A single-page application can carry out the flow itself in the browser, as a public client with PKCE. Then the tokens are in the browser with the known XSS risk, and each API needs CORS. Alternatively a server of your own, the **backend for frontend**, is the client: it is confidential, holds the tokens and gives the browser a session cookie.',
        'In Spring the second variant is hardly more work: `oauth2Login` plus `csrf(c -> c.spa())` plus a proxy, for instance Spring Cloud Gateway with `TokenRelay`. The IETF draft for browser-based applications calls it the safest variant for sensitive applications. For a small internal tool the first one is sufficient. Mention both and decide by the value of the data.'],
      c: ['tip', 'Sensitive data → BFF. The browser then has a cookie and no token.'], on: ['cli', 'usr'], o: { mem: { c: ['SPA: public client, tokens in JS', 'BFF: confidential, tokens on the server'], hl: [1] } }, note: 'browser —cookie→ BFF (oauth2Login) —Bearer→ API', m: ['XSS', 'BFF', 'no token to steal'] },
    { tag: 'CASE', n: 'Logout', h: 'Logged out in the shop, but still logged in with the provider',
      p: ['Ana clicks “Log out”, then “Log in”, and is in again without a password. This is not a bug: the shop has deleted **its** session, the provider still has its own. On a shared computer it is a problem. For a complete logout the shop must send the browser to the `end_session_endpoint`; Spring offers the `OidcClientInitiatedLogoutSuccessHandler`.',
        'The reverse direction: the administrator ends Ana’s session at the provider. With **back-channel logout** the provider calls each application directly, and Spring ends the matching session: `http.oidcLogout(o -> o.backChannel(withDefaults()))`. The next lesson simulates it. Clarify with the business side what “log out” should mean before you implement it.'],
      c: ['tip', 'Two sessions: application and provider. Decide which ones the button ends.'], on: ['cli', 'as'], bad: ['as'], f: [['usr', 'cli', 'good', 'logout'], ['usr', 'as', 'bad', 'still logged in']], o: { mem: { c: ['shop session: gone', 'provider session: alive'], hl: [1] } }, note: 'new OidcClientInitiatedLogoutSuccessHandler(clientRegistrationRepository)', m: ['logout', 'shop', 'provider still knows Ana'] },
    { tag: 'RECAP', n: 'Rules', h: 'The flow in one minute',
      p: ['Browser to `/authorize` with `client_id`, exact `redirect_uri`, `scope`, `state`, `nonce` and `code_challenge`. Ana logs in with the provider. Back comes a code. The application checks `state` and exchanges the code with `code_verifier` in the back channel for access, refresh and ID token. It checks the ID token, creates its session, and uses the access token for the API.',
        'Practise saying this aloud with a drawing of four boxes; it is one of the most frequent questions for backend positions. Then the delimitations: OAuth is permission, OIDC is login; scope is for the application, role for the user; `client_credentials` if nobody is sitting there. With these three sentences you stand out.'],
      c: ['key', 'authorize → login → code → token + verifier → ID token checked → session.'], on: ['usr', 'cli', 'as', 'rs'], f: [['usr', 'as', 'good', 'authorize'], ['as', 'usr', 'good', 'code'], ['cli', 'as', 'good', 'token'], ['cli', 'rs', 'good', 'Bearer']], o: { mem: { c: ['state', 'nonce', 'verifier', 'exact redirect URI'], hl: [0, 1, 2, 3] } }, note: 'Authorization Code + PKCE', m: ['all', 'four roles', 'one flow'],
      table: [['Term', 'In one sentence'], ['OAuth 2', 'limited permission without a password'], ['OIDC', 'login with an ID token'], ['PKCE', 'protects the code'], ['scope', 'what the application may do'], ['client_credentials', 'the service itself is the subject'], ['BFF', 'tokens stay on the server']] },
  ],
  code: { title: 'JAVA', name: 'Client.java', note: 'Login redirect with PKCE, state and nonce, and a job with client credentials. The provider is a small local server.', lib: 'Spring Security 7.2 with OAuth2 (Spring Boot 4.2)',
    src: `package shop;

import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import com.sun.net.httpserver.HttpServer;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.client.*;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.client.web.client.OAuth2ClientHttpRequestInterceptor;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.client.RestClient;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.oauth2.client.web.client.RequestAttributeClientRegistrationIdResolver.clientRegistrationId;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .oauth2Login(Customizer.withDefaults())                      // login through the identity provider
        .oauth2Client(Customizer.withDefaults())                     // tokens for calls to other services
        .build();
  }
  // For jobs without a user: this manager keeps tokens per client, not per session
  @Bean OAuth2AuthorizedClientManager jobs(ClientRegistrationRepository regs, OAuth2AuthorizedClientService service) {
    return new AuthorizedClientServiceOAuth2AuthorizedClientManager(regs, service);
  }
}

public class Main {
  static final List<String> LOG = Collections.synchronizedList(new ArrayList<>());

  static HttpServer provider() throws Exception {                    // stands for the identity provider and the stock service
    HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    s.createContext("/", x -> {
      String path = x.getRequestURI().getPath(), body = new String(x.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
      String auth = Objects.requireNonNullElse(x.getRequestHeaders().getFirst("Authorization"), "none");
      LOG.add(path + " auth=" + auth.split(" ")[0] + (body.isEmpty() ? "" : " body=" + body));
      byte[] out = (path.equals("/token") ? "{\\"access_token\\":\\"t-1\\",\\"token_type\\":\\"Bearer\\",\\"expires_in\\":3600}" : "stock for " + auth).getBytes(StandardCharsets.UTF_8);
      x.getResponseHeaders().set("Content-Type", path.equals("/token") ? "application/json" : "text/plain");
      x.sendResponseHeaders(200, out.length);
      x.getResponseBody().write(out);
      x.close();
    });
    s.start();
    return s;
  }
  public static void main(String[] args) throws Exception {
    HttpServer idp = provider();
    String base = "http://localhost:" + idp.getAddress().getPort(), reg = "spring.security.oauth2.client.registration.", prov = "spring.security.oauth2.client.provider.idp.";
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0",
        reg + "idp.client-id=shop", reg + "idp.client-secret=x", reg + "idp.scope=openid,profile", reg + "idp.authorization-grant-type=authorization_code",
        reg + "idp.redirect-uri={baseUrl}/login/oauth2/code/{registrationId}",
        reg + "stock.provider=idp", reg + "stock.client-id=shop-jobs", reg + "stock.client-secret=y", reg + "stock.scope=stock:read", reg + "stock.authorization-grant-type=client_credentials",
        prov + "authorization-uri=" + base + "/authorize", prov + "token-uri=" + base + "/token", prov + "jwk-set-uri=" + base + "/jwks").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      System.out.println("GET /account -> " + mvc.perform(get("/account").accept("text/html")).andReturn().getResponse().getRedirectedUrl());
      String url = mvc.perform(get("/oauth2/authorization/idp")).andReturn().getResponse().getRedirectedUrl();
      System.out.println("GET /oauth2/authorization/idp -> " + url.substring(base.length(), url.indexOf('?')));
      for (String p : url.substring(url.indexOf('?') + 1).split("&")) {
        String[] kv = p.split("=", 2);
        boolean random = List.of("state", "nonce", "code_challenge").contains(kv[0]);
        System.out.println("  " + kv[0] + " = " + (random ? "<random>" : URLDecoder.decode(kv[1], StandardCharsets.UTF_8)));
      }
      var forged = mvc.perform(get("/login/oauth2/code/idp?code=abc&state=forged")).andReturn().getResponse();
      System.out.println("callback with a foreign state -> " + forged.getRedirectedUrl());

      var rest = RestClient.builder().baseUrl(base).requestInterceptor(new OAuth2ClientHttpRequestInterceptor(ctx.getBean("jobs", OAuth2AuthorizedClientManager.class))).build();
      for (int i = 0; i < 2; i++)
        System.out.println(rest.get().uri("/stock").attributes(clientRegistrationId("stock")).retrieve().body(String.class));
      LOG.forEach(l -> System.out.println("  provider saw " + l));
    } finally { idp.stop(0); }
  }
}`,
    out: `GET /account -> /oauth2/authorization/idp
GET /oauth2/authorization/idp -> /authorize
  response_type = code
  client_id = shop
  scope = openid profile
  state = <random>
  redirect_uri = http://localhost/login/oauth2/code/idp
  nonce = <random>
  code_challenge = <random>
  code_challenge_method = S256
callback with a foreign state -> /login?error
stock for Bearer t-1
stock for Bearer t-1
  provider saw /token auth=Basic body=grant_type=client_credentials&scope=stock%3Aread
  provider saw /stock auth=Bearer
  provider saw /stock auth=Bearer` },
  codes: [
    { title: 'JAVA', name: 'CodeFlow.java', note: 'The Authorization Code flow with PKCE in plain Java, and five ways in which a thief fails.',
    src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

class AuthServer {
  record Client(String redirectUri) { }
  record Code(String client, String redirectUri, String challenge, String user, String scope, long expires) { }
  final Map<String, Client> clients = Map.of("shop-spa", new Client("https://shop.example/callback"));
  final Map<String, Code> codes = new HashMap<>();
  long now;
  private int n;

  String authorize(String client, String redirect, String scope, String state, String challenge, String user) {
    Client c = clients.get(client);
    if (c == null || !c.redirectUri().equals(redirect)) return "error page, NO redirect";       // exact comparison
    if (challenge == null) return redirect + "?error=invalid_request&state=" + state;
    String code = "code" + ++n;
    codes.put(code, new Code(client, redirect, challenge, user, scope, now + 60));
    return redirect + "?code=" + code + "&state=" + state;
  }
  String token(String client, String code, String redirect, String verifier) {
    Code c = codes.remove(code);                                     // a code works only once
    if (c == null || now > c.expires() || !c.client().equals(client) || !c.redirectUri().equals(redirect)) return "400 invalid_grant";
    if (!Pkce.challenge(verifier).equals(c.challenge())) return "400 invalid_grant (PKCE)";
    return "200 access token for " + c.user() + ", scope " + c.scope();
  }
}

class Pkce {
  static String challenge(String verifier) {                         // S256: BASE64URL(SHA-256(verifier))
    try { return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII))); }
    catch (java.security.GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
}

public class Main {
  static String param(String url, String name) {
    for (String p : url.substring(url.indexOf('?') + 1).split("&")) if (p.startsWith(name + "=")) return p.substring(name.length() + 1);
    return null;
  }
  public static void main(String[] args) {
    String verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";       // example from RFC 7636; normally random
    String challenge = Pkce.challenge(verifier), back = "https://shop.example/callback";
    System.out.println("challenge " + challenge);

    var server = new AuthServer();
    String url = server.authorize("shop-spa", back, "orders:read", "st4te", challenge, "ana");
    System.out.println(url);
    System.out.println("state ok: " + "st4te".equals(param(url, "state")));
    String code = param(url, "code");
    System.out.println("exchange: " + server.token("shop-spa", code, back, verifier));
    System.out.println("same code again: " + server.token("shop-spa", code, back, verifier));

    String stolen = param(server.authorize("shop-spa", back, "orders:read", "s2", challenge, "ana"), "code");
    System.out.println("thief without verifier: " + server.token("shop-spa", stolen, back, "guess"));
    System.out.println("foreign redirect: " + server.authorize("shop-spa", "https://evil.example/cb", "orders:read", "s3", challenge, "ana"));
    String late = param(server.authorize("shop-spa", back, "orders:read", "s4", challenge, "ana"), "code");
    server.now += 61;
    System.out.println("too late: " + server.token("shop-spa", late, back, verifier));
  }
}`,
    out: `challenge E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM
https://shop.example/callback?code=code1&state=st4te
state ok: true
exchange: 200 access token for ana, scope orders:read
same code again: 400 invalid_grant
thief without verifier: 400 invalid_grant (PKCE)
foreign redirect: error page, NO redirect
too late: 400 invalid_grant` },
  ],
  quiz: [
    ['What is the ID token for?', ['As a permission for the API', 'It tells the client who has logged in', 'It replaces the refresh token', 'It contains the password'], 1, 'The API gets the access token.'],
    ['What does PKCE protect?', ['The password', 'The API against overload', 'The authorization code against use by somebody else', 'The cookie'], 2, 'Only the one who knows the verifier can redeem the code.'],
    ['A nightly job calls another service. Which grant?', ['client_credentials', 'authorization_code', 'password', 'implicit'], 0, 'There is no user; the service is the subject.'],
  ],
  cheat: ['Roles: user, client, authorization server, resource server.', 'Code in the browser, tokens only in the back channel.', 'state ↔ callback, nonce ↔ ID token, verifier ↔ code.', 'challenge = BASE64URL(SHA-256(verifier)), S256.', 'ID token for the client, access token for the API.', 'User key: iss + sub, not the e-mail address.', 'Exact redirect URIs; behind a proxy: forward-headers-strategy.', 'Implicit and password grant are obsolete.'],
}),
'authorization-server': lesson({
min: 24,
  learn: ['Decide between your own authorization server, Keycloak and a cloud service', 'Name the endpoints of an OpenID provider and what they are for', 'Configure Spring Authorization Server with one client', 'Add your own claims and choose the token format', 'Map Keycloak roles to Spring authorities', 'Explain single sign-on and single logout with sessions'],
  met: ['Request', 'Endpoint', 'Answer'],
  boxes: [['app', 'Applications', 'globe', 'shop, wiki, mobile'], ['as', 'Authorization server', 'key', 'login, tokens, keys'], ['usr', 'User store', 'user', 'table, LDAP, Google'], ['api', 'APIs', 'server', 'resource servers']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'STATE AT THE SERVER', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Five applications, five login pages, five password tables',
      p: ['A company has a shop, a wiki, a time sheet, a mobile app and a reporting tool. Each has its own login, its own table and its own “forgot password”. If someone leaves, five accounts must be closed, and one is forgotten. If a second factor is to be introduced, it is five projects.',
        'The solution is **one place** that knows users and issues tokens, and applications that trust it. In the last lesson this place was a box labelled “authorization server”. Now we open it: which endpoints does it have, how do you build one with Spring, when do you take a finished product such as **Keycloak**, and how does **single sign-on** arise from it?'],
      c: ['key', 'One login, one place for MFA, one switch when somebody leaves.'], on: ['app', 'as'], bad: ['app'], f: [['app', 'as', 'good', 'redirect']], o: { mem: { c: ['shop', 'wiki', 'time sheet', 'app', 'reports'], hl: [0, 1, 2, 3, 4] } }, note: '5 applications × 5 user tables → 1 identity provider', m: ['login', 'five pages', 'one page'] },
    { tag: 'CONCEPT', n: 'Endpoints', h: 'Seven addresses, all described in one document',
      p: ['An OpenID provider publishes its description at `/.well-known/openid-configuration`: issuer, addresses, supported grants and algorithms. That is why the single property `issuer-uri` is sufficient for clients and resource servers. The first program prints a part of it. The **issuer** is an identity: it must appear character by character the same in the metadata and in the tokens.',
        '`/oauth2/authorize` is for the browser, `/oauth2/token` for the back channel, `/oauth2/jwks` delivers the public keys, `/userinfo` data on the user. `/oauth2/introspect` answers “is this token still active?”, `/oauth2/revoke` makes it invalid, `/connect/logout` ends the session. These are the paths of Spring; Keycloak’s are longer, but thanks to the metadata nobody has to type them.'],
      c: ['tip', 'If something does not work, open /.well-known/openid-configuration in the browser first.'], on: ['app', 'as', 'api'], f: [['app', 'as', 'good', 'metadata'], ['api', 'as', 'good', 'jwks']], o: { mem: { c: ['issuer', 'authorize', 'token', 'jwks', 'userinfo'], hl: [0] } }, note: 'GET https://id.example/.well-known/openid-configuration', m: ['issuer-uri', 'metadata', 'all addresses'],
      table: [['Endpoint', 'Called by', 'Purpose'], ['/oauth2/authorize', 'browser', 'login, consent, code'], ['/oauth2/token', 'client', 'code or refresh → tokens'], ['/oauth2/jwks', 'resource server', 'public keys'], ['/userinfo', 'client with token', 'name, e-mail'], ['/oauth2/introspect', 'resource server', 'active: true or false'], ['/oauth2/revoke', 'client', 'end a token'], ['/connect/logout', 'browser', 'end the session']] },
    { tag: 'CODE', n: 'Spring', h: 'An authorization server in one class',
      p: ['Spring Authorization Server has been part of Spring Security itself since version 7. With the Boot starter `spring-boot-starter-security-oauth2-authorization-server` and a few properties you get a working provider. The program shows the explicit form with two chains: the first, with the highest priority, for the protocol addresses, the second for the login page.',
        'The first chain uses `getEndpointsMatcher()` to take responsibility only for the protocol. If the browser is not logged in, it is redirected to `/login`; that is a completely normal form login from the second lesson, and everything learned there applies: `UserDetailsService`, bcrypt, rate limit, MFA. The authorization server adds the protocol, not the user management.'],
      v: 'Security 7', c: ['key', 'Protocol chain first, login chain second. The login is ordinary Spring Security.'], on: ['as', 'usr'], f: [['as', 'usr', 'good', 'UserDetailsService']], o: { mem: { c: ['@Order(1) protocol', '@Order(2) formLogin'], hl: [0, 1] } }, note: 'http.oauth2AuthorizationServer(s -> { http.securityMatcher(s.getEndpointsMatcher()); s.oidc(withDefaults()); })', m: ['/oauth2/authorize', 'chain 1', '302 /login'] },
    { tag: 'CONCEPT', n: 'Clients', h: 'RegisteredClient: who may ask for what',
      p: ['Each application is registered: `client-id`, hashed secret, authentication method, grants, exact redirect URIs, scopes, and settings such as the life of the tokens and whether consent is asked for. With the properties of Boot this is enough for a start; in production the `JdbcRegisteredClientRepository` stores the clients in a table.',
        'Give each application its **own** registration with the minimum of grants. In the program `shop` may do three grants, which is convenient for a demonstration, but in reality a web application does not need `client_credentials`. Shared registrations have the same problem as shared passwords: nobody can be blocked individually, and in the log everyone looks the same.'],
      c: ['tip', 'One application = one client. Only the grants and scopes it needs.'], on: ['app', 'as'], f: [['app', 'as', 'good', 'shop / secret']], o: { mem: { c: ['shop: code + refresh', 'jobs: client_credentials', 'app: public, PKCE'], hl: [0] } }, note: 'spring.security.oauth2.authorizationserver.client.shop.registration.client-id=shop', m: ['client_id=shop', 'registry', 'allowed grants'] },
    { tag: 'CASE', n: 'The full flow', h: 'What the output of the program shows',
      p: ['Go through the output line by line. Not logged in → `/login`. Logged in → back to the shop with `code` and `state`. A wrong `code_verifier` → `invalid_grant`. With the right one: access, refresh and ID token. The access token has `aud=shop`: by default Spring enters the client as the audience, so set the API’s name there if you check it.',
        'The ID token contains `nonce=n1`, exactly the value from the request, and a `sid`, the number of the session, which is needed for the logout. `/userinfo` delivers only `sub`, because no `profile` scope was requested. At the end the client credentials grant: no ID token, no refresh token, and `sub=shop`: the application itself is the subject.'],
      c: ['key', 'code + verifier → 3 tokens. client_credentials → 1 token, sub = client.'], on: ['app', 'as'], f: [['app', 'as', 'good', 'code + verifier'], ['as', 'app', 'good', '3 tokens']], o: { mem: { c: ['access: aud, scope', 'id: nonce, sid', 'refresh: opaque'], hl: [1] } }, note: 'POST /oauth2/token   grant_type=authorization_code&code=…&code_verifier=…', m: ['code', '/oauth2/token', '3 tokens'] },
    { tag: 'CODE', n: 'Own claims', h: 'OAuth2TokenCustomizer: what your APIs need',
      p: ['The APIs need the tenant or the roles. A bean of the type `OAuth2TokenCustomizer<JwtEncodingContext>` is called for each JWT before it is signed. In the program it adds `tenant=acme`, only to the access token. The query for the type is important: what is in the ID token is seen by the client, what is in the access token by each API.',
        'Restrain yourself. Every claim makes each request larger, is readable for everyone who has the token, and is outdated as soon as something changes. A few coarse roles and the tenant are fine. “May edit document 17” does not belong there. And never adopt values that the client has sent in the request without checking them.'],
      c: ['tip', 'Access token: what APIs decide by. ID token: what the interface displays.'], on: ['as', 'api'], f: [['as', 'api', 'good', 'tenant=acme']], o: { mem: { c: ['sub', 'aud', 'scope', '+ tenant'], hl: [3] } }, note: 'c.getClaims().claim("tenant", tenantOf(c.getPrincipal()))', m: ['ACCESS_TOKEN', 'customizer', 'tenant=acme'] },
    { tag: 'CONCEPT', n: 'JWT or opaque', h: 'Two formats, one setting',
      p: ['By default Spring issues access tokens as JWT (`self-contained`). With `access-token-format: reference` the client gets a random text instead, and each API must ask `/oauth2/introspect`. In the program you see what it is good for: after `/oauth2/revoke` the introspection answers `active: false`.',
        'But note: with a JWT the revocation helps only APIs that ask. Whoever checks the signature alone accepts the revoked token until it expires. So revocation and self-contained tokens do not go together without further effort. A common arrangement is opaque tokens to the outside, and a gateway that exchanges them for short-lived JWTs internally (phantom token).'],
      c: ['warn', 'revoke has no effect on APIs that only check the signature.'], on: ['as', 'api'], bad: ['api'], f: [['app', 'as', 'good', 'revoke'], ['app', 'api', 'bad', 'JWT still valid']], o: { mem: { c: ['self-contained: fast', 'reference: revocable'], hl: [1] } }, note: 'POST /oauth2/introspect → {"active":false}', m: ['revoked token', 'introspect', 'active: false'] },
    { tag: 'CONCEPT', n: 'Production', h: 'What the demo keeps in memory',
      p: ['Without further beans the server stores clients, issued tokens and consents **in memory**, and it creates a new RSA key at each start. After a restart all tokens are invalid, and a second instance does not know the codes of the first. For production you need `JdbcRegisteredClientRepository`, `JdbcOAuth2AuthorizationService`, `JdbcOAuth2AuthorizationConsentService` and a key from a vault as a `JWKSource`.',
        'Plan the key exchange from the outset: several keys in the JWK set, of which one signs. Furthermore cleaning up expired rows, monitoring failed logins, protection against brute force, a backup. The authorization server is the most critical system in the house: if it is down, nobody can log in anywhere.'],
      c: ['warn', 'New key at each start = all users are logged out after a deployment.'], on: ['as'], bad: ['as'], o: { mem: { c: ['clients: JDBC', 'tokens: JDBC', 'consents: JDBC', 'keys: vault'], hl: [3] } }, note: '@Bean JWKSource<SecurityContext> keys(Vault vault) { … }', m: ['restart', 'in-memory key', 'all tokens invalid'] },
    { tag: 'TRADE-OFF', n: 'Build or take?', h: 'Spring, Keycloak or a cloud service',
      p: ['**Spring Authorization Server** is a construction kit: maximum freedom, but registration, password reset, MFA, user administration and design are your work. **Keycloak** is a finished product: administration interface, LDAP connection, social login, MFA, themes; you run it, update it and learn its concepts. **Entra ID, Auth0, Okta, Cognito** are rented: little operation, costs per user, and a dependency.',
        'My rule: most teams should **not** build a server themselves. Take Entra ID if the company has Microsoft 365 anyway, Keycloak if it must run in-house, a cloud service for a product with many private customers. The Spring variant pays off if the login is part of your product or if you must integrate a peculiar existing system.'],
      c: ['tip', 'Building an identity provider yourself is a product, not a ticket.'], on: ['as'], o: { mem: { c: ['Spring: kit', 'Keycloak: product', 'Entra/Auth0: service'], hl: [1] } }, note: 'docker run -p 8081:8080 quay.io/keycloak/keycloak start-dev', m: ['new project', 'decision', 'usually not self-built'],
      table: [['Criterion', 'Spring', 'Keycloak', 'Cloud service'], ['administration interface', 'build it', 'yes', 'yes'], ['operation', 'you', 'you', 'provider'], ['LDAP, social login', 'write code', 'configure', 'configure'], ['adaptability', 'complete', 'plugins, themes', 'limited'], ['costs', 'development', 'operation', 'per user']] },
    { tag: 'CONCEPT', n: 'Keycloak', h: 'Realm, client, role: the vocabulary',
      p: ['A **realm** is a closed area with its own users, clients and keys, for example `shop`. The issuer is `https://sso.example/realms/shop`. Within it there are **clients** (applications), **realm roles** (for all) and **client roles** (only for one application), **groups** that bundle roles, and **mappers** that write claims into tokens.',
        'For Spring, Keycloak is an ordinary OpenID provider: `issuer-uri` and finished. The old Keycloak adapters for Spring were discontinued years ago; tutorials with `KeycloakWebSecurityConfigurerAdapter` are outdated. The YAML tab shows a local environment with an imported realm, so that all developers have the same users.'],
      c: ['key', 'No Keycloak library in the application. issuer-uri is enough.'], on: ['as', 'usr', 'app'], f: [['usr', 'as', 'good', 'LDAP federation']], o: { mem: { c: ['realm shop', 'client orders-api', 'realm role staff', 'client role order-admin'], hl: [0] } }, note: 'issuer-uri: http://localhost:8081/realms/shop', m: ['realm shop', 'issuer', '/realms/shop'] },
    { tag: 'PROBLEM', n: 'Keycloak roles', h: 'The roles are there, but nested',
      p: ['You give Ana the role `staff`, write `hasRole("STAFF")`, and get 403. The token contains the role, but in `realm_access.roles`, a nested object, and client roles in `resource_access.<client>.roles`. Spring’s default converter reads only `scope`. The output shows it: `default: 7f3c-… [FACTOR_BEARER, SCOPE_email, SCOPE_openid]`.',
        'The converter in the second program collects the roles from both places and gives them the form `ROLE_ORDER_ADMIN`. It takes only the roles of **its own** client; the `refund` role from `billing-api` is ignored. It also takes `preferred_username` as the name for logs. For the database key use `sub`, since user names can be changed. Alternatively a mapper in Keycloak writes the roles into a flat claim.'],
      c: ['tip', 'realm_access.roles + resource_access[client].roles → ROLE_…'], on: ['api'], bad: ['api'], f: [['app', 'api', 'bad', '403']], o: { mem: { c: ['realm_access: staff', 'resource_access.orders-api: order-admin', 'resource_access.billing-api: refund'], hl: [0, 1] } }, note: 'jwt.getClaimAsMap("realm_access").get("roles")', m: ['staff', 'converter', 'ROLE_STAFF'] },
    { tag: 'THEORY', n: 'Single sign-on', h: 'SSO is only a cookie at the right place',
      p: ['Why does Ana not need a password in the wiki after she has logged in to the shop? The third program shows the mechanics. At the first login the identity provider sets a cookie **for its own domain**. When the wiki sends the browser there, the browser brings this cookie along, the provider recognises Ana and immediately returns a code. `password prompts so far 1`, for three applications.',
        'So there are **several sessions**: one at the provider and one per application. Each has its own duration. If the session at the provider ends after 8 hours but that of the wiki lasts 30 days, then Ana is still logged in there. Coordinate the times, and let dangerous actions demand a fresh login with `prompt=login` or `max_age`.'],
      c: ['key', 'SSO = session cookie of the provider + one own session per application.'], on: ['app', 'as'], f: [['app', 'as', 'good', 'cookie idp'], ['as', 'app', 'good', 'code, no password']], o: { mem: { c: ['idp', 'shop', 'wiki', 'old'], hl: [0] } }, note: 'GET /authorize + cookie of the provider → immediately 302 with code', m: ['wiki', 'idp cookie', 'no password'] },
    { tag: 'PROBLEM', n: 'Single logout', h: 'Out here, out everywhere?',
      p: ['Ana logs out in the shop, opens it again and is in at once: only the shop’s session was gone. If the logout takes place at the provider, it must inform the applications. In the program `wiki` and `shop` listen, `old` does not: it still says `hello ana`. That is exactly how it looks in companies with one old application.',
        'The reliable way is **back-channel logout**: the provider sends each application a signed logout token with the `sid`, directly, without a browser. For this the application must be reachable from the provider and must be able to find sessions by `sid`, across all its instances. With Spring that is `oidcLogout` plus Spring Session. Test it, as it is rarely noticed when it does not work.'],
      c: ['warn', 'Single logout works only if every application takes part.'], on: ['as', 'app'], bad: ['app'], f: [['as', 'app', 'good', 'logout token (sid)']], o: { mem: { c: ['shop: ended', 'wiki: ended', 'old: still in'], hl: [2] } }, note: 'http.oidcLogout(o -> o.backChannel(withDefaults()))', m: ['logout at IdP', 'back channel', 'shop, wiki'] },
    { tag: 'RECAP', n: 'Rules', h: 'Identity provider on one page',
      p: ['An authorization server authenticates users, knows clients and issues signed tokens; everything about it is in the metadata document. With Spring you build one in two filter chains, but for production you need persistent storage and keys. Keycloak and cloud services bring administration, MFA and connections with them. For the application the choice makes no difference: `issuer-uri`, perhaps a converter for roles.',
        'A good interview answer to “How would you introduce SSO?” names: one provider with OpenID Connect, one client per application, short tokens, roles from groups, back-channel logout, and a migration one application at a time. Then the warning that the provider becomes a single point of failure and has to be operated accordingly.'],
      c: ['key', 'Applications trust the issuer. The issuer alone knows passwords.'], on: ['app', 'as', 'usr', 'api'], f: [['app', 'as', 'good', 'OIDC'], ['as', 'usr', 'good', ''], ['app', 'api', 'good', 'Bearer']], o: { mem: { c: ['issuer', 'clients', 'keys', 'sessions'], hl: [0, 1, 2, 3] } }, note: 'spring.security.oauth2.resourceserver.jwt.issuer-uri=https://sso.example/realms/shop', m: ['new app', 'register the client', 'SSO'],
      table: [['Symptom', 'Cause'], ['invalid issuer', 'internal and external address differ'], ['everyone logged out after a deployment', 'key generated at the start'], ['403 with Keycloak roles', 'converter is missing'], ['login loop', 'cookies of two apps on localhost overwrite each other'], ['logout without effect', 'only the application’s session ended']] },
  ],
  code: { title: 'JAVA', name: 'IdentityServer.java', note: 'A complete OpenID provider: metadata, code flow with PKCE, own claim, introspection, revocation.', lib: 'Spring Security 7.2 with OAuth2 Authorization Server (Spring Boot 4.2)',
    src: `package id;

import java.util.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.*;
import org.springframework.core.annotation.Order;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.oauth2.core.oidc.endpoint.OidcParameterNames;
import org.springframework.security.oauth2.server.authorization.OAuth2TokenType;
import org.springframework.security.oauth2.server.authorization.token.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.LoginUrlAuthenticationEntryPoint;
import org.springframework.security.web.util.matcher.MediaTypeRequestMatcher;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.json.JsonMapper;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class IdentityServer {
  @Bean @Order(1) SecurityFilterChain protocol(HttpSecurity http) throws Exception {        // /oauth2/**, /userinfo, /.well-known/**
    return http
        .oauth2AuthorizationServer(s -> { http.securityMatcher(s.getEndpointsMatcher()); s.oidc(Customizer.withDefaults()); })
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .exceptionHandling(e -> e.defaultAuthenticationEntryPointFor(new LoginUrlAuthenticationEntryPoint("/login"), new MediaTypeRequestMatcher(MediaType.TEXT_HTML)))
        .build();
  }
  @Bean @Order(2) SecurityFilterChain login(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).formLogin(Customizer.withDefaults()).build();
  }
  @Bean OAuth2TokenCustomizer<JwtEncodingContext> roles() {                                  // own claims
    return c -> { if (OAuth2TokenType.ACCESS_TOKEN.equals(c.getTokenType())) c.getClaims().claim("tenant", "acme"); };
  }
}

public class Main {
  static MockMvc mvc;
  static final JsonMapper JSON = new JsonMapper();

  @SuppressWarnings("unchecked")
  static Map<String, Object> post(String url, String... form) throws Exception {
    var b = org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post(url).with(httpBasic("shop", "secret"));
    for (int i = 0; i < form.length; i += 2) b.param(form[i], form[i + 1]);
    var r = mvc.perform(b).andReturn().getResponse();
    var m = new TreeMap<String, Object>(r.getContentAsString().isEmpty() ? Map.of() : JSON.readValue(r.getContentAsString(), Map.class));
    m.put("_status", r.getStatus());
    return m;
  }
  @SuppressWarnings("unchecked")
  static Map<String, Object> claims(Object jwt) { return new TreeMap<>(JSON.readValue(Base64.getUrlDecoder().decode(jwt.toString().split("\\\\.")[1]), Map.class)); }

  public static void main(String[] args) throws Exception {
    String c = "spring.security.oauth2.authorizationserver.client.shop.", r = c + "registration.";
    try (var ctx = new SpringApplicationBuilder(IdentityServer.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw",
        "spring.security.oauth2.authorizationserver.issuer=https://id.example",
        r + "client-id=shop", r + "client-secret={noop}secret", r + "client-authentication-methods=client_secret_basic",
        r + "authorization-grant-types=authorization_code,refresh_token,client_credentials", r + "redirect-uris=https://shop.example/cb",
        r + "scopes=openid,orders:read", c + "require-authorization-consent=false").run()) {
      mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      var meta = JSON.readTree(mvc.perform(get("/.well-known/openid-configuration")).andReturn().getResponse().getContentAsString());
      for (String k : List.of("issuer", "authorization_endpoint", "token_endpoint", "jwks_uri", "userinfo_endpoint")) System.out.println(k + " " + meta.get(k).asString());

      String verifier = "a-random-verifier-with-at-least-43-characters!!".replace("!", "~");
      String challenge = Base64.getUrlEncoder().withoutPadding().encodeToString(java.security.MessageDigest.getInstance("SHA-256").digest(verifier.getBytes()));
      String authorize = "/oauth2/authorize?response_type=code&client_id=shop&scope=openid%20orders:read&state=s1&nonce=n1&redirect_uri=https://shop.example/cb&code_challenge_method=S256&code_challenge=" + challenge;
      System.out.println("not logged in -> " + mvc.perform(get(java.net.URI.create(authorize)).accept("text/html")).andReturn().getResponse().getRedirectedUrl());
      var session = new org.springframework.mock.web.MockHttpSession();
      mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/login").session(session).with(csrf()).param("username", "ana").param("password", "pw"));
      String back = mvc.perform(get(java.net.URI.create(authorize)).session(session)).andReturn().getResponse().getRedirectedUrl();
      var q = UriComponentsBuilder.fromUriString(back).build().getQueryParams();
      System.out.println("logged in -> " + back.substring(0, back.indexOf('?')) + " with " + new TreeSet<>(q.keySet()));

      String code = q.getFirst("code");
      System.out.println("wrong verifier: " + post("/oauth2/token", "grant_type", "authorization_code", "code", code, "redirect_uri", "https://shop.example/cb", "code_verifier", "x".repeat(43)));
      var t = post("/oauth2/token", "grant_type", "authorization_code", "code", code, "redirect_uri", "https://shop.example/cb", "code_verifier", verifier);
      System.out.println("token answer: " + t.keySet() + ", " + t.get("token_type") + " " + t.get("scope"));
      var access = claims(t.get("access_token")); var id = claims(t.get("id_token"));
      System.out.println("access token: sub=" + access.get("sub") + " aud=" + access.get("aud") + " scope=" + access.get("scope") + " tenant=" + access.get("tenant"));
      System.out.println("id token: " + id.keySet() + " nonce=" + id.get("nonce"));
      System.out.println("userinfo: " + mvc.perform(get("/userinfo").header("Authorization", "Bearer " + t.get("access_token"))).andReturn().getResponse().getContentAsString());

      System.out.println("active: " + post("/oauth2/introspect", "token", t.get("access_token").toString()).get("active"));
      System.out.println("revoke: " + post("/oauth2/revoke", "token", t.get("access_token").toString()).get("_status"));
      System.out.println("active: " + post("/oauth2/introspect", "token", t.get("access_token").toString()).get("active"));
      var m2m = post("/oauth2/token", "grant_type", "client_credentials", "scope", "orders:read");
      System.out.println("client credentials: " + m2m.keySet() + ", sub=" + claims(m2m.get("access_token")).get("sub"));
    }
  }
}`,
    out: `issuer https://id.example
authorization_endpoint https://id.example/oauth2/authorize
token_endpoint https://id.example/oauth2/token
jwks_uri https://id.example/oauth2/jwks
userinfo_endpoint https://id.example/userinfo
not logged in -> /login
logged in -> https://shop.example/cb with [code, state]
wrong verifier: {_status=400, error=invalid_grant}
token answer: [_status, access_token, expires_in, id_token, refresh_token, scope, token_type], Bearer orders:read openid
access token: sub=ana aud=shop scope=[orders:read, openid] tenant=acme
id token: [aud, auth_time, azp, exp, iat, iss, jti, nonce, sid, sub] nonce=n1
userinfo: {"sub":"ana"}
active: true
revoke: 200
active: false
client credentials: [_status, access_token, expires_in, scope, token_type], sub=shop` },
  codes: [
    { title: 'JAVA', name: 'KeycloakRoles.java', note: 'A Keycloak token with nested roles, read by the default converter and by your own.', lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)',
    src: `import java.time.Instant;
import java.util.*;
import java.util.stream.*;
import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;

class KeycloakConverter implements Converter<Jwt, AbstractAuthenticationToken> {
  private final String client;
  private final JwtGrantedAuthoritiesConverter scopes = new JwtGrantedAuthoritiesConverter();
  KeycloakConverter(String client) { this.client = client; }

  @SuppressWarnings("unchecked")
  private static Stream<String> roles(Object access) {               // {"roles": ["a", "b"]} or missing
    return access instanceof Map<?, ?> m && m.get("roles") instanceof Collection<?> c ? ((Collection<String>) c).stream() : Stream.empty();
  }
  @Override public AbstractAuthenticationToken convert(Jwt jwt) {
    Map<String, Object> perClient = Objects.requireNonNullElse(jwt.getClaimAsMap("resource_access"), Map.of());
    var authorities = new LinkedHashSet<GrantedAuthority>(scopes.convert(jwt));
    Stream.concat(roles(jwt.getClaimAsMap("realm_access")), roles(perClient.get(client)))   // other clients' roles are ignored
        .map(r -> new SimpleGrantedAuthority("ROLE_" + r.toUpperCase(Locale.ROOT).replace('-', '_')))
        .forEach(authorities::add);
    return new JwtAuthenticationToken(jwt, authorities, jwt.getClaimAsString("preferred_username"));
  }
}

public class Main {
  static List<String> names(Collection<? extends GrantedAuthority> c) { return c.stream().map(GrantedAuthority::getAuthority).sorted().toList(); }

  public static void main(String[] args) {
    Jwt jwt = Jwt.withTokenValue("…").header("alg", "RS256")
        .issuer("https://sso.example/realms/shop").subject("7f3c-…").issuedAt(Instant.EPOCH).expiresAt(Instant.EPOCH.plusSeconds(300))
        .claim("scope", "openid email").claim("preferred_username", "ana").claim("azp", "shop-web")
        .claim("realm_access", Map.of("roles", List.of("staff", "offline_access")))
        .claim("resource_access", Map.of("orders-api", Map.of("roles", List.of("order-admin")), "billing-api", Map.of("roles", List.of("refund"))))
        .build();

    var standard = new JwtAuthenticationConverter().convert(jwt);
    System.out.println("default:   " + standard.getName() + " " + names(standard.getAuthorities()));
    var own = new KeycloakConverter("orders-api").convert(jwt);
    System.out.println("converter: " + own.getName() + " " + names(own.getAuthorities()));

    Jwt bare = Jwt.withTokenValue("…").header("alg", "RS256").subject("svc").claim("preferred_username", "service-account-jobs").build();
    System.out.println("no roles:  " + new KeycloakConverter("orders-api").convert(bare).getAuthorities());
  }
}`,
    out: `default:   7f3c-… [FACTOR_BEARER, SCOPE_email, SCOPE_openid]
converter: ana [ROLE_OFFLINE_ACCESS, ROLE_ORDER_ADMIN, ROLE_STAFF, SCOPE_email, SCOPE_openid]
no roles:  []` },
    { title: 'YAML', name: 'keycloak.yaml', note: 'compose.yaml for a local Keycloak with an imported realm, and the application’s settings.', src: `# compose.yaml
services:
  keycloak:
    image: quay.io/keycloak/keycloak:26.4        # pin the version you use in production
    command: start-dev --import-realm
    environment:
      KC_BOOTSTRAP_ADMIN_USERNAME: admin
      KC_BOOTSTRAP_ADMIN_PASSWORD: admin          # local only
    ports: ["8081:8080"]
    volumes:
      - ./realms:/opt/keycloak/data/import        # shop-realm.json: users, clients, roles
---
# application.yaml of the API
spring:
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: http://localhost:8081/realms/shop
          audiences: orders-api
---
# application.yaml of the web application (login)
spring:
  security:
    oauth2:
      client:
        registration:
          keycloak:
            client-id: shop-web
            client-secret: \${KEYCLOAK_SECRET}
            scope: openid, profile, email
        provider:
          keycloak:
            issuer-uri: http://localhost:8081/realms/shop
            user-name-attribute: preferred_username` },
    { title: 'JAVA', name: 'SingleSignOn.java', note: 'One provider session, three applications, and the two kinds of logout, in plain Java.',
    src: `import java.util.*;

class IdentityProvider {
  final Map<String, String> browserSessions = new HashMap<>();       // cookie of the IdP → user
  final Map<String, List<App>> visited = new LinkedHashMap<>();      // cookie → apps that got a login from it
  int passwordPrompts;

  String login(Map<String, String> cookies, App app) {
    String sid = cookies.get("idp");
    if (sid == null || !browserSessions.containsKey(sid)) {
      passwordPrompts++;
      sid = "idp-" + passwordPrompts;
      browserSessions.put(sid, "ana");
      cookies.put("idp", sid);                                       // cookie of the IdP’s own domain
    }
    visited.computeIfAbsent(sid, k -> new ArrayList<>()).add(app);
    return browserSessions.get(sid) + "|" + sid;                     // stands for the ID token with sub and sid
  }
  void logout(Map<String, String> cookies) {                         // back-channel: the IdP calls each app directly
    String sid = cookies.remove("idp");
    browserSessions.remove(sid);
    for (App a : visited.getOrDefault(sid, List.of())) a.backChannelLogout(sid);
  }
}

class App {
  final String name; final IdentityProvider idp; final boolean listens;
  final Map<String, String[]> sessions = new HashMap<>();            // own cookie → {user, sid}
  App(String name, IdentityProvider idp, boolean listens) { this.name = name; this.idp = idp; this.listens = listens; }

  String open(Map<String, String> cookies) {
    String[] s = sessions.get(cookies.get(name));
    if (s != null) return name + ": hello " + s[0];
    String[] token = idp.login(cookies, this).split("\\\\|");          // redirect to the IdP and back
    cookies.put(name, name + "-session");
    sessions.put(name + "-session", token);
    return name + ": new session for " + token[0] + ", password prompts so far " + idp.passwordPrompts;
  }
  void backChannelLogout(String sid) { if (listens) sessions.values().removeIf(s -> s[1].equals(sid)); }
  void localLogout(Map<String, String> cookies) { sessions.remove(cookies.remove(name)); }
}

public class Main {
  public static void main(String[] args) {
    var idp = new IdentityProvider();
    var shop = new App("shop", idp, true); var wiki = new App("wiki", idp, true); var old = new App("old", idp, false);
    Map<String, String> browser = new TreeMap<>();
    for (App a : List.of(shop, wiki, old, shop)) System.out.println(a.open(browser));
    System.out.println("cookies " + browser.keySet());

    System.out.println("-- logout only in the shop");
    shop.localLogout(browser);
    System.out.println(shop.open(browser));                          // straight back in, no password

    System.out.println("-- logout at the identity provider");
    idp.logout(browser);
    System.out.println(old.open(browser) + "   (did not listen)");
    System.out.println(wiki.open(browser));
  }
}`,
    out: `shop: new session for ana, password prompts so far 1
wiki: new session for ana, password prompts so far 1
old: new session for ana, password prompts so far 1
shop: hello ana
cookies [idp, old, shop, wiki]
-- logout only in the shop
shop: new session for ana, password prompts so far 1
-- logout at the identity provider
old: hello ana   (did not listen)
wiki: new session for ana, password prompts so far 2` },
  ],
  quiz: [
    ['What makes single sign-on possible?', ['A shared password table', 'The session cookie of the identity provider', 'A cookie valid for all domains', 'The refresh token'], 1, 'The provider recognises the browser and issues a new code without a password.'],
    ['After a deployment of your authorization server all users are logged out. Probable cause?', ['CSRF', 'Too many clients', 'The signing key is generated at each start', 'The consent page'], 2, 'Load the key from a store and keep it over restarts.'],
    ['Where does Keycloak put realm roles in the access token?', ['realm_access.roles', 'scope', 'roles', 'aud'], 0, 'Spring needs a converter to read them.'],
  ],
  cheat: ['/.well-known/openid-configuration describes all endpoints.', 'Spring: protocol chain @Order(1), login chain @Order(2).', 'Production: JDBC repositories and a persistent JWKSource.', 'Own claims: OAuth2TokenCustomizer<JwtEncodingContext>.', 'revoke helps only with introspection.', 'Keycloak: realm_access.roles, resource_access.<client>.roles.', 'SSO = cookie of the provider + own session per app.', 'Back-channel logout: signed logout token with sid.'],
}),
'enterprise-auth': lesson({
min: 24,
  learn: ['Explain what a directory is and how a bind login works', 'Configure LDAP authentication and map groups to roles', 'Know the special features of Active Directory', 'Follow a SAML login and name its pitfalls', 'Explain mutual TLS between services', 'Choose the right protocol in a company'],
  met: ['Who', 'Proof', 'Result'],
  boxes: [['usr', 'Employee', 'user', 'company account'], ['app', 'Your application', 'code', 'Spring Security'], ['dir', 'Directory', 'folder', 'LDAP, Active Directory'], ['svc', 'Other service', 'server', 'certificate']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IDENTITY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Our people log in with their Windows account”',
      p: ['You sell your application to a company with 8,000 employees. The first question of their IT is not about features: “Does it support our directory, and SAML?” Nobody will maintain 8,000 additional passwords. People come and leave every day; one place in the company knows about it, and your application must listen to this place.',
        'This lesson is about the login in companies: **LDAP** and Active Directory as the source of users, **SAML 2.0** as the older sister of OpenID Connect, and **mTLS**, with which machines identify themselves to each other. You will not build this every day, but in interviews for enterprise projects these words appear regularly, and in a crisis nobody else wants to touch it.'],
      c: ['key', 'Company login: your application trusts a source that already exists.'], on: ['usr', 'app', 'dir'], f: [['usr', 'app', 'good', 'ana / Windows password'], ['app', 'dir', 'good', '?']], o: { mem: { c: ['LDAP', 'SAML 2.0', 'OIDC', 'mTLS'], hl: [0] } }, note: '8,000 employees · 1 directory · 40 applications', m: ['ana', 'company password', '?'] },
    { tag: 'THEORY', n: 'Directory', h: 'A tree of entries, made for reading',
      p: ['A directory is a database in the form of a tree. Each entry has a unique name, the **DN**, read from the leaf to the root: `uid=ana,ou=people,dc=acme,dc=example`. `dc` are parts of the domain, `ou` organisational units, `cn` names. An entry has attributes such as `mail` and `memberOf` and belongs to object classes that prescribe which attributes are allowed.',
        '**LDAP** is the protocol to query it: `bind` (log in), `search` (find with a filter), `modify`. Filters are in prefix notation: `(&(objectClass=person)(uid=ana))`. Port 389 is unencrypted, 636 is `ldaps`. **Active Directory** is Microsoft’s directory with Kerberos and group policies; it speaks LDAP too. OpenLDAP is the well-known open-source server.'],
      c: ['key', 'DN = address in the tree. Filter = search condition. Bind = login.'], on: ['dir'], o: { mem: { c: ['dc=example', 'dc=acme', 'ou=people', 'uid=ana'], hl: [3] } }, note: '(&(objectClass=inetOrgPerson)(uid=ana))', m: ['uid=ana', 'search', 'DN'] },
    { tag: 'CONCEPT', n: 'Bind login', h: 'Your application never sees a hash',
      p: ['With your own table the application loads the hash and compares. With LDAP it is the other way round: the application tries to **log in to the directory with the user’s password**. If the bind succeeds, the password was right. The hash never leaves the directory, and lockout rules, expiry and history are the directory’s business.',
        'The first program does this in three steps. A service account looks for the DN with `(uid={0})`. The `BindAuthenticator` binds with this DN and the entered password. Then the `DefaultLdapAuthoritiesPopulator` reads the groups that contain this DN as `member`. If all DNs have the same form, a pattern such as `uid={0},ou=people` saves the search.'],
      c: ['key', 'Search the DN → bind with the password → read the groups.'], on: ['app', 'dir'], f: [['app', 'dir', 'good', '1 search'], ['app', 'dir', 'good', '2 bind'], ['app', 'dir', 'good', '3 groups']], o: { mem: { c: ['cn=reader searches', 'uid=ana binds', 'groups → roles'], hl: [1] } }, note: 'new BindAuthenticator(source) + new FilterBasedLdapUserSearch("ou=people", "(uid={0})", source)', m: ['ana / anapw', 'bind', 'ok'] },
    { tag: 'CODE', n: 'Groups to roles', h: 'Developers becomes ROLE_DEVELOPERS',
      p: ['In the output Ana has `ROLE_ADMINS` and `ROLE_DEVELOPERS`, Bob only the second. The populator takes the `cn` of each group, in capitals, and puts `ROLE_` in front. This is quick, but it ties your code to names that an administrator in another department can change. Better: a table in your configuration that maps groups to **your** roles.',
        'Two traps in practice. **Nested groups**: if “Backend” is a member of “Developers”, the simple search does not find it; there is a `NestedLdapAuthoritiesPopulator`, and Active Directory has a special filter. And **very many groups**: long-serving employees are members of hundreds. Read only those below a certain branch, or filter by a prefix such as `SHOP_`.'],
      c: ['tip', 'Map company groups to your own roles at one place, do not use them in the code.'], on: ['dir', 'app'], f: [['dir', 'app', 'good', 'member of 2 groups']], o: { mem: { c: ['cn=Admins → ROLE_ADMINS', 'cn=Developers → ROLE_DEVELOPERS'], hl: [0, 1] } }, note: 'groups.setGroupSearchFilter("(member={0})")', m: ['ana', '2 groups', '2 roles'] },
    { tag: 'PROBLEM', n: 'Empty password', h: 'Two classic holes in home-made LDAP code',
      p: ['An LDAP bind with a DN and an **empty password** is an “unauthenticated bind” according to the standard and succeeds on many servers. Home-made code then says “bind worked, welcome”. Spring refuses it beforehand: `Empty Password`. The second hole is **LDAP injection**: whoever builds the filter by concatenation lets `*` through as a name, and `(uid=*)` finds everyone.',
        'With `ana)(uid=*` the condition can be rewritten, just as with SQL. The placeholder `{0}` escapes the special characters: `*` becomes `\\2a`, `(` becomes `\\28`. In the program both attempts end in `Bad credentials`. If you build filters yourself, use the `LdapQueryBuilder` or `LdapEncoder.filterEncode`, never `+`.'],
      c: ['warn', 'Empty password → refuse. User input in the filter → only as a parameter.'], on: ['app'], bad: ['dir'], f: [['usr', 'app', 'bad', 'name = *']], o: { mem: { c: ['(uid=*) → everyone', '(uid=\\2a) → nobody'], hl: [1] } }, note: 'LdapQueryBuilder.query().where("uid").is(input)', m: ['* / anapw', 'escaped', 'Bad credentials'], hub: [['rest', 'injection']] },
    { tag: 'CONCEPT', n: 'Active Directory', h: 'Similar, but with its own names',
      p: ['In Active Directory the login name is `sAMAccountName` (`ana`) or `userPrincipalName` (`ana@acme.example`), the groups are in the attribute `memberOf` of the user, and you can bind directly with the UPN without looking for the DN first. Therefore there is an own class: `ActiveDirectoryLdapAuthenticationProvider(domain, url)`. No service account is necessary.',
        'All errors look the same at first, but the text of the exception contains a code: `52e` wrong password, `532` password expired, `533` account disabled, `775` locked. With `setConvertSubErrorCodesToExceptions(true)` Spring turns them into the matching exceptions. For nested groups the filter needs `member:1.2.840.113556.1.4.1941:=`. New projects should not talk to AD directly, but via Entra ID or AD FS with OIDC.'],
      c: ['tip', 'AD: bind with ana@acme.example, groups from memberOf, error code in the message.'], on: ['app', 'dir'], f: [['app', 'dir', 'good', 'ana@acme.example']], o: { mem: { c: ['52e: wrong password', '532: expired', '533: disabled', '775: locked'], hl: [0] } }, note: 'new ActiveDirectoryLdapAuthenticationProvider("acme.example", "ldaps://dc1.acme.example")', m: ['ana@acme.example', 'direct bind', 'memberOf'] },
    { tag: 'CONCEPT', n: 'Operation', h: 'Certificates, timeouts, pools',
      p: ['With plain LDAP on port 389 the user’s password goes over the network in clear text. So `ldaps://` or StartTLS, and the company’s CA in the trust store of the JVM; otherwise the first test ends with `PKIX path building failed`. The wrong solution, switching off the check, is unfortunately the most frequently copied answer on the internet.',
        'A directory that hangs also stops your application: without a limit a thread waits for minutes. Set `com.sun.jndi.ldap.connect.timeout` and `read.timeout` in the `LdapContextSource`, name two servers in the URL, and use a connection pool only for the service account, never for user binds. Cache the groups for a few minutes if you look them up outside the login too.'],
      c: ['warn', 'Never disable certificate checks. Import the company CA instead.'], on: ['app', 'dir'], bad: ['dir'], f: [['app', 'dir', 'bad', 'timeout?']], o: { mem: { c: ['ldaps:636', 'connect.timeout=2000', 'read.timeout=3000', '2 servers'], hl: [0, 1, 2] } }, note: 'source.setUrls(new String[] {"ldaps://dc1.acme.example", "ldaps://dc2.acme.example"})', m: ['port 389', 'clear text', 'use 636'] },
    { tag: 'CONCEPT', n: 'SAML 2.0', h: 'The older sister of OpenID Connect',
      p: ['SAML is from 2005 and speaks XML. The roles are familiar: **identity provider** (IdP) and **service provider** (SP), that is your application. The SP sends the browser with an `AuthnRequest` to the IdP. The user logs in there. The IdP sends back a page with a form that submits itself: a signed XML document, the **assertion**, goes by `POST` to the address of the SP (ACS).',
        'There is no back channel and no code; the proof itself travels through the browser, so the signature is everything. Instead of client id and secret both sides exchange **metadata**, XML files with addresses and certificates. SAML does only browser logins, no API tokens. In companies with AD FS, Shibboleth at universities or older Okta connections it is still the standard.'],
      c: ['key', 'AuthnRequest out, signed assertion back by POST through the browser.'], on: ['usr', 'app', 'dir'], f: [['app', 'usr', 'good', 'AuthnRequest'], ['usr', 'app', 'good', 'POST assertion']], o: { mem: { c: ['Issuer', 'NameID: ana', 'Conditions', 'Signature'], hl: [3] } }, note: 'spring.security.saml2.relyingparty.registration.okta.assertingparty.metadata-uri=https://…', m: ['browser', 'assertion', 'NameID ana'],
      table: [['', 'SAML 2.0', 'OpenID Connect'], ['format', 'XML', 'JSON, JWT'], ['proof', 'assertion', 'ID token'], ['way', 'form POST in the browser', 'code + back channel'], ['APIs, mobile', 'no', 'yes'], ['setup', 'exchange metadata', 'client id, issuer'], ['today', 'existing companies', 'new projects']] },
    { tag: 'PROBLEM', n: 'Checking SAML', h: 'The signature is right, and yet the user is wrong',
      p: ['The third program checks assertions with the tools of the JDK. A changed name breaks the signature, and an assertion for the wiki fails at the audience. Then the famous attack, **signature wrapping**: the attacker leaves the signed assertion untouched and puts a second, forged one in front of it. The signature check finds the genuine one and says “valid”.',
        'The careless variant then reads the **first** assertion in the document and logs in `root`. The careful one uses exactly the element to which the signature refers, and refuses anything else. In addition XML brings the danger of XXE, therefore `disallow-doctype-decl`. The lesson: do not write SAML yourself. Spring Security uses OpenSAML; keep it up to date.'],
      c: ['warn', 'Use only the element that was signed. Better: never write this code yourself.'], on: ['app'], bad: ['usr'], f: [['usr', 'app', 'bad', 'forged + genuine']], o: { mem: { c: ['Assertion X: root (forged)', 'Assertion A1: ana (signed)'], hl: [0] } }, note: 'wrapped, careless: logged in as root', m: ['wrapped', 'first element', 'root!'] },
    { tag: 'CASE', n: 'SAML in Spring', h: 'Configured in five lines, debugged in five days',
      p: ['With `saml2Login(withDefaults())` and the metadata address of the IdP the application is a service provider; at `/saml2/metadata` it delivers its own metadata for the other side. Then the real work begins. “Audience mismatch”: the entity ID differs. “Not yet valid”: the clocks differ. “Signature invalid”: the IdP has changed its certificate, which it does every year or two.',
        'Install a browser extension that decodes SAML messages, and have one contact person on the other side. Because the answer is a `POST` from a foreign site, session cookies with `SameSite=Lax` are missing then; Spring therefore remembers the request differently or you need `None; Secure`. Many products avoid the effort: they speak only OIDC and put Keycloak in between, which speaks SAML to the outside.'],
      c: ['tip', 'Keycloak as a translator: SAML to the customer, OIDC to your application.'], on: ['app', 'dir'], bad: ['app'], f: [['dir', 'app', 'bad', 'certificate expired']], o: { mem: { c: ['entity ID', 'clock', 'certificate', 'SameSite'], hl: [2] } }, note: 'http.saml2Login(withDefaults()).saml2Metadata(withDefaults())', m: ['login fails', 'certificate', 'new metadata'] },
    { tag: 'THEORY', n: 'mTLS', h: 'Both sides show their identity card',
      p: ['With normal TLS only the server shows a certificate. With **mutual TLS** it asks the client for one too. Each side has a **key store** (who am I: certificate and private key) and a **trust store** (whom do I believe: CAs). The handshake proves that the client has the private key; no password and no token is transmitted.',
        'The second program builds a small company CA and tries five clients. The certificate of a foreign CA, an expired one and none at all fail already in the handshake; the application never sees the request. `intern-tool` has a genuine certificate and is let through by TLS, but gets no rights: **authentication is not authorization** here either. The name from the certificate must be checked against a list.'],
      c: ['key', 'mTLS proves which service is calling. What it may do is decided by your rules.'], on: ['app', 'svc'], f: [['svc', 'app', 'good', 'CN=orders'], ['app', 'svc', 'good', 'CN=stock']], o: { mem: { c: ['key store: me', 'trust store: the CA'], hl: [0, 1] } }, note: 'server.ssl.client-auth=need', m: ['CN=orders', 'handshake', 'may read stock'], hub: [['rest', 'transport-secrets']] },
    { tag: 'SOLUTION', n: 'mTLS in operation', h: 'The hard part is not the code',
      p: ['In Spring Boot an SSL bundle, `client-auth: need` and `http.x509(…)` are enough; the user name is taken from the subject. The hard part is the certificates: a hundred services, each with its own, and each expires. The most frequent failure with mTLS is not an attack but a **forgotten expiry date** on a Sunday.',
        'Therefore this is automated: cert-manager in Kubernetes, Vault as a CA, or a service mesh such as Istio or Linkerd that carries out mTLS in the sidecar, with certificates that live for hours and are renewed by themselves. The application then notices nothing. Often mTLS and tokens are combined: the certificate says which **service** is calling, the JWT for which **user**.'],
      c: ['tip', 'Short-lived certificates with automatic renewal, or leave mTLS to the mesh.'], on: ['app', 'svc'], bad: ['svc'], f: [['svc', 'app', 'bad', 'expired on Sunday']], o: { mem: { c: ['spring.ssl.bundle', 'client-auth: need', 'x509()', 'renew automatically'], hl: [3] } }, note: 'http.x509(x -> x.x509PrincipalExtractor(cert -> …))', m: ['expired', 'handshake', 'refused'] },
    { tag: 'TRADE-OFF', n: 'What when?', h: 'A decision for each situation',
      p: ['A new application for employees: **OIDC** with the company’s Entra ID, Keycloak or Okta. A customer who insists on SAML: SAML via an identity broker. An internal tool without an identity provider: LDAP directly, but you then see the users’ passwords, which security departments dislike for good reasons. No second factor is possible there either.',
        'Service to service: `client_credentials` or mTLS, in Kubernetes often the mesh. Windows workstations with a login without any input: Kerberos (SPNEGO), today usually hidden behind the identity provider. For large customers you will also be asked about **SCIM**: a REST standard by which the company creates and blocks accounts with you automatically.'],
      c: ['key', 'New: OIDC. SAML if required. LDAP only if there is no provider.'], on: ['usr', 'app', 'dir', 'svc'], o: { mem: { c: ['OIDC', 'SAML', 'LDAP', 'mTLS', 'SCIM'], hl: [0] } }, note: 'employee → OIDC · old customer → SAML · service → mTLS or client_credentials', m: ['new tool', 'OIDC', 'SSO + MFA'],
      table: [['Situation', 'Choice'], ['new application for employees', 'OIDC'], ['customer demands SAML', 'broker such as Keycloak'], ['old internal tool', 'LDAP bind over TLS'], ['service to service', 'mTLS or client_credentials'], ['create and block accounts', 'SCIM']] },
    { tag: 'RECAP', n: 'Rules', h: 'Company login on one page',
      p: ['LDAP: search for the DN, bind with the password, translate groups into roles, always over TLS, with timeouts and escaped filters. SAML: signed XML by POST through the browser; check signature, time, audience and that you read precisely the signed element. mTLS: both sides show certificates, and renewal must be automatic.',
        'In an interview it is enough to be able to explain a login with each protocol in three sentences and to say why you would choose OIDC today. Whoever then mentions the empty password, signature wrapping or the expired certificate shows real experience, because everyone who has operated these systems has met at least one of the three.'],
      c: ['key', 'LDAP asks the directory, SAML and OIDC trust a signed proof, mTLS trusts a certificate.'], on: ['usr', 'app', 'dir', 'svc'], f: [['app', 'dir', 'good', 'bind'], ['svc', 'app', 'good', 'certificate']], o: { mem: { c: ['bind', 'assertion', 'ID token', 'certificate'], hl: [0, 1, 2, 3] } }, note: 'directory → identity provider → applications', m: ['employee', 'OIDC', 'one account'],
      table: [['Error', 'Meaning'], ['PKIX path building failed', 'company CA is missing in the trust store'], ['AD error code 52e', 'wrong password'], ['login works with an empty password', 'unauthenticated bind'], ['SAML: audience', 'wrong entity ID'], ['SAML: not yet valid', 'clocks differ'], ['bad_certificate', 'client certificate expired or foreign CA']] },
  ],
  code: { title: 'JAVA', name: 'LdapLogin.java', note: 'LDAP login against an in-memory directory: groups as roles, empty password, injection attempts.', lib: 'Spring Security 7.2 with LDAP (UnboundID in-memory server)',
    src: `import java.util.*;
import com.unboundid.ldap.listener.*;
import com.unboundid.ldap.sdk.*;
import org.springframework.ldap.core.support.LdapContextSource;
import org.springframework.security.authentication.*;
import org.springframework.security.core.*;
import org.springframework.security.ldap.authentication.*;
import org.springframework.security.ldap.search.FilterBasedLdapUserSearch;
import org.springframework.security.ldap.userdetails.DefaultLdapAuthoritiesPopulator;

public class Main {
  static InMemoryDirectoryServer directory() throws Exception {
    var config = new InMemoryDirectoryServerConfig("dc=acme,dc=example");
    config.addAdditionalBindCredentials("cn=reader", "readerpw");
    config.setListenerConfigs(InMemoryListenerConfig.createLDAPConfig("default", 0));
    config.setAuthenticationRequiredOperationTypes(OperationType.SEARCH);       // no anonymous reading
    var s = new InMemoryDirectoryServer(config);
    s.add("dn: dc=acme,dc=example", "objectClass: domain", "dc: acme");
    s.add("dn: ou=people,dc=acme,dc=example", "objectClass: organizationalUnit", "ou: people");
    s.add("dn: ou=groups,dc=acme,dc=example", "objectClass: organizationalUnit", "ou: groups");
    for (String u : List.of("ana", "bob"))
      s.add("dn: uid=" + u + ",ou=people,dc=acme,dc=example", "objectClass: inetOrgPerson", "uid: " + u, "cn: " + u, "sn: X", "mail: " + u + "@acme.example", "userPassword: " + u + "pw");
    s.add("dn: cn=Developers,ou=groups,dc=acme,dc=example", "objectClass: groupOfNames", "cn: Developers", "member: uid=ana,ou=people,dc=acme,dc=example", "member: uid=bob,ou=people,dc=acme,dc=example");
    s.add("dn: cn=Admins,ou=groups,dc=acme,dc=example", "objectClass: groupOfNames", "cn: Admins", "member: uid=ana,ou=people,dc=acme,dc=example");
    s.startListening();
    return s;
  }
  public static void main(String[] args) throws Exception {
    var server = directory();
    try {
      var source = new LdapContextSource();
      source.setUrl("ldap://localhost:" + server.getListenPort());              // in production ldaps://
      source.setBase("dc=acme,dc=example");
      source.setUserDn("cn=reader"); source.setPassword("readerpw");            // the service account for searching
      source.afterPropertiesSet();

      var bind = new BindAuthenticator(source);                                 // 1. search the DN, 2. bind with the password
      bind.setUserSearch(new FilterBasedLdapUserSearch("ou=people", "(uid={0})", source));
      var groups = new DefaultLdapAuthoritiesPopulator(source, "ou=groups");    // 3. (member={0}) → ROLE_<CN>
      groups.setGroupSearchFilter("(member={0})");
      var manager = new ProviderManager(new LdapAuthenticationProvider(bind, groups));

      for (String[] l : new String[][] {{"ana", "anapw"}, {"bob", "bobpw"}, {"bob", "wrong"}, {"zoe", "x"}, {"ana", ""}, {"*", "anapw"}, {"ana)(uid=*", "anapw"}}) {
        try {
          Authentication a = manager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(l[0], l[1]));
          System.out.println(l[0] + "/" + l[1] + ": " + a.getAuthorities().stream().map(GrantedAuthority::getAuthority).filter(x -> x.startsWith("ROLE_")).sorted().toList()
              + " dn=" + ((org.springframework.security.ldap.userdetails.LdapUserDetails) a.getPrincipal()).getDn());
        } catch (AuthenticationException e) {
          System.out.println(l[0] + "/" + l[1] + ": " + e.getClass().getSimpleName() + ", " + e.getMessage());
        }
      }
    } finally { server.shutDown(true); }
  }
}`,
    out: `ana/anapw: [ROLE_ADMINS, ROLE_DEVELOPERS] dn=uid=ana,ou=people,dc=acme,dc=example
bob/bobpw: [ROLE_DEVELOPERS] dn=uid=bob,ou=people,dc=acme,dc=example
bob/wrong: BadCredentialsException, Bad credentials
zoe/x: BadCredentialsException, Bad credentials
ana/: BadCredentialsException, Empty Password
*/anapw: BadCredentialsException, Bad credentials
ana)(uid=*/anapw: BadCredentialsException, Bad credentials` },
  codes: [
    { title: 'JAVA', name: 'MutualTls.java', note: 'A small CA, a server that demands client certificates, and five clients.', lib: 'Bouncy Castle 1.87', local: 'real TLS sockets',
    src: `import java.io.IOException;
import java.math.BigInteger;
import java.net.*;
import java.net.http.*;
import java.security.*;
import java.security.cert.X509Certificate;
import java.util.*;
import javax.naming.ldap.*;
import javax.net.ssl.*;
import com.sun.net.httpserver.*;
import org.bouncycastle.asn1.x500.X500Name;
import org.bouncycastle.asn1.x509.*;
import org.bouncycastle.cert.jcajce.*;
import org.bouncycastle.operator.jcajce.JcaContentSignerBuilder;

record Identity(KeyPair keys, X509Certificate cert) { }

class Ca {                                                           // a tiny company CA: what Vault, cert-manager or a mesh does
  final Identity root;
  private int serial = 1;
  Ca(String name) throws Exception { KeyPair k = pair(); root = new Identity(k, sign(name, name, k.getPublic(), k.getPrivate(), 1, true)); }
  static KeyPair pair() throws Exception { var g = KeyPairGenerator.getInstance("EC"); g.initialize(256); return g.generateKeyPair(); }
  Identity issue(String subject, int days) throws Exception {
    KeyPair k = pair();
    return new Identity(k, sign(subject, root.cert().getSubjectX500Principal().getName(), k.getPublic(), root.keys().getPrivate(), days, false));
  }
  private X509Certificate sign(String subject, String issuer, PublicKey pub, PrivateKey by, int days, boolean ca) throws Exception {
    long now = System.currentTimeMillis(), day = 86_400_000L;
    var b = new JcaX509v3CertificateBuilder(new X500Name(issuer), BigInteger.valueOf(serial++), new Date(now - 10 * day), new Date(now + days * day), new X500Name(subject), pub);
    b.addExtension(Extension.basicConstraints, true, new BasicConstraints(ca));
    if (!ca) b.addExtension(Extension.subjectAlternativeName, false, new GeneralNames(new GeneralName(GeneralName.dNSName, "localhost")));
    return new JcaX509CertificateConverter().getCertificate(b.build(new JcaContentSignerBuilder("SHA256withECDSA").build(by)));
  }
}

public class Main {
  static SSLContext context(Identity me, X509Certificate trusted) throws Exception {
    KeyManager[] mine = null;
    if (me != null) {                                                // key store: who am I?
      KeyStore ks = KeyStore.getInstance("PKCS12"); ks.load(null, null);
      ks.setKeyEntry("me", me.keys().getPrivate(), new char[0], new java.security.cert.Certificate[] { me.cert() });
      var f = KeyManagerFactory.getInstance("PKIX"); f.init(ks, new char[0]); mine = f.getKeyManagers();
    }
    KeyStore ts = KeyStore.getInstance("PKCS12"); ts.load(null, null);   // trust store: whom do I believe?
    ts.setCertificateEntry("ca", trusted);
    var t = TrustManagerFactory.getInstance("PKIX"); t.init(ts);
    var c = SSLContext.getInstance("TLS"); c.init(mine, t.getTrustManagers(), null);
    return c;
  }
  static String cn(Principal p) {
    try { return new LdapName(p.getName()).getRdns().stream().filter(r -> r.getType().equalsIgnoreCase("CN")).findFirst().orElseThrow().getValue().toString(); }
    catch (javax.naming.InvalidNameException e) { throw new IllegalStateException(e); }
  }
  public static void main(String[] args) throws Exception {
    Ca company = new Ca("CN=Acme CA"), foreign = new Ca("CN=Other CA");
    HttpsServer s = HttpsServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
    s.setHttpsConfigurator(new HttpsConfigurator(context(company.issue("CN=stock", 1), company.root.cert())) {
      @Override public void configure(HttpsParameters p) { var q = getSSLContext().getDefaultSSLParameters(); q.setNeedClientAuth(true); p.setSSLParameters(q); }
    });
    Map<String, String> allowed = Map.of("orders", "read stock", "billing", "nothing");
    s.createContext("/", x -> {
      String who = cn(((HttpsExchange) x).getSSLSession().getPeerPrincipal());      // proven by the handshake
      byte[] out = (who + " may " + allowed.getOrDefault(who, "nothing (unknown)")).getBytes();
      x.sendResponseHeaders(200, out.length); x.getResponseBody().write(out); x.close();
    });
    s.start();
    var clients = new LinkedHashMap<String, Identity>();
    clients.put("orders, company CA", company.issue("CN=orders,O=Acme", 1));
    clients.put("unknown service, company CA", company.issue("CN=intern-tool", 1));
    clients.put("orders, foreign CA", foreign.issue("CN=orders,O=Acme", 1));
    clients.put("orders, expired", company.issue("CN=orders,O=Acme", -1));
    clients.put("no certificate", null);
    for (var e : clients.entrySet()) {
      String result;
      try {
        var http = HttpClient.newBuilder().sslContext(context(e.getValue(), company.root.cert())).version(HttpClient.Version.HTTP_1_1).build();
        result = http.send(HttpRequest.newBuilder(URI.create("https://localhost:" + s.getAddress().getPort() + "/")).build(), HttpResponse.BodyHandlers.ofString()).body();
      } catch (IOException x) { result = "TLS connection refused"; }
      System.out.println(e.getKey() + ": " + result);
    }
    s.stop(0);
  }
}`,
    out: `orders, company CA: orders may read stock
unknown service, company CA: intern-tool may nothing (unknown)
orders, foreign CA: TLS connection refused
orders, expired: TLS connection refused
no certificate: TLS connection refused` },
    { title: 'JAVA', name: 'SamlCheck.java', note: 'Signing and checking a SAML assertion with the JDK, including signature wrapping.', local: 'XML signatures',
    src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;
import javax.xml.XMLConstants;
import javax.xml.crypto.dom.DOMStructure;
import javax.xml.crypto.dsig.*;
import javax.xml.crypto.dsig.dom.*;
import javax.xml.crypto.dsig.spec.*;
import javax.xml.parsers.DocumentBuilderFactory;
import javax.xml.transform.TransformerFactory;
import javax.xml.transform.dom.DOMSource;
import javax.xml.transform.stream.StreamResult;
import org.w3c.dom.*;

public class Main {
  static final String NS = "urn:oasis:names:tc:SAML:2.0:assertion";
  static final Instant NOW = Instant.parse("2026-06-01T10:00:00Z");
  static KeyPair idp;

  static Document parse(String xml) throws Exception {
    var f = DocumentBuilderFactory.newInstance();
    f.setNamespaceAware(true);
    f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);          // no XXE
    f.setFeature(XMLConstants.FEATURE_SECURE_PROCESSING, true);
    return f.newDocumentBuilder().parse(new ByteArrayInputStream(xml.getBytes(StandardCharsets.UTF_8)));
  }
  static String text(Node n) throws Exception {
    var w = new StringWriter(); var t = TransformerFactory.newInstance().newTransformer();
    t.setOutputProperty("omit-xml-declaration", "yes");
    t.transform(new DOMSource(n), new StreamResult(w));
    return w.toString();
  }

  static String assertion(String id, String user, String audience) {
    return "<a:Assertion xmlns:a=\\"" + NS + "\\" ID=\\"" + id + "\\"><a:Issuer>https://idp.example</a:Issuer><a:Subject><a:NameID>" + user + "</a:NameID></a:Subject>"
        + "<a:Conditions NotBefore=\\"2026-06-01T09:59:00Z\\" NotOnOrAfter=\\"2026-06-01T10:05:00Z\\"><a:AudienceRestriction><a:Audience>" + audience + "</a:Audience></a:AudienceRestriction></a:Conditions></a:Assertion>";
  }
  static String sign(String xml, String id) throws Exception {       // what the identity provider does
    Document d = parse(xml);
    d.getDocumentElement().setIdAttribute("ID", true);
    var f = XMLSignatureFactory.getInstance("DOM");
    var ref = f.newReference("#" + id, f.newDigestMethod(DigestMethod.SHA256, null), List.of(f.newTransform(Transform.ENVELOPED, (TransformParameterSpec) null)), null, null);
    var info = f.newSignedInfo(f.newCanonicalizationMethod(CanonicalizationMethod.EXCLUSIVE, (C14NMethodParameterSpec) null), f.newSignatureMethod("http://www.w3.org/2001/04/xmldsig-more#rsa-sha256", null), List.of(ref));
    f.newXMLSignature(info, null).sign(new DOMSignContext(idp.getPrivate(), d.getDocumentElement()));
    return text(d.getDocumentElement());
  }
  static String one(Element e, String name) { return e.getElementsByTagNameNS(NS, name).item(0).getTextContent(); }

  static String login(String xml, boolean careful) throws Exception {  // what the service provider does
    Document d = parse(xml);
    NodeList all = d.getElementsByTagNameNS(NS, "Assertion"), sigs = d.getElementsByTagNameNS(XMLSignature.XMLNS, "Signature");
    if (sigs.getLength() == 0) return "rejected: not signed";
    for (int i = 0; i < all.getLength(); i++) ((Element) all.item(i)).setIdAttribute("ID", true);
    var sig = XMLSignatureFactory.getInstance("DOM").unmarshalXMLSignature(new DOMStructure(sigs.item(0)));
    if (!sig.validate(new DOMValidateContext(idp.getPublic(), sigs.item(0)))) return "rejected: signature";
    Element used = (Element) all.item(0);                            // careless: take the first assertion in the document
    if (careful) {                                                   // careful: only the element that was really signed
      String id = ((Reference) sig.getSignedInfo().getReferences().get(0)).getURI().substring(1);
      used = d.getElementById(id);
      if (used != sigs.item(0).getParentNode() || all.getLength() != 1) return "rejected: signature wrapping";
    }
    Element c = (Element) used.getElementsByTagNameNS(NS, "Conditions").item(0);
    if (NOW.isBefore(Instant.parse(c.getAttribute("NotBefore"))) || !NOW.isBefore(Instant.parse(c.getAttribute("NotOnOrAfter")))) return "rejected: time";
    if (careful && !one(used, "Audience").equals("https://shop.example")) return "rejected: audience";
    return "logged in as " + one(used, "NameID");
  }
  public static void main(String[] args) throws Exception {
    var g = KeyPairGenerator.getInstance("RSA"); g.initialize(2048); idp = g.generateKeyPair();
    String good = sign(assertion("A1", "ana", "https://shop.example"), "A1");
    System.out.println("signed:            " + login(good, true));
    System.out.println("name changed:      " + login(good.replace(">ana<", ">root<"), true));
    System.out.println("no signature:      " + login(assertion("A1", "root", "https://shop.example"), true));
    System.out.println("for another app:   " + login(sign(assertion("A2", "ana", "https://wiki.example"), "A2"), true));
    // The signed part stays untouched; a forged assertion is put in front of it
    String wrapped = "<Response>" + assertion("X", "root", "https://shop.example") + good + "</Response>";
    System.out.println("wrapped, careless: " + login(wrapped, false));
    System.out.println("wrapped, careful:  " + login(wrapped, true));
  }
}`,
    out: `signed:            logged in as ana
name changed:      rejected: signature
no signature:      rejected: not signed
for another app:   rejected: audience
wrapped, careless: logged in as root
wrapped, careful:  rejected: signature wrapping` },
  ],
  quiz: [
    ['How does a bind login check the password?', ['The application loads the hash and compares', 'The application logs in to the directory with DN and password', 'The directory sends the password', 'With a token'], 1, 'The hash never leaves the directory.'],
    ['What is signature wrapping in SAML?', ['A forged assertion is put next to the genuine signed one', 'A double encryption', 'An expired certificate', 'A compressed assertion'], 0, 'Only the element that was signed may be used.'],
    ['A client has a valid certificate of the company CA. What follows?', ['It may do everything', 'It is an administrator', 'It needs no TLS', 'Its identity is proven, its rights are not'], 3, 'mTLS is authentication; authorization is a separate step.'],
  ],
  cheat: ['LDAP: search DN → bind → groups; ldaps + timeouts.', 'Empty password = unauthenticated bind: refuse.', 'Filters with {0} or LdapQueryBuilder, never with +.', 'AD: bind with user@domain, groups in memberOf, codes 52e/532/533/775.', 'SAML: signed assertion by POST; check time, audience, signed element.', 'mTLS: key store = me, trust store = whom I trust.', 'server.ssl.client-auth=need + http.x509().', 'New projects: OIDC; SAML through a broker.'],
}),
'mfa-passkeys': lesson({
min: 24,
  learn: ['Explain which attacks a second factor stops and which it does not', 'Calculate a TOTP code and check it safely', 'Build a login with password and one-time token in Spring Security 7', 'Explain passkeys: key pair, challenge, origin', 'Switch on WebAuthn in Spring and know its endpoints', 'Plan recovery, step-up and the introduction for real users'],
  met: ['Factor', 'Check', 'Result'],
  boxes: [['usr', 'User', 'user', 'password, phone, finger'], ['br', 'Browser', 'globe', 'knows the real origin'], ['app', 'Your application', 'shield', 'Spring Security'], ['st', 'Stored', 'db', 'hash, secret, public key']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'FACTORS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The password was right, but it was not Ana',
      p: ['Ana used the same password in a small forum. The forum was hacked, the list was sold, and a program tries out each pair at a thousand other sites. This is called **credential stuffing**. At your site the password is correct, bcrypt says yes, the rate limit sees only one attempt. Nothing in your code is wrong, and yet a stranger is in Ana’s account.',
        'Passwords have a fundamental weakness: they are a secret that has to be **told** in order to be used. Whoever hears it once can repeat it. This lesson shows three answers, from good to best: a code from an app (**TOTP**), a **one-time token** by e-mail, and **passkeys**, where nothing that could be stolen leaves the device.'],
      c: ['key', 'A password proves only that somebody knows the password.'], on: ['usr', 'app'], bad: ['usr'], f: [['usr', 'app', 'bad', 'right password, wrong person']], o: { mem: { c: ['password reused', 'phishing', 'credential stuffing'], hl: [0, 1, 2] } }, note: 'POST /login  username=ana&password=Summer2024!   → 302 /account', m: ['password', 'correct', 'stranger logged in'] },
    { tag: 'THEORY', n: 'Factors', h: 'Something you know, have, or are',
      p: ['There are three kinds of proof. **Knowledge**: password, PIN. **Possession**: phone, security key, bank card. **Inherence**: fingerprint, face. *Multi-factor* means proofs from **different** kinds. Password plus security question is not that, as both are knowledge; an attacker who gets one gets the other in the same way.',
        'Not every second factor is equally good. SMS can be redirected by taking over the phone number (SIM swapping). TOTP is better but can be typed into a false page, which passes it on within 30 seconds. Push confirmations are approved by tired users at three in the morning. Only passkeys and security keys are **phishing-resistant**, since the browser takes part in the check.'],
      c: ['key', 'Two factors = two different kinds. Phishing-resistant are only passkeys and security keys.'], on: ['usr'], o: { mem: { c: ['know', 'have', 'are'], hl: [0, 1] } }, note: 'password + security question = 1 factor · password + phone = 2 factors', m: ['password + phone', '2 kinds', 'MFA'],
      table: [['Second factor', 'Stolen password', 'Phishing page', 'Remark'], ['SMS', 'stops', 'does not stop', 'SIM swapping, costs'], ['e-mail token', 'stops', 'partly', 'as secure as the mailbox'], ['TOTP app', 'stops', 'does not stop', 'offline, free'], ['push', 'stops', 'partly', 'show a number to compare'], ['passkey', 'stops', 'stops', 'needs no password either']] },
    { tag: 'CONCEPT', n: 'TOTP', h: 'Two clocks and one common secret',
      p: ['How does the app know the same six digits as the server, without internet? At the setup both received the same **secret**, by QR code. Each divides the current time by 30 seconds and calculates HMAC-SHA1 of this number with the secret. From the 20 bytes four are chosen, and the last six decimal digits are the code. The first program does it in ten lines and reproduces the test values of RFC 6238.',
        'The QR code is only a text: `otpauth://totp/Shop:ana?secret=…&issuer=Shop`. The secret is in Base32 there. Unlike a password the server needs it in **plain form** to calculate, so it cannot be hashed. It must be encrypted in the database, with a key that is not in the same database.'],
      c: ['key', 'code = HMAC(secret, time ÷ 30) → 6 digits. Same secret, same time, same code.'], on: ['usr', 'app', 'st'], f: [['usr', 'app', 'good', '295165'], ['app', 'st', 'good', 'secret']], o: { mem: { c: ['secret (Base32)', 'step = seconds / 30', '6 digits'], hl: [1] } }, note: 'otpauth://totp/Shop:ana?secret=GEZDGNBV…&issuer=Shop', m: ['time ÷ 30', 'HMAC-SHA1', '295165'] },
    { tag: 'PROBLEM', n: 'Checking TOTP', h: 'Three details that tutorials leave out',
      p: ['**Tolerance**: the phone’s clock is 20 seconds fast. Therefore one step before and after is accepted, but no more; each further step makes guessing easier. **Replay**: within these 90 seconds a code read over the shoulder could be used again. The program remembers the last step used and says `already used`.',
        '**Attempts**: six digits are a million possibilities, and three are valid at a time. With 100 attempts per second somebody is in after less than an hour. So lock after five wrong attempts, as in the last line of the output: even the right code is then `blocked`. Compare with `MessageDigest.isEqual`, and activate the factor only after the user has entered a first correct code.'],
      c: ['warn', 'Without a limit on attempts, six digits are not a second factor.'], on: ['app', 'st'], bad: ['usr'], f: [['usr', 'app', 'bad', '000000 000001 …']], o: { mem: { c: ['±1 step', 'last step used', '5 attempts'], hl: [2] } }, note: 'for (long s = now - 1; s <= now + 1; s++) if (matches(s) && s > lastStep) …', m: ['same code', 'step ≤ lastStep', 'already used'] },
    { tag: 'CONCEPT', n: 'One-time token', h: 'A link by e-mail instead of a code',
      p: ['A **one-time token** (OTT, also “magic link”) is a long random value sent to an address that belongs to the user. Whoever opens the link has the mailbox. Spring Security brings it along: `oneTimeTokenLogin` creates the token, stores it, and checks it at `/login/ott`. Sending is your job; for that you supply a `OneTimeTokenGenerationSuccessHandler`.',
        'As the sole factor it is a login without a password: convenient, as secure as the mailbox. As a second factor it is a modest but simple start. The tokens live for five minutes and are valid once; with several instances you need the `JdbcOneTimeTokenService`. Mail scanners in companies open links in advance: so the link must lead to a page with a **button**, and only the `POST` uses up the token. Spring’s standard page does so.'],
      c: ['tip', 'The link only opens a page. The button logs in.'], on: ['app', 'usr'], f: [['app', 'usr', 'good', 'mail with link']], o: { mem: { c: ['random', '5 minutes', 'once', 'POST'], hl: [2] } }, note: 'http.oneTimeTokenLogin(o -> o.tokenGenerationSuccessHandler(mailer))', m: ['/ott/generate', 'mail', '/login/ott'] },
    { tag: 'CODE', n: 'MFA in Spring', h: 'One annotation, two factors',
      p: ['Before version 7 a second factor in Spring meant a self-made filter and half-logged-in sessions. Now each login method leaves a **factor authority**: `FACTOR_PASSWORD`, `FACTOR_OTT`, `FACTOR_WEBAUTHN`. With `@EnableMultiFactorAuthentication(authorities = {…})` each rule in the application additionally demands the listed factors. `authenticated()` then means: authenticated **and** both factors present.',
        'Follow the output. After the password `/account` is still refused, and Spring redirects to `/login?factor.type=ott&factor.reason=missing`: the login page knows which factor is missing. After the token the same request delivers `ana [FACTOR_OTT, FACTOR_PASSWORD]`. The second login does not replace the first; the authorities are **merged**.'],
      v: 'Security 7', c: ['key', 'Each login method gives a FACTOR_ authority. A rule demands several.'], on: ['usr', 'app'], f: [['usr', 'app', 'good', 'password'], ['usr', 'app', 'good', 'token']], o: { mem: { c: ['FACTOR_PASSWORD', 'FACTOR_OTT'], hl: [0, 1] } }, note: '@EnableMultiFactorAuthentication(authorities = {PASSWORD_AUTHORITY, OTT_AUTHORITY})', m: ['one factor', '302 /login?factor.type=ott', 'second factor'] },
    { tag: 'CASE', n: 'Reading the output', h: '“mails sent: 2” is a finding',
      p: ['The program requests a token for `ana` and one for `nobody`. The answer is the same in both cases, `302 to /login/ott`. That is good: nobody can find out which accounts exist. But the counter says `mails sent: 2`. Spring creates a token **also for unknown names**, and your handler decides what happens. If the name is an e-mail address, you would send mails to strangers.',
        'So look up the user in the handler, send only if they exist, and answer the same either way. Do the sending asynchronously, otherwise the response time betrays the difference. Limit requests per account and per IP address; otherwise someone fills Ana’s mailbox. And the token never goes into the response or the log.'],
      c: ['warn', 'Same answer for everybody, but a mail only for existing users.'], on: ['app', 'st'], bad: ['app'], f: [['app', 'usr', 'bad', 'mail to a stranger']], o: { mem: { c: ['ana → mail', 'nobody → no mail', 'same answer'], hl: [1] } }, note: 'users.findByName(token.getUsername()).ifPresent(u -> mailer.sendLater(u.email(), token))', m: ['nobody', 'same answer', 'no mail'] },
    { tag: 'THEORY', n: 'Passkeys', h: 'The server no longer holds a secret',
      p: ['A passkey is a **key pair** for exactly one site. The private key stays in the phone, laptop or security key; the server receives the public one. At the login the server sends a random **challenge**, the device asks for fingerprint or PIN and signs. The server checks the signature. The standard is called **WebAuthn**, the family FIDO2.',
        'What does an attacker gain by stealing your user table? Public keys, which are useless. What by a phishing page? Nothing, as you see in the third program: the **browser** enters the real origin and refuses a key for a foreign domain: `may not use shop.example`. Ana cannot make a mistake here, even if she wants to. And there are two factors at once: possession of the device and fingerprint or PIN.'],
      c: ['key', 'Private key on the device, public key on the server, origin entered by the browser.'], on: ['usr', 'br', 'app', 'st'], f: [['app', 'br', 'good', 'challenge'], ['br', 'app', 'good', 'signature']], o: { mem: { c: ['private: device', 'public: server', 'origin: browser'], hl: [2] } }, note: 'phishing page: browser: https://shop-example.evil may not use shop.example', m: ['challenge', 'sign', 'verify'] },
    { tag: 'CONCEPT', n: 'What is checked', h: 'Six checks behind one click',
      p: ['The program shows them in order. The **challenge** must be the one just issued and is valid once: a replayed answer fails. The **origin** must be yours. The hash of the **rpId**, the domain, must match. The flag **user verified** says whether a PIN or fingerprint was requested. The **signature** covers everything, so a changed counter fails with `refused: signature`.',
        'The **counter** should reveal copied keys: if it goes backwards, somebody has a clone. For passkeys that are synchronised via iCloud or Google it is always 0, therefore libraries treat 0 as “not used”. The rpId may be a parent domain: with `shop.example` the key also applies at `login.shop.example`. Choose it carefully; if you change it, all passkeys are lost.'],
      c: ['warn', 'Never change the rpId. All registered passkeys depend on it.'], on: ['br', 'app'], f: [['br', 'app', 'good', 'clientData + authData + signature']], o: { mem: { c: ['challenge', 'origin', 'rpId', 'verified', 'signature', 'counter'], hl: [0, 1, 4] } }, note: 'signature over authData || SHA-256(clientData)', m: ['replay', 'challenge used', 'refused'] },
    { tag: 'CODE', n: 'WebAuthn in Spring', h: 'http.webAuthn, and the login page has a button',
      p: ['`webAuthn(w -> w.rpName("Shop").rpId("shop.example").allowedOrigins("https://shop.example"))` and the dependency `spring-security-webauthn`: more is not needed for a start. The standard login page gets a passkey button, and at `/webauthn/register` a logged-in user can register a key. The fourth program asks the endpoints for their options.',
        'You can see there: registering needs a login (`400` without one), `residentKey required` means the device stores the user name as well, so that nobody has to type it; and `allowed credentials 0` means “show me any passkey for this site”. The numbers `-8, -7, -257` are Ed25519, ECDSA and RSA. By default the keys are in memory: for production use the JDBC repositories for users and credentials.'],
      v: 'Security 6.4+', c: ['tip', 'Production: JdbcUserCredentialRepository and JdbcPublicKeyCredentialUserEntityRepository.'], on: ['br', 'app', 'st'], f: [['br', 'app', 'good', '/webauthn/register'], ['app', 'st', 'good', 'public key']], o: { mem: { c: ['rpName', 'rpId', 'allowedOrigins'], hl: [1] } }, note: 'POST /webauthn/authenticate/options → {"challenge":"…","rpId":"shop.example",…}', m: ['options', 'navigator.credentials.get', '/login/webauthn'] },
    { tag: 'PROBLEM', n: 'Recovery', h: 'The phone is in the lake',
      p: ['The strongest login is only as strong as the path for people who have lost it. If the support team switches off the second factor after a friendly call, attackers call the support team. If a mail is enough to reset everything, then the mailbox is the only factor. More than one large company has been broken into precisely this way.',
        'Proven: offer **several** passkeys or devices from the start, and ten **recovery codes** to print out, stored as hashes, each valid once. For the rest a slow path: identity check, waiting period of a day or two, notification on all known channels. Every change to factors triggers a mail: “A new passkey was added”. And adding a factor demands a fresh login.'],
      c: ['warn', 'Attackers do not break the lock, they use the recovery path.'], on: ['usr', 'app', 'st'], bad: ['usr'], f: [['usr', 'app', 'bad', 'phone lost']], o: { mem: { c: ['2nd passkey', '10 recovery codes', 'waiting period', 'notification'], hl: [0, 1] } }, note: 'recovery code: 4F7K-9QXM → store only the hash, delete it after use', m: ['phone lost', 'recovery code', 'new device'] },
    { tag: 'SOLUTION', n: 'Step-up', h: 'Not always both factors, but at the right moment',
      p: ['Nobody wants to enter a code to read the news. **Step-up authentication** demands more only for sensitive actions: change the password, pay, export data. Because factors are authorities with a **time of issue**, Spring can demand “password within the last 5 minutes” for one path. If that is missing, the user is sent to the login and then returned.',
        'In the rules you use an `AuthorizationManagerFactory` with required factors for just these paths, instead of the global annotation. For administrators the second factor is always required. The question “Trust this device for 30 days?” is a compromise: a signed cookie replaces the second factor on this device. Do not offer it to administrators.'],
      c: ['tip', 'Reading: one factor. Changing money, password or rights: fresh second factor.'], on: ['usr', 'app'], f: [['usr', 'app', 'good', 'fresh factor']], o: { mem: { c: ['/news: —', '/account: password', '/pay: + factor < 5 min'], hl: [2] } }, note: '.requestMatchers("/pay/**").access(freshSecondFactor)', m: ['/pay', 'factor 40 min old', 'log in again'] },
    { tag: 'TRADE-OFF', n: 'What to offer?', h: 'Strong enough and still usable',
      p: ['For a shop with private customers: password plus offer of a passkey, TOTP for those who want it, one-time token by mail for the rest. For employees: passkeys or security keys as a duty. For administrators: only phishing-resistant methods. SMS only as a last resort. If you use an identity provider, all of this is **its** task, and you merely demand the level (`acr`).',
        'Introduce it gradually: first voluntarily with a hint after the login, then for administrators as a duty, then for all. Measure how many people fail and how many support requests arise. A second factor that a tenth of the users cannot cope with is switched off again, and then you have none.'],
      c: ['key', 'Passkeys first, TOTP as the alternative, SMS last.'], on: ['usr', 'app'], o: { mem: { c: ['passkey', 'TOTP', 'mail token', 'SMS'], hl: [0] } }, note: 'administrators: passkey required · customers: offered', m: ['customers', 'offer', 'more each month'],
      table: [['Group', 'Login'], ['customers', 'password or passkey, TOTP optional'], ['employees', 'identity provider with passkey'], ['administrators', 'security key, no exception'], ['machines', 'no MFA: mTLS or client_credentials']] },
    { tag: 'RECAP', n: 'Rules', h: 'Stronger logins on one page',
      p: ['TOTP is HMAC over the time with a common secret: accept one step of tolerance, each code once, few attempts, encrypt the secret. One-time tokens: random, short, single-use, no hint about unknown users. Passkeys: the private key never leaves the device, the browser binds the signature to the origin, the server stores only public keys.',
        'In Spring Security 7 each method leaves a `FACTOR_` authority, and `@EnableMultiFactorAuthentication` demands several. In an interview explain first **which attack** a method stops, then how it works. The most convincing sentence is about the recovery path, since beginners always forget it.'],
      c: ['key', 'Password: a secret told. TOTP: a secret shared. Passkey: a secret never shown.'], on: ['usr', 'br', 'app', 'st'], f: [['usr', 'br', 'good', 'fingerprint'], ['br', 'app', 'good', 'signature'], ['app', 'st', 'good', 'public key']], o: { mem: { c: ['FACTOR_PASSWORD', 'FACTOR_OTT', 'FACTOR_WEBAUTHN'], hl: [2] } }, note: 'stolen table: password hashes → crackable · TOTP secrets → usable · public keys → worthless', m: ['login', 'passkey', 'phishing-resistant'],
      table: [['Error', 'Consequence'], ['no limit on attempts', 'six digits are guessed'], ['TOTP secret unencrypted', 'stolen table = all second factors'], ['token in the response or log', 'login without mailbox'], ['only one passkey, no recovery', 'locked-out users'], ['rpId changed', 'all passkeys lost']] },
  ],
  code: { title: 'JAVA', name: 'TwoFactors.java', note: 'Password and one-time token with Spring Security 7: the second factor is demanded by one annotation.', lib: 'Spring Security 7.2 (Spring Boot 4.2)',
    src: `package shop;

import java.util.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authorization.EnableMultiFactorAuthentication;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.FactorGrantedAuthority;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.ott.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
@EnableMultiFactorAuthentication(authorities = {FactorGrantedAuthority.PASSWORD_AUTHORITY, FactorGrantedAuthority.OTT_AUTHORITY})
class App {
  static final Deque<String> MAILBOX = new ArrayDeque<>();           // stands for the e-mail service

  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    var sent = new RedirectOneTimeTokenGenerationSuccessHandler("/login/ott");
    return http
        .authorizeHttpRequests(a -> a.anyRequest().authenticated())  // means now: authenticated AND both factors
        .formLogin(Customizer.withDefaults())
        .oneTimeTokenLogin(o -> o.tokenGenerationSuccessHandler((req, res, token) -> {
          MAILBOX.push(token.getTokenValue());                       // never put the token into the response
          sent.handle(req, res, token);
        }))
        .build();
  }
}

@RestController
class Account {
  @GetMapping("/account") String account(Authentication a) { return a.getName() + " " + a.getAuthorities().stream().map(GrantedAuthority::getAuthority).sorted().toList(); }
}

public class Main {
  static MockMvc mvc;
  static final MockHttpSession[] SESSION = { new MockHttpSession() };

  static void go(String label, MockHttpServletRequestBuilder r) throws Exception {
    var result = mvc.perform(r.session(SESSION[0]).accept("text/html").with(csrf())).andReturn();
    var res = result.getResponse();
    System.out.println(label + ": " + res.getStatus() + " " + (res.getRedirectedUrl() != null ? "to " + res.getRedirectedUrl() : res.getContentAsString()));
  }
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      go("account, nobody logged in", get("/account"));
      go("password", post("/login").param("username", "ana").param("password", "pw"));
      go("account, one factor", get("/account"));
      go("request a token", post("/ott/generate").param("username", "ana"));
      go("request for an unknown user", post("/ott/generate").param("username", "nobody"));
      System.out.println("mails sent: " + App.MAILBOX.size());
      String token = App.MAILBOX.peekLast();
      go("wrong token", post("/login/ott").param("token", "guess"));
      go("token from the mail", post("/login/ott").param("token", token));
      go("account, two factors", get("/account"));
      go("token a second time", post("/login/ott").param("token", token));
    }
  }
}`,
    out: `account, nobody logged in: 302 to /login
password: 302 to http://localhost/account?continue
account, one factor: 302 to /login?factor.type=ott&factor.reason=missing
request a token: 302 to /login/ott
request for an unknown user: 302 to /login/ott
mails sent: 2
wrong token: 302 to /login?error
token from the mail: 302 to http://localhost/account?continue
account, two factors: 200 ana [FACTOR_OTT, FACTOR_PASSWORD]
token a second time: 302 to /login?error` },
  codes: [
    { title: 'JAVA', name: 'Totp.java', note: 'RFC 6238 in plain Java: calculating a code and checking it with tolerance, replay protection and a limit.',
    src: `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

class Totp {                                                         // RFC 6238: what an authenticator app calculates
  static String code(byte[] secret, long step, int digits) {
    try {
      Mac mac = Mac.getInstance("HmacSHA1");
      mac.init(new SecretKeySpec(secret, "HmacSHA1"));
      byte[] h = mac.doFinal(ByteBuffer.allocate(8).putLong(step).array());
      int at = h[h.length - 1] & 0xf;                                // the last 4 bits choose the place
      int number = ByteBuffer.wrap(h, at, 4).getInt() & 0x7fffffff;
      return String.format("%0" + digits + "d", number % (int) Math.pow(10, digits));
    } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  static String base32(byte[] b) {                                   // the form in the QR code
    String abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; var out = new StringBuilder(); int bits = 0, value = 0;
    for (byte x : b) { value = value << 8 | x & 0xff; bits += 8; while (bits >= 5) { out.append(abc.charAt(value >> bits - 5 & 31)); bits -= 5; } }
    if (bits > 0) out.append(abc.charAt(value << 5 - bits & 31));
    return out.toString();
  }
}

class SecondFactor {
  private final byte[] secret; private long lastStep = -1; private int failures;
  SecondFactor(byte[] secret) { this.secret = secret; }
  String check(String code, long seconds) {
    if (failures >= 5) return "blocked";                             // 6 digits are quickly guessed without a limit
    long now = seconds / 30;
    for (long s = now - 1; s <= now + 1; s++)                        // one step of tolerance for wrong clocks
      if (MessageDigest.isEqual(Totp.code(secret, s, 6).getBytes(), code.getBytes())) {
        if (s <= lastStep) return "already used";
        lastStep = s; failures = 0;
        return "ok";
      }
    failures++;
    return "wrong";
  }
}

public class Main {
  public static void main(String[] args) {
    byte[] secret = "12345678901234567890".getBytes(StandardCharsets.US_ASCII);   // test secret of the RFC
    System.out.println("otpauth://totp/Shop:ana?secret=" + Totp.base32(secret) + "&issuer=Shop");
    for (long t : new long[] {59, 1111111109, 1234567890}) System.out.println("t=" + t + " -> " + Totp.code(secret, t / 30, 8));

    var ana = new SecondFactor(secret);
    String code = Totp.code(secret, 3000 / 30, 6);
    System.out.println("code " + code + ": " + ana.check(code, 3000));
    System.out.println("same code again: " + ana.check(code, 3010));
    String next = Totp.code(secret, 3030 / 30, 6);
    System.out.println("phone 20 s fast: " + ana.check(next, 3015));
    System.out.println("90 s old: " + ana.check(Totp.code(secret, 3060 / 30, 6), 3150));
    for (int i = 0; i < 4; i++) ana.check("000000", 3150);
    System.out.println("right code after 5 failures: " + ana.check(Totp.code(secret, 3150 / 30, 6), 3150));
  }
}`,
    out: `otpauth://totp/Shop:ana?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=Shop
t=59 -> 94287082
t=1111111109 -> 07081804
t=1234567890 -> 89005924
code 295165: ok
same code again: already used
phone 20 s fast: ok
90 s old: wrong
right code after 5 failures: blocked` },
    { title: 'JAVA', name: 'Passkey.java', note: 'What happens in a passkey login: challenge, origin, signature, counter.', noviz: true,
    src: `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.spec.ECGenParameterSpec;
import java.util.*;

class Util {
  static byte[] sha256(byte[] b) { try { return MessageDigest.getInstance("SHA-256").digest(b); } catch (GeneralSecurityException e) { throw new IllegalStateException(e); } }
  static byte[] bytes(String s) { return s.getBytes(StandardCharsets.UTF_8); }
  static byte[] join(byte[] a, byte[] b) { return ByteBuffer.allocate(a.length + b.length).put(a).put(b).array(); }
}
record Answer(String clientData, byte[] authData, byte[] signature) { }

class Authenticator {                                                // phone, laptop or security key
  private final Map<String, KeyPair> keys = new HashMap<>();         // one key pair per site; the private key stays here
  private int counter;
  PublicKey register(String rpId) throws Exception {
    var g = KeyPairGenerator.getInstance("EC"); g.initialize(new ECGenParameterSpec("secp256r1"));
    keys.put(rpId, g.generateKeyPair());
    return keys.get(rpId).getPublic();
  }
  // The BROWSER fills in the origin and checks that rpId belongs to it. The page cannot lie about this.
  Answer login(String origin, String rpId, String challenge, boolean userVerified) throws Exception {
    if (!("https://" + rpId).equals(origin) && !origin.endsWith("." + rpId)) throw new SecurityException("browser: " + origin + " may not use " + rpId);
    KeyPair k = keys.get(rpId);
    if (k == null) throw new SecurityException("no passkey for " + rpId);
    String client = "{\\"type\\":\\"webauthn.get\\",\\"challenge\\":\\"" + challenge + "\\",\\"origin\\":\\"" + origin + "\\"}";
    byte flags = (byte) (userVerified ? 0b101 : 0b001);              // bit 0: present, bit 2: PIN or fingerprint
    byte[] auth = ByteBuffer.allocate(37).put(Util.sha256(Util.bytes(rpId))).put(flags).putInt(++counter).array();
    Signature s = Signature.getInstance("SHA256withECDSA"); s.initSign(k.getPrivate());
    s.update(Util.join(auth, Util.sha256(Util.bytes(client))));
    return new Answer(client, auth, s.sign());
  }
}

class RelyingParty {                                                 // your server: it stores only the public key
  final String rpId, origin; PublicKey key; private int lastCounter; private String challenge;
  RelyingParty(String rpId) { this.rpId = rpId; origin = "https://" + rpId; }
  String challenge() { byte[] b = new byte[16]; new SecureRandom().nextBytes(b); return challenge = Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
  String verify(Answer a) throws Exception {
    String expected = challenge; challenge = null;                   // valid once
    if (expected == null || !a.clientData().contains("\\"challenge\\":\\"" + expected + "\\"")) return "refused: challenge";
    if (!a.clientData().contains("\\"origin\\":\\"" + origin + "\\"")) return "refused: origin";
    var auth = ByteBuffer.wrap(a.authData());
    byte[] hash = new byte[32]; auth.get(hash);
    if (!MessageDigest.isEqual(hash, Util.sha256(Util.bytes(rpId)))) return "refused: rpId";
    if ((auth.get() & 0b100) == 0) return "refused: user not verified";
    int n = auth.getInt();
    Signature s = Signature.getInstance("SHA256withECDSA"); s.initVerify(key);
    s.update(Util.join(a.authData(), Util.sha256(Util.bytes(a.clientData()))));
    if (!s.verify(a.signature())) return "refused: signature";
    if (n <= lastCounter) return "refused: counter, copied key?";
    lastCounter = n;
    return "logged in";
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    var phone = new Authenticator(); var shop = new RelyingParty("shop.example");
    shop.key = phone.register("shop.example");
    System.out.println("server stores a " + shop.key.getAlgorithm() + " public key, no secret");

    Answer a = phone.login("https://shop.example", "shop.example", shop.challenge(), true);
    System.out.println("login:            " + shop.verify(a));
    System.out.println("replay:           " + shop.verify(a));
    shop.challenge();
    System.out.println("old answer:       " + shop.verify(a));
    System.out.println("no fingerprint:   " + shop.verify(phone.login("https://shop.example", "shop.example", shop.challenge(), false)));
    try { phone.login("https://shop-example.evil", "shop.example", shop.challenge(), true); }
    catch (SecurityException e) { System.out.println("phishing page:    " + e.getMessage()); }
    Answer b = phone.login("https://shop.example", "shop.example", shop.challenge(), true);
    b.authData()[36] = 99;
    System.out.println("changed counter:  " + shop.verify(b));
  }
}`,
    out: `server stores a EC public key, no secret
login:            logged in
replay:           refused: challenge
old answer:       refused: challenge
no fingerprint:   refused: user not verified
phishing page:    browser: https://shop-example.evil may not use shop.example
changed counter:  refused: signature` },
    { title: 'JAVA', name: 'WebAuthnOptions.java', note: 'http.webAuthn: which options the endpoints deliver.', lib: 'Spring Security 7.2 with WebAuthn (Spring Boot 4.2)',
    src: `package shop;

import java.util.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated())
        .formLogin(Customizer.withDefaults())
        .webAuthn(w -> w.rpName("Shop").rpId("shop.example").allowedOrigins("https://shop.example"))
        .build();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      var json = new JsonMapper();
      JsonNode login = json.readTree(mvc.perform(post("/webauthn/authenticate/options").with(csrf())).andReturn().getResponse().getContentAsString());
      System.out.println("login options: " + new TreeSet<>(login.propertyNames()));
      System.out.println("  rpId " + login.get("rpId").asString() + ", userVerification " + login.get("userVerification").asString() + ", allowed credentials " + login.get("allowCredentials").size());

      System.out.println("register without login: " + mvc.perform(post("/webauthn/register/options").with(csrf())).andReturn().getResponse().getStatus());
      JsonNode reg = json.readTree(mvc.perform(post("/webauthn/register/options").with(csrf()).with(user("ana"))).andReturn().getResponse().getContentAsString());
      System.out.println("registration options: " + new TreeSet<>(reg.propertyNames()));
      System.out.println("  rp " + reg.get("rp") + ", user " + reg.get("user").get("name").asString());
      var algs = new ArrayList<Integer>();
      reg.get("pubKeyCredParams").forEach(p -> algs.add(p.get("alg").asInt()));
      System.out.println("  algorithms " + algs + ", residentKey " + reg.get("authenticatorSelection").get("residentKey").asString());
      String page = mvc.perform(get("/login")).andReturn().getResponse().getContentAsString();
      System.out.println("login page has a passkey button: " + page.contains("passkey-signin"));
    }
  }
}`,
    out: `login options: [allowCredentials, challenge, extensions, rpId, timeout, userVerification]
  rpId shop.example, userVerification preferred, allowed credentials 0
register without login: 400
registration options: [attestation, authenticatorSelection, challenge, excludeCredentials, extensions, pubKeyCredParams, rp, timeout, user]
  rp {"id":"shop.example","name":"Shop"}, user ana
  algorithms [-8, -7, -257], residentKey required
login page has a passkey button: true` },
  ],
  quiz: [
    ['Why does a phishing page fail with a passkey?', ['The page has no certificate', 'The user notices it', 'The browser enters the real origin and offers the key only for its own domain', 'The password is hashed'], 2, 'The decision is no longer up to the user.'],
    ['Why must a TOTP secret not be hashed?', ['The server needs it to calculate the code', 'Hashing is too slow', 'It is public', 'It changes every 30 seconds'], 0, 'So it is encrypted, with a key kept elsewhere.'],
    ['What does @EnableMultiFactorAuthentication change?', ['It sends SMS', 'It draws a login page', 'It creates users', 'Rules additionally demand the listed factor authorities'], 3, 'authenticated() then requires all named factors.'],
  ],
  cheat: ['Factors: know, have, are. Two of different kinds.', 'TOTP: HMAC(secret, time/30), ±1 step, once, 5 attempts.', 'TOTP secret: encrypt, do not hash.', 'OTT: random, 5 min, once, used up by POST, mail only for existing users.', 'Passkey: challenge, origin, rpId, verified, signature, counter.', 'http.webAuthn(rpName, rpId, allowedOrigins).', 'FACTOR_PASSWORD, FACTOR_OTT, FACTOR_WEBAUTHN.', 'Recovery: second key, hashed codes, waiting period, notification.'],
}),
'security-testing': lesson({
min: 22,
  learn: ['Say what a security test must prove', 'Use @WithMockUser and the request post-processors', 'Test CSRF, 401 and 403 correctly', 'Test APIs with jwt() and know what it skips', 'Write your own @WithSecurityContext annotation', 'Test the whole rule set with an access matrix'],
  met: ['Test', 'Who', 'Expected'],
  boxes: [['test', 'Test', 'check', 'JUnit + MockMvc'], ['ctx', 'SecurityContext', 'user', 'test user or real login'], ['chain', 'Filter chain', 'shield', 'the real rules'], ['ctl', 'Controller, service', 'code', '@PreAuthorize']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CASES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'All tests are green, and everyone can delete everything',
      p: ['A colleague moves a line in the security configuration, because it is tidier that way. All 800 tests are green. Three weeks later somebody finds out that any logged-in user can call `DELETE /books/1`. How could that happen? The tests all checked that the **right** people may do things. None checked that the **wrong** ones may not.',
        'With normal code an error is noticed: something does not work. With security the error is that something works **too well**, and nobody complains about that. So security rules need tests more urgently than any other code, and different ones: tests for the refusal. Spring Security has a very good test library for it, and this lesson shows how to use it and where it deceives you.'],
      c: ['key', 'The important test is the one that expects a 401 or 403.'], on: ['test', 'chain'], bad: ['chain'], f: [['test', 'chain', 'bad', 'never asked']], o: { mem: { c: ['800 green', '0 tests with 403'], hl: [1] } }, note: 'mvc.perform(delete("/books/1")).andExpect(status().isForbidden());', m: ['STAFF deletes', 'expected 403', 'got 200!'] },
    { tag: 'CONCEPT', n: 'The tools', h: 'Three ways to be somebody in a test',
      p: ['The dependency is `spring-security-test`. First way: an **annotation** on the test method, `@WithMockUser`, which fills the `SecurityContext` before the test. It also works for services without HTTP. Second: a **post-processor** per request, `.with(user("ana").roles("STAFF"))`, if one test needs several users. Third: a **real login** with `.with(httpBasic("ana", "pw"))` or `formLogin()`.',
        'The first two skip authentication: they put a finished user in. That is quick and right for testing **authorization**. But they prove nothing about password check, `UserDetailsService` or token validation. For that you need a few tests of the third kind. A frequent misunderstanding: with `@WithMockUser(username = "ana")` no user `ana` needs to exist at all.'],
      c: ['key', '@WithMockUser tests the rules, not the login.'], on: ['test', 'ctx'], f: [['test', 'ctx', 'good', 'test user']], o: { mem: { c: ['@WithMockUser', '.with(user(…))', '.with(httpBasic(…))'], hl: [0] } }, note: '@Test @WithMockUser(roles = "STAFF") void staffMayAdd() { … }', m: ['@WithMockUser', 'context filled', 'rules are checked'],
      table: [['Tool', 'What is real', 'For'], ['@WithMockUser', 'rules', 'most tests'], ['user("ana")', 'rules', 'several users in one test'], ['@WithUserDetails', 'rules + UserDetailsService', 'own user class'], ['httpBasic, formLogin', 'everything', 'a few login tests'], ['jwt()', 'rules + converter', 'resource server']] },
    { tag: 'CODE', n: 'First tests', h: 'Per path: anonymous, wrong role, right role',
      p: ['The first program contains a small application and eight tests; the JUnit launcher at the end does what otherwise Maven or your IDE does. Look at the trio for `POST /books`: without a user `401`, with an ordinary user `403`, as `STAFF` `200`. These three belong together for each protected path. A test with only the last one is the one from the opening story.',
        'Watch the difference between `401` and `403`: “I do not know you” and “I know you, but no”. For an API both must be right. With a form login the first case is a `302` to the login page; there you write `redirectedUrl("/login")`. If you simply accept “not 200”, you overlook errors such as a `404` because the path in the test has a typo.'],
      c: ['tip', 'Per rule three tests: nobody → 401, wrong role → 403, right role → 200.'], on: ['test', 'ctx', 'chain'], f: [['test', 'chain', 'good', 'POST /books']], o: { mem: { c: ['anonymous: 401', 'USER: 403', 'STAFF: 200'], hl: [0, 1] } }, note: 'anonymousGets401() · userGets403() · staffMayAdd()', m: ['POST /books', '3 users', '401 403 200'] },
    { tag: 'PROBLEM', n: 'roles or authorities', h: 'The test that fails for a silly reason',
      p: ['`wrongTestUser()` fails in the program: `expected:<200> but was:<403>`. The user has `authorities = "STAFF"`, the rule demands `hasRole("STAFF")`, that is, the authority `ROLE_STAFF`. With `roles = "STAFF"` the prefix is added, with `authorities` it is not. If both are given, the test ends with an `IllegalStateException`.',
        'The dangerous version is the reverse. A test that expects `403` is green because of the wrong user, not because of the rule. So always check that the counter-example with the right user passes. The default user, by the way, is called `user`, has the password `password` and the role `USER`; a rule for `USER` can thus be green by accident.'],
      c: ['warn', 'roles = "STAFF" → ROLE_STAFF. authorities = "STAFF" → STAFF.'], on: ['test', 'ctx'], bad: ['ctx'], f: [['ctx', 'chain', 'bad', 'STAFF ≠ ROLE_STAFF']], o: { mem: { c: ['ROLE_STAFF', 'STAFF'], hl: [1] } }, note: 'wrongTestUser() FAILED Status expected:<200> but was:<403>', m: ['authorities="STAFF"', 'hasRole("STAFF")', '403'] },
    { tag: 'CONCEPT', n: 'CSRF in the test', h: 'Why your first POST test delivers 403',
      p: ['Almost everybody has searched for this for an hour: the user is right, the rule is right, and yet `403`. The CSRF filter stands **before** the authorization and refuses a `POST` without a token. `.with(csrf())` adds a valid one. `withoutCsrfToken403()` in the program holds this on purpose: it proves that the protection is switched on.',
        'Two remarks. The worst reaction is `csrf.disable()` in the production code so that the tests pass. And if a `403` is expected, a missing CSRF token also makes this test green, for the wrong reason. So `csrf()` belongs in **every** `POST`, `PUT` and `DELETE` test, also those that expect a refusal.'],
      c: ['warn', 'A 403 test without csrf() proves nothing about roles.'], on: ['test', 'chain'], bad: ['chain'], f: [['test', 'chain', 'bad', 'POST without token']], o: { mem: { c: ['CSRF filter', 'authorization', 'controller'], hl: [0] } }, note: 'mvc.perform(post("/books").with(csrf())).andExpect(status().isOk());', m: ['POST', 'CSRF filter', '403 before the rule'] },
    { tag: 'CONCEPT', n: 'Method security', h: 'Without HTTP: call the service',
      p: ['Rules on methods are tested directly at the bean. `methodAllowed()` calls `prices.change(5)` with the authority `price:write`; `methodDenied()` expects an `AuthorizationDeniedException`. No MockMvc, no path. `@WithMockUser` works here too, since it fills the context of the test thread.',
        'The bean must come from Spring. `new Prices().change(5)` runs without any check, because the proxy is missing; such a unit test is always green and says nothing. The same goes for a mocked service: with `@MockitoBean Prices` in a web test the annotation is gone too. So test the rules of the service at the real service.'],
      c: ['warn', 'new Prices() has no proxy: @PreAuthorize is then only decoration.'], on: ['test', 'ctx', 'ctl'], f: [['test', 'ctl', 'good', 'proxy'], ['ctx', 'ctl', 'good', 'price:write']], o: { mem: { c: ['bean: checked', 'new: not checked', 'mock: not checked'], hl: [0] } }, note: 'assertThrows(AuthorizationDeniedException.class, () -> prices.change(5));', m: ['prices.change(5)', '@PreAuthorize', 'denied'] },
    { tag: 'CODE', n: 'APIs with JWT', h: 'jwt() puts a finished token in',
      p: ['For resource servers there is `.with(jwt())`. No signature is created and no `JwtDecoder` is asked; a `JwtAuthenticationToken` is simply put into the context. The second program shows the variants. Without any statement you get `SCOPE_read` and the subject `user`, hence the `403` for `orders:read`. With `jwt(j -> j.claim("scope", "orders:read"))` the authorities arise from the claim.',
        'Attention with your own role converter: `jwt()` uses the **default** converter, not the one from your configuration. You must hand over your own with `.authorities(converter)`, a `Converter<Jwt, Collection<GrantedAuthority>>`, or name the authorities directly. And because the decoder is skipped, these tests do not notice if you check neither issuer nor audience. For that you need at least one test with a real token.'],
      c: ['key', 'jwt() skips the decoder. It tests rules, not token validation.'], on: ['test', 'ctx', 'chain'], f: [['test', 'ctx', 'good', 'jwt()']], o: { mem: { c: ['default: SCOPE_read', 'sub: user', 'decoder: skipped'], hl: [2] } }, note: 'mvc.perform(get("/orders").with(jwt().jwt(j -> j.claim("scope", "orders:read"))))', m: ['jwt()', 'SCOPE_orders:read', '200'] },
    { tag: 'CONCEPT', n: 'Real tokens', h: 'A stub decoder, or a key of your own',
      p: ['With a stub `JwtDecoder` the real chain runs: header, filter, converter, entry point. In the program `Bearer good` is accepted and everything else becomes `401`. This way you test that your converter is **really wired in**. It is also needed so that the test context starts without a reachable identity provider.',
        'One step more real: create an RSA key in the test, configure the decoder with its public key **and your validators**, and sign tokens yourself. Then you can present an expired one, one with a foreign audience, one from another issuer, one with `alg: none`, and each must be `401`. These four tests are worth more than fifty with `jwt()`. For the complete flow use Testcontainers with a Keycloak.'],
      c: ['tip', 'Four refusals to test: expired, wrong audience, wrong issuer, wrong signature.'], on: ['test', 'chain'], f: [['test', 'chain', 'good', 'Bearer good'], ['test', 'chain', 'bad', 'Bearer other']], o: { mem: { c: ['expired', 'aud', 'iss', 'signature'], hl: [0, 1, 2, 3] } }, note: '@Bean JwtDecoder decoder() { return token -> …; }   // test configuration', m: ['wrong aud', 'decoder', '401'] },
    { tag: 'CODE', n: 'Own annotation', h: '@WithShopUser(tenant = "other")',
      p: ['If your code has a principal class of its own, such as `ShopUser(name, tenant)`, `@WithMockUser` is not enough: `@AuthenticationPrincipal ShopUser u` would be `null`. The solution is an annotation with `@WithSecurityContext(factory = …)` and a factory that builds the context. In the program it is twelve lines.',
        'It is worth it: tests become readable, and the tenant, the most important attribute for access control, is visible in the test. `@WithShopUser(tenant = "other") void otherTenantSees404()` reads like the requirement. Shared by all tests, it is also the only place that changes when the user class does. If the user comes from the database, `@WithUserDetails("ana")` is the alternative.'],
      c: ['tip', 'Own principal class → own test annotation.'], on: ['test', 'ctx'], f: [['test', 'ctx', 'good', 'ShopUser[ana, other]']], o: { mem: { c: ['name: ana', 'tenant: other', 'ROLE_USER'], hl: [1] } }, note: '@WithSecurityContext(factory = ShopUserFactory.class) @interface WithShopUser { … }', m: ['@WithShopUser', 'factory', 'ShopUser'] },
    { tag: 'SOLUTION', n: 'Access matrix', h: 'One table for the whole application',
      p: ['Individual tests have gaps. A **matrix** does not: rows are paths with a method, columns are roles, in each cell the expected status. The third program checks 20 cells with it. Two swapped lines in the rules, precisely the error from the opening story, are found at once: `DELETE /books/1 as STAFF: expected 403, got 200`.',
        'In a real project it is a `@ParameterizedTest` with `@CsvSource` that runs through MockMvc. Two rules: write the expectation **by hand** from the requirements, never derive it from the configuration, otherwise you compare the error with itself. And include a path that nobody has thought of, here `/forgotten`: it must be closed.'],
      c: ['key', 'Path × role → status, written by hand. Specialists can read it too.'], on: ['test', 'chain'], f: [['test', 'chain', 'good', '20 cells']], o: { mem: { c: ['—', 'USER', 'STAFF', 'ADMIN'], hl: [2] } }, note: 'DELETE /books/1    401 403 403 200', m: ['5 paths × 4 roles', '20 checks', '1 wrong'] },
    { tag: 'CASE', n: 'New endpoints', h: 'The test that finds what was forgotten',
      p: ['The matrix covers known paths. But what about the endpoint added tomorrow? Spring knows all of them: `RequestMappingHandlerMapping.getHandlerMethods()`. A test can loop through them and compare them with the matrix: if a path is missing there, the test fails with “Please decide who may call `POST /refunds`”.',
        'Likewise a test can call each path anonymously and expect `401`, except for a short list of public ones. This is a dozen lines and protects for years. Do not forget the actuator endpoints, `/error`, the API documentation and static files; they are the ones that are found publicly accessible most often.'],
      c: ['tip', 'All endpoints from Spring − public list = must deliver 401.'], on: ['test', 'chain', 'ctl'], f: [['ctl', 'test', 'good', 'all paths'], ['test', 'chain', 'good', 'anonymous']], o: { mem: { c: ['/books: public', '/admin/x: 401', '/refunds: ?'], hl: [2] } }, note: 'mapping.getHandlerMethods().keySet()   // each RequestMappingInfo', m: ['POST /refunds', 'not in the matrix', 'test fails'] },
    { tag: 'CONCEPT', n: 'What is missing', h: 'What MockMvc cannot see',
      p: ['MockMvc runs without a server and without a browser. Cookie attributes under HTTPS, CORS in a real browser, a proxy in front, TLS versions: you do not see any of this. Some integration tests with `@SpringBootTest(webEnvironment = RANDOM_PORT)` and a real HTTP client close part of the gap.',
        'And the checks beyond the tests: dependency scans, static analysis, a dynamic scan with ZAP against a test environment, and occasionally a person who really tries to break in. **IDOR**, access to foreign data by changing a number, is found by hardly any tool; only a test with **two users** finds it: Ana creates, Bob requests, `404`.'],
      c: ['warn', 'Tools rarely find IDOR. A test with two users does.'], on: ['test', 'ctl'], f: [['test', 'ctl', 'good', 'Bob requests Ana’s order']], o: { mem: { c: ['ana creates 7', 'bob GET /orders/7', '404'], hl: [2] } }, note: 'mvc.perform(get("/orders/" + anasOrder).with(user("bob"))).andExpect(status().isNotFound());', m: ['Bob, order 7', 'owner is Ana', '404'] },
    { tag: 'TRADE-OFF', n: 'How much?', h: 'A sensible mixture',
      p: ['The matrix is fast: the context starts once, 200 cells take a few seconds. It checks the **web rules**. Next to it for each method with `@PreAuthorize` two tests: allowed and denied. For each kind of resource one test with two users. For the login a handful of real ones: right, wrong, locked, expired token. More is seldom necessary.',
        'With `@WebMvcTest` only the web layer starts. It is faster, but note that your `SecurityFilterChain` must be loaded: Boot includes such beans, but if the configuration needs other beans, import them. Otherwise the default configuration applies, and you test rules that do not exist in production. For security I prefer the full context.'],
      c: ['tip', 'Matrix + method tests + two-user tests + few real logins.'], on: ['test', 'ctx', 'chain', 'ctl'], o: { mem: { c: ['matrix', '@PreAuthorize ×2', '2 users', 'real login'], hl: [0, 2] } }, note: '@SpringBootTest @AutoConfigureMockMvc   // the real chain', m: ['200 cells', 'one context', 'seconds'],
      table: [['Question', 'Test'], ['Who may call which path?', 'matrix with MockMvc'], ['Does the method rule apply?', 'call the bean'], ['Can Bob see Ana’s data?', 'two users'], ['Are bad tokens refused?', 'own key, real decoder'], ['Is everything new closed?', 'loop over all endpoints']] },
    { tag: 'RECAP', n: 'Rules', h: 'Testing security on one page',
      p: ['Test the refusal, not only the permission. `@WithMockUser` for rules, post-processors for several users, a few real logins. `csrf()` in every changing request. `roles` with a prefix, `authorities` without. `jwt()` skips decoder and own converter. Real beans instead of `new`. Expectations by hand.',
        'If you are asked in an interview how you make sure that nobody opens a hole by accident, describe the matrix and the test for new endpoints. That is an answer one rarely hears, and it shows that you think of the colleague who will tidy up the configuration in two years.'],
      c: ['key', 'Each rule: one test that it lets the right one in, one that it keeps the wrong one out.'], on: ['test', 'ctx', 'chain', 'ctl'], f: [['test', 'ctx', 'good', ''], ['ctx', 'chain', 'good', ''], ['chain', 'ctl', 'good', '']], o: { mem: { c: ['401', '403', '200', '404 for foreign data'], hl: [0, 1, 3] } }, note: 'GET /forgotten    401 403 403 403', m: ['refactoring', 'matrix', 'error found'],
      table: [['Symptom', 'Cause'], ['POST test always 403', 'csrf() is missing'], ['403 although the role is right', 'authorities instead of roles'], ['@PreAuthorize has no effect', 'object created with new or mocked'], ['principal is null', 'own user class, needs an own annotation'], ['jwt() gives 403', 'only SCOPE_read, own converter not used']] },
  ],
  code: { title: 'JAVA', name: 'SecurityTests.java', note: 'Eight tests for a small application, run with the JUnit launcher; one fails on purpose.', lib: 'Spring Security 7.2 with JUnit 6 (Spring Boot 4.2)',
    src: `package shop;

import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.platform.launcher.*;
import org.junit.platform.launcher.core.*;
import org.junit.platform.engine.TestExecutionResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.*;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpMethod;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.test.context.support.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.stereotype.Service;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.junit.platform.engine.discovery.DiscoverySelectors.selectClass;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootApplication
@EnableMethodSecurity
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.requestMatchers(HttpMethod.GET, "/books").permitAll().anyRequest().hasRole("STAFF"))
        .httpBasic(Customizer.withDefaults()).build();
  }
}
@Service
class Prices { @PreAuthorize("hasAuthority('price:write')") public String change(int cents) { return "now " + cents; } }

@RestController
class Books {
  @GetMapping("/books") String list() { return "books"; }
  @PostMapping("/books") String add() { return "added"; }
}

@SpringBootTest(classes = App.class)
@AutoConfigureMockMvc(print = MockMvcPrint.NONE)
class SecurityTests {
  @Autowired MockMvc mvc;
  @Autowired Prices prices;

  @Test void everyoneReads() throws Exception { mvc.perform(get("/books")).andExpect(status().isOk()); }
  @Test void anonymousGets401() throws Exception { mvc.perform(post("/books").with(csrf())).andExpect(status().isUnauthorized()); }
  @Test @WithMockUser void userGets403() throws Exception { mvc.perform(post("/books").with(csrf())).andExpect(status().isForbidden()); }
  @Test @WithMockUser(roles = "STAFF") void staffMayAdd() throws Exception { mvc.perform(post("/books").with(csrf())).andExpect(status().isOk()); }
  @Test @WithMockUser(roles = "STAFF") void withoutCsrfToken403() throws Exception { mvc.perform(post("/books")).andExpect(status().isForbidden()); }

  @Test @WithMockUser(authorities = "price:write") void methodAllowed() { assertEquals("now 5", prices.change(5)); }
  @Test @WithMockUser(roles = "STAFF") void methodDenied() { assertThrows(AuthorizationDeniedException.class, () -> prices.change(5)); }
  @Test @WithMockUser(authorities = "STAFF") void wrongTestUser() throws Exception { mvc.perform(post("/books").with(csrf())).andExpect(status().isOk()); }   // fails: no ROLE_
}

public class Main {
  public static void main(String[] args) {                           // your IDE or Maven does this part
    var results = new TreeMap<String, String>();
    var listener = new TestExecutionListener() {
      @Override public void executionFinished(TestIdentifier id, TestExecutionResult r) {
        if (id.isTest()) results.put(id.getDisplayName(), r.getStatus() + r.getThrowable().map(t -> " " + t.getMessage()).orElse(""));
      }
    };
    LauncherFactory.create().execute(LauncherDiscoveryRequestBuilder.request().selectors(selectClass(SecurityTests.class)).build(), listener);
    results.forEach((n, s) -> System.out.println(n + " " + s));
  }
}`,
    out: `anonymousGets401() SUCCESSFUL
everyoneReads() SUCCESSFUL
methodAllowed() SUCCESSFUL
methodDenied() SUCCESSFUL
staffMayAdd() SUCCESSFUL
userGets403() SUCCESSFUL
withoutCsrfToken403() SUCCESSFUL
wrongTestUser() FAILED Status expected:<200> but was:<403>` },
  codes: [
    { title: 'JAVA', name: 'JwtTests.java', note: 'jwt() in all variants, a stub JwtDecoder and an annotation of your own.', lib: 'Spring Security 7.2 with OAuth2 and JUnit 6 (Spring Boot 4.2)',
    src: `package shop;

import java.lang.annotation.*;
import java.util.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.*;
import org.springframework.security.core.context.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.test.context.support.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

record ShopUser(String name, String tenant) { }

@Retention(RetentionPolicy.RUNTIME)
@WithSecurityContext(factory = ShopUserFactory.class)
@interface WithShopUser { String name() default "ana"; String tenant() default "acme"; }

class ShopUserFactory implements WithSecurityContextFactory<WithShopUser> {
  public SecurityContext createSecurityContext(WithShopUser a) {
    var c = SecurityContextHolder.createEmptyContext();
    c.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(new ShopUser(a.name(), a.tenant()), null, AuthorityUtils.createAuthorityList("ROLE_USER")));
    return c;
  }
}

@SpringBootApplication
class App {
  @Bean SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.requestMatchers("/orders").hasAuthority("SCOPE_orders:read").anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(j -> { })).build();
  }
  @Bean JwtDecoder decoder() {                                       // a stub: decides what tokens mean in this test
    return token -> {
      if (!token.equals("good")) throw new BadJwtException("stub says no");
      return Jwt.withTokenValue(token).header("alg", "none").subject("ana").claim("scope", "orders:read").build();
    };
  }
}
@RestController
class Orders {
  @GetMapping("/orders") String orders(Authentication a) { return a.getName(); }
  @GetMapping("/me") String me(Authentication a) { return a.getAuthorities().stream().map(GrantedAuthority::getAuthority).sorted().toList().toString(); }
}

public class Main {
  static MockMvc mvc;
  static void ask(String label, String url, RequestPostProcessor who) throws Exception {
    var r = mvc.perform(get(url).with(who)).andReturn().getResponse();
    System.out.println(label + ": " + r.getStatus() + " " + r.getContentAsString());
  }
  @WithShopUser(tenant = "other") static class Sample { }

  public static void main(String[] args) throws Exception {
    var a = Sample.class.getAnnotation(WithShopUser.class);
    System.out.println("own annotation gives " + new ShopUserFactory().createSecurityContext(a).getAuthentication().getPrincipal());

    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0").run()) {
      mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      ask("jwt() without scope", "/orders", jwt());
      ask("jwt() with scope claim", "/orders", jwt().jwt(j -> j.subject("ana").claim("scope", "orders:read")));
      ask("jwt() with authorities", "/orders", jwt().authorities(new SimpleGrantedAuthority("SCOPE_orders:read")));
      ask("default authorities", "/me", jwt());
      ask("stub decoder, good", "/orders", r -> { r.addHeader("Authorization", "Bearer good"); return r; });
      ask("stub decoder, bad", "/orders", r -> { r.addHeader("Authorization", "Bearer other"); return r; });
    }
  }
}`,
    out: `own annotation gives ShopUser[name=ana, tenant=other]
jwt() without scope: 403 
jwt() with scope claim: 200 ana
jwt() with authorities: 200 user
default authorities: 200 [SCOPE_read]
stub decoder, good: 200 ana
stub decoder, bad: 401` },
    { title: 'JAVA', name: 'AccessMatrix.java', note: 'Rules against a hand-written matrix: a swapped line is found at once.', noviz: true,
    src: `import java.util.*;

record Rule(String method, String path, Set<String> roles) { }       // roles empty = everyone

class Access {
  private final List<Rule> rules;
  Access(List<Rule> rules) { this.rules = rules; }
  int status(String method, String path, String role) {
    for (Rule r : rules)
      if ((r.method().equals("*") || r.method().equals(method)) && path.matches(r.path().replace("**", ".*"))) {
        if (r.roles().isEmpty()) return 200;
        return role == null ? 401 : r.roles().contains(role) ? 200 : 403;
      }
    return role == null ? 401 : 403;                                 // no rule: closed
  }
}

public class Main {
  static final String[] ROLES = {null, "USER", "STAFF", "ADMIN"};
  // The expectation is written down by hand, not derived from the rules
  static final String MATRIX = """
      GET    /books      200 200 200 200
      POST   /books      401 403 200 200
      DELETE /books/1    401 403 403 200
      GET    /admin/x    401 403 403 200
      GET    /forgotten  401 403 403 403
      """;

  static int check(String name, Access access) {
    int wrong = 0, cells = 0;
    for (String line : MATRIX.lines().toList()) {
      String[] c = line.trim().split("\\\\s+");
      for (int i = 0; i < ROLES.length; i++, cells++) {
        int got = access.status(c[0], c[1], ROLES[i]);
        if (got != Integer.parseInt(c[2 + i])) { wrong++; System.out.println("  " + c[0] + " " + c[1] + " as " + ROLES[i] + ": expected " + c[2 + i] + ", got " + got); }
      }
    }
    System.out.println(name + ": " + cells + " cells, " + wrong + " wrong");
    return wrong;
  }
  public static void main(String[] args) {
    var good = List.of(new Rule("GET", "/books**", Set.of()), new Rule("DELETE", "/books/**", Set.of("ADMIN")),
        new Rule("*", "/books**", Set.of("STAFF", "ADMIN")), new Rule("*", "/admin/**", Set.of("ADMIN")));
    check("correct rules", new Access(good));

    var swapped = new ArrayList<>(good);
    Collections.swap(swapped, 1, 2);                                 // the general rule now stands before the special one
    check("two lines swapped", new Access(swapped));
  }
}`,
    out: `correct rules: 20 cells, 0 wrong
  DELETE /books/1 as STAFF: expected 403, got 200
two lines swapped: 20 cells, 1 wrong` },
  ],
  quiz: [
    ['A test expects 403 for a POST and is green, without csrf(). What does it prove?', ['The role rule works', 'The controller is right', 'Only that the CSRF filter refuses it', 'The user does not exist'], 2, 'The authorization was not reached at all.'],
    ['What does .with(jwt()) skip?', ['The JwtDecoder and with it signature, issuer and audience', 'The authorization rules', 'The controller', 'The filter chain'], 0, 'It puts a finished token object into the context.'],
    ['new Prices().change(5) runs although @PreAuthorize forbids it. Why?', ['The test has no user', 'The annotation is wrong', 'Tests ignore security', 'There is no Spring proxy around the object'], 3, 'Only beans from the context are checked.'],
  ],
  cheat: ['Per rule: nobody 401, wrong role 403, right role 200.', '@WithMockUser(roles = "STAFF") → ROLE_STAFF.', '.with(csrf()) in every POST, PUT, DELETE.', '.with(user("bob")) for tests with two users.', '.with(jwt().jwt(j -> j.claim("scope", "…"))).', 'jwt() uses neither your decoder nor your converter.', '@WithSecurityContext for your own principal class.', 'Matrix by hand + loop over all endpoints.'],
}),
'owasp-java': lesson({
min: 26,
  learn: ['Assign the OWASP Top 10 to concrete Spring code', 'Recognise and repair injection, IDOR and mass assignment', 'Limit requests with Bucket4j', 'Prevent path traversal, SSRF and open redirects', 'Handle secrets, dependencies and logs properly', 'Go through a security review with a checklist'],
  met: ['Input', 'Weak point', 'Protection'],
  boxes: [['atk', 'Attacker', 'user', 'a browser and patience'], ['app', 'Your application', 'code', 'controller, service'], ['data', 'Data', 'db', 'SQL, files, secrets'], ['net', 'Internal network', 'cloud', 'other services, metadata']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CHECKLIST', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The login is perfect. The hole is on line 47.',
      p: ['Your shop has passkeys, short tokens and mTLS. Then somebody changes `/orders/1001` to `/orders/1002` in the address bar and reads a stranger’s order. No password was cracked, no token forged. Most real incidents look like this: not a clever attack on cryptography but one missing condition in an ordinary controller.',
        'OWASP is a non-profit organisation that collects such incidents and publishes a list of the ten most important risk classes every few years; the current one is from 2025. This lesson goes through it with Java code: what the weak line looks like, what the good one looks like, and what Spring already does for you. It is the closing lesson of the module, and the one from which you will use most in everyday work.'],
      c: ['key', 'Most holes are missing conditions in ordinary code.'], on: ['atk', 'app', 'data'], bad: ['app'], f: [['atk', 'app', 'bad', '/orders/1002']], o: { mem: { c: ['passkeys ✓', 'tokens ✓', 'owner check ✗'], hl: [2] } }, note: 'GET /orders/1002   Authorization: Bearer (Ana’s valid token) → Bob’s order', m: ['1001 → 1002', 'no owner check', 'foreign order'] },
    { tag: 'CONCEPT', n: 'The list', h: 'Ten classes of risk, translated for Java',
      p: ['The order follows how often and how seriously things go wrong. **Broken Access Control** has been in first place for years: missing checks of role or owner. **Security Misconfiguration** follows: open actuators, default passwords, detailed error pages. Since 2025 the **supply chain** is an item of its own, since one infected library is enough.',
        'The list is not a standard that one “fulfils”, but a common language. If a report says “A01”, everybody knows what is meant. For APIs there is a list of its own, for checks in detail the ASVS catalogue. In the table you find for each point the question that you should ask of your own code.'],
      c: ['key', 'A01 Broken Access Control: the most frequent, and found by hardly any tool.'], on: ['app'], o: { mem: { c: ['A01 access', 'A02 configuration', 'A03 supply chain', 'A05 injection'], hl: [0] } }, note: 'OWASP Top 10:2025', m: ['a finding', 'A01', 'Broken Access Control'], hub: [['rest', 'owasp-api']],
      table: [['OWASP 2025', 'Question about your code'], ['A01 Broken Access Control', 'Is the owner checked for each id?'], ['A02 Security Misconfiguration', 'Which actuators and error details are open?'], ['A03 Supply Chain Failures', 'Who reports a vulnerable library?'], ['A04 Cryptographic Failures', 'bcrypt, TLS, no home-made crypto?'], ['A05 Injection', 'Is input concatenated somewhere?'], ['A06 Insecure Design', 'Are limits and abuse considered?'], ['A07 Authentication Failures', 'Rate limit, MFA, session change?'], ['A08 Integrity Failures', 'Deserialization, unsigned updates?'], ['A09 Logging and Alerting Failures', 'Would we notice an attack?'], ['A10 Exceptional Conditions', 'Does an error open the door?']] },
    { tag: 'PROBLEM', n: 'Injection', h: 'x’ or ’1’=’1',
      p: ['In the first program the bad variant joins text to SQL. The input `x\' or \'1\'=\'1` turns the condition into one that is always true, and Bob’s ring appears. The good variant passes the value as a **parameter**: the database receives statement and value separately and looks for an item with this strange name. Result: `[]`.',
        'JPA does not protect by itself: `createQuery("… where name = \'" + n + "\'")` is just as open, as is `nativeQuery` with concatenation. Names of columns cannot be parameters; for sorting you therefore need an **allow-list**, as in `/sorted`. The same principle applies to shell commands (`ProcessBuilder` with separate arguments), LDAP filters, XPath and SpEL: never evaluate input as an expression.'],
      c: ['warn', 'Values: parameters. Names of columns and tables: allow-list. Never +.'], on: ['atk', 'app', 'data'], bad: ['data'], f: [['atk', 'app', 'bad', 'x’ or ’1’=’1'], ['app', 'data', 'bad', 'always true']], o: { mem: { c: ['joined: 2 orders', 'bound: 0 orders'], hl: [0] } }, note: 'db.sql("select * from orders where owner = ? and item = ?").params(user, item)', m: ['injected', 'bound', '[]'], hub: [['sql', 'capstone-sql-injection'], ['rest', 'injection']] },
    { tag: 'PROBLEM', n: 'IDOR', h: 'Whose order is it?',
      p: ['`GET /bad/orders/2` delivers Bob’s order to Ana: `200`. The rule `authenticated()` was fulfilled. This class of error is called **IDOR** or BOLA: the reference to the object comes from the user, and nobody checks whether it belongs to them. UUIDs instead of numbers make guessing harder but are no protection; ids appear in links, mails and logs.',
        'The best remedy is in the **query**: `where id = ? and owner = ?`. Whoever cannot load it cannot show it by mistake. The answer is `404`, so that not even the existence is revealed. In larger applications: `@PostAuthorize("returnObject.owner == authentication.name")`, a tenant filter in Hibernate, or row-level security in the database as a second net.'],
      c: ['key', 'Every query for user data contains the user: findByIdAndOwner.'], on: ['atk', 'app', 'data'], bad: ['app'], f: [['atk', 'app', 'bad', 'id = 2'], ['app', 'data', 'good', 'id = 2 and owner = ana']], o: { mem: { c: ['bad: 200 Bob’s ring', 'good: 404'], hl: [0] } }, note: 'orders.findByIdAndOwner(id, user).orElseThrow(NotFound::new)', m: ['/orders/2', 'owner = ana?', '404'] },
    { tag: 'PROBLEM', n: 'Mass assignment', h: 'The field nobody asked for',
      p: ['The form has only the field `name`. Ana’s browser sends `{"name":"ana","role":"ADMIN"}`. The bad controller accepts the entity itself with `@RequestBody`, Jackson fills in everything that has the right name, `save()` writes it, and Ana is an administrator. The output shows both: `role ADMIN` and, with a separate record, `USER`.',
        'So never use entities as input. A **record per use case** contains precisely the fields the client may set, plus Bean Validation for lengths and ranges. The same goes for the way out: an entity as a response at some point also delivers `passwordHash`. A pleasant side effect: your API no longer changes when a column does.'],
      c: ['warn', 'Entity as @RequestBody = the client writes any column.'], on: ['atk', 'app', 'data'], bad: ['data'], f: [['atk', 'app', 'bad', '"role":"ADMIN"']], o: { mem: { c: ['name ✓', 'role ← not asked for'], hl: [1] } }, note: 'record ProfileForm(@NotBlank @Size(max = 80) String name) { }', m: ['role: ADMIN', 'ProfileForm', 'ignored'] },
    { tag: 'CONCEPT', n: 'XSS', h: 'Escape at the output, not at the input',
      p: ['If a page displays a name that contains `<script>`, foreign code runs in the visitor’s browser, with their session. The rule: escape **when displaying**, suited to the place: HTML text, attribute, JavaScript, URL. Thymeleaf does it with `th:text`; dangerous is `th:utext`. React escapes too, except with `dangerouslySetInnerHTML`. Whoever builds HTML by hand uses `HtmlUtils.htmlEscape`.',
        'For JSON APIs the content type `application/json` together with `nosniff` is important, so that a browser does not interpret the answer as HTML. As a second net set a **Content Security Policy**: `default-src \'self\'` forbids inline scripts and foreign sources. If users may enter formatted text, clean it with a library such as the OWASP HTML Sanitizer, never with regular expressions.'],
      c: ['key', 'Store what was entered; escape where it is displayed.'], on: ['atk', 'app'], f: [['atk', 'app', 'bad', '<script>'], ['app', 'atk', 'good', '&lt;script&gt;']], o: { mem: { c: ['th:text ✓', 'th:utext ✗', 'CSP'], hl: [1] } }, note: '<p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p>', m: ['<script>', 'escape', 'harmless text'] },
    { tag: 'CODE', n: 'Rate limit', h: 'Bucket4j: three attempts, then wait',
      p: ['Without a limit an attacker tries out passwords, exhausts an expensive search or sends a million SMS at your cost. Bucket4j implements the **token bucket**: each client has a bucket with, here, 3 tokens; each request takes one; the bucket refills evenly. In the second program the fourth request gets `429` and `Retry-After: 20`, although the password would be right.',
        'The filter stands **before** the `BasicAuthenticationFilter`, since bcrypt costs 100 ms per attempt, and that itself would be an attack. Choose the key carefully: for the login account **and** IP address, for APIs the client. Behind a proxy `getRemoteAddr()` is the proxy’s address. With several instances the buckets belong in Redis; Bucket4j brings it along. And a map without expiry is itself a memory leak.'],
      c: ['tip', 'Limit before the expensive check. 429 + Retry-After. Key: account and IP.'], on: ['atk', 'app'], bad: ['atk'], f: [['atk', 'app', 'bad', '4th attempt'], ['app', 'atk', 'good', '429']], o: { mem: { c: ['●', '●', '●', '+1 per 20 s'], hl: [3] } }, note: 'Bucket.builder().addLimit(l -> l.capacity(3).refillGreedy(3, Duration.ofMinutes(1)))', m: ['4th attempt', 'bucket empty', '429'], hub: [['rest', 'rate-limit-algorithms'], ['fast', 'rate-limiting']] },
    { tag: 'PROBLEM', n: 'Paths, URLs, redirects', h: 'Three inputs that lead elsewhere',
      p: ['**Path traversal**: `../../etc/passwd` as a file name. Resolve, `normalize()`, then check with `startsWith` on the `Path`, not on the text; `../uploads-secret` shows why. Even better: use own ids as file names. **Open redirect**: after the login to `?next=//evil.example`; allow only paths beginning with exactly one `/`.',
        '**SSRF**: your server fetches a URL that the user names, for example a profile picture. With `http://169.254.169.254/` it reads the access data of the cloud machine, with `http://localhost:8080/actuator` your internals. The protection in the third program: only `https`, allow-list for hosts, no user info, no foreign port. If any host must be possible, check the **resolved** address, forbid redirects, and block it additionally in the network.'],
      c: ['warn', 'If the server fetches a URL of the user, it does so with your rights in your network.'], on: ['atk', 'app', 'data', 'net'], bad: ['net'], f: [['atk', 'app', 'bad', 'https://169.254.169.254'], ['app', 'net', 'bad', 'credentials']], o: { mem: { c: ['../../etc/passwd', '169.254.169.254', '//evil.example'], hl: [1] } }, note: 'Path p = base.resolve(name).normalize(); if (!p.startsWith(base)) throw …', m: ['169.254.169.254', 'not in the list', 'refused'] },
    { tag: 'CONCEPT', n: 'Configuration', h: 'What is open that nobody knows about?',
      p: ['Actuator: over the web only `health` is exposed by default. With `include: "*"` you also publish `env`, `loggers` and `mappings`. `heapdump`, the memory with all passwords and tokens, additionally needs `access: unrestricted` in current versions; in older ones it was open at once. Give the management endpoints a port of their own and a filter chain of their own. In production no H2 console, no `spring.jpa.show-sql`, no DevTools, no open Swagger page for internal APIs.',
        'Error messages: Boot keeps the stack trace and message back by default; do not change this out of convenience. Spring Security sets `X-Content-Type-Options`, `X-Frame-Options` and HSTS by itself, CSP you must supplement. **Deserialization**: never use Java’s `ObjectInputStream` on foreign data, and no default typing in Jackson, otherwise the sender determines which classes are created.'],
      c: ['warn', 'Never expose all management endpoints. A heap dump contains every secret in memory.'], on: ['atk', 'app'], bad: ['app'], f: [['atk', 'app', 'bad', '/actuator/heapdump']], o: { mem: { c: ['health ✓', 'heapdump ✗', 'env ✗', 'h2-console ✗'], hl: [1, 2] } }, note: 'management.server.port=9090   // reachable only internally', m: ['/actuator/heapdump', 'open?', 'all secrets'] },
    { tag: 'CONCEPT', n: 'Secrets', h: 'Not in the repository, not in the image, not in the log',
      p: ['A password in `application.yaml` stays in the Git history even if you delete it; robots search public repositories within seconds. If it happened: **change the secret at once**, cleaning the history comes later. Secrets come from outside: environment variables, mounted files (`configtree:`), or a store such as **Vault** or the cloud’s secret manager.',
        'The YAML tab shows Spring Cloud Vault: the application identifies itself with its Kubernetes identity and gets a database user created just for it, valid for an hour. If it leaks, it is soon worthless. Run a scanner such as gitleaks in the pipeline and before each commit, and mask secrets in logs. Records print all fields in `toString()`, including `password`.'],
      c: ['key', 'A leaked secret is replaced, not deleted.'], on: ['app', 'data'], bad: ['data'], f: [['data', 'app', 'good', 'short-lived']], o: { mem: { c: ['Git ✗', 'image ✗', 'log ✗', 'Vault ✓'], hl: [3] } }, note: 'spring.config.import=vault://   ·   spring.config.import=configtree:/run/secrets/', m: ['DB password', 'Vault', 'valid 1 h'], hub: [['rest', 'transport-secrets'], ['fast', 'secrets-config']] },
    { tag: 'CASE', n: 'Supply chain', h: 'December 2021: ${jndi:ldap://…}',
      p: ['A line of text in a log message was enough to run foreign code on millions of servers: Log4Shell. The question in all companies was not “How do we repair it?” but “**Where** do we have this library?”. Whoever had a list was finished in an hour. Your application has perhaps 15 direct dependencies and 150 in total.',
        'So: an **SBOM** with each build (CycloneDX plugin; Boot shows it at `/actuator/sbom`), a scanner such as OWASP Dependency-Check, Trivy or Dependabot that reports daily, and the habit of installing Spring Boot patch versions monthly. Boot’s dependency management pulls the others along. Pin plugin versions, use a repository proxy, and be suspicious of new packages with almost correct names.'],
      c: ['tip', 'Small updates every month. Then an emergency update is only a small update too.'], on: ['app', 'net'], bad: ['net'], f: [['net', 'app', 'bad', 'vulnerable library']], o: { mem: { c: ['15 direct', '150 transitive', 'SBOM', 'daily scan'], hl: [1] } }, note: 'mvn dependency:tree -Dincludes=org.apache.logging.log4j', m: ['new CVE', 'SBOM', 'found in minutes'] },
    { tag: 'CONCEPT', n: 'Logs', h: 'Notice it, without creating new holes',
      p: ['Many break-ins are discovered only after weeks. Log the events that matter: failed and successful logins, denied accesses, changed roles, exports, with user, IP address and trace id. Spring publishes `AuthenticationFailureBadCredentialsEvent` and `AuthorizationDeniedEvent`; an `@EventListener` is enough (for the second one you also declare a `SpringAuthorizationEventPublisher` bean). And set an **alarm**: 500 failed logins in a minute must wake somebody.',
        'The last line of the third program shows the reverse side. A user name with a line break forges a second log line, “admin logged in”; so replace control characters or log as JSON. Never log passwords, tokens, or complete card numbers. And **exceptional conditions**: if the authorization service is unreachable, the answer is “no”. A `catch` that returns `true` is an open door.'],
      c: ['warn', 'On an error: refuse (fail closed). catch (Exception e) { return true; } is a hole.'], on: ['atk', 'app'], f: [['atk', 'app', 'bad', 'x\\n2026 INFO admin …']], o: { mem: { c: ['login failures', 'access denied', 'role changed'], hl: [0, 1, 2] } }, note: 'login user=x_2026 INFO admin logged in password=***&token=***', m: ['line break', 'replaced', 'one line'] },
    { tag: 'TRADE-OFF', n: 'How far?', h: 'Security costs, so spend it in the right place',
      p: ['Not every application needs everything. Ask four questions (**threat modelling**): What are we building? What can go wrong? What do we do about it? Was it good enough? Half an hour with the team in front of a sketch finds more than a week of scanning. Then rank: what would be bad **and** easy? For a shop that is usually foreign orders and taken-over accounts.',
        'Prefer measures that work without discipline. A query that always contains the tenant beats a rule in the wiki. A closed default (`anyRequest().denyAll()`) beats a review. A scanner in the pipeline beats a yearly check. And several layers: if one fails, the next one stops it. That is what **defence in depth** means.'],
      c: ['tip', 'Four questions, half an hour, a sketch. Then the bad and easy things first.'], on: ['atk', 'app', 'data', 'net'], o: { mem: { c: ['What?', 'What can go wrong?', 'What do we do?', 'Enough?'], hl: [1] } }, note: 'probability × damage → order of the work', m: ['sketch', '4 questions', 'list by risk'],
      table: [['Measure', 'Effort', 'Effect'], ['owner in every query', 'small', 'very great'], ['parameters instead of +', 'none', 'very great'], ['record per use case', 'small', 'great'], ['rate limit at the login', 'small', 'great'], ['monthly updates', 'medium', 'great'], ['dynamic secrets', 'high', 'medium']] },
    { tag: 'RECAP', n: 'Checklist', h: 'A review in ten questions',
      p: ['Go through every pull request with this: Is the owner checked for each id? Is input joined to SQL, a path, a URL, a command? Is an entity used as input or output? Is there a limit? What happens on an error? Is something secret in the code or in the log? Is a new path in the access matrix? Is a new library necessary? Would we notice misuse? Is the default closed?',
        'With this the module is complete: architecture, login, rules, sessions, tokens, OAuth 2, your own provider, company logins, strong factors, tests, and the everyday holes. In interviews an example of your own counts most: “I found a missing owner check once, and since then the owner is part of each repository method.” That says more than ten memorised abbreviations.'],
      c: ['key', 'Every input is a claim. Check it, bind it, limit it, and log what was refused.'], on: ['atk', 'app', 'data', 'net'], f: [['atk', 'app', 'bad', 'input'], ['app', 'data', 'good', 'parameters + owner']], o: { mem: { c: ['owner', 'parameter', 'record', 'limit', 'secret', 'update'], hl: [0, 1, 2, 3, 4, 5] } }, note: 'review: 10 questions, 5 minutes', m: ['pull request', '10 questions', 'merge'],
      table: [['Weak line', 'Better'], ['findById(id)', 'findByIdAndOwner(id, user)'], ['"… where x = \'" + v + "\'"', 'parameter'], ['@RequestBody User u', 'record per use case'], ['include: "*"', 'include: health, port of its own'], ['catch (Exception e) { return true; }', 'refuse and log'], ['new URL(input).openStream()', 'allow-list, https, no redirects']] },
  ],
  code: { title: 'JAVA', name: 'TypicalHoles.java', note: 'Injection, IDOR, mass assignment and XSS: each time the weak and the good variant.', lib: 'Spring Framework 7.1 (Spring MVC, JDBC, H2)',
    src: `import java.util.*;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.util.HtmlUtils;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

public class Main {
  public static class Profile { public String name; public String role = "USER"; }    // an “entity” with a dangerous field
  record ProfileForm(String name) { }                                // only what the client may set
  record Order(long id, String owner, String item) { }

  @RestController
  public static class Shop {
    private final JdbcClient db;
    Shop(JdbcClient db) { this.db = db; }

    @GetMapping("/bad/orders") public List<Order> bad(@RequestParam String item, @RequestHeader String user) {
      return db.sql("select * from orders where owner = '" + user + "' and item = '" + item + "'").query(Order.class).list();
    }
    @GetMapping("/good/orders") public List<Order> good(@RequestParam String item, @RequestHeader String user) {
      return db.sql("select * from orders where owner = ? and item = ?").params(user, item).query(Order.class).list();
    }
    private static final Map<String, String> COLUMNS = Map.of("item", "item", "newest", "id desc");
    @GetMapping("/sorted") public ResponseEntity<?> sorted(@RequestParam String by) {
      String column = COLUMNS.get(by);                               // names cannot be parameters: use an allow-list
      return column == null ? ResponseEntity.badRequest().body("unknown sort") : ResponseEntity.ok(db.sql("select item from orders order by " + column).query(String.class).list());
    }
    @GetMapping("/bad/orders/{id}") public Order anyone(@PathVariable long id) { return db.sql("select * from orders where id = ?").param(id).query(Order.class).single(); }
    @GetMapping("/good/orders/{id}") public ResponseEntity<Order> owner(@PathVariable long id, @RequestHeader String user) {
      return ResponseEntity.of(db.sql("select * from orders where id = ? and owner = ?").params(id, user).query(Order.class).optional());
    }
    @PostMapping("/bad/profile") public Profile bad(@RequestBody Profile p) { return p; }
    @PostMapping("/good/profile") public Profile good(@RequestBody ProfileForm f) { var p = new Profile(); p.name = f.name(); return p; }
    @GetMapping(value = "/hello", produces = "text/html") public String hello(@RequestParam String name) { return "<p>Hello " + HtmlUtils.htmlEscape(name) + "</p>"; }
  }

  static MockMvc mvc;
  static void show(String label, org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder r) throws Exception {
    var res = mvc.perform(r.header("user", "ana")).andReturn().getResponse();
    System.out.println(label + ": " + res.getStatus() + " " + res.getContentAsString());
  }
  public static void main(String[] args) throws Exception {
    var db = JdbcClient.create(new SingleConnectionDataSource("jdbc:h2:mem:shop", true));
    db.sql("create table orders (id bigint primary key, owner varchar(20), item varchar(20))").update();
    db.sql("insert into orders values (1,'ana','pen'), (2,'bob','ring')").update();
    mvc = MockMvcBuilders.standaloneSetup(new Shop(db)).build();

    show("normal           ", get("/bad/orders").param("item", "pen"));
    show("injected, joined ", get("/bad/orders").param("item", "x' or '1'='1"));
    show("injected, bound  ", get("/good/orders").param("item", "x' or '1'='1"));
    show("sort allow-list  ", get("/sorted").param("by", "newest"));
    show("sort attack      ", get("/sorted").param("by", "(select 1)"));
    show("Bob's order, bad ", get("/bad/orders/2"));
    show("Bob's order, good", get("/good/orders/2"));
    String json = "{\\"name\\":\\"ana\\",\\"role\\":\\"ADMIN\\"}";
    show("extra field, bad ", post("/bad/profile").contentType(MediaType.APPLICATION_JSON).content(json));
    show("extra field, good", post("/good/profile").contentType(MediaType.APPLICATION_JSON).content(json));
    show("script in a name ", get("/hello").param("name", "<script>alert(1)</script>"));
  }
}`,
    out: `normal           : 200 [{"id":1,"owner":"ana","item":"pen"}]
injected, joined : 200 [{"id":1,"owner":"ana","item":"pen"},{"id":2,"owner":"bob","item":"ring"}]
injected, bound  : 200 []
sort allow-list  : 200 ["ring","pen"]
sort attack      : 400 unknown sort
Bob's order, bad : 200 {"id":2,"owner":"bob","item":"ring"}
Bob's order, good: 404 
extra field, bad : 200 {"name":"ana","role":"ADMIN"}
extra field, good: 200 {"name":"ana","role":"USER"}
script in a name : 200 <p>Hello &lt;script&gt;alert(1)&lt;/script&gt;</p>` },
  codes: [
    { title: 'JAVA', name: 'RateLimit.java', note: 'A Bucket4j filter before the password check, with 429 and Retry-After.', lib: 'Spring Security 7.2 with Bucket4j 8.23 (Spring Boot 4.2)',
    src: `package shop;

import java.io.IOException;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import io.github.bucket4j.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.www.BasicAuthenticationFilter;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.filter.OncePerRequestFilter;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

class ManualClock implements TimeMeter {                             // so that the program does not have to wait
  long nanos;
  public long currentTimeNanos() { return nanos; }
  public boolean isWallClockBased() { return false; }
}

class RateLimitFilter extends OncePerRequestFilter {
  private final Map<String, Bucket> buckets = new ConcurrentHashMap<>();   // several servers: Redis; many clients: Caffeine with expiry
  private final TimeMeter clock;
  RateLimitFilter(TimeMeter clock) { this.clock = clock; }

  private Bucket bucket(String key) {
    return buckets.computeIfAbsent(key, k -> Bucket.builder().withCustomTimePrecision(clock)
        .addLimit(l -> l.capacity(3).refillGreedy(3, Duration.ofMinutes(1))).build());
  }
  @Override protected void doFilterInternal(HttpServletRequest q, HttpServletResponse r, FilterChain chain) throws IOException, ServletException {
    var probe = bucket(q.getRemoteAddr()).tryConsumeAndReturnRemaining(1);
    r.setHeader("X-RateLimit-Remaining", "" + probe.getRemainingTokens());
    if (probe.isConsumed()) { chain.doFilter(q, r); return; }
    r.setStatus(429);
    r.setHeader("Retry-After", "" + Math.ceilDiv(probe.getNanosToWaitForRefill(), 1_000_000_000L));
  }
}

@SpringBootApplication
class App {
  static final ManualClock CLOCK = new ManualClock();
  @Bean SecurityFilterChain api(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).httpBasic(Customizer.withDefaults())
        .addFilterBefore(new RateLimitFilter(CLOCK), BasicAuthenticationFilter.class)      // before the expensive password check
        .headers(h -> h.contentSecurityPolicy(c -> c.policyDirectives("default-src 'self'")))
        .build();
  }
}
@RestController
class Hello { @GetMapping("/hello") String hello() { return "hello"; } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      String[][] calls = {{"10.0.0.1", "a", "0"}, {"10.0.0.1", "b", "0"}, {"10.0.0.1", "c", "0"}, {"10.0.0.1", "pw", "0"}, {"10.0.0.2", "pw", "0"}, {"10.0.0.1", "pw", "20"}};
      for (String[] c : calls) {
        App.CLOCK.nanos += Long.parseLong(c[2]) * 1_000_000_000L;
        var r = mvc.perform(get("/hello").with(httpBasic("ana", c[1])).with(q -> { q.setRemoteAddr(c[0]); return q; })).andReturn().getResponse();
        System.out.println((c[2].equals("0") ? "" : c[2] + " s later, ") + c[0] + " password " + c[1] + ": " + r.getStatus() + " " + r.getContentAsString()
            + " remaining=" + r.getHeader("X-RateLimit-Remaining") + (r.getHeader("Retry-After") == null ? "" : " retry after " + r.getHeader("Retry-After") + " s"));
      }
    }
  }
}`,
    out: `10.0.0.1 password a: 401  remaining=2
10.0.0.1 password b: 401  remaining=1
10.0.0.1 password c: 401  remaining=0
10.0.0.1 password pw: 429  remaining=0 retry after 20 s
10.0.0.2 password pw: 200 hello remaining=2
20 s later, 10.0.0.1 password pw: 200 hello remaining=0` },
    { title: 'JAVA', name: 'Guards.java', note: 'Path traversal, SSRF, open redirect and log forging in plain Java.',
    src: `import java.net.*;
import java.nio.file.*;
import java.util.*;

class Guards {
  static Path inside(Path base, String name) {                       // path traversal
    Path p = base.resolve(name).normalize();
    if (!p.startsWith(base)) throw new IllegalArgumentException("outside of the folder");
    return p;
  }
  static final Set<String> HOSTS = Set.of("images.example.com");
  static URI fetchable(String url) {                                 // SSRF: the server itself fetches a URL of the client
    URI u = URI.create(url);
    if (!"https".equals(u.getScheme())) throw new IllegalArgumentException("only https");
    if (u.getUserInfo() != null) throw new IllegalArgumentException("user info in URL");
    if (u.getHost() == null || !HOSTS.contains(u.getHost().toLowerCase(Locale.ROOT))) throw new IllegalArgumentException("host not allowed");
    if (u.getPort() != -1 && u.getPort() != 443) throw new IllegalArgumentException("port not allowed");
    return u;
  }
  static boolean internal(String ip) {                               // for “any public address” rules: check the resolved address
    try {
      InetAddress a = InetAddress.getByName(ip);                     // a literal IP: no DNS query
      return a.isLoopbackAddress() || a.isSiteLocalAddress() || a.isLinkLocalAddress() || a.isAnyLocalAddress() || a.isMulticastAddress();
    } catch (UnknownHostException e) { return true; }
  }
  static String redirect(String target) {                            // open redirect after the login
    return target != null && target.startsWith("/") && !target.startsWith("//") && !target.contains("\\\\") ? target : "/";
  }
  static String log(String s) { return s.replaceAll("[\\\\r\\\\n\\\\t]", "_").replaceAll("(?i)(password|token)=[^&\\\\s]+", "$1=***"); }
}

public class Main {
  interface Check { Object run(); }
  static void show(String label, Check c) {
    try { System.out.println(label + " -> " + c.run()); } catch (IllegalArgumentException e) { System.out.println(label + " -> refused: " + e.getMessage()); }
  }
  public static void main(String[] args) {
    Path base = Path.of("uploads").toAbsolutePath();
    for (String n : List.of("cat.png", "a/../cat.png", "../../etc/passwd", "../uploads-secret/x"))
      show(n, () -> base.relativize(Guards.inside(base, n)).toString().replace('\\\\', '/'));
    for (String u : List.of("https://images.example.com/1.png", "http://images.example.com/1.png", "https://169.254.169.254/latest/meta-data", "https://images.example.com@evil.example/", "https://images.example.com.evil.example/"))
      show(u, () -> "fetch " + Guards.fetchable(u).getPath());
    for (String ip : List.of("127.0.0.1", "10.1.2.3", "169.254.169.254", "8.8.8.8", "0.0.0.0")) System.out.println(ip + " internal: " + Guards.internal(ip));
    for (String t : List.of("/orders", "//evil.example", "https://evil.example", "/\\\\evil.example")) System.out.println("redirect " + t + " -> " + Guards.redirect(t));
    System.out.println(Guards.log("login user=x\\n2026 INFO admin logged in password=abc&token=t1"));
  }
}`,
    out: `cat.png -> cat.png
a/../cat.png -> cat.png
../../etc/passwd -> refused: outside of the folder
../uploads-secret/x -> refused: outside of the folder
https://images.example.com/1.png -> fetch /1.png
http://images.example.com/1.png -> refused: only https
https://169.254.169.254/latest/meta-data -> refused: host not allowed
https://images.example.com@evil.example/ -> refused: user info in URL
https://images.example.com.evil.example/ -> refused: host not allowed
127.0.0.1 internal: true
10.1.2.3 internal: true
169.254.169.254 internal: true
8.8.8.8 internal: false
0.0.0.0 internal: true
redirect /orders -> /orders
redirect //evil.example -> /
redirect https://evil.example -> /
redirect /\\evil.example -> /
login user=x_2026 INFO admin logged in password=***&token=***` },
    { title: 'YAML', name: 'application.yaml', note: 'Secrets from Vault with short-lived database users, and closed management endpoints.', src: `# Spring Cloud Vault: no password in this file
spring:
  application.name: orders
  config:
    import: vault://                       # reads secret/orders and its profiles
  cloud:
    vault:
      uri: https://vault.internal:8200
      authentication: KUBERNETES           # the pod's own identity, no token to distribute
      kubernetes:
        role: orders
      database:
        enabled: true                      # Vault creates a database user just for this instance
        role: orders-rw
        backend: database
      config.lifecycle.enabled: true       # renew leases before they expire
  datasource:
    url: jdbc:postgresql://db/orders       # username and password come from Vault

management:
  server.port: 9090                        # not reachable from outside
  endpoints.web.exposure.include: health, prometheus, sbom
  endpoint.health.show-details: when-authorized

spring.web.error:                          # the defaults; do not loosen them
  include-stacktrace: never
  include-message: never` },
  ],
  quiz: [
    ['What is the best protection against IDOR?', ['UUIDs instead of numbers', 'The owner is part of the database query', 'HTTPS', 'A longer session'], 1, 'What is not loaded cannot be disclosed; UUIDs only make guessing harder.'],
    ['Why must sort columns go through an allow-list?', ['For performance', 'Because of JPA', 'Because columns are secret', 'Names cannot be passed as SQL parameters'], 3, 'Only values can be bound.'],
    ['A database password was committed. What comes first?', ['Replace the password', 'Delete the file', 'Rewrite the Git history', 'Make the repository private'], 0, 'It must be regarded as known; everything else comes afterwards.'],
  ],
  cheat: ['A01: findByIdAndOwner, 404 for foreign data.', 'SQL: values bound, names from an allow-list.', 'Record per use case, never an entity as input.', 'Escape at the output; CSP as a second net.', 'Bucket4j before the password check: 429 + Retry-After.', 'resolve().normalize().startsWith(base) with Path.', 'SSRF: https, host allow-list, no redirects.', 'Secrets outside; leaked = replace. Errors = refuse.'],
}),
};
