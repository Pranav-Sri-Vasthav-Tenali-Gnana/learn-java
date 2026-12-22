export default {
'security-architecture': [
  ['m', 'What is Spring Security for a servlet application, technically?', ['A Tomcat plugin', 'A set of controllers', 'A list of servlet filters in front of the DispatcherServlet', 'A Java agent'], 2, 'Every request passes through the filters before a controller sees it.'],
  ['m', 'What does `DelegatingFilterProxy` do?', ['It passes requests from the servlet container to a filter bean in the Spring context', 'It checks passwords', 'It chooses the controller', 'It encrypts cookies'], 0, 'It is only a bridge; the bean is called springSecurityFilterChain.'],
  ['m', 'Several `SecurityFilterChain` beans match a request. Which filters run?', ['Those of all chains', 'Those of the first matching chain', 'Those of the last chain', 'Those of the longest pattern'], 1, 'FilterChainProxy stops at the first match.'],
  ['m', 'No `SecurityFilterChain` matches a request. What happens?', ['403', '404', 'The default chain of Boot steps in', 'The request reaches the controller without protection'], 3, 'So the last chain should have no securityMatcher and catch everything.'],
  ['m', 'What is the difference between `securityMatcher` and `requestMatchers`?', ['None', 'securityMatcher selects the chain, requestMatchers a rule within it', 'securityMatcher is for POST only', 'requestMatchers was removed in version 7'], 1, 'The first is called on http, the second inside authorizeHttpRequests.'],
  ['m', 'Which filter checks your URL rules?', ['AuthorizationFilter', 'CsrfFilter', 'ExceptionTranslationFilter', 'HeaderWriterFilter'], 0, 'It stands at the end of the chain.'],
  ['m', 'An anonymous user asks for a protected page. Who produces the 302 to the login page?', ['AccessDeniedHandler', 'LogoutFilter', 'AuthenticationEntryPoint', 'The controller'], 2, 'ExceptionTranslationFilter calls the entry point for anonymous users.'],
  ['m', 'A logged-in user has too few rights. Which status is correct?', ['401', '302', '404', '403'], 3, 'The identity is known, so logging in again would not help.'],
  ['m', 'Where does `SecurityContextHolder` store the context by default?', ['In a static field', 'In a ThreadLocal', 'In the database', 'In a cookie'], 1, 'That is why other threads do not see it.'],
  ['m', 'Why should you create a new context with `createEmptyContext()` when setting a login by hand?', ['Because the old object may be shared by several threads', 'Because getContext() returns null', 'Because it is faster', 'Because of CSRF'], 0, 'Changing a shared context could give another request the wrong identity.'],
  ['m', 'What is `AnonymousAuthenticationFilter` for?', ['It hides the IP address', 'It logs users out', 'It blocks guests', 'It puts a guest object into an empty context'], 3, 'Code can then ask for authorities without a null check.'],
  ['m', 'A security filter is a `@Component` and is also added with `addFilterBefore`. What is the problem?', ['It is never called', 'It does not compile', 'Boot also registers it directly with Tomcat', 'It runs after the controller'], 2, 'Create it with new, or disable the registration with a FilterRegistrationBean.'],
  ['m', 'Which logging setting explains most 403 answers?', ['`logging.level.org.springframework.security=DEBUG`', '`spring.security.show=true`', '`server.error.log=all`', '`debug.http=403`'], 0, 'The log then names the filter and the reason.'],
  ['m', 'Why is `permitAll()` better than `web.ignoring()` for public paths?', ['It is shorter', 'ignoring() answers 403', 'permitAll() switches off CSRF', 'Headers and the context are kept'], 3, 'ignoring() creates a chain without any filters.'],
  ['m', 'Which base class was removed in Spring Security 6?', ['OncePerRequestFilter', 'WebSecurityConfigurerAdapter', 'FilterChainProxy', 'UsernamePasswordAuthenticationToken'], 1, 'Today you publish SecurityFilterChain beans.'],
  ['m', 'Where should a filter for API keys be placed?', ['After the AuthorizationFilter', 'In front of Tomcat', 'Before the AnonymousAuthenticationFilter, for example before UsernamePasswordAuthenticationFilter', 'The place does not matter'], 2, 'The user must be known before the anonymous filter and the authorization run.'],
  ['m', 'An API key filter receives a request without a key. What should it normally do?', ['Continue with the chain and set nothing', 'Answer 401 at once', 'Answer 403', 'Create a session'], 0, 'Public URLs keep working; the AuthorizationFilter decides at the end.'],
  ['m', 'Which class do you use so that tasks in a pool know the user?', ['InheritableThreadLocal', 'SecurityContextRepository', 'ThreadLocalRandom', 'DelegatingSecurityContextExecutorService'], 3, 'It copies the context at submit and clears it afterwards.'],
  ['m', 'What does `StrictHttpFirewall` do?', ['Limits requests per second', 'Refuses suspicious URLs, for example with `//` or `;`', 'Closes ports', 'Checks TLS certificates'], 1, 'Such URLs could be interpreted differently by the matcher and the controller.'],
  ['m', 'You define your own `SecurityFilterChain` without `formLogin`. What happens to the generated login page?', ['It stays', 'It moves to /signin', 'It disappears', 'It only shows errors'], 2, 'Your bean replaces Boot’s default chain completely.'],
  ['o', `import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null));
    String[] seen = new String[1];
    Thread t = new Thread(() -> seen[0] = String.valueOf(SecurityContextHolder.getContext().getAuthentication()));
    t.start();
    t.join();
    System.out.println(SecurityContextHolder.getContext().getAuthentication().getName() + " " + seen[0]);
  }
}`, ['ana ana', 'ana null', 'null ana', 'null null'], 1, 'The new thread has its own, empty context.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.core.context.*;
import org.springframework.security.authentication.*;
import org.springframework.security.concurrent.DelegatingSecurityContextRunnable;

public class Main {
  public static void main(String[] args) throws Exception {
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null));
    Runnable show = () -> System.out.println(SecurityContextHolder.getContext().getAuthentication().getName());
    Thread t = new Thread(new DelegatingSecurityContextRunnable(show));
    SecurityContextHolder.clearContext();
    t.start();
    t.join();
    System.out.println(SecurityContextHolder.getContext().getAuthentication());
  }
}`, ['null\nnull', 'ana\nana', 'anonymousUser\nnull', 'ana\nnull'], 3, 'The wrapper took the context when it was created; the main thread cleared its own.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import jakarta.servlet.*;
import org.springframework.security.web.*;
import org.springframework.security.web.util.matcher.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Filter a = (q, r, c) -> { System.out.print("A "); c.doFilter(q, r); };
    Filter b = (q, r, c) -> { System.out.print("B "); c.doFilter(q, r); };
    var proxy = new FilterChainProxy(List.of(
        new DefaultSecurityFilterChain(q -> q.getRequestURI().startsWith("/api"), a),
        new DefaultSecurityFilterChain(AnyRequestMatcher.INSTANCE, b)));
    for (String url : List.of("/api/x", "/home")) {
      proxy.doFilter(new MockHttpServletRequest("GET", url), new MockHttpServletResponse(), new MockFilterChain());
      System.out.println(url);
    }
  }
}`, ['A /api/x\nB /home', 'A B /api/x\nB /home', 'A B /api/x\nA B /home', 'B /api/x\nB /home'], 0, 'Only the first matching chain is used.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import jakarta.servlet.*;
import org.springframework.security.web.*;
import org.springframework.security.web.util.matcher.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Filter a = (q, r, c) -> { System.out.print("A "); c.doFilter(q, r); };
    Filter b = (q, r, c) -> { System.out.print("B "); c.doFilter(q, r); };
    var proxy = new FilterChainProxy(List.of(
        new DefaultSecurityFilterChain(AnyRequestMatcher.INSTANCE, b),
        new DefaultSecurityFilterChain(q -> q.getRequestURI().startsWith("/api"), a)));
    proxy.doFilter(new MockHttpServletRequest("GET", "/api/x"), new MockHttpServletResponse(), new MockFilterChain());
    System.out.println("end");
  }
}`, ['A end', 'A B end', 'B end', 'B A end'], 2, 'The chain for everything stands first, so the special one is never reached.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import jakarta.servlet.*;
import org.springframework.security.web.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.*;
import org.springframework.security.web.util.matcher.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Filter login = (q, r, c) -> {
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null));
      c.doFilter(q, r);
      System.out.println("inside " + SecurityContextHolder.getContext().getAuthentication().getName());
    };
    new FilterChainProxy(new DefaultSecurityFilterChain(AnyRequestMatcher.INSTANCE, login))
        .doFilter(new MockHttpServletRequest("GET", "/"), new MockHttpServletResponse(), new MockFilterChain());
    System.out.println("outside " + SecurityContextHolder.getContext().getAuthentication());
  }
}`, ['inside ana\noutside ana', 'inside null\noutside null', 'inside ana\noutside anonymousUser', 'inside ana\noutside null'], 3, 'FilterChainProxy clears the holder in a finally block.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.web.*;
import org.springframework.security.web.util.matcher.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var proxy = new FilterChainProxy(new DefaultSecurityFilterChain(AnyRequestMatcher.INSTANCE, List.of()));
    for (String url : List.of("/a/b", "/a//b", "/a;x=1", "/a/../b")) {
      var res = new MockHttpServletResponse();
      proxy.doFilter(new MockHttpServletRequest("GET", url), res, new MockFilterChain());
      System.out.print(res.getStatus() + " ");
    }
  }
}`, ['200 200 200 200', '200 400 400 400', '200 200 400 400', '403 403 403 403'], 1, 'The StrictHttpFirewall refuses URLs that are not normalised or contain a semicolon.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.access.*;
import org.springframework.security.web.authentication.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.authentication.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var filter = new ExceptionTranslationFilter(new HttpStatusEntryPoint(org.springframework.http.HttpStatus.UNAUTHORIZED));
    var anonymous = new AnonymousAuthenticationToken("k", "guest", AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS"));
    var ana = new TestingAuthenticationToken("ana", null, "ROLE_USER");
    for (var who : List.of(anonymous, ana)) {
      SecurityContextHolder.getContext().setAuthentication(who);
      var res = new MockHttpServletResponse();
      filter.doFilter(new MockHttpServletRequest("GET", "/"), res, (q, r) -> { throw new AccessDeniedException("no"); });
      System.out.print(res.getStatus() + " ");
    }
  }
}`, ['401 403', '403 403', '401 401', '403 401'], 0, 'The same exception: anonymous users go to the entry point, known ones to the AccessDeniedHandler.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.mock.web.*;
import org.springframework.web.filter.OncePerRequestFilter;

class Count extends OncePerRequestFilter {
  int runs;
  protected void doFilterInternal(HttpServletRequest q, HttpServletResponse r, FilterChain c) throws java.io.IOException, ServletException {
    runs++;
    c.doFilter(q, r);
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    Count f = new Count();
    var q = new MockHttpServletRequest("GET", "/");
    var r = new MockHttpServletResponse();
    f.doFilter(q, r, (q2, r2) -> f.doFilter(q2, r2, new MockFilterChain()));
    System.out.println(f.runs);
  }
}`, ['0', '2', '1', 'StackOverflowError'], 2, 'A request attribute marks the filter as already run; the second pass is skipped.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.authentication.*;
import org.springframework.security.core.authority.AuthorityUtils;

public class Main {
  public static void main(String[] args) throws Exception {
    var out = UsernamePasswordAuthenticationToken.authenticated("ana", "pw", AuthorityUtils.createAuthorityList("ROLE_USER"));
    var in = UsernamePasswordAuthenticationToken.unauthenticated("ana", "pw");
    System.out.println(in.isAuthenticated() + " " + in.getAuthorities().size() + " " + out.isAuthenticated() + " " + out.getAuthorities());
  }
}`, ['true 0 true [ROLE_USER]', 'false 0 true [ROLE_USER]', 'false 1 true [ROLE_USER]', 'false 0 false []'], 1, 'The factory method decides whether the token is a claim or a result.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;

public class Main {
  interface Chain { void next(String request); }
  interface Filter { void run(String request, Chain chain); }

  static Chain build(List<Filter> filters, Chain end) {
    Chain c = end;
    for (int i = filters.size() - 1; i >= 0; i--) {
      Filter f = filters.get(i);
      Chain rest = c;
      c = r -> f.run(r, rest);
    }
    return c;
  }
  public static void main(String[] args) {
    Filter a = (r, c) -> { System.out.print("a( "); c.next(r); System.out.print(") "); };
    Filter b = (r, c) -> { if (r.equals("ok")) c.next(r); else System.out.print("stop "); };
    Chain all = build(List.of(a, b), r -> System.out.print("controller "));
    all.next("ok");
    all.next("bad");
  }
}`, ['a( controller ) a( controller stop )', 'controller a( ) stop a( )', 'a( controller ) stop', 'a( controller ) a( stop )'], 3, 'A filter that does not call next ends the chain, but the outer filters still finish their work.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;

public class Main {
  static final InheritableThreadLocal<String> USER = new InheritableThreadLocal<>();

  public static void main(String[] args) throws Exception {
    ExecutorService pool = Executors.newFixedThreadPool(1);
    for (String name : List.of("ana", "bob")) {
      USER.set(name);
      System.out.println(name + " -> " + pool.submit(() -> USER.get()).get());
    }
    pool.shutdown();
  }
}`, ['ana -> ana\nbob -> ana', 'ana -> ana\nbob -> bob', 'ana -> null\nbob -> null', 'ana -> null\nbob -> ana'], 0, 'The value is inherited only when the thread is created. That is why MODE_INHERITABLETHREADLOCAL is dangerous with pools.'],
  ['o', `import java.util.*;
import org.springframework.security.web.access.*;
import org.springframework.security.web.authentication.*;
import org.springframework.security.web.csrf.*;
import org.springframework.security.web.context.*;
import org.springframework.security.web.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.context.annotation.*;
import org.springframework.mock.web.MockServletContext;
import org.springframework.web.context.support.AnnotationConfigWebApplicationContext;

@Configuration
@EnableWebSecurity
class Config {
  @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).build();
  }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigWebApplicationContext()) {
      ctx.setServletContext(new MockServletContext());
      ctx.register(Config.class);
      ctx.refresh();
      var names = ctx.getBean(FilterChainProxy.class).getFilterChains().get(0).getFilters().stream().map(f -> f.getClass().getSimpleName()).toList();
      System.out.println(names.contains("CsrfFilter") + " " + names.contains("UsernamePasswordAuthenticationFilter") + " " + names.getLast());
    }
  }
}`, ['true true AuthorizationFilter', 'false false AuthorizationFilter', 'true false AuthorizationFilter', 'true false ExceptionTranslationFilter'], 2, 'CSRF protection is on by default; a login form exists only if you ask for it. The authorization check is last.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['t', 'Describe the way of an HTTP request through Spring Security.', 'Tomcat calls its servlet filters. One of them is the DelegatingFilterProxy, which knows no rules but passes the request to the Spring bean springSecurityFilterChain, a FilterChainProxy. That one has a list of SecurityFilterChain objects, each with a matcher and filters, and takes the first chain whose matcher fits.\nThe filters of this chain run in a fixed order: the SecurityContextHolderFilter loads an existing login, headers are written, CSRF is checked, login filters try to identify the user, the anonymous filter fills the gap. At the end the AuthorizationFilter evaluates the URL rules. If it throws, the ExceptionTranslationFilter turns this into 401, a redirect or 403. Only if everything agrees does the DispatcherServlet see the request. Finally the context is cleared, since Tomcat reuses the thread.'],
  ['t', 'What is the difference between 401 and 403, and who decides about it in Spring Security?', '401 means: I do not know who you are, authenticate and try again. It comes with a WWW-Authenticate header. 403 means: I know who you are, and you may not do this; repeating the login changes nothing.\nThe AuthorizationFilter only throws an AccessDeniedException. The ExceptionTranslationFilter looks into the context: if the user is anonymous or remember-me, it calls the AuthenticationEntryPoint, which answers 401 or redirects to the login page. Otherwise it calls the AccessDeniedHandler with 403. Two practical remarks: without form, Basic or bearer login there is no suitable entry point, so anonymous users get 403 as well. And a missing CSRF token also gives 403, even though the role is correct.'],
  ['t', 'How and why would you configure two filter chains?', 'A web page with a browser needs a login form, a session and CSRF protection. A REST API for programs needs 401 instead of a redirect, no session and no CSRF token. One chain cannot fulfil both. So I define two beans of type SecurityFilterChain.\nThe first gets @Order(1) and http.securityMatcher("/api/**"), with stateless session management and bearer tokens. The second has a higher order value and no securityMatcher, so it catches everything else and has the form login. The order is important, because the FilterChainProxy uses the first match only. A third chain for the actuator endpoints is common too. I test with MockMvc that an API call without a token gives 401 and that a page redirects.'],
  ['t', 'A colleague says: “In my @Async method the user is suddenly null.” Explain and solve it.', 'The SecurityContext lies in a ThreadLocal, thus it belongs to the request thread. An @Async method runs in a thread of an executor, whose ThreadLocal is empty. With @PreAuthorize this leads to an AuthenticationCredentialsNotFoundException.\nThe solution is to hand the context over explicitly: a DelegatingSecurityContextAsyncTaskExecutor around the executor copies it when the task is submitted and clears it at the end. For a plain ExecutorService there is DelegatingSecurityContextExecutorService. I would not use the inheritable mode, because pool threads inherit only when they are created and would later work with a wrong identity. Often the best way is not to need the context at all: read the user id in the controller and pass it as a parameter.'],
  ['t', 'How do you write a custom authentication filter, and which mistakes do you avoid?', 'I extend OncePerRequestFilter, read the credential from the request, for example an X-Api-Key header, and check it, best through the AuthenticationManager. If it is valid, I create an empty SecurityContext, set an authenticated token and store it in the SecurityContextHolder. Then I call the chain.\nMistakes: answering 401 when the header is missing, which breaks public URLs; calling the chain after an error answer was already written; changing the existing context instead of creating a new one; and declaring the filter as a bean, since Boot then registers it with Tomcat a second time. I add it with addFilterBefore(new …, UsernamePasswordAuthenticationFilter.class). Keys are compared in constant time and stored as hashes.'],
  ['t', 'What is the SecurityContextHolder, and why is it cleared after each request?', 'It is the place where code asks for the current user. It holds a SecurityContext with the Authentication object: principal, erased credentials and authorities. The default strategy is a ThreadLocal, so each request thread sees only its own user and no parameter has to be passed through all layers.\nTomcat reuses threads. If the context were not removed, the next request in the same thread would run with the identity of the previous user, one of the worst security holes imaginable. Therefore both the SecurityContextHolderFilter and the FilterChainProxy clear it in a finally block. Whoever sets a context by hand, for instance in a message listener, must do the same.'],
  ['t', 'Your POST request gives 403 although the user has the right role. How do you proceed?', 'First I set logging.level.org.springframework.security to DEBUG, because the reason is in the log. The most frequent one is a missing or outdated CSRF token: GET works, POST does not. For an API with tokens in the header I disable CSRF for that chain, for a page I send the token along.\nSecond: is the request in the chain I think it is? Another securityMatcher or a wrong order leads to other rules. Third: does the authority have the right name, since hasRole("ADMIN") looks for ROLE_ADMIN? Fourth: CORS, where a forbidden preflight also gives 403. Fifth: the original error was something else, for example 400, and the forwarding to /error hits a protected URL. The debug log distinguishes all five cases.'],
  ['t', 'Why is the order of filters in Spring Security fixed, and how do you influence it?', 'The filters depend on each other. The context must be loaded before anybody can ask for the user. CSRF must be checked before a login or logout is processed. The anonymous filter must come after all login filters, since it only fills an empty context. The ExceptionTranslationFilter must surround the AuthorizationFilter to catch its exception.\nTherefore there is an internal table with an order number for each known filter class, and the sequence of my calls on HttpSecurity has no influence. My own filters have no number, so I name a reference: addFilterBefore, addFilterAfter or addFilterAt. addFilterAt does not replace the existing one, both stand at the same position in an undefined order.'],
  ['t', 'What happens when you add the security starter to a Boot project without any configuration?', 'Auto-configuration creates a SecurityFilterChain with the rule anyRequest().authenticated(), with form login and HTTP Basic, CSRF protection, security headers and logout. Furthermore it creates an InMemoryUserDetailsManager with one user named user whose random password is printed in the log at start-up; with spring.security.user.* you can set both.\nEach part backs off separately. If I define a SecurityFilterChain bean, the default chain disappears, but the generated user remains. If I define a UserDetailsService, an AuthenticationProvider or an AuthenticationManager, the user disappears. The idea is secure by default: a forgotten configuration closes the application instead of opening it.'],
  ['t', 'When would you use web.ignoring(), and why does the log warn about it?', 'web.ignoring() creates a filter chain without filters for a path. Formerly this was recommended for static resources, because each request read the session. Since version 6 the session is loaded lazily, only when someone asks for the user, so the advantage is hardly measurable.\nThe disadvantages remain: no security headers such as nosniff, no user in the context even if someone is logged in, and a controller that later ends up under the same path is unprotected. That is why Spring logs the recommendation to use permitAll via HttpSecurity#authorizeHttpRequests instead. I would use ignoring only in tests or for a measured special case.'],
  ['c', 'A filter chain proxy', 'Write class `Proxy` with `Proxy add(Predicate<String> matcher, List<UnaryOperator<String>> filters)` and `String handle(String path)`. The **first** matching chain is applied: its filters transform the text one after another, starting with the path. A filter that returns `null` stops the chain, and the result is `"blocked"`. Without a matching chain the result is `"open:" + path`.', `import java.util.*;
import java.util.function.*;
class Proxy {
  private final List<Predicate<String>> matchers = new ArrayList<>();
  private final List<List<UnaryOperator<String>>> chains = new ArrayList<>();
  Proxy add(Predicate<String> m, List<UnaryOperator<String>> f) { matchers.add(m); chains.add(f); return this; }
  String handle(String path) {
    String s = path;
    for (int i = 0; i < matchers.size(); i++)
      if (matchers.get(i).test(path)) for (var f : chains.get(i)) s = f.apply(s);
    return s;
  }
}`,
  `Proxy p = new Proxy()
    .add(x -> x.startsWith("/api"), List.of(s -> s + "+a", s -> s + "+b"))
    .add(x -> x.startsWith("/admin"), List.of(s -> null, s -> { throw new IllegalStateException("must not run"); }))
    .add(x -> !x.startsWith("/open"), List.of(s -> s + "+c"));
checkEq("/api/x+a+b", p.handle("/api/x"), "only the first chain");
checkEq("/home+c", p.handle("/home"), "last chain");
checkEq("blocked", p.handle("/admin"), "a filter stops the chain");
checkEq("open:/open/1", p.handle("/open/1"), "no chain");
checkEq("open:/x", new Proxy().handle("/x"), "empty proxy");`,
  `import java.util.*;
import java.util.function.*;
class Proxy {
  private record Chain(Predicate<String> matcher, List<UnaryOperator<String>> filters) { }
  private final List<Chain> chains = new ArrayList<>();
  Proxy add(Predicate<String> m, List<UnaryOperator<String>> f) { chains.add(new Chain(m, f)); return this; }
  String handle(String path) {
    for (Chain c : chains) {
      if (!c.matcher().test(path)) continue;
      String s = path;
      for (var f : c.filters()) {
        s = f.apply(s);
        if (s == null) return "blocked";
      }
      return s;
    }
    return "open:" + path;
  }
}`],
  ['c', 'Translate the denial', 'Write class `Translator` with `static String run(String user, Supplier<String> action, boolean html)`. `user` may be `null` (anonymous). If `action` throws a `SecurityException`, the result is: anonymous and `html` → `"302 /login"`, anonymous otherwise → `"401"`, known user → `"403"`. Also find a `SecurityException` that is wrapped as the cause of another `RuntimeException` (any depth). Other exceptions are passed on unchanged. Without an exception: `"200 " + result`.', `import java.util.function.*;
class Translator {
  static String run(String user, Supplier<String> action, boolean html) {
    try { return "200 " + action.get(); }
    catch (SecurityException e) { return "403"; }
  }
}`,
  `Supplier<String> no = () -> { throw new SecurityException("x"); };
checkEq("200 ok", Translator.run(null, () -> "ok", true), "no exception");
checkEq("302 /login", Translator.run(null, no, true), "anonymous browser");
checkEq("401", Translator.run(null, no, false), "anonymous program");
checkEq("403", Translator.run("ana", no, true), "known user");
checkEq("403", Translator.run("ana", () -> { throw new RuntimeException(new IllegalStateException(new SecurityException())); }, false), "wrapped twice");
RuntimeException other = new IllegalArgumentException("bug"); Object got = null;
try { Translator.run("ana", () -> { throw other; }, false); } catch (RuntimeException e) { got = e; }
check(got == other, "other exceptions are passed on unchanged");`,
  `import java.util.function.*;
class Translator {
  static String run(String user, Supplier<String> action, boolean html) {
    try { return "200 " + action.get(); }
    catch (RuntimeException e) {
      Throwable c = e;
      while (c != null && !(c instanceof SecurityException)) c = c.getCause();
      if (c == null) throw e;
      if (user != null) return "403";
      return html ? "302 /login" : "401";
    }
  }
}`],
  ['c', 'Carry the user into the pool', 'Write class `Ctx` with a static `ThreadLocal<String> USER` and `static <T> Callable<T> wrap(Callable<T> task)`. The wrapped task sees the user who was set **when wrap was called**. After the task the thread gets back the value it had before (removed if there was none), also if the task throws.', `import java.util.concurrent.*;
class Ctx {
  static final ThreadLocal<String> USER = new ThreadLocal<>();
  static <T> Callable<T> wrap(Callable<T> task) {
    return () -> { USER.set(USER.get()); return task.call(); };
  }
}`,
  `Ctx.USER.set("ana");
java.util.concurrent.Callable<String> c = Ctx.wrap(() -> Ctx.USER.get());
Ctx.USER.set("bob");
String r = "", bad = "";
try { r = c.call(); } catch (Exception e) { r = "exception"; }
checkEq("ana", r, "user at the time of wrap");
checkEq("bob", Ctx.USER.get(), "old value restored");
java.util.concurrent.Callable<String> f = Ctx.wrap(() -> { Ctx.USER.set("x"); throw new IllegalStateException("task"); });
Ctx.USER.remove();
try { f.call(); } catch (Exception e) { bad = e.getMessage(); }
checkEq("task", bad, "exception arrives");
check(Ctx.USER.get() == null, "cleared after an exception");
java.util.concurrent.Callable<String> n = Ctx.wrap(() -> String.valueOf(Ctx.USER.get()));
Ctx.USER.set("eve");
try { r = n.call(); } catch (Exception e) { r = "exception"; }
checkEq("null", r, "nobody was logged in at wrap"); checkEq("eve", Ctx.USER.get(), "restored again");`,
  `import java.util.concurrent.*;
class Ctx {
  static final ThreadLocal<String> USER = new ThreadLocal<>();
  private static void put(String u) { if (u == null) USER.remove(); else USER.set(u); }
  static <T> Callable<T> wrap(Callable<T> task) {
    String captured = USER.get();
    return () -> {
      String before = USER.get();
      put(captured);
      try { return task.call(); } finally { put(before); }
    };
  }
}`],
],
'authentication': [
  ['m', 'What does an `AuthenticationManager` do?', ['It checks URLs', 'It stores sessions', 'It writes cookies', 'It checks an Authentication and returns a fully filled one or throws'], 3, 'The interface has a single method, authenticate.'],
  ['m', 'How does `ProviderManager` find the right provider?', ['By `supports(Class)` of each provider, in order', 'By the bean name', 'By the URL', 'By the length of the password'], 0, 'The first provider that supports the token type and returns a result wins.'],
  ['m', 'What is the task of a `UserDetailsService`?', ['Comparing passwords', 'Loading a user by name', 'Creating sessions', 'Sending e-mails'], 1, 'The comparison is done by the provider with a PasswordEncoder.'],
  ['m', 'Why is `SHA-256` unsuitable for passwords?', ['It can be reversed', 'Its output is too long', 'It is far too fast, and without a salt equal passwords look equal', 'Java does not support it'], 2, 'Attackers try billions of candidates per second.'],
  ['m', 'What does a salt achieve?', ['Equal passwords get different hashes, prepared tables are useless', 'The hash can be decrypted', 'Checking becomes faster', 'The password becomes longer'], 0, 'The salt is not secret and is stored next to the hash.'],
  ['m', 'bcrypt cost 12 compared with cost 10:', ['1.2 times as slow', 'twice as slow', '100 times as slow', '4 times as slow'], 3, 'Each step doubles the number of rounds.'],
  ['m', 'How do you check a password with bcrypt?', ['`encode(raw).equals(stored)`', '`matches(raw, stored)`', '`decode(stored).equals(raw)`', '`stored.contains(raw)`'], 1, 'Each encode uses a new salt, so two results never match.'],
  ['m', 'What does `{noop}` in front of a stored password mean?', ['The user is locked', 'The hash is damaged', 'Plain text without hashing, for tests only', 'No password is needed'], 2, 'It selects the NoOpPasswordEncoder in the delegating encoder.'],
  ['m', '“Given that there is no default password encoder configured …” – what is missing?', ['The prefix such as {bcrypt} in front of the stored hash', 'A database driver', 'The CSRF token', 'The user name'], 0, 'DelegatingPasswordEncoder does not know which method to use.'],
  ['m', 'An unknown user tries to log in. Why does Spring throw `BadCredentialsException`?', ['A bug', 'The database is empty', 'Because the user is locked', 'So that nobody can test which accounts exist'], 3, 'hideUserNotFoundExceptions is true by default.'],
  ['m', 'Which class of exceptions stops the search in `ProviderManager` immediately?', ['BadCredentialsException', 'AccountStatusException, for example LockedException', 'UsernameNotFoundException', 'None'], 1, 'A locked account must not log in through another provider.'],
  ['m', 'What happens to the credentials after a successful login?', ['They are written to the log', 'They are stored in the session', 'They are erased from the token', 'They are sent back to the browser'], 2, 'ProviderManager calls eraseCredentials.'],
  ['m', 'A role is removed from a logged-in user in the database. When does it take effect with session logins?', ['At the next login', 'Immediately', 'After one minute', 'At the next GET'], 0, 'The authorities are in the session; end the session for immediate effect.'],
  ['m', 'Users are in your own table with bcrypt hashes. What do you implement?', ['AuthenticationProvider', 'SecurityContextRepository', 'AuthenticationEntryPoint', 'UserDetailsService'], 3, 'Only the place of the data is different, not the check.'],
  ['m', 'A device logs in with a signed message. What do you implement?', ['PasswordEncoder', 'AuthenticationProvider', 'UserDetails', 'CorsFilter'], 1, 'The proof itself is different from a password.'],
  ['m', 'When are old hashes replaced by the current method?', ['At start-up', 'Every night', 'At the login, if upgradeEncoding is true and a UserDetailsPasswordService exists', 'Never'], 2, 'Only then is the raw password available.'],
  ['m', 'What is special about Argon2id compared with bcrypt?', ['It also needs a lot of memory', 'It needs no salt', 'It is reversible', 'It is older'], 0, 'Memory makes attacks with graphics cards expensive.'],
  ['m', 'What does Spring’s bcrypt encoder do with a new password of 80 characters (ASCII)?', ['It uses the first 72 silently', 'It uses all 80', 'It returns null', 'It throws an exception'], 3, 'bcrypt uses at most 72 bytes; current versions refuse longer input.'],
  ['m', 'You publish an `AuthenticationManager` bean taken from `AuthenticationConfiguration`, but no `UserDetailsService`. What may happen at the login?', ['Everyone is let in', 'StackOverflowError', 'The user is anonymous', 'A new user is created'], 1, 'Boot’s default user backs off, and the manager ends up with itself as its parent.'],
  ['m', 'What does a `CompromisedPasswordChecker` check?', ['Whether the hash is damaged', 'Whether the password is long enough', 'Whether the password appears in known leaks', 'Whether the account is locked'], 2, 'Available since 6.3, with an implementation for Have I Been Pwned.'],
  ['o', `import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class Main {
  public static void main(String[] args) throws Exception {
    var e = new BCryptPasswordEncoder(4);
    String a = e.encode("pw"), b = e.encode("pw");
    System.out.println(a.equals(b) + " " + e.matches("pw", a) + " " + e.matches("pw", b) + " " + a.length());
  }
}`, ['true true true 60', 'false true true 60', 'false true false 60', 'false false false 72'], 1, 'Different salts, different texts, but both match.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var e = new DelegatingPasswordEncoder("bcrypt", Map.of("bcrypt", new BCryptPasswordEncoder(4), "noop", NoOpPasswordEncoder.getInstance()));
    System.out.println(e.encode("pw").startsWith("{bcrypt}$2a$04$") + " " + e.matches("pw", "{noop}pw") + " " + e.upgradeEncoding("{noop}pw"));
  }
}`, ['true true true', 'true false true', 'false true true', 'true true false'], 0, 'New hashes use bcrypt, old ones are recognised by the prefix and marked for an upgrade.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.crypto.factory.PasswordEncoderFactories;

public class Main {
  public static void main(String[] args) throws Exception {
    var e = PasswordEncoderFactories.createDelegatingPasswordEncoder();
    for (String stored : new String[] {"{noop}pw", "pw", "{magic}pw"}) {
      try { System.out.println(e.matches("pw", stored)); }
      catch (IllegalArgumentException x) { System.out.println("IllegalArgumentException"); }
    }
  }
}`, ['true\ntrue\nfalse', 'true\nfalse\nfalse', 'true\nIllegalArgumentException\nfalse', 'true\nIllegalArgumentException\nIllegalArgumentException'], 3, 'A missing prefix and an unknown one are both configuration errors, not wrong passwords.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

public class Main {
  public static void main(String[] args) throws Exception {
    var users = new InMemoryUserDetailsManager(User.withUsername("ana").password("{noop}pw").roles("USER").build());
    var m = new ProviderManager(new DaoAuthenticationProvider(users));
    for (String[] l : new String[][] {{"ana", "pw"}, {"ana", "x"}, {"zoe", "pw"}}) {
      try { System.out.println(m.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(l[0], l[1])).isAuthenticated()); }
      catch (AuthenticationException e) { System.out.println(e.getClass().getSimpleName()); }
    }
  }
}`, ['true\nBadCredentialsException\nUsernameNotFoundException', 'true\nfalse\nfalse', 'true\nBadCredentialsException\nBadCredentialsException', 'true\nBadCredentialsException\nProviderNotFoundException'], 2, 'A wrong password and an unknown user must look the same.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.*;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

public class Main {
  public static void main(String[] args) throws Exception {
    var users = new InMemoryUserDetailsManager(User.withUsername("bob").password("{noop}pw").roles("USER").accountLocked(true).build());
    var m = new ProviderManager(new DaoAuthenticationProvider(users));
    try { m.authenticate(UsernamePasswordAuthenticationToken.unauthenticated("bob", "WRONG")); }
    catch (AuthenticationException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['BadCredentialsException', 'LockedException', 'DisabledException', 'AccountExpiredException'], 1, 'The status is checked before the password, so the exception betrays that the account exists.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.authentication.*;
import org.springframework.security.core.*;

public class Main {
  static AuthenticationProvider provider(String name, Class<?> type, AuthenticationException error) {
    return new AuthenticationProvider() {
      public Authentication authenticate(Authentication in) {
        System.out.print(name + " ");
        if (error != null) throw error;
        return UsernamePasswordAuthenticationToken.authenticated(name + ":" + in.getName(), null, List.of());
      }
      public boolean supports(Class<?> t) { return t == type; }
    };
  }
  public static void main(String[] args) throws Exception {
    AuthenticationProvider a = provider("A", TestingAuthenticationToken.class, null);
    AuthenticationProvider b = provider("B", UsernamePasswordAuthenticationToken.class, new BadCredentialsException("b"));
    AuthenticationProvider c = provider("C", UsernamePasswordAuthenticationToken.class, null);
    var r = new ProviderManager(a, b, c).authenticate(UsernamePasswordAuthenticationToken.unauthenticated("ana", "x"));
    System.out.println("-> " + r.getName());
  }
}`, ['B C -> C:ana', 'A B C -> C:ana', 'B -> B:ana', 'A -> A:ana'], 0, 'A does not support the type; after wrong credentials in B the next provider is asked.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.core.userdetails.*;

public class Main {
  public static void main(String[] args) throws Exception {
    UserDetails u = User.withUsername("ana").password("x").roles("USER", "ADMIN").build();
    System.out.println(u.getAuthorities());
    try { User.withUsername("bob").password("x").roles("ROLE_USER"); }
    catch (IllegalArgumentException e) { System.out.println("refused"); }
  }
}`, ['[USER, ADMIN]\nrefused', '[ROLE_USER, ROLE_ADMIN]\nrefused', '[ROLE_ADMIN, ROLE_USER]\n', '[ROLE_ADMIN, ROLE_USER]\nrefused'], 3, 'roles() adds the prefix itself and refuses it in the input; the set is sorted.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.core.userdetails.*;

public class Main {
  public static void main(String[] args) throws Exception {
    UserDetails u = User.withUsername("ana").password("x").roles("USER").authorities("book:write").build();
    System.out.println(u.getAuthorities());
  }
}`, ['[ROLE_USER, book:write]', '[book:write, ROLE_USER]', '[book:write]', '[ROLE_USER]'], 2, 'roles() and authorities() overwrite each other; the last call counts.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;

public class Main {
  public static void main(String[] args) throws Exception {
    var users = new InMemoryUserDetailsManager(User.withUsername("ana").password("{noop}pw").roles("USER").build());
    var r = new ProviderManager(new DaoAuthenticationProvider(users)).authenticate(UsernamePasswordAuthenticationToken.unauthenticated("ana", "pw"));
    System.out.println(r.getCredentials() + " " + (r.getPrincipal() instanceof UserDetails) + " " + ((UserDetails) r.getPrincipal()).getPassword());
  }
}`, ['pw true {noop}pw', 'null true null', 'null false null', 'pw true null'], 1, 'After success the manager erases the password in the token and in the principal.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.security.*;
import java.util.*;

public class Main {
  static String hash(String pw, String salt) throws Exception {
    return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest((salt + pw).getBytes()));
  }
  public static void main(String[] args) throws Exception {
    System.out.println(hash("sun", "").equals(hash("sun", "")) + " " + hash("sun", "a1").equals(hash("sun", "b2")) + " " + hash("sun", "a1").length());
  }
}`, ['true false 64', 'false false 64', 'true true 64', 'true false 32'], 0, 'Without a salt equal passwords have equal hashes. 256 bits are 64 hex digits.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    String stored = "{bcrypt}$2a$10$abc";
    int end = stored.indexOf('}');
    String id = stored.substring(1, end), rest = stored.substring(end + 1);
    System.out.println(id + " " + rest.split("\\\\$").length + " " + (1 << Integer.parseInt(rest.split("\\\\$")[2])));
  }
}`, ['bcrypt 3 10', 'bcrypt 4 20', '{bcrypt 4 1024', 'bcrypt 4 1024'], 3, 'The text starts with $, so the first part is empty; cost 10 means 2^10 rounds.'],
  ['o', `import java.security.MessageDigest;

public class Main {
  static int slow(String a, String b) {
    int steps = 0;
    for (int i = 0; i < Math.min(a.length(), b.length()); i++) { steps++; if (a.charAt(i) != b.charAt(i)) break; }
    return steps;
  }
  public static void main(String[] args) {
    String secret = "abcdef";
    System.out.println(slow(secret, "xbcdef") + " " + slow(secret, "abcxef") + " " + slow(secret, "abcdef")
        + " " + MessageDigest.isEqual(secret.getBytes(), "abcxef".getBytes()));
  }
}`, ['6 6 6 false', '1 3 6 false', '1 4 6 false', '1 4 6 true'], 2, 'A comparison that stops early betrays how many characters are right. isEqual always looks at all bytes.'],
  ['t', 'Explain a form login in Spring Security step by step.', 'UsernamePasswordAuthenticationFilter reacts to POST /login, reads name and password and creates an unauthenticated UsernamePasswordAuthenticationToken. It passes it to the AuthenticationManager, usually a ProviderManager, which looks for a provider that supports this type. The DaoAuthenticationProvider loads the user through the UserDetailsService, checks locked and disabled, compares the password with the PasswordEncoder and finally checks whether the password has expired.\nThe result is a new, authenticated token with the authorities; the credentials are erased. The filter then changes the session id, stores the SecurityContext in the session, publishes an event and redirects to the page originally requested. In the case of an error it redirects to /login?error. All later requests read the context from the session without a password check.'],
  ['t', 'Why bcrypt or Argon2 and not SHA-256 for passwords?', 'A general hash function is built for speed. If the table is stolen, an attacker with graphics cards tries billions of candidates per second, and without a salt one calculation is valid for all users at once. Most passwords fall within hours.\nPassword functions are deliberately slow and have a salt per user built in. With bcrypt the cost factor doubles the work with each step, so it can be adapted to newer hardware. Argon2id also needs a large amount of memory per attempt, which takes away the advantage of graphics cards, and is the first choice of OWASP. The result contains algorithm, parameters and salt, so nothing has to be stored separately. The cost is chosen so that a check takes some 100 ms on my server.'],
  ['t', 'You must replace the password hashing method in a running system. How do you do it?', 'Hashes cannot be converted, because the password is unknown. So I store the method together with the hash: Spring’s DelegatingPasswordEncoder writes a prefix such as {bcrypt}. New and changed passwords use the new method, old ones are still checked with the old one. For an old table without prefixes I add the prefix with one SQL update or set a default encoder for matches.\nAt the login the raw password is available for a moment. If upgradeEncoding says that the hash is outdated, a UserDetailsPasswordService stores a new one. For unsafe methods such as MD5 I do not wait: I immediately wrap the old hash, bcrypt(md5), with a prefix of its own. Accounts that remain inactive for long get a reset by e-mail.'],
  ['t', 'What is the difference between an AuthenticationProvider and a UserDetailsService?', 'The provider carries out one kind of login: it takes a token, checks the proof and returns an authenticated token or throws. The UserDetailsService is only a data source with one method that loads a user by name. The DaoAuthenticationProvider combines the two: service for loading, PasswordEncoder for comparing.\nIf my users are in another table or in another system but have passwords as usual, I write a UserDetailsService. If the proof is something else, a one-time code, a signature, a call to an external system, I write a provider with its own token type and return true in supports only for that. Loading and checking stay separate, which makes both easy to test. A UserDetailsService is also useful without a login, for instance for remember-me.'],
  ['t', 'Which information may a failed login give to the outside?', 'Only that it failed. If the message distinguishes “unknown user” from “wrong password”, anybody can check a list of e-mail addresses against my shop. Spring therefore turns UsernameNotFoundException into BadCredentialsException and even calculates a hash for unknown users so that the response time is the same.\nLess well known is that LockedException and DisabledException are thrown before the password check. If I show “account locked”, I confirm that the account exists, even to someone with a wrong password. So: one neutral text for all cases, the exact reason in the log together with IP and time, and an e-mail to the owner if the account is locked. The same thought applies to registration and password reset, which should always say “if the address exists, we have sent a mail”.'],
  ['t', 'How do you log a user in from your own controller, for example with JSON?', 'I inject the AuthenticationManager and call authenticate with an unauthenticated token of name and password. With the result I create an empty SecurityContext, set the authentication and put it in the SecurityContextHolder. Since Spring Security 6 that is not enough: I must also save the context explicitly with a SecurityContextRepository, otherwise the next request is anonymous again. I should also change the session id against session fixation.\nThe manager is published as a bean, best built explicitly with a ProviderManager and a DaoAuthenticationProvider. If I take it from AuthenticationConfiguration, I need a UserDetailsService bean of my own, otherwise there is an endless recursion. A failed login throws an AuthenticationException, which I turn into 401. CSRF protection stays switched on for the login endpoint.'],
  ['t', 'A user’s role was revoked, but the user can still do everything. Why, and what do you do?', 'With session logins the authorities are determined once, at the login, and are then in the SecurityContext in the session. Later requests read only the session. With JWTs it is the same: the roles are in the token until it expires.\nPossible measures: end the sessions of the user, through the SessionRegistry or, with Spring Session, by deleting the entries found by user name. Or give each user a version number that is stored in the session and compared at each request with a cached value. Or do not put fine-grained rights into the session at all, but check them in the service against the database. For tokens I choose a short life time and refuse the refresh. Which one is right depends on how quickly the revocation has to work.'],
  ['t', 'How do you protect a login against brute force and credential stuffing?', 'Credential stuffing uses real pairs of address and password from other leaks, so password rules do not help. First, a rate limit before the expensive hash comparison: per IP address and per account, with increasing waiting times. Second, check new passwords against known leaks; Spring offers CompromisedPasswordChecker for this. Third, a second factor, or better passkeys, which make stolen passwords worthless.\nLocking accounts hard after five errors is risky, because an attacker can thereby lock out all customers. I prefer delays, a CAPTCHA after several errors and a notification by e-mail for a login from a new device. Finally monitoring: a sudden rise in failed logins should trigger an alarm; Spring publishes events for that such as AuthenticationFailureBadCredentialsEvent.'],
  ['t', 'What is in the Authentication object, and what changed in Spring Security 7?', 'The principal, meaning who it is, usually a UserDetails or a Jwt; the credentials, the proof, erased after success; the details, for example IP address and session id; the authorities, a collection of GrantedAuthority; and the flag authenticated. The same type serves as a request and as a result.\nIn version 7 each login mechanism adds a FactorGrantedAuthority, for instance FACTOR_PASSWORD, FACTOR_OTT or FACTOR_WEBAUTHN, together with the time of issue. So rules can demand that somebody has presented two factors or has entered the password within the last five minutes. For existing code this means: the list of authorities contains additional entries. Tests that compare the whole list exactly have to be adapted.'],
  ['t', 'How large should the cost factor be, and what must be considered?', 'There is no universal number; I measure on the production hardware. A guideline is some 100 milliseconds up to one second per check. With bcrypt this is usually cost 10 to 12 today, and each step doubles the time. For Argon2id OWASP recommends at least 19 MB of memory with two iterations.\nA slow function also costs me: 50 logins per second with 250 ms each occupy more than twelve CPU cores. Therefore I limit attempts beforehand and never hash per request; HTTP Basic with bcrypt on each API call is a well-known performance trap, tokens or sessions solve it. As the cost is part of the stored hash, I can raise it later; upgradeEncoding recognises lower values, and hashes are renewed at the next login. In tests I use cost 4.'],
  ['c', 'A delegating encoder', 'Write class `Delegating` with constructor `Delegating(String current, Map<String, UnaryOperator<String>> methods)` (each method calculates a hash from a password) and the methods `String encode(String raw)` → `"{id}hash"`, `boolean matches(String raw, String stored)`, `boolean upgrade(String stored)` (true if the id is not the current one). For a text without `{id}` at the beginning or with an unknown id, `matches` throws `IllegalArgumentException`; `upgrade` returns `true` there.', `import java.util.*;
import java.util.function.*;
class Delegating {
  private final String current; private final Map<String, UnaryOperator<String>> methods;
  Delegating(String current, Map<String, UnaryOperator<String>> methods) { this.current = current; this.methods = methods; }
  String encode(String raw) { return methods.get(current).apply(raw); }
  boolean matches(String raw, String stored) { return encode(raw).equals(stored); }
  boolean upgrade(String stored) { return false; }
}`,
  `Map<String, UnaryOperator<String>> m = Map.of("rev", s -> new StringBuilder(s).reverse().toString(), "len", s -> "" + s.length());
Delegating d = new Delegating("rev", m);
checkEq("{rev}cba", d.encode("abc"), "encode with prefix");
check(d.matches("abc", "{rev}cba"), "current method"); check(!d.matches("abd", "{rev}cba"), "wrong password");
check(d.matches("xyz", "{len}3"), "old method"); check(d.upgrade("{len}3"), "old: upgrade"); check(!d.upgrade("{rev}cba"), "current: no upgrade");
for (String bad : new String[] {"cba", "{md5}x", "x{rev}cba", "{rev"}) {
  boolean thrown = false;
  try { d.matches("abc", bad); } catch (IllegalArgumentException e) { thrown = true; }
  check(thrown, "exception for " + bad); check(d.upgrade(bad), "upgrade for " + bad);
}
check(d.matches("}a{", "{rev}{a}"), "braces in the hash");`,
  `import java.util.*;
import java.util.function.*;
class Delegating {
  private final String current; private final Map<String, UnaryOperator<String>> methods;
  Delegating(String current, Map<String, UnaryOperator<String>> methods) { this.current = current; this.methods = methods; }
  private static String id(String stored) {
    int end = stored.indexOf('}');
    return stored.startsWith("{") && end > 0 ? stored.substring(1, end) : null;
  }
  String encode(String raw) { return "{" + current + "}" + methods.get(current).apply(raw); }
  boolean matches(String raw, String stored) {
    String id = id(stored);
    if (id == null || !methods.containsKey(id)) throw new IllegalArgumentException("no encoder for " + id);
    return methods.get(id).apply(raw).equals(stored.substring(id.length() + 2));
  }
  boolean upgrade(String stored) { return !current.equals(id(stored)); }
}`],
  ['c', 'A provider manager', 'Write class `Manager` with an inner interface `interface Provider { boolean supports(Object token); String login(Object token); }` and two unchecked exceptions `BadLogin` and `Locked` (both nested, static, with a message constructor). `Manager(List<Provider> providers)` and `String authenticate(Object token)`: ask the supporting providers in order; the first result that is not `null` wins. `BadLogin`: ask the next one, and if nobody succeeds throw the **last** `BadLogin`. `Locked` ends the search immediately. If there was neither a result nor a `BadLogin`: `IllegalStateException`.', `import java.util.*;
class Manager {
  interface Provider { boolean supports(Object token); String login(Object token); }
  static class BadLogin extends RuntimeException { BadLogin(String m) { super(m); } }
  static class Locked extends RuntimeException { Locked(String m) { super(m); } }
  private final List<Provider> providers;
  Manager(List<Provider> providers) { this.providers = providers; }
  String authenticate(Object token) { return providers.get(0).login(token); }
}`,
  `class T {
  static Manager.Provider p(Class<?> c, java.util.function.Supplier<String> s) {
    return new Manager.Provider() { public boolean supports(Object t) { return c.isInstance(t); } public String login(Object t) { return s.get(); } };
  }
  static String run(Object token, Manager.Provider... p) {
    try { return new Manager(List.of(p)).authenticate(token); } catch (RuntimeException e) { return e.getClass().getSimpleName() + ":" + e.getMessage(); }
  }
}
Manager.Provider no1 = T.p(String.class, () -> { throw new Manager.BadLogin("1"); }), no2 = T.p(String.class, () -> { throw new Manager.BadLogin("2"); });
Manager.Provider yes = T.p(String.class, () -> "ana"), nul = T.p(String.class, () -> null), num = T.p(Integer.class, () -> "number"), lock = T.p(String.class, () -> { throw new Manager.Locked("L"); });
checkEq("ana", T.run("x", num, no1, nul, yes, no2), "first success");
checkEq("number", T.run(5, yes, num), "supports");
checkEq("BadLogin:2", T.run("x", no1, no2, nul), "last BadLogin");
checkEq("Locked:L", T.run("x", no1, lock, yes), "Locked stops");
check(T.run("x", num, nul).startsWith("IllegalStateException"), "nobody responsible");
check(T.run("x").startsWith("IllegalStateException"), "empty list");`,
  `import java.util.*;
class Manager {
  interface Provider { boolean supports(Object token); String login(Object token); }
  static class BadLogin extends RuntimeException { BadLogin(String m) { super(m); } }
  static class Locked extends RuntimeException { Locked(String m) { super(m); } }
  private final List<Provider> providers;
  Manager(List<Provider> providers) { this.providers = providers; }
  String authenticate(Object token) {
    BadLogin last = null;
    for (Provider p : providers) {
      if (!p.supports(token)) continue;
      try {
        String r = p.login(token);
        if (r != null) return r;
      } catch (BadLogin e) { last = e; }
    }
    if (last != null) throw last;
    throw new IllegalStateException("no provider for " + token.getClass().getSimpleName());
  }
}`],
  ['c', 'Slow down after failures', 'Write class `Attempts` with `boolean allowed(String user, long now)`, `void failed(String user, long now)` and `void succeeded(String user)`. The first three failures have no consequences. From the third failure on the user is blocked: 1 s after the third, 2 s after the fourth, 4 s after the fifth and so on, at most 60 s, counted from the last failure (`now` in milliseconds; allowed again exactly at the end). A success resets everything. User names are compared without regard to upper and lower case.', `import java.util.*;
class Attempts {
  private final Map<String, Integer> failures = new HashMap<>();
  boolean allowed(String user, long now) { return failures.getOrDefault(user, 0) < 3; }
  void failed(String user, long now) { failures.merge(user, 1, Integer::sum); }
  void succeeded(String user) { failures.remove(user); }
}`,
  `Attempts a = new Attempts();
check(a.allowed("ana", 0), "unknown user");
a.failed("ana", 0); a.failed("Ana", 0); check(a.allowed("ana", 0), "two failures");
a.failed("ANA", 100);
check(!a.allowed("ana", 100), "blocked"); check(!a.allowed("ana", 1099), "still blocked"); check(a.allowed("aNa", 1100), "1 s is over");
check(a.allowed("bob", 100), "other user");
a.failed("ana", 2000); check(!a.allowed("ana", 3999), "2 s"); check(a.allowed("ana", 4000), "2 s over");
a.failed("ana", 5000); check(!a.allowed("ana", 8999), "4 s"); check(a.allowed("ana", 9000), "4 s over");
for (int i = 0; i < 80; i++) a.failed("ana", 10_000);
check(!a.allowed("ana", 69_999), "at most 60 s"); check(a.allowed("ana", 70_000), "60 s over");
a.succeeded("Ana"); a.failed("ana", 80_000); check(a.allowed("ana", 80_000), "reset after success");`,
  `import java.util.*;
class Attempts {
  private record Row(int count, long last) { }
  private final Map<String, Row> rows = new HashMap<>();
  private static String key(String user) { return user.toLowerCase(Locale.ROOT); }
  boolean allowed(String user, long now) {
    Row r = rows.get(key(user));
    if (r == null || r.count() < 3) return true;
    long wait = Math.min(60_000, 1000L << Math.min(r.count() - 3, 10));
    return now >= r.last() + wait;
  }
  void failed(String user, long now) { rows.merge(key(user), new Row(1, now), (a, b) -> new Row(a.count() + 1, now)); }
  void succeeded(String user) { rows.remove(key(user)); }
}`],
],
'authorization': [
  ['m', 'In which order are the rules of `authorizeHttpRequests` evaluated?', ['The most specific pattern first', 'Alphabetically', 'From top to bottom, the first match counts', 'All of them, and all must agree'], 2, 'So special rules must stand above general ones.'],
  ['m', '`hasRole("ADMIN")` checks for which authority?', ['`ROLE_ADMIN`', '`ADMIN`', '`SCOPE_ADMIN`', '`admin`'], 0, 'The prefix ROLE_ is added automatically.'],
  ['m', 'What does `anyRequest().denyAll()` at the end achieve?', ['Nobody can log in', 'Only GET is allowed', 'Everything becomes public', 'URLs without a rule of their own are closed for everyone'], 3, 'A forgotten rule is then noticed in the first test.'],
  ['m', 'What is the advantage of `@PreAuthorize` over a URL rule?', ['It is faster', 'It also protects calls that do not come through the web', 'It needs no login', 'It replaces the login'], 1, 'Schedulers, listeners and other controllers use the same service.'],
  ['m', 'When does `@PostAuthorize` check?', ['Before the method', 'After the method has run', 'At start-up', 'When the transaction begins'], 1, 'So it is suitable for reading, but dangerous for changes.'],
  ['m', 'Why is `@PreAuthorize` ineffective when a method of the same class calls the protected one with `this`?', ['The annotation is inherited', 'SpEL is not thread-safe', 'The call does not pass through the proxy', 'Only interfaces are protected'], 2, 'Self-invocation bypasses the proxy, as with @Transactional.'],
  ['m', 'How do you best protect `/orders/{id}` so that users see only their own orders?', ['The query contains the owner', 'With the role OWNER', 'By hiding the link', 'With random ids only'], 0, 'Without the user name there is no result, so the check cannot be forgotten.'],
  ['m', 'A user asks for somebody else’s order. Why is 404 often better than 403?', ['It is faster', 'Browsers cache 403', '403 does not exist in REST', '404 does not reveal that the order exists'], 3, '403 confirms the id to an attacker.'],
  ['m', 'What is a `RoleHierarchy` for?', ['Sorting users', 'ADMIN automatically satisfies rules for STAFF and USER', 'Storing roles in the database', 'Encrypting roles'], 1, 'Without it every rule must list all higher roles.'],
  ['m', 'What does `getAuthorities()` contain for an administrator if the hierarchy says ADMIN implies STAFF?', ['Only what was assigned at the login, ROLE_ADMIN', 'ROLE_ADMIN and ROLE_STAFF', 'Only ROLE_STAFF', 'Nothing'], 0, 'The hierarchy is applied at the check, not stored in the token.'],
  ['m', 'Which annotation switches on `@PreAuthorize`?', ['@EnableWebMvc', '@EnableAspectJAutoProxy', '@EnableMethodSecurity', '@EnableWebSecurity'], 2, 'It replaced @EnableGlobalMethodSecurity; pre/post annotations are on by default.'],
  ['m', 'What does `#id` mean in `@PreAuthorize("@docs.isOwner(#id, authentication.name)")`?', ['An HTML id', 'A bean', 'The user id', 'The method parameter named id'], 3, 'The class must be compiled with -parameters, as Spring Boot does.'],
  ['m', 'What is wrong with `@PostFilter` on a table with 100,000 rows?', ['All rows are loaded first and then thrown away', 'It is not allowed on lists', 'It changes the table', 'It ignores roles'], 0, 'Put the condition into the query, otherwise paging is wrong as well.'],
  ['m', 'Which function does an `AuthorizationManager` have?', ['It stores users', 'It decides from the authentication and an object whether access is granted', 'It creates tokens', 'It manages sessions'], 1, 'URL rules and method security are both built on it.'],
  ['m', 'Why does an `AuthorizationManager` receive a `Supplier<Authentication>`?', ['For generics', 'Because of transactions', 'So that the user is loaded only when a rule needs it', 'Because null is forbidden'], 2, 'permitAll therefore costs no session access.'],
  ['m', 'A “Delete” button is hidden for normal users. Is the function protected?', ['Yes', 'Yes, if the button is removed by JavaScript', 'Only with HTTPS', 'No, the server must check the request itself'], 3, 'Anyone can send the request without the button.'],
  ['m', 'What distinguishes ABAC from RBAC?', ['It decides by attributes of user, object and situation', 'It is older', 'It has no users', 'It works only with JWT'], 0, 'Example: staff of the same department, up to 1,000 euros.'],
  ['m', 'Where must the tenant id for a query come from?', ['From a request parameter', 'From the login of the user', 'From a header of the client', 'From the URL only'], 1, 'Everything the client can choose, an attacker can change.'],
  ['m', '`/error` is closed for anonymous users. What do they see for a wrong JSON (400)?', ['400 as usual', '500', '401 or a redirect to the login', 'An empty 200'], 2, 'The forward to /error is checked by the chain as well.'],
  ['m', 'You add a rule after `anyRequest()`. What happens?', ['It has priority', 'It applies to POST', 'It is ignored silently', 'The application does not start'], 3, 'Spring Security reports that nothing can be configured after anyRequest.'],
  ['o', `import org.springframework.security.authorization.*;
import org.springframework.security.authentication.TestingAuthenticationToken;

public class Main {
  public static void main(String[] args) throws Exception {
    var ana = new TestingAuthenticationToken("ana", null, "STAFF");
    var bob = new TestingAuthenticationToken("bob", null, "ROLE_STAFF");
    AuthorizationManager<Object> role = AuthorityAuthorizationManager.hasRole("STAFF"), authority = AuthorityAuthorizationManager.hasAuthority("STAFF");
    System.out.println(role.authorize(() -> ana, null).isGranted() + " " + role.authorize(() -> bob, null).isGranted()
        + " " + authority.authorize(() -> ana, null).isGranted() + " " + authority.authorize(() -> bob, null).isGranted());
  }
}`, ['true true true true', 'false true true false', 'true false false true', 'false true false true'], 1, 'hasRole adds ROLE_, hasAuthority compares exactly.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.authorization.AuthorityAuthorizationManager;

public class Main {
  public static void main(String[] args) throws Exception {
    try { AuthorityAuthorizationManager.hasRole("ROLE_ADMIN"); System.out.println("ok"); }
    catch (IllegalArgumentException e) { System.out.println("refused"); }
  }
}`, ['ok', 'ROLE_ROLE_ADMIN', 'null', 'refused'], 3, 'The prefix is added automatically, so writing it yourself is reported as an error.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.access.hierarchicalroles.*;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.GrantedAuthority;

public class Main {
  public static void main(String[] args) throws Exception {
    RoleHierarchy h = RoleHierarchyImpl.withDefaultRolePrefix().role("ADMIN").implies("STAFF").role("STAFF").implies("USER").build();
    for (String r : List.of("ROLE_ADMIN", "ROLE_USER"))
      System.out.println(h.getReachableGrantedAuthorities(AuthorityUtils.createAuthorityList(r)).stream().map(GrantedAuthority::getAuthority).sorted().toList());
  }
}`, ['[ROLE_ADMIN, ROLE_STAFF, ROLE_USER]\n[ROLE_USER]', '[ROLE_ADMIN, ROLE_STAFF]\n[ROLE_USER]', '[ROLE_ADMIN]\n[ROLE_ADMIN, ROLE_STAFF, ROLE_USER]', '[ROLE_STAFF, ROLE_USER]\n[]'], 0, 'The relation is transitive and goes in one direction only.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.authorization.*;
import org.springframework.security.authentication.TestingAuthenticationToken;

public class Main {
  public static void main(String[] args) throws Exception {
    AuthorizationManager<Object> staff = AuthorityAuthorizationManager.hasRole("STAFF"), audit = AuthorityAuthorizationManager.hasAuthority("audit");
    var who = new TestingAuthenticationToken("ana", null, "ROLE_STAFF");
    System.out.println(AuthorizationManagers.allOf(staff, audit).authorize(() -> who, null).isGranted()
        + " " + AuthorizationManagers.anyOf(staff, audit).authorize(() -> who, null).isGranted()
        + " " + AuthorizationManagers.not(audit).authorize(() -> who, null).isGranted());
  }
}`, ['true true true', 'false true false', 'false true true', 'false false true'], 2, 'allOf needs both, anyOf one of them, not inverts.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

class Vault {
  @PreAuthorize("hasRole('ADMIN')") public String open() { return "gold"; }
  public String viaHelper() { return open(); }
}

@Configuration
@EnableMethodSecurity
class Config { @Bean Vault vault() { return new Vault(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Vault v = ctx.getBean(Vault.class);
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
      try { System.out.println(v.open()); } catch (org.springframework.security.access.AccessDeniedException e) { System.out.println("denied"); }
      System.out.println(v.viaHelper());
    }
  }
}`, ['denied\ndenied', 'gold\ngold', 'gold\ndenied', 'denied\ngold'], 3, 'The internal call does not go through the proxy, so nobody checks.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

class Counter {
  static int total;
  @PostAuthorize("hasRole('ADMIN')") public int add() { return ++total; }
}

@Configuration
@EnableMethodSecurity
class Config { @Bean Counter counter() { return new Counter(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Counter c = ctx.getBean(Counter.class);
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
      for (int i = 0; i < 2; i++) try { c.add(); } catch (org.springframework.security.access.AccessDeniedException e) { System.out.print("denied "); }
      System.out.println(Counter.total);
    }
  }
}`, ['denied denied 0', 'denied denied 2', '0', 'denied 1'], 1, 'The method has already changed the state when the check refuses.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

class Notes {
  @PostFilter("filterObject.startsWith(authentication.name)") public List<String> all() { return new ArrayList<>(List.of("ana:1", "bob:2")); }
  @PreFilter("filterObject.startsWith(authentication.name)") public int save(List<String> l) { return l.size(); }
}

@Configuration
@EnableMethodSecurity
class Config { @Bean Notes notes() { return new Notes(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Notes n = ctx.getBean(Notes.class);
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
      System.out.println(n.all());
      System.out.println(n.save(new ArrayList<>(List.of("ana:3", "bob:4"))));
    }
  }
}`, ['[ana:1]\n1', '[ana:1, bob:2]\n2', '[ana:1]\n2', '[bob:2]\n1'], 0, 'PostFilter shortens the result, PreFilter the argument before the call.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

class Desk { @PreAuthorize("isAuthenticated() and #name == authentication.name") public String mail(String name) { return "mail of " + name; } }

@Configuration
@EnableMethodSecurity
class Config { @Bean Desk desk() { return new Desk(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Desk d = ctx.getBean(Desk.class);
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
      for (String who : new String[] {"ana", "bob"})
        try { System.out.print(d.mail(who) + " "); } catch (org.springframework.security.access.AccessDeniedException e) { System.out.print("denied "); }
      SecurityContextHolder.clearContext();
      try { d.mail("ana"); } catch (RuntimeException e) { System.out.println(e.getClass().getSimpleName()); }
    }
  }
}`, ['mail of ana denied NullPointerException', 'mail of ana mail of bob AccessDeniedException', 'mail of ana denied AuthenticationCredentialsNotFoundException', 'denied denied AuthenticationCredentialsNotFoundException'], 2, 'With an empty context there is no user to check, which is an exception of its own.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.web.util.matcher.*;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpServletRequest;

public class Main {
  public static void main(String[] args) throws Exception {
    var m = PathPatternRequestMatcher.withDefaults();
    RequestMatcher one = m.matcher("/books/*"), all = m.matcher("/books/**"), del = m.matcher(HttpMethod.DELETE, "/books/{id}");
    for (String[] r : new String[][] {{"GET", "/books"}, {"GET", "/books/1/pages"}, {"DELETE", "/books/1"}}) {
      var q = new MockHttpServletRequest(r[0], r[1]);
      System.out.println(one.matches(q) + " " + all.matches(q) + " " + del.matches(q));
    }
  }
}`, ['true true false\nfalse true false\ntrue true true', 'false true false\nfalse true false\ntrue true true', 'false false false\nfalse true false\ntrue true true', 'false true false\ntrue true false\ntrue true true'], 1, '/** also matches the path without a further segment, /* exactly one segment.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import java.util.function.*;

public class Main {
  record Rule(Predicate<String> path, Set<String> roles) { }

  static boolean allowed(List<Rule> rules, String path, String role) {
    for (Rule r : rules) if (r.path().test(path)) return r.roles().contains(role);
    return false;
  }
  public static void main(String[] args) {
    Rule special = new Rule(p -> p.startsWith("/books/secret"), Set.of("ADMIN")), general = new Rule(p -> p.startsWith("/books"), Set.of("USER", "ADMIN"));
    System.out.println(allowed(List.of(special, general), "/books/secret", "USER") + " " + allowed(List.of(general, special), "/books/secret", "USER")
        + " " + allowed(List.of(special, general), "/films", "ADMIN"));
  }
}`, ['false false true', 'true true false', 'false true true', 'false true false'], 3, 'With the general rule first the special one is never reached; without a match the answer is no.'],
  ['o', `import java.util.*;

public class Main {
  record Order(int id, String owner) { }
  static final List<Order> ROWS = List.of(new Order(17, "ana"), new Order(18, "bob"));

  static String get(int id, String user) {
    return ROWS.stream().filter(o -> o.id() == id && o.owner().equals(user)).findFirst().map(o -> "200 " + o.id()).orElse("404");
  }
  public static void main(String[] args) {
    System.out.println(get(17, "ana") + ", " + get(18, "ana") + ", " + get(99, "ana"));
  }
}`, ['200 17, 404, 404', '200 17, 403, 404', '200 17, 200 18, 404', '404, 404, 404'], 0, 'A foreign and a missing order look the same from the outside.'],
  ['o', `import org.springframework.security.access.prepost.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

@PreAuthorize("hasRole('ADMIN')")
class Shop {
  @PreAuthorize("hasRole('USER')") public String read() { return "read"; }
  public String write() { return "write"; }
}

@Configuration
@EnableMethodSecurity
class Config { @Bean Shop shop() { return new Shop(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      Shop s = ctx.getBean(Shop.class);
      SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
      System.out.print(s.read() + " ");
      try { s.write(); } catch (org.springframework.security.access.AccessDeniedException e) { System.out.println("denied"); }
    }
  }
}`, ['denied denied', 'read write', 'read denied', 'Nothing, an exception at the start'], 2, 'The annotation on the method replaces the one on the class; other methods inherit the class rule.', {lib: 'Spring Security 7.2'}],
  ['t', 'Which levels of authorization does a web application need?', 'Three. The URL level says which areas are open: public, logged in, administration. It is configured centrally in the SecurityFilterChain and closes everything that was forgotten with denyAll or authenticated at the end. The method level protects the business operation with @PreAuthorize, regardless of whether the call comes from a controller, a scheduler or a listener.\nThe object level answers the question whether this specific row belongs to this user. Roles cannot do that: Ana may read orders, but not order 18, which belongs to Bob. The most reliable form is a query with the owner or tenant as a condition and 404 if nothing is found. In practice the third level is the one that is missing, and precisely that is first in the OWASP API list as Broken Object Level Authorization.'],
  ['t', 'What is the difference between a role and an authority in Spring Security?', 'Technically both are GrantedAuthority objects, that is strings. hasRole("ADMIN") checks for ROLE_ADMIN, hasAuthority("ADMIN") for exactly ADMIN. The builder method roles adds the prefix, authorities does not. Many 403 errors come from mixing the two.\nIn terms of content I use roles for groups of people and authorities for actions, such as invoice:read or invoice:approve. In the code I check the action; which role contains which action is in a table or in the role hierarchy. Then a new role “auditor” only needs data and no change to annotations. In tokens scopes appear as SCOPE_…; they say what the client application may do, not what the user may do, so both have to be checked.'],
  ['t', 'How does @PreAuthorize work technically, and when does it not work?', '@EnableMethodSecurity registers interceptors, and a bean post-processor creates a proxy for each bean with such annotations. A call from outside goes to the proxy; the interceptor evaluates the SpEL expression with the current Authentication and the method arguments. If it is false, an AuthorizationDeniedException is thrown and the target method is not called.\nIt does not work if the call does not go through the proxy: this.method() in the same class, objects created with new, private or static methods, final methods with class proxies. It also fails if the feature is not switched on; then the annotation is silently ignored. That is why I have at least one test per rule that expects an AccessDeniedException. In other threads the context is missing, and an AuthenticationCredentialsNotFoundException is thrown.'],
  ['t', 'How do you check in Spring that a user may only edit their own documents?', 'For reading and changing by id I put the owner in the query: findByIdAndOwner(id, user). If nothing is found, the service throws a NotFound exception and the client gets 404. This variant needs no additional query and cannot be forgotten, because the method requires the user name.\nIf administrators may do it as well, or if the rule is more complex, I use @PreAuthorize("hasRole(\'ADMIN\') or @docs.isOwner(#id, authentication.name)") with a small bean which I can test separately, and give the expression a name with an annotation of my own. @PostAuthorize is only an option for reading. The user name always comes from the SecurityContext, never from the request body. A test logs in as Ana and tries to change Bob’s document.'],
  ['t', 'When would you use @PostAuthorize and @PostFilter, and which dangers do they have?', '@PostAuthorize is useful if the decision depends on the result and loading has no side effects: a method findById returns a document, and the owner is known only then. The method has been executed completely when the check happens. With a writing method the change would be done, and only an exception within a transaction would roll it back, not an e-mail that was sent.\n@PostFilter removes elements from a list after loading. For short lists that is fine. For large tables all rows are loaded in vain, and paging gives pages with too few entries and a wrong total. I then write the condition into the query. In Spring Data the expression ?#{authentication.name} is available in @Query if the SecurityEvaluationContextExtension is registered.'],
  ['t', 'Explain RBAC, ABAC and ACL with an example each.', 'RBAC, role-based: the role “accounting” may see invoices. Simple, easy to audit, but blind to context. If the exceptions grow, roles such as “accounting-Berlin-up-to-1000” appear, the so-called role explosion.\nABAC, attribute-based: accounting may approve an invoice if it belongs to the same branch, is below 1,000 euros and was not created by the same person. Attributes of the user, the object and the environment are included; in Spring this is a bean in the @PreAuthorize expression. Powerful, but harder to answer: who may do what?\nACL: each document has a list of who may read or write it, like shared folders. Necessary if users share with each other. In Spring there is a module with tables for it. Most systems need RBAC plus ownership, and ABAC for a few rules.'],
  ['t', 'A pen test reports: “GET /api/invoices/1001 returns the invoice of another customer.” What do you do?', 'That is Broken Object Level Authorization. First I close the specific gap: the repository method gets the customer as a condition, the answer for foreign ids is 404. Then I look at the logs to see whether the gap was used, by checking for users who requested many consecutive ids, and inform the data protection officer if personal data is affected.\nThen the class of error: I look for all repository methods that load by id alone and for all endpoints with an id in the path. In a system with tenants I introduce a mandatory filter, for example Hibernate’s @TenantId or row-level security. I write a test helper that calls each endpoint as customer B with data of customer A and expects 404. Random UUIDs make guessing harder, but they are no replacement for the check.'],
  ['t', 'Why does an application answer 401 although the actual error is a 400?', 'The controller or Spring MVC reports the 400 with sendError, whereupon the servlet container makes an internal forward to /error. Since Spring Security 6 the filter chain checks all dispatcher types, including ERROR and FORWARD. If /error is not allowed, an anonymous client gets 401 or a redirect to the login for this second pass, and the original error is lost.\nThis is seen with public endpoints with wrong JSON, with 404 and with a missing CSRF token. The solution is dispatcherTypeMatchers(DispatcherType.ERROR).permitAll() or permitAll for /error, and additionally a @RestControllerAdvice that answers errors directly without a forward. To find such a case I set the log level of org.springframework.security to DEBUG and see two passes: the actual URL and then /error.'],
  ['t', 'How do you design permissions for a system with several tenants?', 'Each row that belongs to a customer gets a tenant_id, and this id comes exclusively from the login, that is from the session or a signed token claim, never from a parameter. Each data access filters by it. So that nobody can forget it, I do this centrally: Hibernate’s @TenantId, or row-level security in PostgreSQL with a session variable. For high demands there are separate schemas or databases per tenant.\nRoles apply within a tenant: “admin” means admin of this customer. There is a separate, clearly named role for the operator’s support, whose access is logged. Caches, file storage and search indexes need the tenant in the key too; this is where leaks often happen. A test that runs each endpoint with two tenants belongs in the pipeline.'],
  ['t', 'What is an AuthorizationManager, and what came before it?', 'AuthorizationManager<T> is a functional interface: from a Supplier<Authentication> and an object of type T it produces a decision. For URLs T is the request with its path variables, for methods the invocation. hasRole, authenticated and permitAll only create suitable implementations, and with allOf, anyOf and not they can be combined. My own rules are lambdas or beans.\nUp to version 5 there was the AccessDecisionManager with several AccessDecisionVoters, who voted affirmative, by consensus or unanimously, plus the FilterSecurityInterceptor and metadata sources. That was flexible but hard to understand. In version 7 these classes were moved out of the core into a legacy module. The new model has a further advantage: the Supplier loads the user only when it is needed.'],
  ['c', 'URL rules', 'Write class `Rules` with `Rules allow(String method, String pattern, String... roles)` (method `*` = all; no roles = everyone, also anonymous) and `int check(String method, String path, Set<String> roles)`. `roles == null` means anonymous. The first matching rule counts. Patterns: a segment `*` matches exactly one segment, `**` at the end any number (also none), all others literally. Result: 200, 401 (anonymous without permission) or 403. Without a matching rule nobody is allowed.', `import java.util.*;
class Rules {
  private record Rule(String method, String pattern, List<String> roles) { }
  private final List<Rule> rules = new ArrayList<>();
  Rules allow(String method, String pattern, String... roles) { rules.add(new Rule(method, pattern, List.of(roles))); return this; }
  int check(String method, String path, Set<String> roles) {
    for (Rule r : rules)
      if (path.startsWith(r.pattern().replace("*", ""))) return roles != null && !Collections.disjoint(roles, r.roles()) ? 200 : 403;
    return 200;
  }
}`,
  `Rules r = new Rules().allow("GET", "/books/**").allow("DELETE", "/books/*", "ADMIN").allow("*", "/books/**", "STAFF", "ADMIN").allow("*", "/me", "USER");
Set<String> user = Set.of("USER"), staff = Set.of("STAFF", "USER"), admin = Set.of("ADMIN");
checkEq(200, r.check("GET", "/books/1", null), "public"); checkEq(200, r.check("GET", "/books", null), "** also matches nothing");
checkEq(401, r.check("POST", "/books", null), "anonymous"); checkEq(403, r.check("POST", "/books", user), "wrong role"); checkEq(200, r.check("POST", "/books", staff), "one of several roles");
checkEq(403, r.check("DELETE", "/books/1", staff), "first rule counts"); checkEq(200, r.check("DELETE", "/books/1", admin), "admin");
checkEq(200, r.check("DELETE", "/books/1/pages", staff), "* is exactly one segment");
checkEq(403, r.check("GET", "/booksx", admin), "no partial segments"); checkEq(401, r.check("GET", "/x", null), "closed by default"); checkEq(403, r.check("GET", "/me/x", user), "literal pattern");`,
  `import java.util.*;
class Rules {
  private record Rule(String method, String pattern, List<String> roles) { }
  private final List<Rule> rules = new ArrayList<>();
  Rules allow(String method, String pattern, String... roles) { rules.add(new Rule(method, pattern, List.of(roles))); return this; }
  private static boolean matches(String pattern, String path) {
    String[] p = pattern.split("/"), s = path.split("/");
    for (int i = 0; i < p.length; i++) {
      if (p[i].equals("**") && i == p.length - 1) return true;
      if (i >= s.length || !p[i].equals("*") && !p[i].equals(s[i])) return false;
    }
    return p.length == s.length;
  }
  int check(String method, String path, Set<String> roles) {
    int no = roles == null ? 401 : 403;
    for (Rule r : rules) {
      if (!r.method().equals("*") && !r.method().equals(method) || !matches(r.pattern(), path)) continue;
      if (r.roles().isEmpty()) return 200;
      return roles != null && !Collections.disjoint(roles, r.roles()) ? 200 : no;
    }
    return no;
  }
}`],
  ['c', 'Role hierarchy', 'Write class `Hierarchy` with `static Hierarchy parse(String text)` and `Set<String> reachable(Collection<String> roles)` (a `TreeSet`). Each line has the form `A > B` or `A > B > C`; blank lines are ignored, spaces around `>` are optional. The result contains the given roles and everything they include, transitively. A cycle leads to an `IllegalArgumentException` **in parse**.', `import java.util.*;
class Hierarchy {
  private final Map<String, String> below = new HashMap<>();
  static Hierarchy parse(String text) {
    Hierarchy h = new Hierarchy();
    for (String line : text.split("\\n")) { String[] p = line.split(" > "); h.below.put(p[0], p[1]); }
    return h;
  }
  Set<String> reachable(Collection<String> roles) {
    Set<String> out = new TreeSet<>(roles);
    for (String r : roles) if (below.containsKey(r)) out.add(below.get(r));
    return out;
  }
}`,
  `Hierarchy h = Hierarchy.parse("ADMIN > STAFF > USER\\n\\n STAFF>invoice:read \\nADMIN > invoice:delete");
checkEq("[ADMIN, STAFF, USER, invoice:delete, invoice:read]", h.reachable(List.of("ADMIN")).toString(), "transitive");
checkEq("[STAFF, USER, invoice:read]", h.reachable(List.of("STAFF")).toString(), "several below one");
checkEq("[AUDIT, USER]", h.reachable(List.of("USER", "AUDIT")).toString(), "unknown role stays");
checkEq("[]", h.reachable(List.of()).toString(), "empty");
for (String bad : new String[] {"A > B\\nB > C\\nC > A", "A > A"}) {
  boolean t = false; try { Hierarchy.parse(bad); } catch (IllegalArgumentException e) { t = true; }
  check(t, "cycle: " + bad.replace("\\n", ", "));
}
checkEq("[A, B, C, D]", Hierarchy.parse("A > B > D\\nA > C > D").reachable(List.of("A")).toString(), "a diamond is no cycle");`,
  `import java.util.*;
class Hierarchy {
  private final Map<String, Set<String>> below = new HashMap<>();
  static Hierarchy parse(String text) {
    Hierarchy h = new Hierarchy();
    for (String line : text.split("\\n")) {
      if (line.isBlank()) continue;
      String[] p = line.trim().split("\\\\s*>\\\\s*");
      for (int i = 0; i + 1 < p.length; i++) h.below.computeIfAbsent(p[i], k -> new HashSet<>()).add(p[i + 1]);
    }
    for (String r : h.below.keySet())
      for (String b : h.below.get(r)) if (h.reachable(List.of(b)).contains(r)) throw new IllegalArgumentException("cycle at " + r);
    return h;
  }
  Set<String> reachable(Collection<String> roles) {
    Set<String> out = new TreeSet<>();
    Deque<String> todo = new ArrayDeque<>(roles);
    while (!todo.isEmpty()) { String r = todo.pop(); if (out.add(r)) todo.addAll(below.getOrDefault(r, Set.of())); }
    return out;
  }
}`],
  ['c', 'A guard as a proxy', 'Write a runtime annotation `@Needs(String value)` for methods and class `Guard` with `static <T> T protect(Class<T> type, T target, Supplier<Set<String>> authorities)`. The result implements the interface `type`. If the interface method has `@Needs`, the authority must be present at the **moment of the call**, otherwise a `SecurityException` with the message `needs <value>` and the target is not called. Exceptions of the target arrive unwrapped.', `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
@interface Needs { String value(); }
class Guard {
  @SuppressWarnings("unchecked")
  static <T> T protect(Class<T> type, T target, Supplier<Set<String>> authorities) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> m.invoke(target, a));
  }
}`,
  `interface Safe { @Needs("open") String open(int n); String look(); @Needs("open") void fail(); }
int[] calls = {0};
Safe real = new Safe() { public String open(int n) { calls[0]++; return "gold" + n; } public String look() { return "steel"; } public void fail() { throw new IllegalStateException("jammed"); } };
Set<String> mine = new HashSet<>();
Safe s = Guard.protect(Safe.class, real, () -> mine);
checkEq("steel", s.look(), "no annotation");
String msg = ""; try { s.open(1); } catch (SecurityException e) { msg = e.getMessage(); }
checkEq("needs open", msg, "refused"); checkEq(0, calls[0], "target not called");
mine.add("open");
checkEq("gold2", s.open(2), "asked at each call");
try { s.fail(); } catch (IllegalStateException e) { msg = e.getMessage(); } catch (RuntimeException e) { msg = "wrapped"; }
checkEq("jammed", msg, "exception unwrapped");
mine.clear(); boolean again = false; try { s.open(3); } catch (SecurityException e) { again = true; }
check(again, "authority taken away again");`,
  `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;
import java.util.function.*;
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Needs { String value(); }
class Guard {
  @SuppressWarnings("unchecked")
  static <T> T protect(Class<T> type, T target, Supplier<Set<String>> authorities) {
    return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[] { type }, (p, m, a) -> {
      Needs n = m.getAnnotation(Needs.class);
      if (n != null && !authorities.get().contains(n.value())) throw new SecurityException("needs " + n.value());
      try { return m.invoke(target, a); } catch (InvocationTargetException e) { throw e.getCause(); }
    });
  }
}`],
],
'sessions-csrf-cors': [
  ['m', 'What is a CSRF attack?', ['A foreign page triggers a request that the browser sends with the victim’s cookie', 'A script is stored in the database', 'A password is guessed', 'An answer is read by a foreign server'], 0, 'The server cannot tell from the cookie who wrote the request.'],
  ['m', 'Why can the foreign page not simply include the CSRF token?', ['The token is encrypted', 'Browsers delete it', 'It is only valid for GET', 'It may not read pages of the other origin'], 3, 'The same-origin policy forbids reading; only sending is possible.'],
  ['m', 'An API expects `Authorization: Bearer …`. Is CSRF protection needed?', ['Yes, always', 'No, the browser never adds this header by itself', 'Only for DELETE', 'Only with HTTP/2'], 1, 'There is nothing that a foreign page could trigger with it.'],
  ['m', 'A JWT is stored in an HttpOnly cookie. Is CSRF protection needed?', ['No, it is signed', 'No, it is stateless', 'Yes, the cookie is sent automatically', 'Only if it has expired'], 2, 'What matters is how the proof is transported.'],
  ['m', 'Which methods does the `CsrfFilter` not check?', ['GET, HEAD, OPTIONS, TRACE', 'POST and PUT', 'Only GET', 'None'], 0, 'Therefore a GET must never change anything.'],
  ['m', 'What is session fixation?', ['A session that never ends', 'A lost cookie', 'Two sessions for one user', 'The attacker plants a known session id, and the victim logs in with it'], 3, 'The id must change at the login.'],
  ['m', 'How does Spring Security prevent session fixation by default?', ['It deletes all cookies', 'It assigns a new session id at the login and keeps the contents', 'It locks the user', 'It uses HTTPS'], 1, 'changeSessionId keeps the shopping cart, for example.'],
  ['m', 'What does `SameSite=Lax` do?', ['It encrypts the cookie', 'It makes the cookie readable for JavaScript', 'It does not send the cookie with a POST triggered by another site', 'It shortens the life time'], 2, 'A good second line of defence next to the token.'],
  ['m', 'What does CORS regulate?', ['Which foreign scripts may read an answer', 'Which users may log in', 'Which IP addresses reach the server', 'Which cookies are allowed'], 0, 'It is a relaxation of the same-origin policy enforced by the browser.'],
  ['m', 'Why must `http.cors(…)` be configured when an API with login is called from another domain?', ['Because of cookies', 'Because JSON is forbidden otherwise', 'To switch CSRF off', 'The preflight has no credentials and would otherwise get 401'], 3, 'The CorsFilter answers it before the login filters.'],
  ['m', 'Which combination does the CORS specification forbid?', ['GET with an origin', '`Allow-Origin: *` with credentials', 'Two origins', 'PUT with JSON'], 1, 'With cookies the origin must be named explicitly.'],
  ['m', 'What does `SessionCreationPolicy.STATELESS` mean?', ['The application has no memory', 'Cookies are forbidden', 'Spring Security neither creates nor uses a session for the login', 'Every request is anonymous'], 2, 'Your own code can still create one with getSession().'],
  ['m', 'Your JSON login sets the `SecurityContextHolder`, but the next request is anonymous. Why?', ['The context was not saved in the SecurityContextRepository', 'The password was wrong', 'The CSRF token was missing', 'JSON logins are not supported'], 0, 'Since version 6 saving is explicit.'],
  ['m', 'What does `csrf(c -> c.spa())` set up?', ['It switches CSRF off', 'It needs React', 'It checks only the Referer', 'A token in a readable cookie that the page returns as a header'], 3, 'Cookie XSRF-TOKEN, header X-XSRF-TOKEN.'],
  ['m', 'Why does Spring mask the CSRF token differently on each page?', ['For better compression', 'Against BREACH, which guesses constant secrets from the compressed length', 'Because sessions change', 'So that users cannot copy it'], 1, 'The token itself stays the same within the session.'],
  ['m', 'Which important header does Spring Security not set by default?', ['X-Content-Type-Options', 'X-Frame-Options', 'Content-Security-Policy', 'Cache-Control'], 2, 'It depends on your scripts and must be written by you.'],
  ['m', 'Why does `Strict-Transport-Security` not appear on `http://localhost`?', ['It is only sent over HTTPS', 'It is outdated', 'It needs a cookie', 'Browsers remove it'], 0, 'Over plain HTTP the header would be ignored anyway.'],
  ['m', 'What is the simplest secure choice for a web application with its own server?', ['JWT in localStorage', 'A token in the URL', 'HTTP Basic without TLS', 'A session cookie with HttpOnly, Secure and SameSite'], 3, 'It can be revoked at once and scripts cannot read it.'],
  ['m', '`POST /login` without a CSRF token gives 302 to /login instead of 403. Why?', ['403 does not exist for logins', 'The forward to /error is protected and the user is anonymous', 'The browser changes the status', 'The password was empty'], 1, 'Allow the ERROR dispatch, then the 403 is visible.'],
  ['m', 'Several servers run behind a load balancer. How do session logins work?', ['Not at all', 'Each server asks the browser', 'With a shared store such as Spring Session with Redis, or sticky sessions', 'With CORS'], 2, 'The session must be found no matter which server answers.'],
  ['o', `import org.springframework.security.web.csrf.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var filter = new CsrfFilter(new HttpSessionCsrfTokenRepository());
    for (String method : new String[] {"GET", "POST", "DELETE", "OPTIONS"}) {
      var res = new MockHttpServletResponse();
      filter.doFilter(new MockHttpServletRequest(method, "/x"), res, new MockFilterChain());
      System.out.print(res.getStatus() + " ");
    }
  }
}`, ['403 403 403 403', '200 200 403 200', '200 403 403 200', '200 403 403 403'], 2, 'Only methods that change something need the token.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.web.csrf.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var repo = new HttpSessionCsrfTokenRepository();
    var filter = new CsrfFilter(repo);
    filter.setRequestHandler(new CsrfTokenRequestAttributeHandler());
    var q = new MockHttpServletRequest("POST", "/x");
    CsrfToken t = repo.generateToken(q);
    repo.saveToken(t, q, new MockHttpServletResponse());
    for (String sent : new String[] {t.getToken(), "guess", null}) {
      var r = new MockHttpServletRequest("POST", "/x");
      r.setSession(q.getSession());
      if (sent != null) r.addHeader("X-CSRF-TOKEN", sent);
      var res = new MockHttpServletResponse();
      filter.doFilter(r, res, new MockFilterChain());
      System.out.print(res.getStatus() + " ");
    }
    System.out.println(t.getParameterName());
  }
}`, ['200 403 403 _csrf', '200 200 403 _csrf', '403 403 403 _csrf', '200 403 403 X-CSRF-TOKEN'], 0, 'The token may come as the header X-CSRF-TOKEN or as the parameter _csrf.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.web.authentication.session.*;
import org.springframework.mock.web.*;
import org.springframework.security.authentication.TestingAuthenticationToken;

public class Main {
  public static void main(String[] args) throws Exception {
    var q = new MockHttpServletRequest();
    q.setRequestedSessionIdValid(true);              // the browser sent a valid cookie
    q.getSession().setAttribute("cart", "3 books");
    String before = q.getSession().getId();
    new ChangeSessionIdAuthenticationStrategy().onAuthentication(new TestingAuthenticationToken("ana", null), q, new MockHttpServletResponse());
    System.out.println(before.equals(q.getSession().getId()) + " " + q.getSession().getAttribute("cart"));
  }
}`, ['true 3 books', 'false null', 'true null', 'false 3 books'], 3, 'The number changes, the contents stay.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import org.springframework.web.cors.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of("https://shop.example"));
    System.out.println(c.checkOrigin("https://shop.example") + " " + c.checkOrigin("http://shop.example") + " " + c.checkOrigin("https://shop.example:8443"));
  }
}`, ['https://shop.example http://shop.example null', 'https://shop.example null null', 'https://shop.example null https://shop.example:8443', 'null null null'], 1, 'An origin consists of scheme, host and port; all three must match.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import org.springframework.web.cors.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of("*"));
    c.setAllowCredentials(true);
    try { System.out.println(c.checkOrigin("https://a.example")); } catch (IllegalArgumentException e) { System.out.println("refused"); }
    c.setAllowedOrigins(null);
    c.setAllowedOriginPatterns(List.of("https://*.shop.example"));
    System.out.println(c.checkOrigin("https://www.shop.example") + " " + c.checkOrigin("https://shop.example.evil.example"));
  }
}`, ['*\nhttps://www.shop.example null', 'refused\nnull null', 'refused\nhttps://www.shop.example null', 'refused\nhttps://www.shop.example https://shop.example.evil.example'], 2, '* together with credentials is forbidden; a pattern checks the end of the host name too.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;
import org.springframework.web.cors.*;
import org.springframework.web.filter.CorsFilter;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new CorsConfiguration();
    c.setAllowedOrigins(List.of("https://shop.example"));
    c.setAllowedMethods(List.of("GET"));
    var src = new UrlBasedCorsConfigurationSource();
    src.registerCorsConfiguration("/**", c);
    for (String method : new String[] {"GET", "DELETE"}) {
      var q = new MockHttpServletRequest("OPTIONS", "/x");
      q.addHeader("Origin", "https://shop.example");
      q.addHeader("Access-Control-Request-Method", method);
      var r = new MockHttpServletResponse();
      var chain = new MockFilterChain();
      new CorsFilter(src).doFilter(q, r, chain);
      System.out.println(r.getStatus() + " " + (chain.getRequest() != null));
    }
  }
}`, ['200 false\n403 false', '200 true\n403 false', '200 true\n200 true', '204 false\n405 false'], 0, 'The filter answers a preflight itself; the rest of the chain does not see it.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.core.context.*;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var repo = new HttpSessionSecurityContextRepository();
    var q = new MockHttpServletRequest();
    var context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(new TestingAuthenticationToken("ana", null));
    SecurityContextHolder.setContext(context);
    System.out.print(repo.containsContext(q) + " ");
    repo.saveContext(context, q, new MockHttpServletResponse());
    System.out.println(repo.containsContext(q) + " " + repo.loadDeferredContext(q).get().getAuthentication().getName());
  }
}`, ['true true ana', 'false false null', 'true false ana', 'false true ana'], 3, 'Setting the holder does not write into the session, saveContext does.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.core.session.*;
import org.springframework.security.core.userdetails.User;

public class Main {
  public static void main(String[] args) throws Exception {
    var reg = new SessionRegistryImpl();
    var ana = User.withUsername("ana").password("x").roles("USER").build();
    reg.registerNewSession("S1", ana);
    reg.registerNewSession("S2", ana);
    reg.getSessionInformation("S1").expireNow();
    System.out.println(reg.getAllSessions(ana, false).size() + " " + reg.getAllSessions(ana, true).size() + " " + reg.getSessionInformation("S1").isExpired());
  }
}`, ['2 2 true', '1 2 true', '1 1 true', '0 2 false'], 1, 'An expired session remains registered until its next request; this is how you throw a user out.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import java.net.URI;

public class Main {
  static String origin(String url) {
    URI u = URI.create(url);
    int port = u.getPort() != -1 ? u.getPort() : u.getScheme().equals("https") ? 443 : 80;
    return u.getScheme() + "://" + u.getHost() + ":" + port;
  }
  public static void main(String[] args) {
    String me = "https://shop.example/cart";
    for (String o : new String[] {"https://shop.example:443/x", "http://shop.example/", "https://api.shop.example/", "https://shop.example/a?b"})
      System.out.print(origin(me).equals(origin(o)) + " ");
  }
}`, ['true true false true', 'false false false true', 'true false false true', 'true false true true'], 2, 'Path and query do not matter; scheme, host and port do. A subdomain is another origin.'],
  ['o', `public class Main {
  public static void main(String[] args) {
    byte[] token = {1, 2, 3}, pad = {7, 7, 7}, sent = new byte[3];
    for (int i = 0; i < 3; i++) sent[i] = (byte) (token[i] ^ pad[i]);
    StringBuilder back = new StringBuilder();
    for (int i = 0; i < 3; i++) back.append(sent[i] ^ pad[i]);
    System.out.println(sent[0] + "" + sent[1] + sent[2] + " " + back);
  }
}`, ['654 123', '888 123', '654 777', '777 654'], 0, 'XOR with the same value twice gives the original; 1^7=6, 2^7=5, 3^7=4.'],
  ['o', `import org.springframework.security.web.header.HeaderWriterFilter;
import org.springframework.security.web.header.writers.*;
import org.springframework.security.web.header.writers.frameoptions.XFrameOptionsHeaderWriter;
import java.util.*;
import org.springframework.mock.web.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var filter = new HeaderWriterFilter(List.of(new XContentTypeOptionsHeaderWriter(), new XFrameOptionsHeaderWriter(), new HstsHeaderWriter()));
    for (boolean https : new boolean[] {false, true}) {
      var q = new MockHttpServletRequest("GET", "/");
      q.setSecure(https);
      var r = new MockHttpServletResponse();
      filter.doFilter(q, r, new MockFilterChain());
      System.out.println(r.getHeader("X-Content-Type-Options") + " " + r.getHeader("X-Frame-Options") + " " + (r.getHeader("Strict-Transport-Security") != null));
    }
  }
}`, ['nosniff SAMEORIGIN true\nnosniff SAMEORIGIN true', 'nosniff DENY true\nnosniff DENY true', 'null null false\nnosniff DENY true', 'nosniff DENY false\nnosniff DENY true'], 3, 'HSTS is written only for secure requests.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.http.ResponseCookie;
import java.time.Duration;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(ResponseCookie.from("SID", "s1").httpOnly(true).secure(true).sameSite("Lax").path("/").build());
  }
}`, ['SID=s1; Path=/', 'SID=s1; Path=/; Secure; HttpOnly; SameSite=Lax', 'SID=s1; HttpOnly', 'SameSite=Lax; SID=s1'], 1, 'jakarta’s Cookie class has no setter for SameSite; ResponseCookie writes it.', {lib: 'Spring Framework 7.1'}],
  ['t', 'Explain CSRF with an example and describe the protection in Spring Security.', 'Ana is logged in to her bank with a session cookie. A foreign page contains a form that automatically sends a POST to the bank. The browser attaches the cookie, and to the bank the request looks genuine. The attacker does not see the answer, but the transfer has been made.\nSpring Security creates a random token per session. My own pages contain it in a hidden field or send it in a header; the CsrfFilter compares it for all methods except GET, HEAD, OPTIONS and TRACE. The foreign page cannot know the token, because the same-origin policy forbids reading my pages. In addition SameSite=Lax prevents the cookie from being sent with foreign POST requests. The prerequisite is that GET requests change nothing. The protection is on by default.'],
  ['t', 'What is the difference between CORS and CSRF?', 'CSRF is an attack: a foreign page causes the browser to send a request with my cookies, and the attacker uses its effect. The defence is a token that the foreign page does not know, plus SameSite cookies.\nCORS is a permission mechanism: by default the browser forbids scripts of a foreign origin to read answers. With Access-Control-Allow-Origin the server allows it for certain origins; for unusual requests the browser asks in advance with OPTIONS.\nCORS does not protect against CSRF: a simple form POST needs no preflight and is executed even if the answer remains unreadable. And a too generous CORS configuration, reflecting every origin with credentials, makes things worse, because the foreign page can then read the CSRF token as well.'],
  ['t', 'When may CSRF protection be disabled?', 'Only if no proof of identity is sent automatically by the browser. That is the case with an API that expects a bearer token or an API key in a header which JavaScript or a program sets explicitly. A foreign page cannot set it, since a custom header would trigger a preflight.\nNot permitted: sessions with cookies, JWTs in cookies, HTTP Basic in the browser, client certificates. “Our API is stateless” is no argument; the kind of transport decides, not the kind of token. In mixed applications I build two filter chains: /api/** with bearer tokens, stateless and without CSRF, all the rest with sessions and CSRF. For a single-page application with a session cookie I use csrf(c -> c.spa()) instead of switching it off.'],
  ['t', 'Session cookie or JWT for a web application: what do you recommend?', 'For a browser application with its own backend, the session cookie. It is only a random number, with HttpOnly no script can read it, a logout or a lock takes effect immediately, and Spring does everything by default. With several servers I store sessions in Redis with Spring Session.\nJWTs have their place where several independent services must check a user without a shared store, or for foreign clients and mobile apps. Their disadvantages: they cannot be revoked before they expire, they contain readable data, and in the browser there is the question of where to put them. localStorage is readable by any injected script. If tokens are necessary, I prefer a backend for frontend: the browser has a session cookie, and the backend keeps the tokens.'],
  ['t', 'A frontend developer reports “CORS error”, although @CrossOrigin is on the controller. What do you check?', 'First I look at the network tab: which request failed, the preflight or the actual one, and with which status? If the OPTIONS request gives 401 or 403, it was stopped by Spring Security before it reached the controller. The preflight never has credentials. Then http.cors(withDefaults()) is missing, or the CorsConfigurationSource does not know the path or the method.\nIf the preflight is fine but the actual request fails, the answer is perhaps an error 500 without CORS headers, and the browser hides the true cause. Then I look in the server log. Other causes: origin with a different port or http instead of https, a trailing slash in the configured origin, a header such as Authorization not in allowedHeaders, credentials together with *. I test with curl -X OPTIONS and an Origin header.'],
  ['t', 'How do you force the logout of a user on all devices?', 'With server-side sessions it is possible because the server owns the state. With one server I use the SessionRegistry: getAllSessions(principal, false) and expireNow for each; the ConcurrentSessionFilter then refuses the next request. For this maximumSessions must be configured or the registry connected. With several servers I use Spring Session: FindByIndexNameSessionRepository finds all sessions by user name, and I delete them.\nWhen is it needed? After a password change, when an account is locked, when roles are taken away and after a report of theft. With JWTs the same is more laborious: revoke the refresh tokens and wait until the access tokens expire, or keep a list of revoked ids. I also offer users an overview of their active sessions.'],
  ['t', 'What has changed in saving the SecurityContext since Spring Security 6?', 'Earlier the SecurityContextPersistenceFilter loaded the context at the beginning and automatically saved it at the end of the request if it had changed. Whoever set the SecurityContextHolder in a login controller was logged in permanently as a result.\nSince version 6 the SecurityContextHolderFilter only loads, and lazily at that. Saving is explicit: the code that changes the login calls SecurityContextRepository.saveContext. The built-in login filters do that. Your own controllers must add the line, otherwise the user is anonymous again with the next request. The advantages: no unnecessary session access for public pages, no race when several requests end at the same time, and it is clear in the code where a login begins. The old behaviour could be restored with requireExplicitSave(false), but new code should not do so.'],
  ['t', 'Which security headers do you expect from a web application?', 'Spring Security sets by default: X-Content-Type-Options: nosniff against guessed file types, X-Frame-Options: DENY against clickjacking, Cache-Control: no-store so that private pages do not land in caches, and over HTTPS Strict-Transport-Security, which forbids the browser to use HTTP in future.\nI add a Content-Security-Policy, the strongest measure against cross-site scripting: default-src self, no inline scripts, or only with a nonce, and frame-ancestors, which replaces X-Frame-Options. I begin with the report-only variant, to see what would break. Then a Referrer-Policy such as strict-origin-when-cross-origin, so that ids in URLs do not reach foreign sites, and a Permissions-Policy that switches off camera and location. For static files I allow caching specifically.'],
  ['t', 'How do you connect a single-page application securely with a Spring backend?', 'If possible, both under the same site, for example shop.example and shop.example/api or a reverse proxy. Then there is no CORS, and the session cookie works with SameSite=Lax or Strict. The login takes place with a form or JSON endpoint, or via OpenID Connect in the backend; the browser gets only the session cookie with HttpOnly and Secure, no tokens.\nFor changing requests I set csrf(c -> c.spa()): the backend puts a token in a readable cookie, the application copies it into the header X-XSRF-TOKEN. An unauthenticated API call must answer 401 instead of redirecting to a login page, so I set an HttpStatusEntryPoint for /api. If the application is on another domain, I need CORS with an exact origin and allowCredentials, and the cookie must be SameSite=None; Secure.'],
  ['t', 'What does “stateless” mean in Spring Security, and what are the consequences?', 'SessionCreationPolicy.STATELESS means that Spring Security does not store the login in the HttpSession and does not look for one there. Each request must bring its proof, typically a bearer token, and is checked anew. Any server can answer without a shared memory, which makes scaling easy.\nConsequences: form login makes no sense, since the login would be forgotten at once. The request cache, which remembers the page before the login, is not used. HTTP Basic with bcrypt becomes expensive, because the hash is calculated for each request. Rate limits, revoked tokens and similar things still need a shared store, so the system as a whole is rarely stateless. And CSRF may be switched off only because the token is in a header, not because there is no session.'],
  ['c', 'Masked CSRF tokens', 'Write class `Masker` with `static String mask(byte[] token, byte[] random)` → Base64 URL without padding of `random` followed by `token XOR random` (both arrays have the same length) and `static boolean matches(byte[] token, String sent)`. `matches` returns `false` for `null`, text that is not Base64 and a wrong length, never an exception.', `import java.util.*;
class Masker {
  static String mask(byte[] token, byte[] random) { return Base64.getUrlEncoder().withoutPadding().encodeToString(token); }
  static boolean matches(byte[] token, String sent) { return Arrays.equals(token, Base64.getUrlDecoder().decode(sent)); }
}`,
  `byte[] t = {1, 2, 3, 4}, r1 = {9, 9, 9, 9}, r2 = {-1, 0, 5, 127};
checkEq("CQkJCQgLCg0", Masker.mask(t, r1), "random, then XOR");
check(!Masker.mask(t, r1).equals(Masker.mask(t, r2)), "different texts");
check(Masker.matches(t, Masker.mask(t, r1)) && Masker.matches(t, Masker.mask(t, r2)), "both valid");
check(!Masker.matches(new byte[] {1, 2, 3, 5}, Masker.mask(t, r1)), "other token");
for (String bad : new String[] {null, "", "%%%", "AAAA", Base64.getUrlEncoder().encodeToString(t)}) {
  boolean ok; try { ok = !Masker.matches(t, bad); } catch (RuntimeException e) { ok = false; }
  check(ok, "false without an exception: " + bad);
}
checkEq("[1, 2, 3, 4]", Arrays.toString(t), "token unchanged");`,
  `import java.security.MessageDigest;
import java.util.*;
class Masker {
  static String mask(byte[] token, byte[] random) {
    int n = token.length;
    byte[] out = Arrays.copyOf(random, 2 * n);
    for (int i = 0; i < n; i++) out[n + i] = (byte) (token[i] ^ random[i]);
    return Base64.getUrlEncoder().withoutPadding().encodeToString(out);
  }
  static boolean matches(byte[] token, String sent) {
    if (sent == null) return false;
    byte[] b;
    try { b = Base64.getUrlDecoder().decode(sent); } catch (IllegalArgumentException e) { return false; }
    int n = token.length;
    if (b.length != 2 * n) return false;
    byte[] got = new byte[n];
    for (int i = 0; i < n; i++) got[i] = (byte) (b[i] ^ b[n + i]);
    return MessageDigest.isEqual(token, got);
  }
}`],
  ['c', 'CORS decisions', 'Write class `Cors` with constructor `Cors(Set<String> origins, Set<String> methods, boolean credentials)` and `Map<String, String> headers(String origin, String requestMethod)` (a `TreeMap`). Without an origin (`null`) or with an origin that is not allowed: empty map. Otherwise `Access-Control-Allow-Origin` with exactly this origin and `Vary` = `Origin`; with credentials also `Access-Control-Allow-Credentials` = `true`. For a preflight (`requestMethod` not `null`) the method must be allowed, otherwise empty; then `Access-Control-Allow-Methods` contains the allowed methods sorted, separated by `, `. The constructor refuses `*` together with credentials (`IllegalArgumentException`); without credentials `*` allows every origin and the header is `*` (no `Vary`).', `import java.util.*;
class Cors {
  Cors(Set<String> origins, Set<String> methods, boolean credentials) { }
  Map<String, String> headers(String origin, String requestMethod) {
    return new TreeMap<>(Map.of("Access-Control-Allow-Origin", "" + origin));
  }
}`,
  `Cors c = new Cors(Set.of("https://shop.example"), Set.of("POST", "GET"), true);
checkEq("{Access-Control-Allow-Credentials=true, Access-Control-Allow-Origin=https://shop.example, Vary=Origin}", c.headers("https://shop.example", null).toString(), "simple request");
checkEq("GET, POST", c.headers("https://shop.example", "POST").get("Access-Control-Allow-Methods"), "preflight");
checkEq("{}", c.headers("https://shop.example", "DELETE").toString(), "method not allowed");
checkEq("{}", c.headers("https://evil.example", null).toString(), "foreign origin"); checkEq("{}", c.headers("http://shop.example", null).toString(), "http is another origin");
checkEq("{}", c.headers(null, null).toString(), "no origin");
boolean t = false; try { new Cors(Set.of("*"), Set.of("GET"), true); } catch (IllegalArgumentException e) { t = true; }
check(t, "* with credentials");
checkEq("{Access-Control-Allow-Origin=*}", new Cors(Set.of("*"), Set.of("GET"), false).headers("https://x.example", null).toString(), "public API");`,
  `import java.util.*;
class Cors {
  private final Set<String> origins, methods; private final boolean credentials;
  Cors(Set<String> origins, Set<String> methods, boolean credentials) {
    if (credentials && origins.contains("*")) throw new IllegalArgumentException("* is not allowed with credentials");
    this.origins = origins; this.methods = new TreeSet<>(methods); this.credentials = credentials;
  }
  Map<String, String> headers(String origin, String requestMethod) {
    Map<String, String> h = new TreeMap<>();
    boolean any = origins.contains("*");
    if (origin == null || !any && !origins.contains(origin)) return h;
    if (requestMethod != null) {
      if (!methods.contains(requestMethod)) return h;
      h.put("Access-Control-Allow-Methods", String.join(", ", methods));
    }
    h.put("Access-Control-Allow-Origin", any ? "*" : origin);
    if (!any) h.put("Vary", "Origin");
    if (credentials) h.put("Access-Control-Allow-Credentials", "true");
    return h;
  }
}`],
  ['c', 'A session store', 'Write class `Sessions` with constructor `Sessions(long idleMillis, int maxPerUser)` and the methods `String create(long now)` (anonymous, ids `s1`, `s2` …), `String login(String id, String user, long now)` → a **new** id with the same attributes, the old one is invalid, `Map<String, Object> attributes(String id)`, `String user(String id, long now)` (`null` if unknown, expired or anonymous; each successful access extends the session) and `void logout(String id)`. If a user has more than `maxPerUser` valid logins, the one **not used for the longest time** ends. A session is expired when `now - lastAccess >= idleMillis`.', `import java.util.*;
class Sessions {
  private final Map<String, Map<String, Object>> rows = new HashMap<>(); private int n;
  Sessions(long idleMillis, int maxPerUser) { }
  String create(long now) { String id = "s" + ++n; rows.put(id, new HashMap<>()); return id; }
  String login(String id, String user, long now) { rows.get(id).put("user", user); return id; }
  Map<String, Object> attributes(String id) { return rows.get(id); }
  String user(String id, long now) { var r = rows.get(id); return r == null ? null : (String) r.get("user"); }
  void logout(String id) { rows.remove(id); }
}`,
  `Sessions s = new Sessions(100, 2);
String a = s.create(0); s.attributes(a).put("cart", 3);
check(s.user(a, 1) == null, "anonymous");
String b = s.login(a, "ana", 10);
check(!a.equals(b), "new id against fixation"); check(s.user(a, 11) == null, "old id invalid"); checkEq("ana", s.user(b, 11), "logged in"); checkEq(3, s.attributes(b).get("cart"), "cart kept");
checkEq("ana", s.user(b, 110), "extended at 11"); checkEq("ana", s.user(b, 209), "extended at 110"); check(s.user(b, 309) == null, "expired after exactly 100"); check(s.user(b, 310) == null, "stays expired");
String x = s.login(s.create(400), "bob", 400), y = s.login(s.create(410), "bob", 410);
s.user(x, 420);
String z = s.login(s.create(430), "bob", 430), other = s.login(s.create(430), "eve", 430);
checkEq("bob", s.user(x, 431), "recently used"); check(s.user(y, 431) == null, "unused longest ends"); checkEq("bob", s.user(z, 431), "new one"); checkEq("eve", s.user(other, 431), "other user");
s.logout(x); check(s.user(x, 432) == null, "logout"); s.logout("unknown");`,
  `import java.util.*;
class Sessions {
  private static class Row { String user; long last; Map<String, Object> attributes = new HashMap<>(); }
  private final Map<String, Row> rows = new HashMap<>();
  private final long idle; private final int max; private int n;
  Sessions(long idleMillis, int maxPerUser) { idle = idleMillis; max = maxPerUser; }
  private String add(Row r, long now) { r.last = now; String id = "s" + ++n; rows.put(id, r); return id; }
  String create(long now) { return add(new Row(), now); }
  String login(String id, String user, long now) {
    Row r = rows.remove(id);
    r.user = user;
    String fresh = add(r, now);
    rows.values().removeIf(x -> now - x.last >= idle);
    var mine = new ArrayList<>(rows.entrySet().stream().filter(e -> user.equals(e.getValue().user) && !e.getKey().equals(fresh)).toList());
    mine.sort(Comparator.comparingLong(e -> e.getValue().last));
    for (int i = 0; i < mine.size() + 1 - max; i++) rows.remove(mine.get(i).getKey());
    return fresh;
  }
  Map<String, Object> attributes(String id) { return rows.get(id).attributes; }
  String user(String id, long now) {
    Row r = rows.get(id);
    if (r == null) return null;
    if (now - r.last >= idle) { rows.remove(id); return null; }
    r.last = now;
    return r.user;
  }
  void logout(String id) { rows.remove(id); }
}`],
],
'jwt-resource-server': [
  ['m', 'Of which parts does a signed JWT consist?', ['Key, value, checksum', 'User, password, role', 'Header, payload, signature', 'Cookie, header, body'], 2, 'All three are Base64 URL encoded and separated by dots.'],
  ['m', 'Who can read the payload of a signed JWT?', ['Everyone who has the token', 'Only the issuer', 'Only the resource server', 'Nobody without the key'], 0, 'Base64 is an encoding, not an encryption.'],
  ['m', 'Ten services must check tokens, one issues them. Which algorithm fits?', ['HS256 with a shared secret', 'MD5', 'none', 'RS256 or ES256 with a key pair'], 3, 'With HS256 every service that checks could also issue tokens.'],
  ['m', 'What is the JWK set for?', ['It stores users', 'It publishes the public keys with their kid', 'It contains revoked tokens', 'It encrypts cookies'], 1, 'Resource servers load it and find the key by means of the kid in the header.'],
  ['m', 'Which check does Spring NOT do by itself when only `issuer-uri` is set?', ['Signature', 'Expiry', 'Audience', 'Issuer'], 2, 'Set spring.security.oauth2.resourceserver.jwt.audiences.'],
  ['m', 'Why is the audience important?', ['Otherwise tokens for other services are accepted too', 'It speeds up the check', 'It contains the roles', 'It is needed for the login page'], 0, 'The signature is valid for all services of the same issuer.'],
  ['m', 'What was the `alg: none` attack?', ['Tokens without expiry', 'A too short secret', 'A missing header', 'The library believed the token that no signature was needed'], 3, 'The server must determine the algorithm, not the token.'],
  ['m', 'Which authority arises by default from `"scope": "orders:read"`?', ['`ROLE_orders:read`', '`SCOPE_orders:read`', '`orders:read`', 'None'], 1, 'The prefix is SCOPE_, so use hasAuthority.'],
  ['m', 'The token contains `roles`, but `hasRole` fails. What is missing?', ['A CSRF token', 'A session', 'A JwtAuthenticationConverter for the claim', 'A second signature'], 2, 'By default only scope or scp is converted.'],
  ['m', 'A valid token has too small a scope. What is the answer?', ['403 with insufficient_scope', '401 with invalid_token', '302', '404'], 0, 'The identity is known; a new token with the same scope would not help.'],
  ['m', 'A token expired 30 seconds ago. How does Spring’s default validator react?', ['401', '403', 'It renews it', 'It is accepted, 60 seconds of clock skew are allowed'], 3, 'Clocks of different servers are never exactly equal.'],
  ['m', 'Why are access tokens given a short life?', ['To save memory', 'Because they can hardly be revoked', 'Because of Base64', 'Because browsers require it'], 1, 'A stolen token is useful only until it expires.'],
  ['m', 'What is refresh token rotation?', ['The key is changed daily', 'Tokens circulate between services', 'Each refresh token is valid once and is replaced when used', 'The user changes the password'], 2, 'It makes theft visible.'],
  ['m', 'A refresh token that has already been used is presented again. Correct reaction:', ['Revoke all tokens of this login', 'Issue a new pair', 'Ignore it', 'Extend the old one'], 0, 'Owner and thief cannot be told apart, so the family ends.'],
  ['m', 'What is the disadvantage of `localStorage` for tokens?', ['It is too small', 'It is deleted at every reload', 'It is sent with every request', 'Every script on the page can read it'], 3, 'A single injected script steals the token.'],
  ['m', 'What is an opaque token?', ['An encrypted JWT', 'A random text that must be checked with the authorization server', 'A token without a user', 'An expired token'], 1, 'Introspection is exact and allows immediate revocation, at the price of a call.'],
  ['m', 'Which property is normally enough to configure a resource server in Boot?', ['`server.jwt.secret`', '`spring.security.user.name`', '`spring.security.oauth2.resourceserver.jwt.issuer-uri`', '`spring.jwt.enabled`'], 2, 'The key address comes from the metadata of the issuer.'],
  ['m', 'When is a session a better choice than a JWT?', ['One web application with its own server', 'Many independent services', 'Mobile apps of partners', 'Service-to-service calls'], 0, 'It can be revoked at once and needs no token storage in the browser.'],
  ['m', 'How are signing keys exchanged without an interruption?', ['All services are stopped', 'With a new secret by e-mail', 'Not at all', 'Publish the new key next to the old one, sign with it, remove the old one later'], 3, 'The kid tells the services which key to use.'],
  ['m', 'A wrong bearer token is sent to a URL with `permitAll()`. What happens?', ['200, it is ignored', '401, a presented token is always checked', '403', '302'], 1, 'The bearer filter runs before the authorization rules.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    String t = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmEiLCJyb2xlIjoidXNlciJ9.c2ln";
    String[] p = t.split("\\\\.");
    System.out.println(p.length + " " + new String(Base64.getUrlDecoder().decode(p[1])));
  }
}`, ['3 {"sub":"ana","role":"user"}', '2 {"alg":"HS256"}', '3 {"alg":"HS256"}', '1 null'], 0, 'The payload can be read without any key.'],
  ['o', `import java.time.*;
import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;

public class Main {
  public static void main(String[] args) throws Exception {
    Instant now = Instant.now();
    var v = new JwtTimestampValidator();
    for (int ago : new int[] {-60, 30, 300}) {
      Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").issuedAt(now.minusSeconds(1000)).expiresAt(now.minusSeconds(ago)).build();
      System.out.print(v.validate(j).hasErrors() + " ");
    }
  }
}`, ['false true true', 'true false false', 'false false false', 'false false true'], 3, 'Up to 60 seconds after the expiry the token is still accepted.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").claim("scope", "read write").claim("roles", List.of("ADMIN")).build();
    System.out.println(new JwtGrantedAuthoritiesConverter().convert(j).stream().map(GrantedAuthority::getAuthority).toList());
  }
}`, ['[ROLE_ADMIN]', '[SCOPE_read, SCOPE_write]', '[SCOPE_read, SCOPE_write, ROLE_ADMIN]', '[read, write]'], 1, 'Only the scope claim is converted by default.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new JwtGrantedAuthoritiesConverter();
    c.setAuthoritiesClaimName("roles");
    c.setAuthorityPrefix("ROLE_");
    Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").claim("scope", "read").claim("roles", List.of("ADMIN", "STAFF")).build();
    System.out.println(c.convert(j).stream().map(GrantedAuthority::getAuthority).toList());
  }
}`, ['[SCOPE_read, ROLE_ADMIN, ROLE_STAFF]', '[SCOPE_read]', '[ROLE_ADMIN, ROLE_STAFF]', '[ADMIN, STAFF]'], 2, 'The converter now reads only the other claim; the scopes are lost.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var v = new JwtClaimValidator<List<String>>("aud", a -> a != null && a.contains("orders"));
    System.out.print(v.validate(Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").audience(List.of("orders", "stock")).build()).hasErrors() + " ");
    System.out.print(v.validate(Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").audience(List.of("billing")).build()).hasErrors() + " ");
    System.out.println(v.validate(Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").build()).hasErrors());
  }
}`, ['false true true', 'true false false', 'false true false', 'false false true'], 0, 'A missing audience must be refused as well.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var a = new SecretKeySpec("a".repeat(32).getBytes(), "HmacSHA256");
    var b = new SecretKeySpec("b".repeat(32).getBytes(), "HmacSHA256");
    var claims = JwtClaimsSet.builder().subject("ana").build();
    String t = new NimbusJwtEncoder(new ImmutableSecret<>(a)).encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    System.out.println(NimbusJwtDecoder.withSecretKey(a).build().decode(t).getSubject());
    try { NimbusJwtDecoder.withSecretKey(b).build().decode(t); } catch (JwtException e) { System.out.println(e.getClass().getSimpleName()); }
  }
}`, ['ana\nJwtValidationException', 'ana\nana', 'BadJwtException\nBadJwtException', 'ana\nBadJwtException'], 3, 'A wrong key is a broken token, not a failed claim check.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    long now = 1000;
    Map<String, Long> blocked = new HashMap<>(Map.of("j1", 1200L, "j2", 900L));   // jti -> exp
    blocked.values().removeIf(exp -> exp <= now);
    System.out.println(blocked.keySet() + " " + blocked.containsKey("j2"));
  }
}`, ['[j1, j2] true', '[j1] false', '[j2] true', '[] false'], 1, 'Expired tokens need not stay on the block list, because they are refused anyway.'],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = new JwtAuthenticationConverter();
    Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").claim("preferred_username", "ana@shop").build();
    System.out.print(c.convert(j).getName() + " ");
    c.setPrincipalClaimName("preferred_username");
    System.out.println(c.convert(j).getName());
  }
}`, ['ana@shop ana@shop', 'ana ana', 'ana ana@shop', 'null ana@shop'], 2, 'By default the name is the claim sub.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    Map<String, Boolean> used = new HashMap<>();
    used.put("r1", false);
    int n = 1;
    StringBuilder log = new StringBuilder();
    for (String t : new String[] {"r1", "r2", "r1", "r3"}) {
      Boolean u = used.get(t);
      if (u == null) { log.append("unknown "); continue; }
      if (u) { used.clear(); log.append("revoked "); continue; }
      used.put(t, true);
      used.put("r" + ++n, false);
      log.append("r").append(n).append(' ');
    }
    System.out.println(log.toString().trim());
  }
}`, ['r2 r3 revoked unknown', 'r2 r3 r4 r5', 'r2 r3 revoked r4', 'r2 revoked unknown unknown'], 0, 'The second use of r1 ends the family, so the honest r3 is unknown as well.'],
  ['o', `import java.time.Instant;
import java.util.*;
import org.springframework.security.oauth2.jwt.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").audience(List.of("a", "b")).claim("n", 5).issuedAt(Instant.ofEpochSecond(0)).build();
    System.out.println(j.getAudience() + " " + j.getClaimAsString("n") + " " + j.getClaimAsString("missing") + " " + j.hasClaim("scope"));
  }
}`, ['[a, b] null null false', '[a, b] 5 exception', 'a 5 null false', '[a, b] 5 null false'], 3, 'Missing claims give null, so check before using them.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    byte[] b = {(byte) 0xfb, (byte) 0xff};
    System.out.println(Base64.getEncoder().encodeToString(b) + " " + Base64.getUrlEncoder().withoutPadding().encodeToString(b));
  }
}`, ['-_8= +/8', '+/8= -_8', '+/8 -_8=', '+/8= +/8'], 1, 'JWTs use the URL-safe alphabet without padding.'],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var all = new DelegatingOAuth2TokenValidator<Jwt>(new JwtIssuerValidator("https://id.example"), new JwtClaimValidator<String>("tenant", "acme"::equals));
    Jwt j = Jwt.withTokenValue("t").header("alg", "RS256").subject("ana").issuer("https://evil.example").claim("tenant", "other").build();
    System.out.println(all.validate(j).getErrors().size());
  }
}`, ['0', '1', '2', '3'], 2, 'The delegating validator collects the errors of all validators.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['t', 'How does a resource server check a JWT in Spring Security?', 'The BearerTokenAuthenticationFilter takes the token from the Authorization header and passes it to the JwtAuthenticationProvider. This calls a JwtDecoder. The NimbusJwtDecoder reads the header, looks for the public key with the given kid in the cached JWK set, checks that the algorithm is an allowed one and verifies the signature.\nThen the validators run: expiry and not-before with 60 seconds of tolerance, the issuer if issuer-uri is configured, and the audience if I configure it. After that a converter turns the claims into authorities, by default scope into SCOPE_…. The result is a JwtAuthenticationToken in the SecurityContext, and the URL rules decide as usual. If something is wrong, the answer is 401 with error="invalid_token" in WWW-Authenticate.'],
  ['t', 'How do you log out a user with JWTs?', 'Strictly speaking not at all, since each service checks the token by itself, without asking. Therefore several measures are combined. The access token lives only 5 to 15 minutes. The refresh token is stored on the server and is revoked at the logout, so no new access tokens arise. The client deletes its tokens.\nIf the remaining minutes are too long, for example when an account is locked, I keep a block list with the jti in Redis and a TTL until the expiry; each service must look there. The alternative is opaque tokens with introspection, where the authorization server is asked at every check. Both give up part of the independence. If immediate revocation is a strict requirement and there is only one application, a session is the more honest solution.'],
  ['t', 'What is the difference between HS256 and RS256, and when do you use which?', 'HS256 is an HMAC with a shared secret: the same key signs and checks. It is fast and simple, but every checker can also create valid tokens, and the secret must be distributed and changed in all places. A short secret can be guessed offline, as an attacker only needs a single token. It fits if issuer and checker are the same application.\nRS256 and ES256 use a key pair. The private key stays with the authorization server, all services get the public one from the JWK set. A compromised service cannot issue tokens. Keys can be changed without downtime because the header names the kid. ES256 has much smaller signatures. With several services I always choose asymmetric. The server must fix the algorithm and never follow the header.'],
  ['t', 'Which data belongs in a JWT and which does not?', 'Into the token belongs what each service needs to decide: sub, iss, aud, exp, jti, the scopes, perhaps the tenant and a few coarse roles. The payload is only encoded, so everyone who gets hold of the token can read it: no passwords, no personal details beyond what is necessary, no internal comments.\nTwo more reasons for being sparing. First, size: the token is sent with each request, and many proxies limit headers to 8 KB; a list of 300 groups breaks requests in ways that are hard to find. Second, age: what is in the token is a copy from the time of issue. Fine-grained or fast-changing permissions, such as “may edit document 17”, belong in the service with the data. For really confidential claims there is encryption, JWE, but an opaque token is usually simpler.'],
  ['t', 'Explain refresh token rotation and what it detects.', 'The access token is short-lived. To get a new one without a login, the client sends its refresh token to the authorization server. With rotation it receives a new refresh token each time, and the old one becomes invalid. All tokens of one login form a family.\nIf a thief copies a token, sooner or later both sides use the same one. Whoever comes second presents a token that has already been used. The server cannot know whether it is the owner or the thief, so it revokes the entire family; the user must log in again and the thief is locked out. Without rotation a stolen refresh token would be valid for weeks without being noticed. In practice one allows a short overlap, since a client may lose the answer or send two requests in parallel. Refresh tokens are stored as hashes.'],
  ['t', 'A token is valid, but your API answers 403. How do you find the cause?', '403 means that the token was accepted, so signature, expiry and issuer are fine; the rights are insufficient. First I print the authorities of the JwtAuthenticationToken or look into the debug log. By default only SCOPE_… appears there. If the rule uses hasRole, a converter for the roles claim is missing.\nThen I compare the names: hasAuthority("orders:read") does not match SCOPE_orders:read; Keycloak hides roles in realm_access.roles. I decode the token and look whether the scope was granted at all; perhaps the client did not request it or it is not allowed for it. The answer header WWW-Authenticate with insufficient_scope confirms this direction. If the header is missing, the 403 may come from CSRF, which should be off for an API with bearer tokens.'],
  ['t', 'Where should a browser application store its tokens?', 'localStorage is convenient, but any script on the page can read it, so a single XSS gap or a compromised package is enough to steal the token and use it elsewhere. Memory only is better, but after a reload the token is gone. An HttpOnly cookie cannot be read by scripts, but the browser sends it automatically, so CSRF protection and SameSite are necessary.\nThe recommended architecture is a backend for frontend: my own server is the OAuth client, keeps access and refresh tokens and gives the browser only a session cookie. In Spring that is oauth2Login plus a gateway with TokenRelay. XSS remains dangerous there too, since a script can send requests from the page, but it cannot carry off a token. For mobile apps I use Keychain or Keystore.'],
  ['t', 'What must happen if the signing key has been stolen?', 'The attacker can issue tokens for any user, so speed counts. I create a new key pair, publish only the new public key in the JWK set and remove the old one immediately, not after a transition period. All tokens signed with the old key become invalid; everybody has to log in again. The resource servers cache the JWK set, so I must know their cache duration or restart them.\nAfterwards: check logs for tokens which my server never issued, for example by their jti, revoke refresh tokens, find out how the key was lost, and move it into a key store such as Vault or an HSM. For a planned rotation the procedure is gentler: publish the new key, wait until all caches have it, sign with it, and remove the old one once its last token has expired.'],
  ['t', 'How does the user’s identity get from one service to the next?', 'The simplest way is token relay: service A passes on the received access token. B then knows the user. But the token must contain the audience and the scopes of all services along the way, and if B is compromised, it can use the token against all others.\nAlternatively A uses its own token with client_credentials. B then knows that A is calling but not for whom; the user id as a parameter would be unsigned. Suitable for technical calls. The precise solution is token exchange according to RFC 8693: A exchanges the user’s token at the authorization server for a new one with audience B, fewer scopes and an act claim that names A. Spring Security supports this. In addition, mTLS in a service mesh secures which service is calling.'],
  ['t', 'Why should you not write your own JWT filter in Spring?', 'Because everything is there: oauth2ResourceServer with jwt sets up the filter, the decoder, the error answers according to RFC 6750 and the authorities. A property with the issuer or a JwtDecoder bean is sufficient, even if I issue the tokens myself.\nHome-made filters repeat the same errors: they swallow exceptions, so an invalid token becomes an anonymous request; they take over the algorithm from the header; they check neither issuer nor audience; they load the user from the database for each request and thereby lose the advantage of the token; they are registered as a bean and run twice. Moreover, nobody maintains them when the framework changes. What I do write is a converter for my roles and a validator for special claims. That is ten lines, and they are easy to test.'],
  ['c', 'Check an HS256 token', 'Write class `Hs256` with `Hs256(String secret)`, `String sign(String headerJson, String payloadJson)` and `String payload(String token)`: the payload JSON if the token has exactly three parts, the header is exactly `{"alg":"HS256"}` and the signature is right; otherwise `IllegalArgumentException` (also for broken Base64). Base64 URL without padding, UTF-8, `HmacSHA256` over `header.payload` (encoded).', `import java.nio.charset.StandardCharsets;
import java.util.*;
class Hs256 {
  private final byte[] key;
  Hs256(String secret) { key = secret.getBytes(StandardCharsets.UTF_8); }
  String sign(String h, String p) { var e = Base64.getUrlEncoder().withoutPadding(); return e.encodeToString(h.getBytes()) + "." + e.encodeToString(p.getBytes()) + "."; }
  String payload(String token) { return new String(Base64.getUrlDecoder().decode(token.split("\\\\.")[1]), StandardCharsets.UTF_8); }
}`,
  `Hs256 j = new Hs256("0123456789abcdef0123456789abcdef");
String h = "{\\"alg\\":\\"HS256\\"}", t = j.sign(h, "{\\"sub\\":\\"ana\\"}");
checkEq("eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmEifQ", t.substring(0, t.lastIndexOf('.')), "header and payload");
checkEq(43, t.length() - t.lastIndexOf('.') - 1, "32 bytes of signature");
checkEq("{\\"sub\\":\\"ana\\"}", j.payload(t), "valid");
String[] p = t.split("\\\\.");
String evil = Base64.getUrlEncoder().withoutPadding().encodeToString("{\\"sub\\":\\"root\\"}".getBytes());
String none = Base64.getUrlEncoder().withoutPadding().encodeToString("{\\"alg\\":\\"none\\"}".getBytes());
String[] bad = {p[0] + "." + evil + "." + p[2], none + "." + evil + ".", p[0] + "." + p[1], t + ".x", "a.b.c", "", j.sign("{\\"alg\\":\\"none\\"}", "{}"), p[0] + "." + p[1] + ".%%", new Hs256("another secret with 32 characters").sign(h, "{}")};
for (String b : bad) { boolean thrown = false; try { j.payload(b); } catch (IllegalArgumentException e) { thrown = true; } check(thrown, "refused: " + b); }`,
  `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
class Hs256 {
  private final byte[] key;
  Hs256(String secret) { key = secret.getBytes(StandardCharsets.UTF_8); }
  private static String enc(byte[] b) { return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
  private byte[] mac(String s) {
    try {
      Mac m = Mac.getInstance("HmacSHA256");
      m.init(new SecretKeySpec(key, "HmacSHA256"));
      return m.doFinal(s.getBytes(StandardCharsets.UTF_8));
    } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
  }
  String sign(String h, String p) {
    String s = enc(h.getBytes(StandardCharsets.UTF_8)) + "." + enc(p.getBytes(StandardCharsets.UTF_8));
    return s + "." + enc(mac(s));
  }
  String payload(String token) {
    String[] p = token.split("\\\\.", -1);
    if (p.length != 3) throw new IllegalArgumentException("three parts expected");
    var d = Base64.getUrlDecoder();
    if (!new String(d.decode(p[0]), StandardCharsets.UTF_8).equals("{\\"alg\\":\\"HS256\\"}")) throw new IllegalArgumentException("algorithm");
    if (!MessageDigest.isEqual(mac(p[0] + "." + p[1]), d.decode(p[2]))) throw new IllegalArgumentException("signature");
    return new String(d.decode(p[1]), StandardCharsets.UTF_8);
  }
}`],
  ['c', 'Refresh token rotation with a grace period', 'Write class `Refresh` with constructor `Refresh(long graceMillis)`, `String login(String user)` and `String refresh(String token, long now)`. Tokens are called `t1`, `t2`, … (one counter for all). `refresh` returns the successor. If a used token comes again **within** `graceMillis` after its first use, the **same** successor is returned (the client lost the answer), provided that the successor has not itself been used. Otherwise the whole family is revoked and `null` returned. Unknown or revoked tokens: `null`.', `import java.util.*;
class Refresh {
  private int n; private final Map<String, String> users = new HashMap<>();
  Refresh(long graceMillis) { }
  String login(String user) { users.put("t" + ++n, user); return "t" + n; }
  String refresh(String token, long now) {
    String u = users.remove(token);
    return u == null ? null : login(u);
  }
}`,
  `Refresh r = new Refresh(100);
String a = r.login("ana"), phone = r.login("ana");
checkEq("t1", a, "first"); checkEq("t2", phone, "second login");
checkEq("t3", r.refresh(a, 0), "successor"); checkEq("t3", r.refresh(a, 100), "same answer within the grace period");
checkEq("t4", r.refresh("t3", 110), "goes on");
check(r.refresh(a, 90) == null, "successor already used: theft"); check(r.refresh("t4", 120) == null, "family revoked");
checkEq("t5", r.refresh(phone, 200), "other family lives");
check(r.refresh(phone, 301) == null, "after the grace period"); check(r.refresh("t5", 302) == null, "family revoked too");
check(r.refresh("nonsense", 0) == null, "unknown");`,
  `import java.util.*;
class Refresh {
  private static class Row { final int family; String next; long usedAt; Row(int f) { family = f; } }
  private final Map<String, Row> rows = new HashMap<>();
  private final long grace; private int n, families;
  Refresh(long graceMillis) { grace = graceMillis; }
  private String add(int family) { String t = "t" + ++n; rows.put(t, new Row(family)); return t; }
  String login(String user) { return add(++families); }
  String refresh(String token, long now) {
    Row r = rows.get(token);
    if (r == null) return null;
    if (r.next == null) { r.usedAt = now; return r.next = add(r.family); }
    if (now - r.usedAt <= grace && rows.get(r.next).next == null) return r.next;
    rows.values().removeIf(x -> x.family == r.family);
    return null;
  }
}`],
  ['c', 'Validate the claims', 'Write class `Claims` with `static List<String> errors(Map<String, Object> claims, String issuer, String audience, long now, long skew)`. Check in this order and collect the names: `iss` (must be equal), `aud` (a string or a collection which must contain the audience), `exp` (a `Number` in seconds; required; expired if `now - skew >= exp`), `nbf` (optional; not yet valid if `now + skew < nbf`). Missing or wrongly typed claims are errors, not exceptions. An empty list means valid.', `import java.util.*;
class Claims {
  static List<String> errors(Map<String, Object> c, String issuer, String audience, long now, long skew) {
    List<String> out = new ArrayList<>();
    if (!c.get("iss").equals(issuer)) out.add("iss");
    if (!c.get("aud").equals(audience)) out.add("aud");
    if ((Long) c.get("exp") < now) out.add("exp");
    return out;
  }
}`,
  `Map<String, Object> ok = Map.of("iss", "id", "aud", List.of("stock", "orders"), "exp", 1000, "nbf", 500L);
checkEq("[]", Claims.errors(ok, "id", "orders", 900, 0).toString(), "valid, exp as Integer");
checkEq("[]", Claims.errors(Map.of("iss", "id", "aud", "orders", "exp", 1000L), "id", "orders", 900, 0).toString(), "aud as a string, no nbf");
checkEq("[exp]", Claims.errors(ok, "id", "orders", 1000, 0).toString(), "exactly at exp");
checkEq("[]", Claims.errors(ok, "id", "orders", 1059, 60).toString(), "within the skew"); checkEq("[exp]", Claims.errors(ok, "id", "orders", 1060, 60).toString(), "skew over");
checkEq("[nbf]", Claims.errors(ok, "id", "orders", 439, 60).toString(), "too early"); checkEq("[]", Claims.errors(ok, "id", "orders", 440, 60).toString(), "early within the skew");
checkEq("[iss, aud, exp]", Claims.errors(Map.of(), "id", "orders", 0, 0).toString(), "everything missing");
checkEq("[aud, exp, nbf]", Claims.errors(Map.of("iss", "id", "aud", 5, "exp", "soon", "nbf", "x"), "id", "orders", 0, 0).toString(), "wrong types");
checkEq("[aud]", Claims.errors(Map.of("iss", "id", "aud", "orders-old", "exp", 9e9), "id", "orders", 0, 0).toString(), "no partial match");`,
  `import java.util.*;
class Claims {
  static List<String> errors(Map<String, Object> c, String issuer, String audience, long now, long skew) {
    List<String> out = new ArrayList<>();
    if (!issuer.equals(c.get("iss"))) out.add("iss");
    Object aud = c.get("aud");
    if (!(aud instanceof Collection<?> l ? l.contains(audience) : audience.equals(aud))) out.add("aud");
    if (!(c.get("exp") instanceof Number e) || now - skew >= e.longValue()) out.add("exp");
    if (c.containsKey("nbf") && (!(c.get("nbf") instanceof Number b) || now + skew < b.longValue())) out.add("nbf");
    return out;
  }
}`],
],
'oauth2-oidc': [
  ['m', 'What problem does OAuth 2.0 solve?', ['It encrypts passwords', 'It replaces TLS', 'It stores users', 'An application gets limited access without knowing the password'], 3, 'The access token stands for a limited, revocable permission.'],
  ['m', 'What does OpenID Connect add to OAuth 2.0?', ['An ID token and with it a standardised login', 'A faster protocol', 'Encryption of the API', 'A database'], 0, 'OAuth alone says nothing about who is logged in.'],
  ['m', 'Who is the “client” in OAuth 2?', ['The user', 'The application that wants access', 'The browser', 'The database'], 1, 'The user is the resource owner.'],
  ['m', 'Why does only a code and no token travel through the browser?', ['Tokens are too long', 'Browsers forbid tokens', 'URLs end up in histories and logs; the code alone is worthless', 'For compatibility with HTTP/1'], 2, 'The tokens come through the direct back channel.'],
  ['m', 'What does the client send first with PKCE?', ['The hash of a random value', 'The random value itself', 'The password', 'The access token'], 0, 'The original follows only at the exchange.'],
  ['m', 'Which attack does `state` prevent?', ['Guessing the password', 'Reading the token', 'Overloading the server', 'Foisting a foreign code on the user at the callback'], 3, 'The client accepts only an answer to its own request.'],
  ['m', 'Where is the `nonce` checked?', ['At the resource server', 'By the client in the ID token', 'In the database', 'In the browser'], 1, 'It ties the ID token to this login.'],
  ['m', 'Which grant is right for a nightly job without a user?', ['authorization_code', 'password', 'client_credentials', 'implicit'], 2, 'The service itself is the subject.'],
  ['m', 'Why must redirect URIs be compared exactly?', ['Otherwise the code can be directed to a foreign address', 'For performance', 'Because URLs are case-sensitive', 'Because of cookies'], 0, 'One open redirect under a wildcard would be enough.'],
  ['m', 'Which token do you send to an API?', ['The ID token', 'The refresh token', 'The code', 'The access token'], 3, 'The ID token is meant for the client only.'],
  ['m', 'By what do you identify a user permanently with OIDC?', ['The e-mail address', '`iss` and `sub`', 'The display name', 'The IP address'], 1, 'E-mail addresses change and may be unverified.'],
  ['m', 'Why is the password grant obsolete?', ['It is slow', 'It needs JavaScript', 'The client gets to see the password', 'It has no scopes'], 2, 'That is precisely what OAuth wants to avoid; MFA is not possible either.'],
  ['m', 'Which path does Spring use to receive the answer of the provider?', ['`/login/oauth2/code/{registrationId}`', '`/oauth/callback`', '`/authorize`', '`/token`'], 0, 'It must be registered as a redirect URI with the provider.'],
  ['m', 'What does a scope such as `orders:delete` mean?', ['The user is an administrator', 'All orders may be deleted', 'The token never expires', 'The application may delete orders on behalf of the user, as far as the user may'], 3, 'Scope and user rights are both limits.'],
  ['m', 'What does the `OAuth2AuthorizedClientManager` do for you?', ['It creates users', 'It fetches, stores and renews tokens for calls', 'It checks passwords', 'It draws the login page'], 1, 'Without it many programs fetch a new token per call.'],
  ['m', 'Behind a proxy the provider reports `redirect_uri_mismatch`. A probable cause?', ['Missing CSRF token', 'Wrong password', 'Spring builds the address with the internal host because forwarded headers are ignored', 'The ID token has expired'], 2, 'server.forward-headers-strategy=framework helps.'],
  ['m', 'What is a public client?', ['An application that cannot keep a secret, such as an SPA or a mobile app', 'A client without TLS', 'An application for everyone', 'A test client'], 0, 'It must use PKCE.'],
  ['m', 'Ana logs out of the shop and is logged in again at once without a password. Why?', ['A bug in Spring', 'The cookie was not deleted in the shop', 'The token is still valid', 'The session with the provider still exists'], 3, 'A logout at the provider needs the end_session_endpoint.'],
  ['m', 'What is a backend for frontend (BFF)?', ['A second database', 'A server that keeps the tokens and gives the browser only a session cookie', 'A JavaScript library', 'A CDN'], 1, 'No token reaches the browser.'],
  ['m', 'Which grant fits a television without a keyboard?', ['implicit', 'client_credentials', 'device_code', 'password'], 2, 'The user confirms a short code on another device.'],
  ['o', `import java.security.MessageDigest;
import java.util.Base64;

public class Main {
  static String s256(String v) throws Exception {
    return Base64.getUrlEncoder().withoutPadding().encodeToString(MessageDigest.getInstance("SHA-256").digest(v.getBytes()));
  }
  public static void main(String[] args) throws Exception {
    String verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk", c = s256(verifier);
    System.out.println(c.length() + " " + c.substring(0, 4) + " " + s256(verifier + "x").equals(c));
  }
}`, ['64 E9Me false', '43 E9Me true', '43 E9Me false', '44 E9Me false'], 2, '32 bytes give 43 Base64 characters without padding; another verifier gives another challenge.'],
  ['o', `import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var reg = ClientRegistration.withRegistrationId("idp").clientId("shop").clientSecret("s")
        .authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS).tokenUri("https://id.example/token").build();
    System.out.println(reg.getClientAuthenticationMethod().getValue() + " " + reg.getScopes() + " " + reg.getClientName());
  }
}`, ['client_secret_basic [] idp', 'client_secret_post [] idp', 'none [] shop', 'client_secret_basic [] shop'], 0, 'The secret goes into the Authorization header by default; the name falls back to the registration id.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.net.*;
import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    String url = "https://shop.example/cb?code=abc&state=s%201";
    Map<String, String> q = new TreeMap<>();
    for (String p : URI.create(url).getRawQuery().split("&")) q.put(p.split("=")[0], URLDecoder.decode(p.split("=")[1], "UTF-8"));
    System.out.println(q + " " + "s 1".equals(q.get("state")));
  }
}`, ['{code=abc, state=s%201} false', '{state=s 1, code=abc} true', '{code=abc} false', '{code=abc, state=s 1} true'], 3, 'Values must be decoded before they are compared.'],
  ['o', `import org.springframework.security.oauth2.client.registration.*;
import org.springframework.security.oauth2.client.web.*;
import org.springframework.security.oauth2.core.*;
import org.springframework.mock.web.MockHttpServletRequest;

public class Main {
  public static void main(String[] args) throws Exception {
    var reg = ClientRegistration.withRegistrationId("idp").clientId("shop").clientSecret("s").scope("openid")
        .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE).redirectUri("{baseUrl}/login/oauth2/code/{registrationId}")
        .authorizationUri("https://id.example/authorize").tokenUri("https://id.example/token").build();
    var resolver = new DefaultOAuth2AuthorizationRequestResolver(new InMemoryClientRegistrationRepository(reg));
    var q = new MockHttpServletRequest("GET", "/oauth2/authorization/idp");
    q.setServletPath("/oauth2/authorization/idp");
    var r = resolver.resolve(q);
    System.out.println(r.getRedirectUri() + " " + r.getAdditionalParameters().containsKey("nonce") + " " + r.getAdditionalParameters().containsKey("code_challenge"));
  }
}`, ['http://localhost/login/oauth2/code/idp false false', 'http://localhost/login/oauth2/code/idp true true', '{baseUrl}/login/oauth2/code/idp true true', 'https://id.example/authorize true false'], 1, 'With the scope openid there is a nonce, and PKCE is used even for clients with a secret.', {lib: 'Spring Security 7.2 with OAuth2 (Spring Boot 4.2)'}],
  ['o', `import java.util.*;

public class Main {
  static final Map<String, String> CODES = new HashMap<>(Map.of("c1", "ana"));
  static String token(String code) {
    String user = CODES.remove(code);
    return user == null ? "invalid_grant" : "token for " + user;
  }
  public static void main(String[] args) {
    System.out.println(token("c1") + ", " + token("c1"));
  }
}`, ['token for ana, token for ana', 'invalid_grant, invalid_grant', 'token for ana, invalid_grant', 'token for ana, null'], 2, 'A code is valid exactly once, hence remove instead of get.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    Set<String> requested = new TreeSet<>(List.of("openid", "orders:read", "orders:delete"));
    Set<String> allowedForClient = Set.of("openid", "orders:read"), userRights = Set.of("orders:read", "orders:delete");
    requested.retainAll(allowedForClient);
    System.out.print(requested + " ");
    requested.retainAll(userRights);
    System.out.println(requested);
  }
}`, ['[openid, orders:read] [orders:read]', '[openid, orders:delete, orders:read] [orders:read]', '[orders:read] []', '[openid, orders:read] [openid, orders:read]'], 0, 'What is possible in the end is the intersection of client and user rights.'],
  ['o', `import java.time.*;
import org.springframework.security.oauth2.core.*;
import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Instant t = Instant.parse("2026-01-01T10:00:00Z");
    var a = new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "abc", t, t.plusSeconds(300), Set.of("read"));
    System.out.println(a.getTokenType().getValue() + " " + Duration.between(a.getIssuedAt(), a.getExpiresAt()).toMinutes() + " " + a.getScopes());
  }
}`, ['BEARER 300 [read]', 'Bearer 5 []', 'abc 5 [read]', 'Bearer 5 [read]'], 3, 'The object only transports the data; checking is up to others.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    try {
      var reg = ClientRegistration.withRegistrationId("idp").clientId("shop").clientSecret("s").authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
          .authorizationUri("https://id.example/authorize").tokenUri("https://id.example/token").build();
      System.out.println("ok");
    } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
  }
}`, ['ok', 'redirectUri cannot be empty', 'clientSecret cannot be empty', 'scope cannot be empty'], 1, 'A code flow without a redirect URI makes no sense, so the builder refuses it.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `public class Main {
  static final String REGISTERED = "https://shop.example/callback";
  static String careless(String r) { return r.startsWith("https://shop.example") ? "send code" : "refuse"; }
  static String exact(String r) { return r.equals(REGISTERED) ? "send code" : "refuse"; }

  public static void main(String[] args) {
    String evil = "https://shop.example.evil.example/x";
    System.out.println(careless(evil) + " / " + exact(evil) + " / " + exact(REGISTERED + "/"));
  }
}`, ['refuse / refuse / send code', 'send code / send code / refuse', 'send code / refuse / refuse', 'send code / refuse / send code'], 2, 'startsWith is no host check, and even a trailing slash makes a difference in the exact comparison.'],
  ['o', `import java.time.*;
import java.util.*;
import org.springframework.security.oauth2.core.oidc.*;
import org.springframework.security.oauth2.core.oidc.user.*;
import org.springframework.security.core.authority.AuthorityUtils;

public class Main {
  public static void main(String[] args) throws Exception {
    Instant t = Instant.parse("2026-01-01T10:00:00Z");
    var id = OidcIdToken.withTokenValue("x").subject("7f3c").issuer("https://id.example").issuedAt(t).expiresAt(t.plusSeconds(60)).claim("name", "Ana").claim("email", "ana@shop.example").build();
    System.out.print(new DefaultOidcUser(AuthorityUtils.NO_AUTHORITIES, id).getName() + " ");
    System.out.println(new DefaultOidcUser(AuthorityUtils.NO_AUTHORITIES, id, "name").getName());
  }
}`, ['7f3c Ana', 'Ana Ana', 'ana@shop.example Ana', '7f3c 7f3c'], 0, 'The name is the subject unless another claim is given.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  static int tokenCalls;
  static String cached; static long until;
  static String token(long now) {
    if (cached == null || now >= until - 60) { cached = "t" + ++tokenCalls; until = now + 300; }
    return cached;
  }
  public static void main(String[] args) {
    StringBuilder s = new StringBuilder();
    for (long now : new long[] {0, 100, 239, 240, 500}) s.append(token(now)).append(' ');
    System.out.println(s + "" + tokenCalls);
  }
}`, ['t1 t2 t3 t4 t5 5', 't1 t1 t1 t1 t2 2', 't1 t1 t1 t2 t2 2', 't1 t1 t1 t2 t3 3'], 3, 'Renewal takes place 60 seconds before the expiry: at 240, and again from 480 on, so the call at 500 fetches the third token.'],
  ['o', `import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.*;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;

public class Main {
  public static void main(String[] args) throws Exception {
    var g = CommonOAuth2Provider.GOOGLE.getBuilder("google").clientId("id").clientSecret("s").build();
    var h = CommonOAuth2Provider.GITHUB.getBuilder("github").clientId("id").clientSecret("s").build();
    System.out.println(g.getScopes().contains("openid") + " " + h.getScopes().contains("openid"));
  }
}`, ['true true', 'true false', 'false true', 'false false'], 1, 'Google speaks OpenID Connect; GitHub offers plain OAuth 2, so there is no ID token.', {lib: 'Spring Security 7.2 with OAuth2 (Spring Boot 4.2)'}],
  ['t', 'Explain the Authorization Code flow with PKCE.', 'The client creates a random code_verifier and sends the browser to the authorization server with client_id, redirect_uri, scope, state and the code_challenge, that is the SHA-256 hash of the verifier. There the user logs in and agrees. The server redirects the browser to the registered address with a code and the state.\nThe client compares the state with the stored value and then calls the token endpoint directly: with the code, the redirect_uri and the original code_verifier, a confidential client also with its secret. The server hashes the verifier, compares it, and delivers access token, perhaps refresh token and, with the scope openid, an ID token. Only the short-lived code goes through the browser; whoever steals it lacks the verifier. That is why this flow is the recommended one for all applications with users.'],
  ['t', 'What is the difference between OAuth 2.0 and OpenID Connect?', 'OAuth 2.0 is a framework for delegated permission: an application gets an access token with which it may do certain things for a user. The token is meant for the API, and the client should not even look inside. Who the user is and whether they are present right now is not defined.\nOpenID Connect is a thin layer on top for the login. If the client requests the scope openid, it also gets an ID token: a signed JWT with subject, issuer, client as the audience, expiry and nonce. In addition there are a userinfo endpoint and a metadata document, so libraries configure themselves. Rule of thumb: ID token for the client, access token for the API. Using a mere access token as proof of a login was a real security gap, since tokens issued to other applications were accepted.'],
  ['t', 'What are state, nonce and code_verifier for? Why all three?', 'They protect three different places. state is returned at the callback; the client compares it with the value from its session. Thus nobody can foist a foreign code on the user, who would then work in the attacker’s account without noticing. nonce is sent at the beginning and comes back inside the signed ID token; so an ID token from an earlier login cannot be replayed.\ncode_verifier proves at the exchange that the same client is asking which began the flow; a stolen or injected code is worthless without it. There is an overlap, and with PKCE the authorization server covers part of the tasks of state. Spring Security generates and checks all of them automatically. For me it matters to know where they are stored: in the session, so the session cookie must survive the return from the provider.'],
  ['t', 'A mobile app and a nightly batch job need access to your API. Which flows do you choose?', 'The mobile app has a user but cannot keep a secret, because anybody can unpack it. So Authorization Code with PKCE as a public client. The login opens in the system browser, not in an embedded web view, so that the app never sees the password and single sign-on works. Refresh tokens rotate and are in the Keychain or Keystore.\nThe batch job has no user. It uses client_credentials: it identifies itself with its id and a secret, better with a signed assertion or mTLS, and gets a token with few scopes such as stock:read. There is no refresh token, a new token is simply fetched when the old one expires; Spring’s OAuth2AuthorizedClientManager caches it. The secret comes from a vault. In the API both tokens are checked the same way, but the rules differ, since the job has no sub of a person.'],
  ['t', 'What do you need to build “Sign in with Google” into a Spring application?', 'First I register the application with Google and receive client id and secret; there I enter the redirect URI https://my-site/login/oauth2/code/google. In the application I add the OAuth 2 client starter and set the two properties for the registration google; the addresses are already known. In the filter chain I add oauth2Login.\nThen comes my own part. At the first login I create a user row, with issuer and sub as the key, not the e-mail address. If I want to connect an existing account with the same address, I check email_verified and preferably ask for confirmation. Roles come from my database through a custom OidcUserService. Behind a proxy I set forward-headers-strategy. And I decide what logout means. The secret does not go into the repository.'],
  ['t', 'Why should you not use the ID token to call an API?', 'The ID token is addressed to the client: its audience is the client_id. It says that a person logged in at a certain time. It contains no scopes, that is, no statement about what the holder may do with an API. An API that accepts it either does not check the audience, which is a hole, or it must know all client ids.\nIn addition it often contains personal data such as name and e-mail, which would be spread among all services and their logs. It has no refresh logic of its own, and its life time is based on the login, not on access. For the API there is the access token with aud = API and scopes. If both applications belong to the same company this seems like a formality, but it breaks as soon as a second client or a third-party provider is added.'],
  ['t', 'How do you secure a single-page application with OAuth 2 today?', 'Two variants. In the first the SPA itself is a public client: Authorization Code with PKCE, access token in memory with a short life, rotating refresh token. That works without a server of its own, but tokens are within reach of any script on the page, and each API needs CORS.\nIn the second, a backend for frontend, a small server is the client. It carries out oauth2Login, keeps the tokens in its session and gives the browser an HttpOnly cookie with SameSite. It passes on calls to the APIs and attaches the token, in Spring for example with a gateway and TokenRelay. CSRF protection is needed because of the cookie. For applications with sensitive data I choose this one; it is also what the current IETF recommendation for browser applications prefers. The implicit flow, formerly usual for SPAs, is no longer used.'],
  ['t', 'What happens at a logout with OpenID Connect?', 'There are at least two sessions: that of my application and that of the provider, perhaps also those of other applications. If I only end mine, the user is logged in again with one click without a password, since the provider still knows them.\nFor a logout initiated by the application I redirect to the end_session_endpoint with id_token_hint and an address for the return; in Spring with the OidcClientInitiatedLogoutSuccessHandler. Conversely the provider can inform the applications. With back-channel logout it sends a signed logout token with the session id sid directly to each application, which deletes the matching session. Spring supports this with oidcLogout and backChannel. Front-channel logout via hidden iframes hardly works any more because browsers block third-party cookies. Tokens already issued remain valid until they expire, so they must be short.'],
  ['t', 'A provider reports redirect_uri_mismatch in production, locally everything works. What do you do?', 'The provider compares the sent address with the registered one character by character. I look into the address bar at the redirect and read the redirect_uri parameter. Usually it says http instead of https or an internal host name with port 8080. The application is behind a load balancer that terminates TLS, and builds the address from what it sees itself.\nThe solution is that the proxy sends X-Forwarded-Proto and X-Forwarded-Host, and that Spring evaluates them: server.forward-headers-strategy=framework or native. The proxy must overwrite these headers so that clients cannot forge them. Other causes: a missing or additional slash, a context path, a different registration id in the path, or the production address was never entered. I do not register a wildcard, but every environment exactly.'],
  ['t', 'What is the difference between a scope and a role?', 'A scope limits an application: it says which of the user’s possibilities the client may use, for example calendar:read. The user or the administrator grants it to the client, and it is in the access token. A role describes the user: accountant, administrator. It exists independently of which application is used.\nAn API should check both. If an application has invoices:write but the user is only a trainee without the right to write, the request must fail. Conversely the managing director may do everything, but through a reporting tool with invoices:read nothing may be changed. In Spring scopes arrive as SCOPE_…, roles I add with a converter as ROLE_…, and rules combine them. A frequent error is to use scopes as roles, such as scope=admin; then every user of this client is an administrator.'],
  ['c', 'PKCE', 'Write class `Pkce` with `static String challenge(String verifier)` (S256: Base64 URL without padding of the SHA-256 of the ASCII bytes) and `static boolean valid(String verifier, String challenge, String method)`. `method` `null` means `plain`, but **only `S256` is accepted**; everything else gives `false`. The verifier must have 43 to 128 characters from `A–Z a–z 0–9 - . _ ~`, otherwise `false`. No exceptions, also with `null`.', `import java.util.*;
class Pkce {
  static String challenge(String verifier) { return Base64.getEncoder().encodeToString(verifier.getBytes()); }
  static boolean valid(String verifier, String challenge, String method) {
    return "plain".equals(method) ? verifier.equals(challenge) : challenge(verifier).equals(challenge);
  }
}`,
  `String v = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk", c = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
checkEq(c, Pkce.challenge(v), "example from RFC 7636");
check(Pkce.valid(v, c, "S256"), "valid"); check(!Pkce.valid(v + "x", c, "S256"), "other verifier");
check(!Pkce.valid(v, v, "plain"), "plain refused"); check(!Pkce.valid(v, v, null), "null means plain"); check(!Pkce.valid(v, c, "s256"), "exact name");
String s42 = "a".repeat(42), s128 = "a".repeat(128), s129 = "a".repeat(129), odd = "a".repeat(42) + "+";
check(!Pkce.valid(s42, Pkce.challenge(s42), "S256"), "too short"); check(Pkce.valid(s128, Pkce.challenge(s128), "S256"), "128 is allowed"); check(!Pkce.valid(s129, Pkce.challenge(s129), "S256"), "too long");
check(!Pkce.valid(odd, Pkce.challenge(odd), "S256"), "forbidden character");
check(!Pkce.valid(null, c, "S256"), "null verifier"); check(!Pkce.valid(v, null, "S256"), "null challenge");`,
  `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
class Pkce {
  static String challenge(String verifier) {
    try {
      byte[] h = MessageDigest.getInstance("SHA-256").digest(verifier.getBytes(StandardCharsets.US_ASCII));
      return Base64.getUrlEncoder().withoutPadding().encodeToString(h);
    } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }
  static boolean valid(String verifier, String challenge, String method) {
    if (verifier == null || challenge == null || !"S256".equals(method)) return false;
    if (!verifier.matches("[A-Za-z0-9._~-]{43,128}")) return false;
    return MessageDigest.isEqual(challenge(verifier).getBytes(StandardCharsets.US_ASCII), challenge.getBytes(StandardCharsets.UTF_8));
  }
}`],
  ['c', 'A code store', 'Write class `Codes` with constructor `Codes(long lifeMillis)`, `String issue(String client, String redirectUri, String user, long now)` (codes `c1`, `c2` …) and `String redeem(String code, String client, String redirectUri, long now)`: the user, or `null`. A code is valid once, only for the same client and the same address, and only as long as `now - issued < lifeMillis`. If a code that was **successfully redeemed** is presented again, `null` is returned and the user is added to `Set<String> alarms()`. A failed attempt with the wrong client or address also uses up the code.', `import java.util.*;
class Codes {
  private final Map<String, String> users = new HashMap<>(); private int n;
  Codes(long lifeMillis) { }
  String issue(String client, String redirectUri, String user, long now) { users.put("c" + ++n, user); return "c" + n; }
  String redeem(String code, String client, String redirectUri, long now) { return users.get(code); }
  Set<String> alarms() { return Set.of(); }
}`,
  `Codes s = new Codes(60); String u = "https://a.example/cb";
String a = s.issue("shop", u, "ana", 0);
checkEq("ana", s.redeem(a, "shop", u, 59), "valid"); check(s.redeem(a, "shop", u, 59) == null, "only once"); checkEq("[ana]", s.alarms().toString(), "alarm");
String b = s.issue("shop", u, "bob", 0); check(s.redeem(b, "shop", u, 60) == null, "expired");
String c = s.issue("shop", u, "eve", 0); check(s.redeem(c, "wiki", u, 1) == null, "other client"); check(s.redeem(c, "shop", u, 1) == null, "used up by the failed attempt");
String d = s.issue("shop", u, "tom", 0); check(s.redeem(d, "shop", u + "/", 1) == null, "address differs by a slash");
check(s.redeem("c99", "shop", u, 1) == null, "unknown"); checkEq("[ana]", s.alarms().toString(), "alarm only after a successful use");`,
  `import java.util.*;
class Codes {
  private record Row(String client, String redirectUri, String user, long issued) { }
  private final Map<String, Row> open = new HashMap<>();
  private final Map<String, String> redeemed = new HashMap<>();
  private final Set<String> alarms = new TreeSet<>();
  private final long life; private int n;
  Codes(long lifeMillis) { life = lifeMillis; }
  String issue(String client, String redirectUri, String user, long now) { String c = "c" + ++n; open.put(c, new Row(client, redirectUri, user, now)); return c; }
  String redeem(String code, String client, String redirectUri, long now) {
    if (redeemed.containsKey(code)) { alarms.add(redeemed.get(code)); return null; }
    Row r = open.remove(code);
    if (r == null || now - r.issued() >= life || !r.client().equals(client) || !r.redirectUri().equals(redirectUri)) return null;
    redeemed.put(code, r.user());
    return r.user();
  }
  Set<String> alarms() { return alarms; }
}`],
  ['c', 'A token cache for client credentials', 'Write class `TokenCache` with an inner record `record Token(String value, long expiresAt)`, constructor `TokenCache(Function<String, Token> fetch, long skew)` and `String get(String scope, long now)`. One token per scope is kept; it is renewed as soon as `now >= expiresAt - skew`. If several threads ask for the same scope at the same time, `fetch` is called only **once**. If `fetch` throws and the old token has **not yet** expired (`now < expiresAt`), the old one is used further, otherwise the exception is passed on.', `import java.util.*;
import java.util.function.*;
class TokenCache {
  record Token(String value, long expiresAt) { }
  private final Function<String, Token> fetch;
  TokenCache(Function<String, Token> fetch, long skew) { this.fetch = fetch; }
  String get(String scope, long now) { return fetch.apply(scope).value(); }
}`,
  `int[] n = {0}; boolean[] down = {false}; long[] exp = {100};
TokenCache c = new TokenCache(s -> { if (down[0]) throw new IllegalStateException("down"); return new TokenCache.Token(s + ++n[0], exp[0]); }, 10);
checkEq("a1", c.get("a", 0), "fetched"); checkEq("a1", c.get("a", 89), "from the cache"); checkEq("b2", c.get("b", 0), "per scope");
exp[0] = 200; checkEq("a3", c.get("a", 90), "renewed before the expiry"); checkEq("a3", c.get("a", 189), "new one kept");
down[0] = true; checkEq("a3", c.get("a", 195), "provider down: old one still valid");
String m = ""; try { c.get("a", 200); } catch (IllegalStateException e) { m = e.getMessage(); } checkEq("down", m, "really expired");
down[0] = false; n[0] = 0;
TokenCache slow = new TokenCache(s -> { synchronized (n) { n[0]++; } long sum = 0; for (int i = 0; i < 3_000_000; i++) sum += i; return new TokenCache.Token("x" + (sum > 0), 1000); }, 0);
List<Thread> ts = new ArrayList<>(); for (int i = 0; i < 8; i++) { Thread t = new Thread(() -> slow.get("s", 0)); ts.add(t); t.start(); }
for (Thread t : ts) try { t.join(); } catch (InterruptedException e) { throw new IllegalStateException(e); }
checkEq(1, n[0], "one fetch for eight threads");`,
  `import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;
class TokenCache {
  record Token(String value, long expiresAt) { }
  private final Function<String, Token> fetch; private final long skew;
  private final ConcurrentMap<String, Token> tokens = new ConcurrentHashMap<>();
  TokenCache(Function<String, Token> fetch, long skew) { this.fetch = fetch; this.skew = skew; }
  String get(String scope, long now) {
    return tokens.compute(scope, (s, old) -> {                       // only one thread per key at a time
      if (old != null && now < old.expiresAt() - skew) return old;
      try { return fetch.apply(s); }
      catch (RuntimeException e) { if (old != null && now < old.expiresAt()) return old; throw e; }
    }).value();
  }
}`, {"local":"uses real threads"}],
],
'authorization-server': [
  ['m', 'What is the task of an authorization server?', ['It stores orders', 'It replaces the firewall', 'It authenticates users and issues tokens to registered applications', 'It encrypts the database'], 2, 'Applications and APIs trust its signature.'],
  ['m', 'Where does a client find all addresses of an OpenID provider?', ['`/.well-known/openid-configuration`', '`/oauth2/token`', '`/actuator/info`', '`/userinfo`'], 0, 'The metadata document names issuer, endpoints and supported methods.'],
  ['m', 'Which endpoint does the browser call, and not the back channel?', ['`/oauth2/token`', '`/oauth2/introspect`', '`/oauth2/jwks`', '`/oauth2/authorize`'], 3, 'There the user logs in and the code is created.'],
  ['m', 'What does `/oauth2/introspect` answer?', ['The public keys', 'Whether a token is active, and its data', 'The user’s password', 'A new token'], 1, 'It is needed above all for opaque tokens.'],
  ['m', 'Why do you need two filter chains with Spring Authorization Server?', ['One for the protocol endpoints, one for the login page and the rest', 'For HTTP and HTTPS', 'For users and administrators', 'Because of CSRF'], 0, 'The protocol chain has the higher priority and its own matcher.'],
  ['m', 'Which bean stores the registered applications?', ['`UserDetailsService`', '`JwtDecoder`', '`RegisteredClientRepository`', '`SessionRegistry`'], 2, 'In production the JDBC variant.'],
  ['m', 'After every deployment of your authorization server all tokens are invalid. Why?', ['The clients were deleted', 'The clock is wrong', 'CSRF is active', 'The signing key is generated anew at each start'], 3, 'Load the key from a vault or key store.'],
  ['m', 'How do you add your own claim to the access token?', ['With a servlet filter', 'With an `OAuth2TokenCustomizer<JwtEncodingContext>`', 'In the `application.yaml` of the API', 'With `@PreAuthorize`'], 1, 'The customizer is called before the signing.'],
  ['m', 'What does revoking a JWT access token achieve?', ['Only those who ask the authorization server notice it', 'It becomes invalid everywhere at once', 'The signature is deleted', 'The user is deleted'], 0, 'APIs that check only the signature accept it until it expires.'],
  ['m', 'What does the token format `reference` mean?', ['A JWT with a link', 'An encrypted JWT', 'An opaque random value that must be looked up at the server', 'A refresh token'], 2, 'It is revocable at once, but costs a query.'],
  ['m', 'What is a realm in Keycloak?', ['A role', 'A server', 'A token type', 'A closed area with its own users, clients and keys'], 3, 'Its name is part of the issuer.'],
  ['m', 'Which library does a Spring application need for Keycloak?', ['The Keycloak adapter', 'Only the normal OAuth 2 starters', 'A JDBC driver', 'The Keycloak admin client'], 1, 'Keycloak is an ordinary OpenID provider; the adapters were discontinued.'],
  ['m', '`hasRole("STAFF")` fails although the Keycloak token contains the role. Why?', ['Roles are in `realm_access.roles`, which Spring does not read by default', 'The token is not signed', 'Keycloak has no roles', 'The role must be in lower case'], 0, 'You need a converter or a mapper in Keycloak.'],
  ['m', 'In which claim are Keycloak’s client roles?', ['`scope`', '`groups`', '`resource_access.<client>.roles`', '`azp`'], 2, 'Take only those of your own client.'],
  ['m', 'What does single sign-on technically consist of?', ['A shared database', 'A cookie for all domains', 'The same password everywhere', 'A session at the provider that is used for further logins'], 3, 'Each application additionally has a session of its own.'],
  ['m', 'Ana logs out in the shop and is logged in again immediately. What was ended?', ['The session of the provider', 'Only the session of the shop', 'All sessions', 'The access token'], 1, 'For a real logout the provider must be involved.'],
  ['m', 'How does the provider inform applications in the case of back-channel logout?', ['Directly with a signed logout token', 'Via a hidden iframe', 'By e-mail', 'With a new cookie'], 0, 'No browser is needed; the application must be reachable from the provider.'],
  ['m', 'Which choice is usually right for a company with Microsoft 365 that needs a login for internal tools?', ['Build an authorization server', 'A user table per tool', 'Entra ID via OpenID Connect', 'Basic authentication'], 2, 'The accounts, MFA and administration exist already.'],
  ['m', 'What is a strong reason for Spring Authorization Server?', ['It has the nicest administration interface', 'It needs no operation', 'It is the only one with OIDC', 'The login is part of your product and must be deeply adapted'], 3, 'Otherwise finished products are cheaper.'],
  ['m', 'What does the `sub` of a client_credentials token from Spring Authorization Server contain?', ['The last user', 'The client id', 'The word “system”', 'Nothing, there is an error'], 1, 'The application itself is the subject.'],
  ['o', `import org.springframework.security.oauth2.server.authorization.client.*;
import org.springframework.security.oauth2.server.authorization.settings.*;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = RegisteredClient.withId("1").clientId("shop").clientSecret("{noop}s").authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS).scope("read").build();
    System.out.println(c.getClientName() + " " + c.getTokenSettings().getAccessTokenTimeToLive().toMinutes() + " " + c.getTokenSettings().getAccessTokenFormat().getValue());
  }
}`, ['shop 5 self-contained', '1 5 self-contained', 'shop 60 reference', 'null 5 reference'], 1, 'The name falls back to the id; five minutes and JWT are the defaults.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import org.springframework.security.oauth2.server.authorization.client.*;
import org.springframework.security.oauth2.server.authorization.settings.*;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var c = RegisteredClient.withId("1").clientId("shop").clientSecret("{noop}s").authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS).build();
    System.out.println(c.getClientAuthenticationMethods().iterator().next().getValue() + " " + c.getScopes() + " " + c.getRedirectUris());
  }
}`, ['client_secret_basic [] []', 'client_secret_post [] []', 'none [] []', 'client_secret_basic [openid] []'], 0, 'Without a statement the secret is expected in the Authorization header.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import org.springframework.security.oauth2.server.authorization.client.*;
import org.springframework.security.oauth2.server.authorization.settings.*;
import org.springframework.security.oauth2.core.*;
import java.time.Duration;

public class Main {
  public static void main(String[] args) throws Exception {
    var t = TokenSettings.builder().accessTokenTimeToLive(Duration.ofMinutes(10)).accessTokenFormat(OAuth2TokenFormat.REFERENCE).reuseRefreshTokens(false).build();
    System.out.println(t.getAccessTokenTimeToLive().toSeconds() + " " + t.getAccessTokenFormat().getValue() + " " + t.isReuseRefreshTokens());
  }
}`, ['10 reference false', '600 self-contained true', '600 reference false', '600 opaque false'], 2, 'reuseRefreshTokens(false) means rotation: each use delivers a new refresh token.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import org.springframework.security.oauth2.server.authorization.client.*;
import org.springframework.security.oauth2.server.authorization.settings.*;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var s = AuthorizationServerSettings.builder().issuer("https://id.example").build();
    System.out.println(s.getTokenEndpoint() + " " + s.getJwkSetEndpoint() + " " + s.getOidcUserInfoEndpoint());
  }
}`, ['/token /jwks /userinfo', '/oauth2/token /certs /oauth2/userinfo', 'https://id.example/token /jwks /me', '/oauth2/token /oauth2/jwks /userinfo'], 3, 'These are the default paths of Spring; they can be changed in the settings.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import org.springframework.security.oauth2.server.authorization.client.*;
import org.springframework.security.oauth2.server.authorization.settings.*;
import org.springframework.security.oauth2.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var repo = new InMemoryRegisteredClientRepository(RegisteredClient.withId("1").clientId("shop").clientSecret("{noop}s").authorizationGrantType(AuthorizationGrantType.CLIENT_CREDENTIALS).build());
    System.out.println(repo.findByClientId("shop").getId() + " " + repo.findById("shop") + " " + repo.findByClientId("wiki"));
  }
}`, ['1 null null', 'shop null null', '1 1 null', 'an exception'], 0, 'The technical id and the client id are two different things.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Jwt jwt = Jwt.withTokenValue("t").header("alg", "RS256").subject("7f").claim("scope", "email").claim("realm_access", Map.of("roles", List.of("staff"))).build();
    var names = new TreeSet<String>();
    new JwtGrantedAuthoritiesConverter().convert(jwt).forEach(a -> names.add(a.getAuthority()));
    System.out.println(names);
  }
}`, ['[ROLE_staff, SCOPE_email]', '[SCOPE_email]', '[SCOPE_email, staff]', '[]'], 1, 'The default converter does not look into realm_access.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Jwt jwt = Jwt.withTokenValue("t").header("alg", "RS256").claim("roles", List.of("STAFF", "ADMIN")).claim("scope", "read").build();
    var c = new JwtGrantedAuthoritiesConverter();
    c.setAuthoritiesClaimName("roles"); c.setAuthorityPrefix("ROLE_");
    var names = new TreeSet<String>();
    c.convert(jwt).forEach(a -> names.add(a.getAuthority()));
    System.out.println(names);
  }
}`, ['[ROLE_ADMIN, ROLE_STAFF, SCOPE_read]', '[STAFF, ADMIN]', '[ROLE_ADMIN, ROLE_STAFF]', '[ROLE_read]'], 2, 'A flat claim needs no class of your own; but scope is then no longer read.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  static Object roles(Map<String, Object> claims) {
    return claims.get("realm_access") instanceof Map<?, ?> m && m.get("roles") instanceof List<?> l ? l : List.of();
  }
  public static void main(String[] args) {
    System.out.println(roles(Map.of("realm_access", Map.of("roles", List.of("staff")))) + " " + roles(Map.of()) + " " + roles(Map.of("realm_access", "x")));
  }
}`, ['[staff] null null', 'an exception', '[staff] [] [x]', '[staff] [] []'], 3, 'The patterns cover missing and wrongly typed claims.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    Set<String> provider = new HashSet<>(), shop = new HashSet<>(), wiki = new HashSet<>();
    int prompts = 0;
    for (Set<String> app : List.of(shop, wiki)) {
      if (!provider.contains("ana")) { prompts++; provider.add("ana"); }
      app.add("ana");
    }
    provider.clear();
    System.out.println(prompts + " " + shop.contains("ana") + " " + wiki.contains("ana"));
  }
}`, ['1 true true', '2 true true', '1 false false', '2 false false'], 0, 'One password prompt; ending the provider session alone does not end those of the applications.'],
  ['o', `import java.util.*;

public class Main {
  record Token(String jti, long exp) { }
  public static void main(String[] args) {
    Set<String> revoked = new HashSet<>();
    Token t = new Token("a1", 300);
    revoked.add(t.jti());
    long now = 100;
    boolean local = now < t.exp(), introspected = local && !revoked.contains(t.jti());
    System.out.println(local + " " + introspected);
  }
}`, ['false false', 'true false', 'true true', 'false true'], 1, 'Whoever checks only expiry and signature does not learn of the revocation.'],
  ['o', `import java.util.*;

public class Main {
  static List<String> keys = new ArrayList<>(List.of("k1"));
  static String sign() { return keys.getLast(); }
  static boolean accepts(String kid) { return keys.contains(kid); }

  public static void main(String[] args) {
    String old = sign();
    keys.add("k2");
    System.out.print(sign() + " " + accepts(old) + " ");
    keys.remove("k1");
    System.out.println(accepts(old));
  }
}`, ['k1 true true', 'k2 false false', 'k2 true false', 'k1 true false'], 2, 'The old key remains published until the last token signed with it has expired.'],
  ['o', `public class Main {
  static boolean valid(String configured, String iss) { return configured.equals(iss); }

  public static void main(String[] args) {
    String api = "http://keycloak:8080/realms/shop";
    System.out.println(valid(api, "http://localhost:8081/realms/shop") + " " + valid(api, api + "/") + " " + valid(api, api));
  }
}`, ['true true true', 'false true true', 'true false true', 'false false true'], 3, 'The issuer is compared as text; inside Docker the internal and the external name differ.'],
  ['t', 'What is an authorization server and which endpoints does it have?', 'It is the central place that authenticates users, knows applications as clients and issues signed tokens to them. The applications and APIs trust it, so only it handles passwords and second factors.\nThe authorize endpoint is opened by the browser; there login and consent take place and a code is created. At the token endpoint the client exchanges the code, a refresh token or its own credentials for tokens. The JWKS endpoint publishes the public keys. Userinfo delivers profile data. Introspection says whether a token is active, revocation ends one, and there is an endpoint for the logout. All addresses are in the document /.well-known/openid-configuration, so that clients need only the issuer.'],
  ['t', 'Spring Authorization Server, Keycloak or a cloud service: how do you decide?', 'First I ask what already exists. If the company has Entra ID or Okta, I use it, because accounts, MFA and offboarding are solved there. If data must remain in house or if there are many customer connections by SAML and LDAP, Keycloak is a good choice: administration interface, federation, themes, but it has to be operated, updated and backed up.\nCloud services such as Auth0 or Cognito save operation and cost per user; you depend on the provider. I use Spring Authorization Server when the login is part of the product, needs unusual steps, or has to sit on an existing user system. Then I must build the registration, password reset, MFA and administration myself. For most projects that is too expensive.'],
  ['t', 'What must you change before a Spring Authorization Server goes into production?', 'The simple configuration keeps clients, authorizations and consents in memory. I replace them with the JDBC implementations, so that several instances work together and a restart loses nothing. The signing key must not be generated at the start; it comes from a vault or key store, and I plan the rotation with several published keys.\nThen a fixed issuer with https and correct forwarded headers. The login page gets a rate limit, MFA, and session storage shared by all instances. Client secrets are hashed, redirect URIs exact, token lifetimes short, refresh tokens rotate. Expired rows must be cleaned up. In addition there are monitoring of failed logins, an audit log, backups, and an emergency plan, because without this system nobody can log in.'],
  ['t', 'How do you use Keycloak roles in Spring Security?', 'Keycloak writes realm roles into realm_access.roles and client roles into resource_access.<client>.roles. Spring’s default converter only reads scope and produces SCOPE_ authorities, so hasRole always fails at first.\nI write a converter from Jwt to an AbstractAuthenticationToken. It takes the scopes from the default converter, adds the realm roles and the roles of my own client with the prefix ROLE_, and ignores those of other clients. Missing claims must not lead to exceptions, since service accounts often have none. I register it with jwt(j -> j.jwtAuthenticationConverter(...)). Alternatively a mapper in Keycloak writes the roles into a flat claim, then two properties are enough. I test it with a Jwt built by hand.'],
  ['t', 'Explain how single sign-on works with OpenID Connect.', 'The user opens the shop, has no session there and is redirected to the provider. The provider also knows no session, shows the login page, and after the login sets a cookie for its own domain. It sends the browser back with a code; the shop exchanges it and sets up its own session.\nIf the user then opens the wiki, it too redirects to the provider. The browser brings the provider’s cookie, so it answers with a code at once, without a password. The user sees only a short flicker. So there is one session at the provider and one per application, each with its own life time. This explains why a logout in only one application has little effect, and why sensitive actions should demand a fresh authentication with max_age or prompt=login.'],
  ['t', 'What is the difference between front-channel and back-channel logout?', 'Both tell the applications that the session at the provider has ended. With front-channel logout the provider loads a logout address of each application in hidden iframes in the user’s browser. This needs third-party cookies, which browsers block more and more, and it fails if the user closes the page.\nWith back-channel logout the provider calls each application directly and sends a signed logout token with the subject or the session id sid. The application checks signature, issuer and audience and ends the matching session. This is reliable, but the application must be reachable from the provider and must find the session by sid, also if it runs on several instances. In Spring it is oidcLogout with backChannel, together with a shared store. Applications that do not take part remain logged in.'],
  ['t', 'JWT or opaque access tokens: what do you choose for the authorization server?', 'A JWT can be checked by each API on its own with the public key; it is fast and works if the authorization server is briefly down. In exchange it cannot be revoked before it expires, it grows with the claims, and its content can be read by everyone who has it. With a life of five minutes that is acceptable for most systems.\nOpaque tokens are just random values. Each API asks the introspection endpoint, so revocation works at once and nothing is disclosed, but there is a call per request or a short cache. A good combination is opaque tokens for external clients, with a gateway that exchanges them for JWTs internally. I decide by the demand for immediate revocation, by who gets to see the tokens, and by the load.'],
  ['t', 'Your API in Docker reports “The iss claim is not valid” with Keycloak. Explain.', 'The issuer is an identity and is compared as text. The browser reaches Keycloak under http://localhost:8081, so this address is in the token. The API runs in a container and is configured with http://keycloak:8080, as it reaches Keycloak by this name. The two texts differ, and the check fails correctly.\nThe solution is one name that works for all: I set a fixed hostname in Keycloak and make it resolvable everywhere. If that is not possible locally, I set issuer-uri to the external address and additionally jwk-set-uri to the internal one, so that the keys are loaded internally but the issuer is compared with the external value. What I do not do is switch off the issuer check, because then tokens from another realm would be accepted if they shared keys or configuration.'],
  ['t', 'Which claims do you put into an access token, and which not?', 'The access token should contain what many APIs need for a coarse decision: subject, audience, scopes, perhaps a few roles and the tenant. In Spring I add these with an OAuth2TokenCustomizer and only for the access token, not for the ID token.\nI leave out personal data such as address or date of birth, since everyone holding the token can read it and it ends up in logs. I leave out fine permissions such as single document ids too: the token would grow, headers have limits, and the statement would be outdated by the time it is used. Such decisions the API makes with its own data. I also never adopt values from the request without checking. When a claim changes, for example a withdrawn role, the old value remains valid until the token expires, which is a further reason for short lives.'],
  ['t', 'How would you introduce single sign-on for ten existing applications?', 'I choose a provider first, and connect it to the existing source of users, for example the directory. Then I register one client per application with exact redirect URIs and only the grants it needs. I begin with an unimportant internal application to learn about roles, logout and proxy problems.\nFor each application the old users must be linked: by a stable identifier, not blindly by e-mail address. For a transitional period both logins can exist side by side, with a date for switching off the old one. Roles come from groups in the provider and are mapped to application roles at one point. Old applications without OIDC get a proxy in front that does the login. I define session durations and logout, introduce MFA centrally, and plan high availability, as the provider is now a single point of failure.'],
  ['c', 'Reading Keycloak roles', 'Write class `Roles` with `static Set<String> of(Map<String, Object> claims, String client)`. Result: realm roles from `realm_access.roles` and client roles from `resource_access.<client>.roles`, each as `ROLE_` + upper case (locale-independent) with `-` replaced by `_`, sorted. Roles of other clients and the technical realm roles `offline_access`, `uma_authorization` and everything beginning with `default-roles-` are left out. Missing or wrongly typed claims and elements that are not text lead to no exception.', `import java.util.*;
class Roles {
  @SuppressWarnings("unchecked")
  static Set<String> of(Map<String, Object> claims, String client) {
    var m = (Map<String, Object>) claims.get("realm_access");
    return new HashSet<>((List<String>) m.get("roles"));
  }
}`,
  `Map<String, Object> c = Map.of("realm_access", Map.of("roles", List.of("staff", "offline_access", "uma_authorization", "default-roles-shop")),
    "resource_access", Map.of("orders", Map.of("roles", List.of("order-admin")), "billing", Map.of("roles", List.of("refund"))));
checkEq("[ROLE_ORDER_ADMIN, ROLE_STAFF]", Roles.of(c, "orders").toString(), "realm and own client");
checkEq("[ROLE_REFUND, ROLE_STAFF]", Roles.of(c, "billing").toString(), "other client");
checkEq("[ROLE_STAFF]", Roles.of(c, "unknown").toString(), "client without roles");
checkEq("[]", Roles.of(Map.of(), "orders").toString(), "no claims");
checkEq("[]", Roles.of(Map.of("realm_access", "x", "resource_access", List.of(1)), "orders").toString(), "wrong types");
checkEq("[ROLE_A]", Roles.of(Map.of("realm_access", Map.of("roles", List.of("a", 7))), "orders").toString(), "elements that are not text");
Locale old = Locale.getDefault(); Locale.setDefault(Locale.forLanguageTag("tr"));
try { checkEq("[ROLE_EDITOR_I]", Roles.of(Map.of("realm_access", Map.of("roles", List.of("editor-i"))), "x").toString(), "independent of the locale"); } finally { Locale.setDefault(old); }`,
  `import java.util.*;
class Roles {
  private static final Set<String> TECHNICAL = Set.of("offline_access", "uma_authorization");
  static Set<String> of(Map<String, Object> claims, String client) {
    Set<String> out = new TreeSet<>();
    for (Object r : roles(claims.get("realm_access")))
      if (r instanceof String s && !TECHNICAL.contains(s) && !s.startsWith("default-roles-")) out.add(name(s));
    if (claims.get("resource_access") instanceof Map<?, ?> all)
      for (Object r : roles(all.get(client))) if (r instanceof String s) out.add(name(s));
    return out;
  }
  private static Collection<?> roles(Object access) {
    return access instanceof Map<?, ?> m && m.get("roles") instanceof Collection<?> c ? c : List.of();
  }
  private static String name(String role) { return "ROLE_" + role.toUpperCase(Locale.ROOT).replace('-', '_'); }
}`],
  ['c', 'A key ring with rotation', 'Write class `KeyRing` with constructor `KeyRing(long tokenLife)`, `void add(String kid, long now)`, `String signingKey()` and `Set<String> published(long now)`. The key added last signs (`IllegalStateException` if there is none). An older key stays published as long as tokens signed with it may be valid: until `now < replacedAt + tokenLife`, where `replacedAt` is the time at which the next key was added. The current key is always published. A `kid` that was ever used leads to `IllegalArgumentException` when added again. The published set is in the order of adding.', `import java.util.*;
class KeyRing {
  private final List<String> keys = new ArrayList<>();
  KeyRing(long tokenLife) { }
  void add(String kid, long now) { keys.clear(); keys.add(kid); }
  String signingKey() { return keys.get(0); }
  Set<String> published(long now) { return new LinkedHashSet<>(keys); }
}`,
  `KeyRing r = new KeyRing(100);
boolean e = false; try { r.signingKey(); } catch (IllegalStateException x) { e = true; } check(e, "no key yet");
r.add("k1", 0); checkEq("k1", r.signingKey(), "first key"); checkEq("[k1]", r.published(5000).toString(), "the current key never expires");
r.add("k2", 1000); checkEq("k2", r.signingKey(), "newest signs"); checkEq("[k1, k2]", r.published(1099).toString(), "old one still published"); checkEq("[k2]", r.published(1100).toString(), "old one gone");
r.add("k3", 1050); checkEq("[k1, k2, k3]", r.published(1060).toString(), "three at the same time"); checkEq("[k2, k3]", r.published(1120).toString(), "each with its own time"); checkEq("[k3]", r.published(1150).toString(), "only the newest");
e = false; try { r.add("k1", 9000); } catch (IllegalArgumentException x) { e = true; } check(e, "kid must not be reused");
checkEq("k3", r.signingKey(), "refused key changes nothing");`,
  `import java.util.*;
class KeyRing {
  private final Map<String, Long> replacedAt = new LinkedHashMap<>();
  private final long tokenLife; private String current;
  KeyRing(long tokenLife) { this.tokenLife = tokenLife; }
  void add(String kid, long now) {
    if (replacedAt.containsKey(kid)) throw new IllegalArgumentException("used before: " + kid);
    if (current != null) replacedAt.put(current, now);
    replacedAt.put(kid, null);
    current = kid;
  }
  String signingKey() { if (current == null) throw new IllegalStateException("no key"); return current; }
  Set<String> published(long now) {
    Set<String> out = new LinkedHashSet<>();
    replacedAt.forEach((kid, at) -> { if (at == null || now < at + tokenLife) out.add(kid); });
    return out;
  }
}`],
  ['c', 'Sessions for back-channel logout', 'Write class `Sessions` with `String create(String user, String sid)` (ids `s1`, `s2` …), `String user(String id)` (`null` if there is none), `void end(String id)` and `int backChannelLogout(String sub, String sid)`, which returns the number of ended sessions. If `sid` is given, all sessions with this `sid` are ended, but only if they belong to `sub` (when `sub` is not `null`). If `sid` is `null`, all sessions of `sub`. Both `null` → `IllegalArgumentException`.', `import java.util.*;
class Sessions {
  private final Map<String, String> users = new HashMap<>(); private int n;
  String create(String user, String sid) { users.put("s" + ++n, user); return "s" + n; }
  String user(String id) { return users.get(id); }
  void end(String id) { users.remove(id); }
  int backChannelLogout(String sub, String sid) { users.clear(); return 0; }
}`,
  `Sessions s = new Sessions();
String a = s.create("ana", "x1"), b = s.create("ana", "x2"), c = s.create("bob", "x3"), d = s.create("ana", "x1");
checkEq("ana", s.user(a), "logged in");
checkEq(2, s.backChannelLogout(null, "x1"), "two sessions with this sid"); check(s.user(a) == null && s.user(d) == null, "ended"); checkEq("ana", s.user(b), "other device stays");
checkEq(0, s.backChannelLogout("ana", "x3"), "sid of another user"); checkEq("bob", s.user(c), "Bob stays");
checkEq(1, s.backChannelLogout("ana", null), "all of Ana"); check(s.user(b) == null, "ended by sub");
checkEq(0, s.backChannelLogout(null, "x1"), "second message changes nothing");
s.end(c); check(s.user(c) == null, "normal logout"); s.end("s99");
boolean e = false; try { s.backChannelLogout(null, null); } catch (IllegalArgumentException x) { e = true; } check(e, "neither sub nor sid");
checkEq("s5", s.create("eve", null), "session without sid"); checkEq(1, s.backChannelLogout("eve", null), "found by sub");`,
  `import java.util.*;
class Sessions {
  private record Row(String user, String sid) { }
  private final Map<String, Row> rows = new HashMap<>(); private int n;
  String create(String user, String sid) { String id = "s" + ++n; rows.put(id, new Row(user, sid)); return id; }
  String user(String id) { Row r = rows.get(id); return r == null ? null : r.user(); }
  void end(String id) { rows.remove(id); }
  int backChannelLogout(String sub, String sid) {
    if (sub == null && sid == null) throw new IllegalArgumentException("sub or sid");
    int before = rows.size();
    rows.values().removeIf(r -> (sid == null || sid.equals(r.sid())) && (sub == null || sub.equals(r.user())));
    return before - rows.size();
  }
}`],
],
'enterprise-auth': [
  ['m', 'What is a DN in LDAP?', ['The unique name of an entry, read as a path in the tree', 'The password hash', 'The name of the server', 'A group'], 0, 'For example uid=ana,ou=people,dc=acme,dc=example.'],
  ['m', 'How does a bind login check the password?', ['The application compares hashes', 'The directory delivers the password', 'The application logs in to the directory with the user’s DN and password', 'With a certificate'], 2, 'If the bind succeeds, the password was right.'],
  ['m', 'What is the service account for with LDAP authentication?', ['It logs in all users', 'It searches the DN of the user', 'It encrypts passwords', 'It creates groups'], 1, 'It should only have the right to read.'],
  ['m', 'Why is a bind with an empty password dangerous?', ['It locks the account', 'It is slow', 'It deletes the password', 'Many servers treat it as an anonymous bind and report success'], 3, 'So refuse empty passwords beforehand.'],
  ['m', 'How do you prevent LDAP injection?', ['With placeholders or `LdapQueryBuilder`, which escape special characters', 'With TLS', 'With bcrypt', 'With longer passwords'], 0, 'Concatenated filters are as dangerous as concatenated SQL.'],
  ['m', 'Which role does Spring derive from the group `cn=Developers` by default?', ['`developers`', '`GROUP_Developers`', '`ROLE_DEVELOPERS`', '`SCOPE_developers`'], 2, 'Prefix and upper case are settings of the authorities populator.'],
  ['m', 'Which attribute contains the groups of a user in Active Directory?', ['`sAMAccountName`', '`memberOf`', '`objectClass`', '`userPrincipalName`'], 1, 'Nested groups are not included in it, though.'],
  ['m', 'What does the AD error code 52e mean?', ['The server is down', 'Password expired', 'Account locked', 'Wrong user name or password'], 3, '532 is an expired password, 775 a locked account.'],
  ['m', 'Why should LDAP run over `ldaps` or StartTLS?', ['Otherwise the password goes over the network in clear text', 'It is faster', 'Port 389 is forbidden', 'Groups need it'], 0, 'A simple bind transmits the password unencrypted.'],
  ['m', 'What does “PKIX path building failed” usually mean here?', ['Wrong password', 'The DN is wrong', 'The company’s CA is missing in the trust store', 'The port is closed'], 2, 'Import the CA; never switch off the check.'],
  ['m', 'What is an assertion in SAML?', ['A test', 'A signed XML document with statements about the user', 'A password', 'A certificate'], 1, 'It corresponds to the ID token in OpenID Connect.'],
  ['m', 'How does the assertion reach the application?', ['Via a back channel', 'By e-mail', 'In a cookie of the IdP', 'With a form POST through the browser'], 3, 'That is why the signature is decisive.'],
  ['m', 'What is signature wrapping?', ['A forged element is placed next to the signed one, and the application reads the wrong one', 'The signature is compressed', 'The key is stolen', 'The assertion is encrypted twice'], 0, 'Use only the element that was really signed.'],
  ['m', 'What must a service provider check besides the signature?', ['The colour of the login page', 'The browser version', 'Validity period and audience', 'The user’s IP address'], 2, 'Otherwise an assertion for another application would be accepted.'],
  ['m', 'Which XML danger must be switched off when reading SAML?', ['Comments', 'External entities (XXE)', 'Namespaces', 'UTF-8'], 1, 'disallow-doctype-decl prevents it.'],
  ['m', 'What does a client prove with mTLS?', ['That it knows the password', 'That it is an administrator', 'Its IP address', 'That it has the private key of its certificate'], 3, 'The key itself is never transmitted.'],
  ['m', 'What does the trust store contain?', ['The certificates or CAs that one trusts', 'Your own private key', 'Passwords of the users', 'The session ids'], 0, 'Your own identity is in the key store.'],
  ['m', 'What is the most frequent cause of failures with mTLS?', ['Weak keys', 'Too many clients', 'Expired certificates', 'Wrong HTTP methods'], 2, 'Hence automatic renewal with cert-manager, Vault or a mesh.'],
  ['m', 'A customer demands SAML, your application speaks OIDC. What is a pragmatic way?', ['Refuse the customer', 'An identity broker such as Keycloak in between', 'Write an XML parser yourself', 'LDAP over the internet'], 1, 'It speaks SAML to the customer and OIDC to you.'],
  ['m', 'What is SCIM for?', ['Encrypted LDAP', 'Single logout', 'Service-to-service calls', 'Creating, changing and blocking accounts automatically via REST'], 3, 'It complements the login; without it accounts of departed employees remain.'],
  ['o', `import javax.naming.ldap.LdapName;

public class Main {
  public static void main(String[] args) throws Exception {
    var dn = new LdapName("uid=ana,ou=people,dc=acme,dc=example");
    System.out.println(dn.size() + " " + dn.getRdn(0) + " " + dn.getRdn(3).getValue());
  }
}`, ['4 uid=ana example', '4 dc=example ana', '3 dc=acme ana', '4 dc=example uid=ana'], 1, 'The rightmost part is the root and has index 0.'],
  ['o', `import org.springframework.ldap.support.LdapEncoder;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println("(uid=" + LdapEncoder.filterEncode("*") + ") (uid=" + LdapEncoder.filterEncode("a(b)") + ")");
  }
}`, ['(uid=*) (uid=a(b))', '(uid=\\*) (uid=a\\(b\\))', '(uid=%2a) (uid=a%28b%29)', '(uid=\\2a) (uid=a\\28b\\29)'], 3, 'Special characters become a backslash and two hex digits.', {lib: 'Spring Security 7.2 with LDAP'}],
  ['o', `import org.springframework.ldap.query.LdapQueryBuilder;

public class Main {
  public static void main(String[] args) throws Exception {
    var q = LdapQueryBuilder.query().where("objectClass").is("person").and("uid").is("a*");
    System.out.println(q.filter().encode());
  }
}`, ['(&(objectClass=person)(uid=a\\2a))', '(&(objectClass=person)(uid=a*))', '(objectClass=person)(uid=a\\2a)', '(|(objectClass=person)(uid=a\\2a))'], 0, 'is() escapes; for an intended wildcard search there is like().', {lib: 'Spring Security 7.2 with LDAP'}],
  ['o', `import org.springframework.ldap.support.LdapNameBuilder;

public class Main {
  public static void main(String[] args) throws Exception {
    var dn = LdapNameBuilder.newInstance("dc=acme,dc=example").add("ou", "people").add("cn", "Lee, Ana").build();
    System.out.println(dn);
  }
}`, ['cn=Lee, Ana,ou=people,dc=acme,dc=example', 'dc=acme,dc=example,ou=people,cn=Lee\\, Ana', 'cn=Lee\\, Ana,ou=people,dc=acme,dc=example', 'cn="Lee",ou=people,dc=acme,dc=example'], 2, 'The comma in the name is escaped, new parts are added on the left.', {lib: 'Spring Security 7.2 with LDAP'}],
  ['o', `public class Main {
  static boolean bind(String dn, String password) {      // a server as described in the RFC
    if (password.isEmpty()) return true;                 // "unauthenticated bind"
    return password.equals("anapw");
  }
  static boolean login(String password) { return !password.isEmpty() && bind("uid=ana", password); }

  public static void main(String[] args) {
    System.out.println(bind("uid=ana", "") + " " + login("") + " " + login("anapw"));
  }
}`, ['true false true', 'false false true', 'true true true', 'false true true'], 0, 'The application must catch the empty password itself.'],
  ['o', `import java.util.*;

public class Main {
  static final Map<String, Set<String>> PARENTS = Map.of("ana", Set.of("backend"), "backend", Set.of("developers"), "developers", Set.of("staff"));
  static Set<String> groups(String member, Set<String> found) {
    for (String g : PARENTS.getOrDefault(member, Set.of())) if (found.add(g)) groups(g, found);
    return found;
  }
  public static void main(String[] args) {
    System.out.println(PARENTS.get("ana") + " " + groups("ana", new TreeSet<>()));
  }
}`, ['[backend] [backend]', '[backend] [backend, developers, staff]', '[backend, developers, staff] [staff]', '[] [backend, developers]'], 1, 'A simple member search finds only the direct groups, not the nested ones.'],
  ['o', `import java.util.regex.*;

public class Main {
  static String reason(String message) {
    Matcher m = Pattern.compile("data ([0-9a-f]{3})").matcher(message);
    return !m.find() ? "?" : switch (m.group(1)) { case "52e" -> "bad password"; case "532" -> "expired"; case "533" -> "disabled"; case "775" -> "locked"; default -> m.group(1); };
  }
  public static void main(String[] args) {
    System.out.println(reason("AcceptSecurityContext error, data 775, v4563") + ", " + reason("connection reset") + ", " + reason("error, data 701, v1"));
  }
}`, ['locked, ?, expired', '775, ?, 701', 'locked, ?, 701', 'disabled, connection reset, 701'], 2, 'The code is hidden in the text of the LDAP error message.'],
  ['o', `import java.time.Instant;

public class Main {
  public static void main(String[] args) throws Exception {
    Instant from = Instant.parse("2026-06-01T10:00:00Z"), until = from.plusSeconds(300);
    StringBuilder s = new StringBuilder();
    for (String t : new String[] {"2026-06-01T09:59:30Z", "2026-06-01T10:00:00Z", "2026-06-01T10:05:00Z"}) {
      Instant now = Instant.parse(t);
      s.append(!now.isBefore(from) && now.isBefore(until)).append(' ');
    }
    System.out.println(s.toString().trim());
  }
}`, ['true true true', 'false true true', 'false false false', 'false true false'], 3, 'NotBefore is inclusive, NotOnOrAfter exclusive; clocks 30 seconds apart already cause trouble.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var f = DocumentBuilderFactory.newInstance();
    f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
    var b = f.newDocumentBuilder(); b.setErrorHandler(null);
    for (String xml : new String[] {"<a>1</a>", "<!DOCTYPE a [<!ENTITY x 'boo'>]><a>&x;</a>"})
      try { System.out.print(b.parse(new ByteArrayInputStream(xml.getBytes())).getDocumentElement().getTextContent() + " "); }
      catch (org.xml.sax.SAXException e) { System.out.print("refused "); }
  }
}`, ['1 refused', '1 boo', 'refused refused', '1 &x;'], 0, 'Without DOCTYPE no entities can be defined, so XXE is impossible.', {local: 'JDK XML parser'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    List<String> assertions = List.of("X:root:unsigned", "A1:ana:signed");
    String signedId = "A1";
    String careless = assertions.get(0).split(":")[1];
    String careful = assertions.stream().filter(a -> a.startsWith(signedId + ":")).findFirst().get().split(":")[1];
    System.out.println(careless + " " + careful);
  }
}`, ['ana ana', 'root ana', 'ana root', 'root root'], 1, '“A valid signature is somewhere in the document” does not say which element it covers.'],
  ['o', `import javax.security.auth.x500.X500Principal;
import javax.naming.ldap.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var p = new X500Principal("CN=orders, OU=Shop, O=Acme");
    System.out.print(p.getName() + " ");
    for (Rdn r : new LdapName(p.getName()).getRdns()) if (r.getType().equals("CN")) System.out.println(r.getValue());
  }
}`, ['CN=orders, OU=Shop, O=Acme orders', 'O=Acme,OU=Shop,CN=orders orders', 'CN=orders,OU=Shop,O=Acme orders', 'orders CN=orders'], 2, 'getName() delivers the RFC 2253 form without spaces; the CN is read with a parser, not with substring.'],
  ['o', `import java.util.*;

public class Main {
  record Cert(String cn, String issuer, int days) { }
  static String call(Cert c) {
    if (c == null || !c.issuer().equals("Acme CA") || c.days() < 0) return "handshake failed";
    return Map.of("orders", "ok").getOrDefault(c.cn(), "403");
  }
  public static void main(String[] args) {
    System.out.println(call(new Cert("orders", "Acme CA", 5)) + ", " + call(new Cert("tool", "Acme CA", 5)) + ", " + call(new Cert("orders", "Other CA", 5)));
  }
}`, ['ok, ok, handshake failed', 'ok, handshake failed, 403', '403, 403, handshake failed', 'ok, 403, handshake failed'], 3, 'TLS checks the identity, the application the permission.'],
  ['t', 'How does an LDAP login with Spring Security work?', 'The user enters name and password. The LdapAuthenticationProvider searches for the entry with a service account, for example with the filter (uid={0}) below ou=people, and gets the DN. Then the BindAuthenticator opens a second connection and logs in with this DN and the entered password. If the directory accepts it, the password is right; the application never sees a hash.\nAfter that the authorities populator searches for groups that contain the DN as a member and makes roles such as ROLE_DEVELOPERS out of them. Empty passwords are refused beforehand, and special characters in the name are escaped. The connection must run over ldaps, with timeouts and at least two servers. Lockout and password rules are the directory’s business.'],
  ['t', 'What must you bear in mind when talking to Active Directory?', 'Users log in with sAMAccountName or userPrincipalName. With the UPN you can bind directly, so that no service account is needed; the ActiveDirectoryLdapAuthenticationProvider does precisely that and reads the groups from memberOf. This attribute lists only direct memberships, and not the primary group; for nested groups there is a special matching rule in the filter.\nError messages contain codes: 52e for a wrong password, 532 for expired, 533 for disabled, 775 for locked. You may log them but not show the difference to the user. The certificate comes from the internal CA and must be imported into the trust store. Large result lists are delivered in pages. And for new projects I ask first whether Entra ID or AD FS is available, since then OIDC with MFA is possible.'],
  ['t', 'Compare SAML 2.0 and OpenID Connect.', 'Both transfer a login from an identity provider to an application. SAML is from 2005, uses XML, and sends a signed assertion with a form POST through the browser. Trust is set up by exchanging metadata with certificates. It is only suited to browser logins and is widespread in companies and universities.\nOpenID Connect builds on OAuth 2, uses JSON and JWT, and gets the tokens through a back channel after exchanging a code. It fits mobile apps and SPAs and at the same time provides access tokens for APIs. Libraries are simpler, and discovery replaces the manual exchange. For something new I take OIDC. If a customer demands SAML, I use Spring Security’s saml2Login or, with several customers, a broker such as Keycloak that translates SAML to OIDC.'],
  ['t', 'What must be checked in a SAML response?', 'First the document is read safely: no DOCTYPE, no external entities. Then the signature is verified with the certificate from the metadata, never with one that is included in the message itself. The decisive point is that only the element is used to which the signature refers; otherwise signature wrapping allows a forged assertion next to the genuine one.\nIn terms of content: is the issuer the expected provider, is the audience my entity id, does the recipient match my address, is the time between NotBefore and NotOnOrAfter with a small tolerance, does InResponseTo belong to a request of mine, and has this assertion id not been used already? I would not program this myself. Spring Security uses OpenSAML for it, and I keep the library up to date, since there have been several vulnerabilities in this area.'],
  ['t', 'How does mutual TLS work and when do you use it?', 'In normal TLS only the server proves its identity. With mutual TLS it also requests a certificate from the client. The client sends it and signs data of the handshake with its private key. The server checks the signature, the chain up to a trusted CA, and the validity. So the identity is established before the first HTTP byte, without passwords or tokens.\nI use it between services, for partner interfaces in banking, and for devices. In Spring Boot it needs an SSL bundle, client-auth=need and http.x509. After that the subject must still be mapped to rights. The effort lies in the operation: issuing, distributing and renewing certificates. In Kubernetes a service mesh does this with short-lived certificates. If a load balancer terminates TLS, the certificate ends there and must be passed on safely.'],
  ['t', 'What is LDAP injection? Give an example and a countermeasure.', 'A search filter is built from user input, for example "(&(uid=" + name + ")(active=true))". If someone enters an asterisk, the filter matches everyone. With ana)(|(uid=* the logic can be rewritten so that conditions no longer apply. In the case of a login this can help find valid names, in the case of a search it discloses entries that the user should not see.\nThe countermeasure is the same as with SQL: do not concatenate. FilterBasedLdapUserSearch inserts the name via {0} and escapes it, LdapQueryBuilder does so with is(). Asterisk, parentheses, backslash and the null character become a backslash with two hex digits. For DNs there are other rules, so LdapNameBuilder. In addition the service account gets only read rights on the necessary branch, and names are checked against a pattern beforehand.'],
  ['t', 'Why does a login “work” with an empty password, and how do you prevent it?', 'The LDAP standard knows the unauthenticated bind: a DN with an empty password. The server does not check anything, treats the connection as anonymous and reports success. A home-made login that considers only “no exception” as proof lets everybody in under any name.\nSpring Security refuses empty passwords before the bind, with the message Empty Password. In your own code you check for null and empty text and trim nothing silently. On the server unauthenticated binds should also be switched off; Active Directory and OpenLDAP have settings for this. I write a test for it, because this error does not show in normal use. A further safeguard is to read the user’s own entry over the new connection after the bind, which fails if it is only anonymous.'],
  ['t', 'A partner’s mTLS connection fails since this morning. How do you proceed?', 'The suspicion falls on an expired certificate first, since nothing else changes by itself. I look at the validity on both sides, with openssl s_client -connect host:443 -showcerts for the server and with keytool or openssl x509 -enddate for our own client certificate. With -Djavax.net.debug=ssl:handshake Java shows at which point it breaks off.\nThe alert is a clue: certificate_expired, bad_certificate, unknown_ca or handshake_failure. unknown_ca means that the other side has changed its CA or does not send an intermediate certificate. Other causes are a changed cipher or TLS version, a proxy that now terminates TLS, or a clock that is wrong. After the repair I introduce monitoring that warns 30 days before the expiry, and preferably an automatic renewal with overlapping certificates.'],
  ['t', 'An internal tool should let employees log in. LDAP or OpenID Connect?', 'If there is an identity provider, OpenID Connect. My application then never sees the password, second factors and conditional access work, users have single sign-on, and if an account is blocked it applies everywhere. The effort in Spring is a few properties and a mapping of groups to roles.\nWith LDAP each tool shows its own login form for the company password. Employees get used to typing it anywhere, which helps phishing, and a hole in one small tool can leak passwords. MFA is not possible with it. In favour of LDAP is only that it works without an additional system. If only a directory exists and there are several tools, I would suggest Keycloak in front of it: it speaks LDAP to the directory and OIDC to the applications. LDAP queries for other data, such as telephone numbers, remain fine.'],
  ['t', 'How do you map company groups to roles in your application?', 'I do not use the group names in the code, because they belong to another department, follow its naming rules, and may be renamed. Instead there is one table or configuration: group GG-Shop-Admins becomes ROLE_ADMIN. In Spring this is a GrantedAuthoritiesMapper or an own authorities populator, with OIDC a mapping in the user service.\nGroups without an entry are ignored; an employee without any mapped group gets in but has no rights, or is refused. I clarify nested groups early, because the simple search does not find them. In addition only the relevant groups are loaded, for example by a prefix, since long-serving employees have hundreds. Changes take effect at the next login, so sessions should not last for weeks. I write tests for the mapping, and log for each login which roles resulted from it.'],
  ['c', 'Escaping LDAP filters', 'Write class `Filters` with `static String encode(String value)` (RFC 4515: `\\` → `\\5c`, `*` → `\\2a`, `(` → `\\28`, `)` → `\\29`, the null character → `\\00`, everything else unchanged) and `static String and(Map<String, String> conditions)`: `(&(a=1)(b=2))` in the order of the map. With exactly one condition without `&`: `(a=1)`. Empty map → `IllegalArgumentException`. Attribute names must match `[A-Za-z][A-Za-z0-9-]*`, otherwise `IllegalArgumentException`.', `import java.util.*;
class Filters {
  static String encode(String value) { return value.replace("*", "\\\\2a").replace("\\\\", "\\\\5c"); }
  static String and(Map<String, String> conditions) {
    StringBuilder b = new StringBuilder("(&");
    conditions.forEach((k, v) -> b.append("(" + k + "=" + v + ")"));
    return b + ")";
  }
}`,
  `checkEq("ana", Filters.encode("ana"), "unchanged"); checkEq("\\\\2a", Filters.encode("*"), "star");
checkEq("a\\\\5cb", Filters.encode("a\\\\b"), "backslash"); checkEq("\\\\5c2a", Filters.encode("\\\\2a"), "nothing escaped twice");
checkEq("\\\\28x\\\\29\\\\00", Filters.encode("(x)" + (char) 0), "parentheses and null character"); checkEq("Zoë", Filters.encode("Zoë"), "umlauts stay");
Map<String, String> m = new LinkedHashMap<>(); m.put("uid", "ana)(uid=*");
checkEq("(uid=ana\\\\29\\\\28uid=\\\\2a)", Filters.and(m), "one condition, injection harmless");
m.put("objectClass", "person"); checkEq("(&(uid=ana\\\\29\\\\28uid=\\\\2a)(objectClass=person))", Filters.and(m), "two conditions");
for (Map<String, String> bad : List.<Map<String, String>>of(Map.of(), Map.of("uid=x)(a", "1"), Map.of("", "1"))) { boolean e = false; try { Filters.and(bad); } catch (IllegalArgumentException x) { e = true; } check(e, "refused: " + bad); }`,
  `import java.util.*;
class Filters {
  static String encode(String value) {
    StringBuilder b = new StringBuilder();
    for (char c : value.toCharArray())
      switch (c) {
        case '\\\\' -> b.append("\\\\5c");
        case '*' -> b.append("\\\\2a");
        case '(' -> b.append("\\\\28");
        case ')' -> b.append("\\\\29");
        case 0 -> b.append("\\\\00");
        default -> b.append(c);
      }
    return b.toString();
  }
  static String and(Map<String, String> conditions) {
    if (conditions.isEmpty()) throw new IllegalArgumentException("no condition");
    StringBuilder b = new StringBuilder();
    conditions.forEach((k, v) -> {
      if (!k.matches("[A-Za-z][A-Za-z0-9-]*")) throw new IllegalArgumentException("attribute " + k);
      b.append('(').append(k).append('=').append(encode(v)).append(')');
    });
    return conditions.size() == 1 ? b.toString() : "(&" + b + ")";
  }
}`],
  ['c', 'Resolving nested groups', 'Write class `Groups` with constructor `Groups(Map<String, Set<String>> memberOf, Map<String, String> roles)`: `memberOf` names the **direct** groups of a user or group, `roles` maps groups to roles. `Set<String> all(String user)` returns all groups, including nested ones, sorted; cycles must not lead to an endless loop, and the user itself is never included. `Set<String> roles(String user)` returns the mapped roles, sorted; groups without a mapping are ignored.', `import java.util.*;
class Groups {
  private final Map<String, Set<String>> memberOf;
  Groups(Map<String, Set<String>> memberOf, Map<String, String> roles) { this.memberOf = memberOf; }
  Set<String> all(String user) { return new TreeSet<>(memberOf.get(user)); }
  Set<String> roles(String user) { return all(user); }
}`,
  `Groups g = new Groups(Map.of("ana", Set.of("backend", "lunch"), "backend", Set.of("developers"), "developers", Set.of("staff"), "staff", Set.of("backend"), "bob", Set.of("staff"), "loop", Set.of("loop")),
    Map.of("developers", "ROLE_DEV", "staff", "ROLE_USER", "backend", "ROLE_DEV"));
checkEq("[backend, developers, lunch, staff]", g.all("ana").toString(), "nested groups");
checkEq("[backend, developers, staff]", g.all("bob").toString(), "cycle");
checkEq("[]", g.all("loop").toString(), "never the user itself"); checkEq("[]", g.all("nobody").toString(), "unknown user");
checkEq("[ROLE_DEV, ROLE_USER]", g.roles("ana").toString(), "mapped, without duplicates"); checkEq("[]", g.roles("nobody").toString(), "no roles");
Map<String, Set<String>> deep = new HashMap<>(); for (int i = 0; i < 20000; i++) deep.put("g" + i, Set.of("g" + (i + 1)));
checkEq(20000, new Groups(deep, Map.of()).all("g0").size(), "very deep: no recursion");`,
  `import java.util.*;
class Groups {
  private final Map<String, Set<String>> memberOf; private final Map<String, String> roles;
  Groups(Map<String, Set<String>> memberOf, Map<String, String> roles) { this.memberOf = memberOf; this.roles = roles; }
  Set<String> all(String user) {
    Set<String> found = new TreeSet<>();
    Deque<String> open = new ArrayDeque<>(List.of(user));
    while (!open.isEmpty())
      for (String g : memberOf.getOrDefault(open.pop(), Set.of()))
        if (!g.equals(user) && found.add(g)) open.push(g);
    return found;
  }
  Set<String> roles(String user) {
    Set<String> out = new TreeSet<>();
    for (String g : all(user)) if (roles.containsKey(g)) out.add(roles.get(g));
    return out;
  }
}`],
  ['c', 'Checking an assertion', 'Write class `AssertionCheck` with inner record `record Assertion(String id, String issuer, String audience, String user, long notBefore, long notOnOrAfter)`, constructor `AssertionCheck(String issuer, String audience, long skew)` and `String login(List<Assertion> inMessage, String signedId, long now)`. Result: the user, or `"rejected: "` + reason, checked in this order: `signature` (`signedId` is `null` or no assertion has this id), `wrapping` (more than one assertion in the message), `issuer`, `audience`, `time` (valid: `notBefore - skew <= now < notOnOrAfter + skew`), `replay` (this id has already led to a login). Only successful logins are remembered.', `import java.util.*;
class AssertionCheck {
  record Assertion(String id, String issuer, String audience, String user, long notBefore, long notOnOrAfter) { }
  AssertionCheck(String issuer, String audience, long skew) { }
  String login(List<Assertion> inMessage, String signedId, long now) {
    return signedId == null ? "rejected: signature" : inMessage.get(0).user();
  }
}`,
  `AssertionCheck c = new AssertionCheck("idp", "shop", 5);
var good = new AssertionCheck.Assertion("A1", "idp", "shop", "ana", 100, 200); var forged = new AssertionCheck.Assertion("X", "idp", "shop", "root", 100, 200);
checkEq("rejected: signature", c.login(List.of(good), null, 150), "not signed"); checkEq("rejected: signature", c.login(List.of(forged), "A1", 150), "signature refers to nothing");
checkEq("rejected: signature", c.login(List.of(), "A1", 150), "empty message"); checkEq("rejected: wrapping", c.login(List.of(forged, good), "A1", 150), "forged one in front");
checkEq("rejected: time", c.login(List.of(good), "A1", 94), "too early"); checkEq("rejected: time", c.login(List.of(good), "A1", 205), "too late");
checkEq("ana", c.login(List.of(good), "A1", 95), "tolerance at the beginning; failed attempts were not remembered"); checkEq("rejected: replay", c.login(List.of(good), "A1", 150), "second time");
checkEq("eve", c.login(List.of(new AssertionCheck.Assertion("A2", "idp", "shop", "eve", 100, 200)), "A2", 204), "tolerance at the end");
checkEq("rejected: issuer", c.login(List.of(new AssertionCheck.Assertion("A3", "evil", "wiki", "x", 0, 1)), "A3", 150), "issuer first");
checkEq("rejected: audience", c.login(List.of(new AssertionCheck.Assertion("A4", "idp", "wiki", "x", 0, 1)), "A4", 150), "audience before time");`,
  `import java.util.*;
class AssertionCheck {
  record Assertion(String id, String issuer, String audience, String user, long notBefore, long notOnOrAfter) { }
  private final String issuer, audience; private final long skew;
  private final Set<String> used = new HashSet<>();
  AssertionCheck(String issuer, String audience, long skew) { this.issuer = issuer; this.audience = audience; this.skew = skew; }
  String login(List<Assertion> inMessage, String signedId, long now) {
    Assertion a = inMessage.stream().filter(x -> x.id().equals(signedId)).findFirst().orElse(null);
    if (a == null) return "rejected: signature";
    if (inMessage.size() != 1) return "rejected: wrapping";
    if (!a.issuer().equals(issuer)) return "rejected: issuer";
    if (!a.audience().equals(audience)) return "rejected: audience";
    if (now < a.notBefore() - skew || now >= a.notOnOrAfter() + skew) return "rejected: time";
    if (!used.add(a.id())) return "rejected: replay";
    return a.user();
  }
}`],
],
'mfa-passkeys': [
  ['m', 'What does “multi-factor” mean?', ['Two passwords', 'Proofs of at least two different kinds, such as knowledge and possession', 'A long password', 'Two login pages'], 1, 'Password plus security question are both knowledge.'],
  ['m', 'What is credential stuffing?', ['Guessing by dictionary', 'Overloading the login page', 'A forged certificate', 'Trying stolen name-password pairs at other sites'], 3, 'It works because people reuse passwords.'],
  ['m', 'What is a TOTP code calculated from?', ['The common secret and the current time', 'The password and the user name', 'A random number of the server', 'The IP address'], 0, 'HMAC over the number of 30-second steps.'],
  ['m', 'Why may the TOTP secret not be hashed like a password?', ['It is too short', 'Hashes are insecure', 'The server needs the original value to calculate', 'The app forbids it'], 2, 'So encrypt it with a key from elsewhere.'],
  ['m', 'Why does a server usually accept the previous and the next TOTP step?', ['To save time', 'Because clocks differ slightly', 'Because codes are used twice', 'For SMS'], 1, 'More tolerance makes guessing easier.'],
  ['m', 'What prevents a code just read from being used a second time?', ['TLS', 'bcrypt', 'A longer code', 'Remembering the last step used'], 3, 'Codes from this step or earlier are refused.'],
  ['m', 'Why does TOTP need a limit on attempts?', ['Six digits have only a million possibilities', 'HMAC is slow', 'Because of the clock', 'The secret expires'], 0, 'Without a limit they are guessed within a short time.'],
  ['m', 'Against which attack does TOTP **not** help?', ['Stolen password list', 'Reused password', 'A phishing page that passes the code on immediately', 'Guessing the password'], 2, 'The user types the code into the wrong page.'],
  ['m', 'Why is a passkey safe against phishing?', ['It is long', 'The browser binds the signature to the real origin', 'The user must check the URL', 'It is sent by SMS'], 1, 'For a foreign domain the key is not even offered.'],
  ['m', 'What does the server store for a passkey?', ['The private key', 'The fingerprint', 'The PIN', 'The public key and a credential id'], 3, 'A stolen table contains nothing with which to log in.'],
  ['m', 'Where is a user’s fingerprint checked with WebAuthn?', ['On the device only', 'In the browser’s cloud', 'On the server', 'At the certificate authority'], 0, 'The server receives only the statement “user verified”.'],
  ['m', 'What is the challenge for?', ['It identifies the user', 'It encrypts the answer', 'It prevents old answers from being replayed', 'It replaces TLS'], 2, 'It is random and valid once.'],
  ['m', 'What happens if you change the `rpId` of your site?', ['Nothing', 'Existing passkeys no longer work', 'The browser converts them', 'Only the name changes'], 1, 'Keys are bound to it.'],
  ['m', 'Which authority does a login with a password leave in Spring Security 7?', ['`ROLE_PASSWORD`', '`SCOPE_password`', '`PASSWORD`', '`FACTOR_PASSWORD`'], 3, 'Rules can demand such factors.'],
  ['m', 'What does `@EnableMultiFactorAuthentication(authorities = …)` do?', ['Rules additionally demand all listed factors', 'It sends codes by SMS', 'It creates a user table', 'It switches off passwords'], 0, 'authenticated() alone no longer lets a one-factor login through.'],
  ['m', 'What do you have to supply yourself for `oneTimeTokenLogin`?', ['The generation of the token', 'The check of the token', 'The sending of the token', 'The login page'], 2, 'A success handler sends the mail or message.'],
  ['m', 'For an unknown user name the page also answers “We have sent you a link”. Why?', ['A bug', 'So that nobody finds out which accounts exist', 'To save a query', 'Because of CSRF'], 1, 'But nothing may actually be sent to strangers.'],
  ['m', 'What is step-up authentication?', ['A longer password each year', 'A login with three factors', 'A login by an administrator', 'A stronger or fresh proof only for sensitive actions'], 3, 'Reading remains convenient, paying becomes safer.'],
  ['m', 'How are recovery codes stored?', ['As hashes, each valid once', 'In plain text for the support team', 'In the cookie', 'Not at all'], 0, 'They are like passwords, only random and for single use.'],
  ['m', 'Which path do attackers often take with accounts protected by MFA?', ['They break HMAC', 'They factor the key', 'The recovery path or the support team', 'They guess the challenge'], 2, 'So this path must be just as strong.'],
  ['o', `public class Main {
  public static void main(String[] args) {
    long t = 1_000_000;
    System.out.println(t / 30 + " " + (t / 30 + 1) * 30 + " " + ((t / 30 + 1) * 30 - t));
  }
}`, ['33333 1000020 20', '33333 1000000 0', '33334 1000050 50', '33333 999990 10'], 0, 'The code of step 33333 is valid for another 20 seconds.'],
  ['o', `public class Main {
  public static void main(String[] args) {
    int number = 1_094_287_082;
    System.out.println(String.format("%06d", number % 1_000_000) + " " + String.format("%06d", 7_081_804 % 1_000_000) + " " + 7_000_042 % 1_000_000);
  }
}`, ['287082 81804 42', '109428 708180 42', '287082 081804 42', '287082 081804 000042'], 2, 'Without %06d leading zeros are lost and the code no longer matches.'],
  ['o', `import java.util.*;

public class Main {
  static long last = -1;
  static String check(long step, long now) {
    if (Math.abs(step - now) > 1) return "wrong";
    if (step <= last) return "used";
    last = step;
    return "ok";
  }
  public static void main(String[] args) {
    System.out.println(check(101, 100) + " " + check(100, 100) + " " + check(102, 102) + " " + check(102, 104));
  }
}`, ['ok ok ok wrong', 'ok used ok used', 'wrong ok ok wrong', 'ok used ok wrong'], 3, 'After step 101 the code of step 100 counts as used, too.'],
  ['o', `import java.util.*;
import java.time.*;
import org.springframework.security.core.authority.*;
import org.springframework.security.core.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var a = FactorGrantedAuthority.fromAuthority(FactorGrantedAuthority.PASSWORD_AUTHORITY);
    System.out.println(a.getAuthority() + " " + FactorGrantedAuthority.OTT_AUTHORITY + " " + (a.getIssuedAt() != null));
  }
}`, ['ROLE_PASSWORD ROLE_OTT true', 'FACTOR_PASSWORD FACTOR_OTT true', 'PASSWORD OTT false', 'FACTOR_PASSWORD FACTOR_OTT false'], 1, 'A factor also knows when it was issued; this makes “not older than 5 minutes” possible.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import java.time.*;
import org.springframework.security.core.authority.*;
import org.springframework.security.core.*;
import org.springframework.security.authentication.*;
import org.springframework.security.authorization.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var rule = AllAuthoritiesAuthorizationManager.hasAllAuthorities("FACTOR_PASSWORD", "FACTOR_OTT");
    for (String[] have : new String[][] {{"FACTOR_PASSWORD"}, {"FACTOR_PASSWORD", "FACTOR_OTT"}, {"ROLE_ADMIN"}}) {
      var auth = new TestingAuthenticationToken("ana", null, have);
      System.out.print(rule.authorize(() -> auth, null).isGranted() + " ");
    }
  }
}`, ['false true false', 'true true false', 'false true true', 'true true true'], 0, 'All named authorities are necessary; being an administrator does not replace a factor.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.authentication.ott.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var service = new InMemoryOneTimeTokenService();
    var t = service.generate(new GenerateOneTimeTokenRequest("nobody"));
    var in = new OneTimeTokenAuthenticationToken(t.getTokenValue());
    System.out.println(t.getUsername() + " " + (service.consume(in) != null) + " " + (service.consume(in) != null));
  }
}`, ['null false false', 'nobody true true', 'nobody true false', 'an exception'], 2, 'A token arises for unknown names too, and it is consumed at the first use.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;

public class Main {
  static boolean allowed(String origin, String rpId) {
    String host = origin.replace("https://", "");
    return host.equals(rpId) || host.endsWith("." + rpId);
  }
  public static void main(String[] args) {
    for (String o : List.of("https://shop.example", "https://login.shop.example", "https://myshop.example", "https://shop.example.evil.com"))
      System.out.print(allowed(o, "shop.example") + " ");
  }
}`, ['true false false false', 'true true true false', 'true true false true', 'true true false false'], 3, 'Subdomains are allowed, similar-looking names are not.'],
  ['o', `public class Main {
  static String flags(int b) { return "present=" + ((b & 1) != 0) + " verified=" + ((b & 4) != 0); }

  public static void main(String[] args) {
    System.out.println(flags(0b101) + ", " + flags(0b001));
  }
}`, ['present=true verified=false, present=true verified=true', 'present=true verified=true, present=true verified=false', 'present=false verified=true, present=true verified=false', 'present=true verified=true, present=false verified=true'], 1, 'Bit 0 means that somebody touched the key, bit 2 that PIN or fingerprint was checked.'],
  ['o', `import java.security.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var g = KeyPairGenerator.getInstance("EC"); g.initialize(256);
    KeyPair a = g.generateKeyPair(), b = g.generateKeyPair();
    byte[] challenge = {1, 2, 3};
    Signature s = Signature.getInstance("SHA256withECDSA"); s.initSign(a.getPrivate()); s.update(challenge);
    byte[] sig = s.sign();
    for (PublicKey k : new PublicKey[] {a.getPublic(), b.getPublic()}) { s.initVerify(k); s.update(challenge); System.out.print(s.verify(sig) + " "); }
  }
}`, ['true true', 'false true', 'true false', 'false false'], 2, 'Only the public key belonging to the private one confirms the signature.'],
  ['o', `public class Main {
  static String counter(int last, int now) { return now == 0 && last == 0 ? "ok (not used)" : now > last ? "ok" : "copied?"; }

  public static void main(String[] args) {
    System.out.println(counter(0, 0) + ", " + counter(5, 6) + ", " + counter(6, 6));
  }
}`, ['ok (not used), ok, copied?', 'copied?, ok, copied?', 'ok (not used), ok, ok', 'ok, ok, ok'], 0, 'Synchronised passkeys always send 0; otherwise the number must grow.'],
  ['o', `import java.time.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Instant issued = Instant.parse("2026-01-01T10:00:00Z");
    Duration max = Duration.ofMinutes(5);
    for (int min : new int[] {4, 5, 40}) System.out.print((Duration.between(issued, issued.plus(Duration.ofMinutes(min))).compareTo(max) < 0 ? "pay" : "login") + " ");
  }
}`, ['pay pay login', 'login login login', 'pay login pay', 'pay login login'], 3, 'With a strict comparison exactly five minutes are already too old.'],
  ['o', `import java.util.*;

public class Main {
  static final Set<String> CODES = new HashSet<>(List.of("4F7K", "9QXM"));
  static boolean use(String input) { return CODES.remove(input.trim().toUpperCase(Locale.ROOT).replace("-", "")); }

  public static void main(String[] args) {
    System.out.println(use(" 4f-7k ") + " " + use("4F7K") + " " + CODES.size());
  }
}`, ['false true 1', 'true false 1', 'true true 0', 'false false 2'], 1, 'The input is normalised, and each recovery code works once.'],
  ['t', 'How does TOTP work, and what must the server take care of?', 'At the setup the server creates a random secret and shows it as a QR code; the app stores it. Both then calculate HMAC-SHA1 over the number of 30-second steps since 1970, choose four bytes from it and take the last six digits. So they agree without a connection between them.\nThe server accepts one step before and after because of deviating clocks, remembers the last step used so that a code is valid once, and locks after a few failed attempts, because there are only a million codes. The secret must be encrypted, not hashed, as it is needed for the calculation. The factor becomes active only when the user has entered a first correct code. TOTP does not protect against phishing pages that pass the code on at once.'],
  ['t', 'Explain passkeys to a colleague who knows only passwords.', 'With a password you tell the server a secret, and everyone who overhears it can repeat it. With a passkey the device creates a key pair for this one site. The private key stays in the device or its protected synchronisation, the server gets only the public key.\nAt the login the server sends a random number. The device asks for fingerprint, face or PIN, and signs the number together with the domain that the browser sees. The server checks the signature with the public key. So there is nothing to type, nothing to reuse, and stealing the user table brings nothing. A phishing page has another domain, so the browser does not offer the key at all. It is two factors in one step: possession of the device and the PIN or biometrics.'],
  ['t', 'Which checks does a server carry out in a WebAuthn login?', 'First the challenge in the client data must be the one it has just issued for this session; afterwards it is used up, so an old answer cannot be replayed. The type must be webauthn.get, and the origin must be one of my allowed addresses. In the authenticator data the hash of the rpId must match my domain.\nThen come the flags: user present, and if I demand it, user verified, that is, PIN or biometrics. The signature over authenticator data and the hash of the client data is checked with the stored public key for this credential id. Finally the counter should be greater than the stored one, unless both are 0, as with synchronised passkeys. In Spring Security http.webAuthn does all this; I configure rpId and allowed origins and store the credentials in the database.'],
  ['t', 'How do you require a second factor with Spring Security 7?', 'Each login method leaves an authority: FACTOR_PASSWORD, FACTOR_OTT, FACTOR_WEBAUTHN and so on. With @EnableMultiFactorAuthentication and a list of these authorities all rules in the application additionally demand them. If I only log in with the password, a protected page is refused, and Spring redirects to the login page with the parameter factor.type, so that the missing factor can be shown.\nAfter the second login the authorities are combined in the same session. If only some paths should need it, I use an AuthorizationManagerFactory with required factors for these rules instead of the global annotation, also with a maximum age, for example a password entry not older than five minutes. I test with a user who has only one factor. For TOTP there is no ready-made login, so I would write a provider or use an identity provider.'],
  ['t', 'What must be observed with login links by e-mail?', 'The token must be random and long, valid for a few minutes and only once. The answer on the page is the same for known and unknown addresses, but a mail goes only to existing users; Spring creates a token for any name, so my handler must check this. The sending is asynchronous, otherwise the response time reveals the difference, and there is a limit per address and per IP.\nThe link leads to a page with a button, because mail scanners open links in advance and would use up the token. The token never appears in logs or in the response. With several instances it is stored in the database, preferably hashed. After the login the session id changes. One must also be aware that this makes the mailbox the decisive factor; for administrators this is not enough.'],
  ['t', 'A user has lost the phone with the second factor. What does a good recovery look like?', 'The best preparation is at the setup: the user registers a second passkey or device and gets about ten recovery codes, which I store hashed and which are valid once. In most cases that solves the problem without the support team.\nIf nothing is left, the path must be slow and traceable. The user proves their identity, for example with a document or through the manager in a company. Then a waiting period runs, during which notifications go to all known channels, so that the real owner can object. The support team cannot simply switch off a factor, and two people approve it for important accounts. After the recovery all sessions and tokens are ended and new factors set up. I regard this path as part of the login and test it, since attackers choose it when the main door is strong.'],
  ['t', 'SMS, TOTP, push or passkey: which second factor do you recommend?', 'Passkeys or security keys first, because they are the only ones that withstand phishing: the browser checks the domain. They are also quicker than typing a code. As an alternative TOTP: free of charge, works offline, and many people know it. It can, however, be typed into a false page.\nPush confirmations are convenient, but attackers send them until somebody confirms; the display of a number that must be entered helps. SMS costs money, arrives late and can be redirected by taking over the phone number; still it is better than nothing if there is no other possibility. For customers I would offer a passkey actively and TOTP as well, for employees make passkeys compulsory, for administrators allow only hardware keys. More important than the choice is that recovery is not weaker than the factor.'],
  ['t', 'Why is a password alone no longer sufficient, even with bcrypt and a rate limit?', 'bcrypt protects the stored hashes if my database is stolen. The rate limit slows down guessing. Neither helps if the attacker already knows the right password: because the user has reused it elsewhere, has entered it on a phishing page, or has malware on the computer.\nIn credential stuffing each account gets one attempt from a different IP address with the correct password; that looks like a normal login. Checking against lists of leaked passwords when setting one reduces the risk, as does noticing new devices. But only a second proof of another kind stops it, and only passkeys stop phishing as well. That is why I plan the second factor from the start, at least for administrators and for sensitive actions, instead of adding it after the first incident.'],
  ['t', 'What is step-up authentication and how would you implement it?', 'Instead of demanding two factors for every visit, the application demands a stronger or fresher proof only where it matters: payment, change of e-mail address or password, export of data, granting of rights. Reading remains convenient.\nIn Spring Security 7 the factors are authorities with a time of issue. For the path /pay/** I define a rule that demands the factor and a maximum age of five minutes. If it is missing or too old, the user is redirected to the login with the reason, and afterwards returned to the saved request. With an external identity provider I send max_age or acr_values in the authorization request and check auth_time and acr in the ID token. What is important is that the check takes place on the server for the action itself, not only when the page is displayed.'],
  ['t', 'How do you introduce MFA in an application with 100,000 existing users?', 'Gradually. First I build it completely including recovery, and activate it for my own team and the administrators, where it is compulsory. Then I offer it to all, after the login, with one sentence about the benefit and the button “Later”. I suggest passkeys on devices that support them, and TOTP otherwise.\nI measure: how many set it up, how many abort, how many contact support. With this knowledge I improve texts and the recovery path. Next, it becomes compulsory for risky accounts or actions, with notice and a date. Existing sessions remain valid until then. Technically I need a table for factors per user, several per person, notifications for each change, and an audit log. A switch for the feature lets me react if something goes wrong. The support team is trained beforehand, as it will be the target of attackers.'],
  ['c', 'Checking TOTP', 'Write class `TotpCheck` with constructor `TotpCheck(LongFunction<String> codeOfStep, int maxFailures)` and `String check(String input, long seconds)`. The step is `seconds / 30`; the steps `now - 1`, `now` and `now + 1` are accepted. Results: `"blocked"` if there have already been `maxFailures` failures in a row, `"ok"`, `"used"` (the code matches, but its step is not greater than the last one accepted; does not count as a failure), otherwise `"wrong"` (counts). `"ok"` resets the failures. Spaces in the input are ignored, `null` is `"wrong"`.', `import java.util.function.*;
class TotpCheck {
  private final LongFunction<String> code;
  TotpCheck(LongFunction<String> codeOfStep, int maxFailures) { code = codeOfStep; }
  String check(String input, long seconds) { return input.equals(code.apply(seconds / 30)) ? "ok" : "wrong"; }
}`,
  `java.util.function.LongFunction<String> f = s -> String.format("%06d", s * 7919 % 1_000_000);
TotpCheck c = new TotpCheck(f, 3);
checkEq("ok", c.check(f.apply(100), 3000), "current step"); checkEq("used", c.check(f.apply(100), 3029), "again"); checkEq("used", c.check(f.apply(99), 3000), "older step after a newer one");
checkEq("ok", c.check(f.apply(102), 3030), "phone is fast"); checkEq("wrong", c.check(f.apply(104), 3060), "two steps ahead"); checkEq("wrong", c.check(null, 3060), "null");
String g = f.apply(103); checkEq("ok", c.check(g.substring(0, 3) + " " + g.substring(3) + " ", 3120), "spaces, phone is slow; resets the failures");
for (int i = 0; i < 3; i++) checkEq("wrong", c.check("x", 6000), "failure " + (i + 1));
checkEq("blocked", c.check(f.apply(200), 6000), "right code, but blocked");
TotpCheck d = new TotpCheck(f, 1); d.check(f.apply(10), 300); d.check(f.apply(10), 300); checkEq("ok", d.check(f.apply(11), 330), "used does not count as a failure");`,
  `import java.util.function.*;
class TotpCheck {
  private final LongFunction<String> code; private final int max;
  private long last = Long.MIN_VALUE; private int failures;
  TotpCheck(LongFunction<String> codeOfStep, int maxFailures) { code = codeOfStep; max = maxFailures; }
  String check(String input, long seconds) {
    if (failures >= max) return "blocked";
    long now = seconds / 30;
    boolean used = false;
    if (input != null) {
      String in = input.replace(" ", "");
      for (long s = now - 1; s <= now + 1; s++)
        if (code.apply(s).equals(in)) {
          if (s <= last) { used = true; continue; }
          last = s; failures = 0;
          return "ok";
        }
    }
    if (used) return "used";
    failures++;
    return "wrong";
  }
}`],
  ['c', 'Recovery codes', 'Write class `RecoveryCodes` with constructor `RecoveryCodes(IntSupplier random)`, `List<String> create(int n)` and `boolean use(String input)`. A code consists of 8 characters from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (32 characters; index = `random.getAsInt() & 31`), displayed as `XXXX-XXXX`. All codes of one call are different; a duplicate is generated again. `create` makes all old codes invalid. `use` ignores upper and lower case, spaces and hyphens; each code is valid once; `null` gives `false`. Only SHA-256 hashes may be stored: `Collection<String> stored()` returns them (hex, of the 8 characters without hyphen).', `import java.util.*;
import java.util.function.*;
class RecoveryCodes {
  private final List<String> codes = new ArrayList<>();
  RecoveryCodes(IntSupplier random) { }
  List<String> create(int n) { for (int i = 0; i < n; i++) codes.add("AAAA-AAA" + i); return codes; }
  boolean use(String input) { return codes.contains(input); }
  Collection<String> stored() { return codes; }
}`,
  `int[] seq = {0}; int[] fixed = {0,1,2,3,4,5,6,7, 0,1,2,3,4,5,6,7, 24,25,26,27,28,29,30,31};
RecoveryCodes r = new RecoveryCodes(() -> fixed[seq[0]++ % fixed.length] + 64);
List<String> l = r.create(2); checkEq("[ABCD-EFGH, 2345-6789]", l.toString(), "format, duplicate generated again");
check(r.stored().size() == 2 && r.stored().stream().allMatch(s -> s.matches("[0-9a-f]{64}")), "only hashes are stored");
check(r.stored().contains("9ac2197d9258257b1ae8463e4214e4cd0a578bc1517f2415928b91be4283fc48"), "SHA-256 of ABCDEFGH");
check(r.use(" abcd efgh "), "written differently"); check(!r.use("ABCD-EFGH"), "valid once"); check(!r.use(null), "null"); check(!r.use("ZZZZ-ZZZZ"), "wrong");
checkEq(1, r.stored().size(), "one is left");
Random rnd = new Random(1); RecoveryCodes q = new RecoveryCodes(rnd::nextInt); List<String> a = q.create(10); q.create(10);
check(!q.use(a.get(0)), "old codes are invalid"); checkEq(10, q.stored().size(), "ten new ones"); checkEq(10, new HashSet<>(a).size(), "returned list is independent");`,
  `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import java.util.function.*;
class RecoveryCodes {
  private static final String ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  private final IntSupplier random; private final Set<String> hashes = new HashSet<>();
  RecoveryCodes(IntSupplier random) { this.random = random; }
  List<String> create(int n) {
    hashes.clear();
    List<String> out = new ArrayList<>();
    while (out.size() < n) {
      StringBuilder b = new StringBuilder();
      for (int i = 0; i < 8; i++) b.append(ABC.charAt(random.getAsInt() & 31));
      if (hashes.add(hash(b.toString()))) out.add(b.insert(4, '-').toString());
    }
    return out;
  }
  boolean use(String input) { return input != null && hashes.remove(hash(input.replaceAll("[\\\\s-]", "").toUpperCase(Locale.ROOT))); }
  Collection<String> stored() { return Set.copyOf(hashes); }
  private static String hash(String s) {
    try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8))); }
    catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }
}`],
  ['c', 'Which factor is missing?', 'Write class `StepUp` with inner record `record Need(String factor, long maxAge)` (`maxAge` in seconds, `-1` = any age), `void rule(String prefix, Need... needs)` and `String decide(String path, Map<String, Long> factors, long now)`; `factors` contains factor → time of the login. The rule with the **longest** matching prefix applies; without a rule: `"denied"`. If all needs are met: `"ok"`, otherwise for the first unmet need `"<factor>:missing"` or `"<factor>:expired"` (expired as soon as `now - time > maxAge`). A prefix matches only whole path parts: `/pay` applies to `/pay` and `/pay/1`, not to `/payments`. The prefix `/` matches everything.', `import java.util.*;
class StepUp {
  record Need(String factor, long maxAge) { }
  private final Map<String, Need[]> rules = new LinkedHashMap<>();
  void rule(String prefix, Need... needs) { rules.put(prefix, needs); }
  String decide(String path, Map<String, Long> factors, long now) {
    for (var e : rules.entrySet())
      if (path.startsWith(e.getKey())) { for (Need n : e.getValue()) if (!factors.containsKey(n.factor())) return n.factor() + ":missing"; return "ok"; }
    return "ok";
  }
}`,
  `StepUp s = new StepUp();
checkEq("denied", s.decide("/x", Map.of(), 0), "without a rule closed");
s.rule("/", new StepUp.Need("password", -1)); s.rule("/pay", new StepUp.Need("password", -1), new StepUp.Need("ott", 300)); s.rule("/pay/help");
checkEq("password:missing", s.decide("/news", Map.of(), 0), "nothing"); checkEq("ok", s.decide("/news", Map.of("password", 0L), 99999), "any age");
checkEq("ott:missing", s.decide("/pay", Map.of("password", 0L), 10), "second factor missing"); checkEq("ok", s.decide("/pay/1", Map.of("password", 0L, "ott", 100L), 400), "exactly 300 s");
checkEq("ott:expired", s.decide("/pay/1", Map.of("password", 0L, "ott", 100L), 401), "too old"); checkEq("password:missing", s.decide("/pay", Map.of(), 0), "first need first");
checkEq("ok", s.decide("/payments", Map.of("password", 0L), 10), "only whole path parts"); checkEq("ok", s.decide("/pay/help", Map.of(), 0), "longest prefix, no needs");`,
  `import java.util.*;
class StepUp {
  record Need(String factor, long maxAge) { }
  private final Map<String, Need[]> rules = new HashMap<>();
  void rule(String prefix, Need... needs) { rules.put(prefix, needs); }
  String decide(String path, Map<String, Long> factors, long now) {
    String best = rules.keySet().stream().filter(p -> matches(p, path)).max(Comparator.comparingInt(String::length)).orElse(null);
    if (best == null) return "denied";
    for (Need n : rules.get(best)) {
      Long at = factors.get(n.factor());
      if (at == null) return n.factor() + ":missing";
      if (n.maxAge() >= 0 && now - at > n.maxAge()) return n.factor() + ":expired";
    }
    return "ok";
  }
  private static boolean matches(String prefix, String path) { return prefix.equals("/") || path.equals(prefix) || path.startsWith(prefix + "/"); }
}`],
],
'security-testing': [
  ['m', 'Which tests are most often missing for security rules?', ['Tests that the wrong user is refused', 'Tests that the right user gets in', 'Tests for the design', 'Tests of the JDK'], 0, 'If something is open too far, nobody complains.'],
  ['m', 'What does `@WithMockUser` do?', ['It creates a user in the database', 'It calls the login page', 'It fills the SecurityContext with a test user before the test', 'It switches security off'], 2, 'Password and UserDetailsService are not involved.'],
  ['m', 'Which user does `@WithMockUser` create without further details?', ['`admin` with `ROLE_ADMIN`', '`user` with `ROLE_USER`', '`anonymous` without a role', 'The user from application.yaml'], 1, 'The password is `password`.'],
  ['m', '`@WithMockUser(authorities = "STAFF")` fails with `hasRole("STAFF")`. Why?', ['The role does not exist', 'authorities is outdated', 'CSRF is missing', 'hasRole looks for `ROLE_STAFF`, authorities adds no prefix'], 3, 'Use roles = "STAFF".'],
  ['m', 'A `POST` in the test delivers 403 although the role is right. First suspicion?', ['`.with(csrf())` is missing', 'The port is wrong', 'The controller is missing', 'The password has expired'], 0, 'The CSRF filter stands before the authorization.'],
  ['m', 'Why does `csrf()` also belong in tests that expect 403?', ['Because otherwise 401 comes', 'Because of the encoding', 'Otherwise the 403 may come from the CSRF filter, not from the rule', 'It is not needed there'], 2, 'The test would be green for the wrong reason.'],
  ['m', 'What does the post-processor `jwt()` skip?', ['The authorization rules', 'The JwtDecoder, that is, signature, expiry, issuer and audience', 'The controller', 'The filter chain'], 1, 'A finished token object is put into the context.'],
  ['m', 'Which authority does `.with(jwt())` give without further details?', ['`ROLE_USER`', '`SCOPE_openid`', 'None', '`SCOPE_read`'], 3, 'The subject is `user`.'],
  ['m', 'Your resource server uses its own role converter. What must be observed with `jwt()`?', ['It is not used automatically; hand over the authorities', 'Nothing', 'The test needs a Keycloak', 'jwt() is forbidden then'], 0, 'Otherwise the test checks something else than production.'],
  ['m', 'How do you test an `@PreAuthorize` method without HTTP?', ['With `new`', 'Not at all', 'Call the bean from the context, with a test user', 'With a mock of the class'], 2, 'Only the proxy carries out the check.'],
  ['m', 'Why does `new Prices().change(5)` always succeed?', ['The test has all rights', 'There is no Spring proxy that evaluates the annotation', '5 is allowed', 'Annotations are ignored in tests'], 1, 'The same goes for mocks.'],
  ['m', 'What is an own annotation with `@WithSecurityContext` for?', ['For faster tests', 'For real passwords', 'For CORS', 'If the application uses its own principal class, for example with a tenant'], 3, 'A factory builds the SecurityContext.'],
  ['m', 'What is an access matrix?', ['A table path × role → expected status that is checked completely', 'A diagram of the classes', 'A list of users', 'A type of token'], 0, 'It finds rules that were swapped or forgotten.'],
  ['m', 'Why must the expectations of the matrix be written by hand?', ['It is faster', 'JUnit demands it', 'Derived from the configuration they would contain the same errors', 'Because of the formatting'], 2, 'A test needs an independent source.'],
  ['m', 'How do you find new endpoints for which nobody has thought of a rule?', ['With a longer timeout', 'With a test that loops over all handler methods and compares them with the matrix', 'By reading the log', 'With @WithMockUser'], 1, 'RequestMappingHandlerMapping knows them all.'],
  ['m', 'Which test finds IDOR?', ['A test without a user', 'A test with an administrator', 'A load test', 'One user creates something, a second one requests it and must get 404'], 3, 'Scanners hardly recognise such errors.'],
  ['m', 'What status does an API return for a call without login?', ['401', '403', '404', '302 always'], 0, 'With a form login the browser gets a redirect instead.'],
  ['m', 'What does a stub `JwtDecoder` in the test achieve?', ['It checks signatures', 'It replaces the rules', 'The real chain with header, converter and entry point runs without an identity provider', 'It creates users'], 2, 'So you also test that your converter is wired in.'],
  ['m', 'When do you use `@WithUserDetails("ana")`?', ['If there is no user', 'If the real UserDetailsService should load the user', 'For OAuth 2 only', 'For anonymous calls'], 1, 'Unlike with @WithMockUser the user must exist.'],
  ['m', 'What can MockMvc **not** check?', ['Status codes', 'Roles', 'CSRF', 'The behaviour of a real browser with CORS and cookies'], 3, 'For that you need a real server and a browser test.'],
  ['o', `package shop;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated()).httpBasic(Customizer.withDefaults()).build();
  }
}
@RestController
class Books {
  @GetMapping("/books") String list() { return "books"; }
  @PostMapping("/books") String add() { return "added"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      System.out.print(mvc.perform(get("/books")).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/books").with(user("eve"))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/books").with(httpBasic("ana", "no"))).andReturn().getResponse().getStatus() + " ");
    }
  }
}`, ['401 200 401', '401 401 401', '403 200 401', '401 200 200'], 0, 'user("eve") need not exist; a wrong real password is refused.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `package shop;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().hasRole("STAFF")).httpBasic(Customizer.withDefaults()).build();
  }
}
@RestController
class Books {
  @GetMapping("/books") String list() { return "books"; }
  @PostMapping("/books") String add() { return "added"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      System.out.print(mvc.perform(post("/books").with(user("a").roles("STAFF"))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(post("/books").with(user("a").roles("STAFF")).with(csrf())).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(post("/books").with(user("a").roles("USER")).with(csrf())).andReturn().getResponse().getStatus() + " ");
    }
  }
}`, ['200 200 403', '403 200 200', '403 200 403', '401 200 403'], 2, 'The first 403 comes from the CSRF filter, the last from the rule.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `package shop;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.requestMatchers("/books").hasRole("STAFF").anyRequest().denyAll()).httpBasic(Customizer.withDefaults()).build();
  }
}
@RestController
class Books {
  @GetMapping("/books") String list() { return "books"; }
  @PostMapping("/books") String add() { return "added"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      System.out.print(mvc.perform(get("/books").with(user("a").roles("STAFF"))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/boks").with(user("a").roles("STAFF"))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/boks")).andReturn().getResponse().getStatus() + " ");
    }
  }
}`, ['200 404 404', '200 403 401', '200 403 403', '200 404 401'], 1, 'A typo in the path is refused by denyAll, so “not 200” would be a deceptive expectation.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `package shop;

import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;

@SpringBootApplication
class App {
  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a.anyRequest().hasAuthority("STAFF")).httpBasic(Customizer.withDefaults()).build();
  }
}
@RestController
class Books {
  @GetMapping("/books") String list() { return "books"; }
  @PostMapping("/books") String add() { return "added"; }
}

public class Main {
  public static void main(String[] args) throws Exception {
    try (var ctx = new SpringApplicationBuilder(App.class).properties("server.port=0", "spring.security.user.name=ana", "spring.security.user.password=pw").run()) {
      var mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) ctx).apply(springSecurity()).build();
      System.out.print(mvc.perform(get("/books").with(user("a").roles("STAFF"))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/books").with(user("a").authorities(new SimpleGrantedAuthority("STAFF")))).andReturn().getResponse().getStatus() + " ");
      System.out.print(mvc.perform(get("/books").with(anonymous())).andReturn().getResponse().getStatus() + " ");
    }
  }
}`, ['200 200 401', '403 403 401', '200 403 403', '403 200 401'], 3, 'hasAuthority looks for exactly STAFF, without a prefix.', {lib: 'Spring Security 7.2 (Spring Boot 4.2)'}],
  ['o', `import org.springframework.security.test.context.support.*;
import org.springframework.security.core.context.SecurityContext;

public class Main {
  @WithMockUser static void sample() { }

  public static void main(String[] args) throws Exception {
    var a = Main.class.getDeclaredMethod("sample").getAnnotation(WithMockUser.class);
    System.out.println(a.username().isEmpty() + " " + a.value() + " " + a.roles()[0] + " " + a.password());
  }
}`, ['true user USER password', 'false user ROLE_USER password', 'true admin USER password', 'false null USER null'], 0, 'The name comes from value unless username is set.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;
import org.springframework.security.test.context.TestSecurityContextHolder;
import org.springframework.security.core.context.*;
import org.springframework.security.authentication.TestingAuthenticationToken;

public class Main {
  public static void main(String[] args) throws Exception {
    TestSecurityContextHolder.setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
    String here = SecurityContextHolder.getContext().getAuthentication().getName();
    String[] other = {"?"};
    Thread t = new Thread(() -> other[0] = "" + SecurityContextHolder.getContext().getAuthentication());
    t.start(); t.join();
    System.out.println(here + " " + other[0]);
    TestSecurityContextHolder.clearContext();
  }
}`, ['ana ana', 'null ana', 'ana null', 'ana ?'], 2, 'The test user is tied to the test thread; code in other threads does not see it.', {lib: 'Spring Security 7.2'}],
  ['o', `import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.context.annotation.*;

class Prices { @PreAuthorize("hasRole('ADMIN')") public String change() { return "changed"; } }

@Configuration @EnableMethodSecurity
class Config { @Bean Prices prices() { return new Prices(); } }

public class Main {
  public static void main(String[] args) throws Exception {
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken("ana", null, "ROLE_USER"));
    try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
      System.out.print(new Prices().change() + " ");
      try { System.out.println(ctx.getBean(Prices.class).change()); } catch (AccessDeniedException e) { System.out.println("denied"); }
    }
  }
}`, ['denied denied', 'changed denied', 'changed changed', 'denied changed'], 1, 'Only the bean has a proxy that evaluates the annotation.', {lib: 'Spring Security 7.2'}],
  ['o', `import java.util.*;

public class Main {
  static int status(String role, List<String> allowed) { return role == null ? 401 : allowed.contains(role) ? 200 : 403; }

  public static void main(String[] args) {
    int[] expected = {401, 403, 200};
    String[] roles = {null, "USER", "STAFF"};
    int wrong = 0;
    for (int i = 0; i < 3; i++) if (status(roles[i], List.of("USER", "STAFF")) != expected[i]) wrong++;
    System.out.println(wrong);
  }
}`, ['0', '2', '3', '1'], 3, 'Only the row of USER reveals that the rule is too generous.'],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) {
    Set<String> endpoints = new TreeSet<>(List.of("GET /books", "POST /refunds", "DELETE /books/{id}"));
    Set<String> matrix = Set.of("GET /books", "DELETE /books/{id}", "GET /old");
    Set<String> undecided = new TreeSet<>(endpoints); undecided.removeAll(matrix);
    Set<String> outdated = new TreeSet<>(matrix); outdated.removeAll(endpoints);
    System.out.println(undecided + " " + outdated);
  }
}`, ['[POST /refunds] [GET /old]', '[GET /old] [POST /refunds]', '[] [GET /old]', '[POST /refunds] []'], 0, 'Both differences are useful: missing decisions and rows without an endpoint.'],
  ['o', `import java.util.*;

public class Main {
  record Order(int id, String owner) { }
  static final List<Order> DB = List.of(new Order(7, "ana"));
  static int careless(int id, String user) { return DB.stream().anyMatch(o -> o.id() == id) ? 200 : 404; }
  static int careful(int id, String user) { return DB.stream().anyMatch(o -> o.id() == id && o.owner().equals(user)) ? 200 : 404; }

  public static void main(String[] args) {
    System.out.println(careless(7, "ana") + " " + careful(7, "ana") + " " + careless(7, "bob") + " " + careful(7, "bob"));
  }
}`, ['200 200 404 404', '200 404 200 404', '200 200 200 404', '200 200 200 403'], 2, 'A test only with Ana would not notice the difference.'],
  ['o', `import java.util.*;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Jwt jwt = Jwt.withTokenValue("t").header("alg", "none").subject("ana").claim("scope", "orders:read orders:write").build();
    var auth = new JwtAuthenticationConverter().convert(jwt);
    var names = new TreeSet<String>();
    auth.getAuthorities().forEach(a -> names.add(a.getAuthority()));
    names.removeIf(n -> n.startsWith("FACTOR_"));
    System.out.println(auth.getName() + " " + names);
  }
}`, ['user [SCOPE_read]', 'ana [SCOPE_orders:read, SCOPE_orders:write]', 'ana [orders:read, orders:write]', 'ana []'], 1, 'A Jwt can be built by hand; for the test of a converter nothing more is needed.', {lib: 'Spring Security 7.2 with OAuth2 (Nimbus JOSE)'}],
  ['o', `import java.util.*;

public class Main {
  public static void main(String[] args) throws Exception {
    String matrix = """
        GET /books 200 200
        POST /books 401 403
        """;
    int cells = 0; StringBuilder s = new StringBuilder();
    for (String line : matrix.lines().toList()) {
      String[] c = line.trim().split(" ");
      cells += c.length - 2;
      s.append(c[0]).append(c[c.length - 1]).append(' ');
    }
    System.out.println(s + "" + cells);
  }
}`, ['GET200 POST401 4', 'GET200 POST403 8', 'GET/books POST/books 2', 'GET200 POST403 4'], 3, 'A text block is sufficient for a matrix that people outside the team can read too.'],
  ['t', 'How do you test the security rules of a Spring application?', 'I start with an access matrix: each path with its method, each role including “not logged in”, and the expected status, written by hand from the requirements. A parameterised test sends all combinations through MockMvc with the real filter chain. So the refusals 401 and 403 are checked, not only the permissions.\nIn addition a test loops over all registered endpoints and fails if one is missing in the matrix. Methods with @PreAuthorize I call directly on the bean, once allowed and once denied. For user data there are tests with two users, where the second gets 404. A few real logins check password, lock and tokens including expired ones and a wrong audience. All changing requests carry csrf(), and one test shows that without it 403 comes.'],
  ['t', 'What is the difference between @WithMockUser, @WithUserDetails and httpBasic() in tests?', '@WithMockUser puts an invented user with the given roles into the SecurityContext. It need not exist and no password is checked. It is fast and suited to authorization rules on URLs and methods.\n@WithUserDetails loads the user by name through the real UserDetailsService. So the principal is my own class with all its fields, and I test the mapping of roles as well; the user must exist in the test data. httpBasic() or formLogin() send real credentials through the filter chain: here the AuthenticationManager, password encoder, and account state are involved. I use many tests of the first kind, a few of the second if my code needs its own principal, and a handful of the third for the login itself. For JWT APIs the counterpart is jwt() versus a really signed token.'],
  ['t', 'Your POST test always returns 403, although the user has the right role. What do you check?', 'First the CSRF token. The CsrfFilter comes before the AuthorizationFilter and refuses every POST, PUT, PATCH and DELETE without one. With .with(csrf()) the test sends a valid token. If the application is a stateless API with bearer tokens, CSRF protection may be switched off in the configuration, but not just for the sake of the test.\nThen the prefix: @WithMockUser(authorities = "STAFF") does not fulfil hasRole("STAFF"), which needs ROLE_STAFF. Next, whether my SecurityFilterChain is loaded at all: with @WebMvcTest and a separate configuration the default could apply. After that the order of the rules, since the first matching one wins, and method security in the service. To see it, I set the log level of org.springframework.security to TRACE, which shows the responsible filter.'],
  ['t', 'What does the jwt() post-processor test, and what does it not test?', 'It places a JwtAuthenticationToken directly in the context. The authorization rules, method security and the controller therefore run for real, and I can set claims and authorities as I like. It is ideal for many quick tests: which scope may do what.\nIt does not test the path there. The Authorization header, the JwtDecoder, signature, expiry, issuer and audience are skipped. My own JwtAuthenticationConverter is not used either; authorities come from the scope claim unless I state them. So all tests can be green although the audience check is missing in production. I therefore add a few tests with a key of my own: the test decoder uses its public key and the production validators, and I present valid, expired and wrongly addressed tokens. The converter gets a unit test of its own with a Jwt built by hand.'],
  ['t', 'Why are tests of refusals more important than tests of permissions?', 'If a permission is missing, a user reports it the same day: a button does not work. If a rule is too generous, everything works, for everyone, and nobody reports it. The error remains until an attacker or an auditor finds it.\nChanges to a security configuration are also dangerous in a special way, because the order counts: moving a line changes other paths. A test for the permission stays green, since the right user still gets in. Only the test with the wrong role notices it. So per rule I write at least: without a login 401, with an insufficient role 403, with the right one 200. The green third test also proves that the first two fail because of the rule and not because of a wrong path or a missing CSRF token.'],
  ['t', 'How do you test that a user cannot see other users’ data?', 'I need two users in the same test. Ana creates an order through the API, and I keep its id. Then Bob, with exactly the same role, requests this order, changes it and deletes it. I expect 404 each time, and check afterwards that the order is unchanged. In lists I check that Bob’s result does not contain Ana’s order, also with search filters and in exports.\nThe same role is important, because with a different one the role rule could refuse and I would not notice the missing owner check. With tenants I do the same with users of two tenants. Since such tests are similar for each resource, I write a base class or a parameterised test with the paths. Automatic scanners hardly find these errors, because they do not know who owns what. In the code the owner condition belongs in the query.'],
  ['t', 'How do you write your own test annotation for a custom user class?', 'My application uses a principal ShopUser with name and tenant. With @WithMockUser the principal would be Spring’s User class, and @AuthenticationPrincipal ShopUser would be null or fail. So I define an annotation, for example @WithShopUser, with the attributes name, tenant and roles with default values. It carries @WithSecurityContext(factory = ShopUserFactory.class) and has runtime retention.\nThe factory implements WithSecurityContextFactory for the annotation. It creates an empty context, builds a ShopUser from the attributes and sets an authenticated token with authorities. Spring calls it before each test method. After that @WithShopUser(tenant = "other") is written above the test, and it reads like the requirement. If the user class changes, only the factory must be adapted. For single requests in the same test I can offer the same as a RequestPostProcessor.'],
  ['t', 'A colleague suggests switching off security in tests to make them simpler. What do you answer?', 'I understand the wish: 403 errors in tests are annoying. But then we test an application that does not exist. Rules, CSRF, CORS and the order of filters would never run, and just there errors are expensive and invisible. In addition a switch that turns security off is a risk itself, because it can also be active in the wrong environment.\nThe effort is small: @WithMockUser on the class gives all tests a user, and a customised MockMvc builder adds csrf() to each request by default. For tests of pure business logic no web layer is needed anyway, so security plays no role there. I would show the colleague these two lines and the access matrix, which takes over the security tests at one place. Then the other tests can concentrate on their subject, with the real chain in the background.'],
  ['t', 'What do you check in security beyond unit and integration tests?', 'Dependencies: a scanner such as Dependency-Check, Trivy or Dependabot reports known vulnerabilities in the pipeline and daily, as new ones become known without a change of code. Static analysis such as Semgrep, CodeQL or SpotBugs with Find Security Bugs finds concatenated SQL and weak cryptography. A secret scanner checks commits.\nDynamic tests, for example ZAP against a test environment, find missing headers, open endpoints and simple injections. Before larger releases people who know what they are doing carry out a penetration test, since logic errors such as skipping the payment step are found only by thinking. In addition there are reviews with a checklist, a short threat model for new features, and monitoring in production. The tools complement tests; they do not know my rules about who may do what.'],
  ['t', 'What are the pitfalls of @WebMvcTest with Spring Security?', '@WebMvcTest starts only the web layer: controllers, advice, filters, and beans of the type SecurityFilterChain. If my security configuration needs further beans, such as a user service or a JwtDecoder, the context does not start until I import or replace them. If the configuration class is not found, Boot’s default applies: everything needs a login, with CSRF. Then tests are green or red because of rules that do not exist in production.\nMethod security in the service is not checked, because services are replaced by mocks, and a mock has no @PreAuthorize. So I use @WebMvcTest for the mapping of requests, validation and JSON, with explicit import of the security configuration. The rules themselves I test with @SpringBootTest and @AutoConfigureMockMvc. The context is started once and cached, so hundreds of cells of the matrix take only seconds.'],
  ['c', 'An access matrix', 'Write class `Matrix` with constructor `Matrix(String table)` and `List<String> check(Caller caller)`, where `interface Caller { int status(String method, String path, String role); }` is an inner interface. The first line is the header: `METHOD PATH` followed by roles, `-` means not logged in (`null` is passed). Then one line per path with one status per role. Columns are separated by any number of spaces; empty lines and lines beginning with `#` are skipped. For each deviation, in the order of the table: `METHOD PATH as ROLE: expected E, got G` (`-` for not logged in). A line with a wrong number of columns → `IllegalArgumentException` in the constructor.', `import java.util.*;
class Matrix {
  interface Caller { int status(String method, String path, String role); }
  private final String[] lines;
  Matrix(String table) { lines = table.split("\\\\n"); }
  List<String> check(Caller caller) { return List.of(); }
}`,
  `Matrix m = new Matrix("""
    METHOD PATH        -    USER  ADMIN

    # books
    GET    /books      200  200   200
      DELETE /books/1  401  403   200
    """);
Matrix.Caller good = (me, p, r) -> me.equals("GET") ? 200 : r == null ? 401 : r.equals("ADMIN") ? 200 : 403;
checkEq("[]", m.check(good).toString(), "all right");
checkEq("[DELETE /books/1 as USER: expected 403, got 200]", m.check((me, p, r) -> me.equals("GET") || r != null ? 200 : 401).toString(), "too generous");
checkEq("[GET /books as -: expected 200, got 401, DELETE /books/1 as USER: expected 403, got 401, DELETE /books/1 as ADMIN: expected 200, got 401]", m.check((me, p, r) -> r == null ? 401 : me.equals("GET") ? 200 : 401).toString(), "order and dash");
int[] n = {0}; m.check((a, b, c) -> { n[0]++; return 0; }); checkEq(6, n[0], "each cell once");
for (String bad : List.of("METHOD PATH -\\nGET /a", "METHOD PATH -\\nGET /a 200 200")) { boolean e = false; try { new Matrix(bad); } catch (IllegalArgumentException x) { e = true; } check(e, "wrong number of columns"); }`,
  `import java.util.*;
class Matrix {
  interface Caller { int status(String method, String path, String role); }
  private String[] header;
  private final List<String[]> rows = new ArrayList<>();
  Matrix(String table) {
    for (String line : table.lines().map(String::trim).toList()) {
      if (line.isEmpty() || line.startsWith("#")) continue;
      String[] c = line.split("\\\\s+");
      if (header == null) { header = c; continue; }
      if (c.length != header.length) throw new IllegalArgumentException("columns: " + line);
      rows.add(c);
    }
  }
  List<String> check(Caller caller) {
    List<String> out = new ArrayList<>();
    for (String[] c : rows)
      for (int i = 2; i < c.length; i++) {
        int got = caller.status(c[0], c[1], header[i].equals("-") ? null : header[i]), want = Integer.parseInt(c[i]);
        if (got != want) out.add(c[0] + " " + c[1] + " as " + header[i] + ": expected " + want + ", got " + got);
      }
    return out;
  }
}`],
  ['c', 'Finding undecided endpoints', 'Write class `Coverage` with `static List<String> undecided(Collection<String> endpoints, Collection<String> rules)`. Both contain entries such as `GET /books/{id}`; in rules the method can be `*`, `{name}` or `*` stand for exactly one path part and `**` at the end for any number of parts (also none). Return the endpoints covered by **no** rule, sorted. Names of path variables do not matter: `GET /books/{id}` is covered by `GET /books/{x}`. A fixed part in the rule does not cover a variable in the endpoint: `GET /books/new` does not cover `GET /books/{id}`.', `import java.util.*;
class Coverage {
  static List<String> undecided(Collection<String> endpoints, Collection<String> rules) {
    List<String> out = new ArrayList<>(endpoints);
    out.removeAll(rules);
    return out;
  }
}`,
  `checkEq("[POST /refunds]", Coverage.undecided(List.of("POST /refunds", "GET /books"), List.of("GET /books")).toString(), "simple");
checkEq("[]", Coverage.undecided(List.of("GET /books/{id}"), List.of("GET /books/{x}")).toString(), "name does not matter");
checkEq("[GET /books/{id}]", Coverage.undecided(List.of("GET /books/{id}"), List.of("GET /books/new")).toString(), "fixed part does not cover a variable");
checkEq("[]", Coverage.undecided(List.of("GET /books/new"), List.of("GET /books/*")).toString(), "variable covers a fixed part");
checkEq("[GET /adminx, PUT /a/b]", Coverage.undecided(List.of("PUT /a/b", "GET /admin", "DELETE /admin/x/y", "GET /adminx"), List.of("* /admin/**", "PUT /a", "PUT /a/b/c")).toString(), "** and method *");
checkEq("[DELETE /books]", Coverage.undecided(List.of("DELETE /books", "GET /books"), List.of("GET /**")).toString(), "method counts");
checkEq("[]", Coverage.undecided(List.of(), List.of()).toString(), "empty");`,
  `import java.util.*;
class Coverage {
  static List<String> undecided(Collection<String> endpoints, Collection<String> rules) {
    return endpoints.stream().filter(e -> rules.stream().noneMatch(r -> covers(r, e))).sorted().toList();
  }
  private static boolean covers(String rule, String endpoint) {
    String[] r = rule.split(" ", 2), e = endpoint.split(" ", 2);
    if (!r[0].equals("*") && !r[0].equals(e[0])) return false;
    String[] a = r[1].substring(1).split("/"), b = e[1].substring(1).split("/");
    for (int i = 0; i < a.length; i++) {
      if (a[i].equals("**") && i == a.length - 1) return true;
      if (i >= b.length) return false;
      boolean any = a[i].equals("*") || a[i].startsWith("{");
      if (!any && !a[i].equals(b[i])) return false;
    }
    return a.length == b.length;
  }
}`],
  ['c', 'Testing the tests: mutations of the rules', 'Write class `Mutants` with inner record `record Rule(String prefix, Set<String> roles)` and two methods. `static boolean allowed(List<Rule> rules, String path, String role)`: the first rule whose prefix the path begins with decides, no rule → `false`. `static List<String> survivors(List<Rule> rules, List<String[]> tests)`: a test is `{path, role, "true"/"false"}`. For each rule two variants are created: `"drop i"` (rule `i` left out) and, if `i + 1` exists, `"swap i"` (exchanged with the next one). Return the variants for which **all** tests remain right, in the order `drop 0, swap 0, drop 1 …`. If the tests are not right for the original rules: `IllegalArgumentException`.', `import java.util.*;
class Mutants {
  record Rule(String prefix, Set<String> roles) { }
  static boolean allowed(List<Rule> rules, String path, String role) { return rules.stream().anyMatch(r -> path.startsWith(r.prefix()) && r.roles().contains(role)); }
  static List<String> survivors(List<Rule> rules, List<String[]> tests) { return List.of(); }
}`,
  `var rules = List.of(new Mutants.Rule("/admin/help", Set.of("USER", "ADMIN")), new Mutants.Rule("/admin", Set.of("ADMIN")), new Mutants.Rule("/", Set.of("USER", "ADMIN")));
check(Mutants.allowed(rules, "/admin/help", "USER"), "first rule"); check(!Mutants.allowed(rules, "/admin/x", "USER"), "first match decides"); check(!Mutants.allowed(List.of(), "/", "USER"), "closed");
String[] a = {"/admin/x", "ADMIN", "true"}, b = {"/admin/x", "USER", "false"}, c = {"/admin/help", "USER", "true"}, d = {"/books", "USER", "true"};
checkEq("[drop 0, swap 0, drop 1, swap 1, drop 2]", Mutants.survivors(rules, List.<String[]>of(a)).toString(), "only a permission: nothing is noticed");
checkEq("[drop 0, swap 0, drop 2]", Mutants.survivors(rules, List.of(a, b)).toString(), "with a refusal");
checkEq("[]", Mutants.survivors(rules, List.of(a, b, c, d)).toString(), "good tests");
boolean e = false; try { Mutants.survivors(rules, List.<String[]>of(new String[] {"/admin/x", "USER", "true"})); } catch (IllegalArgumentException x) { e = true; } check(e, "tests must fit the original");
checkEq(3, rules.size(), "original unchanged");`,
  `import java.util.*;
class Mutants {
  record Rule(String prefix, Set<String> roles) { }
  static boolean allowed(List<Rule> rules, String path, String role) {
    for (Rule r : rules) if (path.startsWith(r.prefix())) return r.roles().contains(role);
    return false;
  }
  private static boolean green(List<Rule> rules, List<String[]> tests) {
    return tests.stream().allMatch(t -> allowed(rules, t[0], t[1]) == Boolean.parseBoolean(t[2]));
  }
  static List<String> survivors(List<Rule> rules, List<String[]> tests) {
    if (!green(rules, tests)) throw new IllegalArgumentException("tests do not fit");
    List<String> out = new ArrayList<>();
    for (int i = 0; i < rules.size(); i++) {
      List<Rule> m = new ArrayList<>(rules); m.remove(i);
      if (green(m, tests)) out.add("drop " + i);
      if (i + 1 < rules.size()) {
        m = new ArrayList<>(rules); Collections.swap(m, i, i + 1);
        if (green(m, tests)) out.add("swap " + i);
      }
    }
    return out;
  }
}`],
],
'owasp-java': [
  ['m', 'What is in first place of the OWASP Top 10?', ['Injection', 'Weak cryptography', 'Broken Access Control', 'Outdated libraries'], 2, 'Missing checks of role and owner are the most frequent finding.'],
  ['m', 'What is IDOR?', ['Access to foreign objects by changing an id', 'A type of SQL', 'An encrypted id', 'An error in the browser'], 0, 'The application does not check whom the object belongs to.'],
  ['m', 'What is the safest place for the owner check?', ['In JavaScript', 'In the log', 'In the URL', 'In the database query itself'], 3, 'What is not loaded cannot be disclosed.'],
  ['m', 'How do you prevent SQL injection?', ['By escaping quotes yourself', 'With bound parameters', 'With HTTPS', 'With long table names'], 1, 'Statement and value are transmitted separately.'],
  ['m', 'Does JPA protect against injection automatically?', ['Yes, always', 'Only with PostgreSQL', 'No, concatenated JPQL and native queries are just as open', 'Only with Lombok'], 2, 'It protects as long as you use parameters.'],
  ['m', 'What is mass assignment?', ['The client sets fields that were not intended, because the entity is bound directly', 'Many requests at once', 'Assigning many roles', 'A batch insert'], 0, 'A record per use case contains only the permitted fields.'],
  ['m', 'Where do you defend against XSS?', ['When storing, by deleting all special characters', 'In the database', 'With a firewall', 'When displaying, by escaping suited to the place'], 3, 'The stored value stays unchanged.'],
  ['m', 'Which Thymeleaf attribute is dangerous with user input?', ['`th:text`', '`th:utext`', '`th:if`', '`th:each`'], 1, 'utext outputs HTML without escaping.'],
  ['m', 'What does `default-src \'self\'` in a CSP achieve?', ['Cookies are encrypted', 'Only administrators can load the page', 'Scripts from foreign sources and inline scripts are not executed', 'CORS is switched on'], 2, 'It is a second net in case escaping was forgotten.'],
  ['m', 'Why should the rate limit stand before the password check?', ['bcrypt is expensive and could itself be used for an overload', 'Because of CSRF', 'The password would otherwise be logged', 'Spring demands it'], 0, 'Each attempt costs around 100 ms of computing time.'],
  ['m', 'Which status and header fit an exceeded limit?', ['403 and Location', '503 and Allow', '401 and WWW-Authenticate', '429 and Retry-After'], 3, 'The client then knows when it may try again.'],
  ['m', 'What is SSRF?', ['A script in the browser', 'The server is made to call a URL chosen by the attacker', 'A slow query', 'A forged certificate'], 1, 'From there internal services and cloud metadata can be reached.'],
  ['m', 'Why is `path.toString().startsWith("/data/up")` not enough against path traversal?', ['It is too slow', 'Strings are case-sensitive', '`/data/up-secret` also begins like this, and `..` is not resolved', 'Paths are not strings in Java'], 2, 'normalize() and then Path.startsWith, which compares whole parts.'],
  ['m', 'What is an open redirect?', ['The application redirects to any address passed in a parameter', 'A redirect without TLS', 'A 301 instead of 302', 'A redirect to the login page'], 0, 'Phishing links then begin with your trusted domain.'],
  ['m', 'A password was pushed to Git. What do you do first?', ['Delete the commit', 'Make the repository private', 'Ask the colleagues', 'Replace the password at the affected system'], 3, 'It must be regarded as known; cleaning up comes later.'],
  ['m', 'What is the advantage of dynamic database credentials from Vault?', ['They are shorter', 'They are short-lived and individual for each instance', 'They need no TLS', 'The database becomes faster'], 1, 'A leaked one soon becomes worthless and can be traced.'],
  ['m', 'What is an SBOM?', ['A backup', 'A type of firewall', 'A list of all components of a build with versions', 'A test report'], 2, 'With it, the question “Are we affected?” is answered in minutes.'],
  ['m', 'Why are line breaks in logged user input dangerous?', ['An attacker can forge log lines', 'The log becomes too large', 'Log4j crashes', 'They violate the GDPR'], 0, 'Replace control characters or log as JSON.'],
  ['m', 'The authorization service is unreachable. What should the application do?', ['Allow everything', 'Allow administrators only', 'Ignore the error', 'Refuse the access'], 3, 'Fail closed: an error must not open the door.'],
  ['m', 'Why should you never read foreign data with `ObjectInputStream`?', ['It is slow', 'While reading, attackers can cause classes with side effects to be created', 'It supports no records', 'It needs a lot of memory'], 1, 'Use JSON with fixed target types instead.'],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var db = JdbcClient.create(new SingleConnectionDataSource("jdbc:h2:mem:t", true));
    db.sql("create table users (name varchar(20), role varchar(20))").update();
    db.sql("insert into users values ('ana','USER'), ('bob','ADMIN')").update();
    String name = "x' or role = 'ADMIN";
    System.out.print(db.sql("select name from users where name = '" + name + "'").query(String.class).list() + " ");
    System.out.println(db.sql("select name from users where name = ?").param(name).query(String.class).list());
  }
}`, ['[bob] []', '[] []', '[ana, bob] []', '[bob] [bob]'], 0, 'Joined, the input becomes part of the statement; bound, it is only a strange name.', {lib: 'Spring Framework 7.1 (Spring MVC, JDBC, H2)'}],
  ['o', `import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.jdbc.datasource.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var db = JdbcClient.create(new SingleConnectionDataSource("jdbc:h2:mem:t", true));
    db.sql("create table users (name varchar(20), role varchar(20))").update();
    db.sql("insert into users values ('ana','USER'), ('bob','ADMIN')").update();
    int n = db.sql("update users set role = 'ADMIN' where name = ?").param("ana' or '1'='1").update();
    int m = db.sql("update users set role = 'GUEST' where name = :n").param("n", "ana").update();
    System.out.println(n + " " + m);
  }
}`, ['2 1', '1 1', '0 1', '0 0'], 2, 'No user has the name with the quotes; named parameters protect just as well.', {lib: 'Spring Framework 7.1 (Spring MVC, JDBC, H2)'}],
  ['o', `import org.springframework.web.util.HtmlUtils;

public class Main {
  public static void main(String[] args) throws Exception {
    System.out.println(HtmlUtils.htmlEscape("<b>\\"A&B\\"</b>"));
  }
}`, ['<b>"A&B"</b>', '&lt;b&gt;"A&B"&lt;/b&gt;', 'bA&amp;Bb', '&lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;'], 3, 'Quotation marks are also escaped, so the value is safe in attributes too.', {lib: 'Spring Framework 7.1'}],
  ['o', `import java.nio.file.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Path base = Path.of("up").toAbsolutePath();
    for (String n : new String[] {"a.png", "../up2/a.png", "x/../../b", "x/../c"})
      System.out.print(base.resolve(n).normalize().startsWith(base) + " ");
  }
}`, ['true true false true', 'true false false true', 'true false true true', 'true false false false'], 1, 'up2 is another folder; a detour that remains inside is allowed.'],
  ['o', `import java.nio.file.*;

public class Main {
  public static void main(String[] args) throws Exception {
    Path base = Path.of("uploads").toAbsolutePath(), evil = base.resolveSibling("etc").resolve("passwd");
    System.out.println(base.resolve(evil.toString()).equals(evil) + " " + base.resolve("a").startsWith(base));
  }
}`, ['true true', 'false true', 'true false', 'false false'], 0, 'If the passed name is an absolute path, resolve ignores the base completely.'],
  ['o', `import java.net.*;

public class Main {
  public static void main(String[] args) throws Exception {
    URI u = URI.create("https://shop.example@evil.example/x");
    System.out.println(u.getHost() + " " + u.getUserInfo() + " " + u.toString().startsWith("https://shop.example"));
  }
}`, ['shop.example null true', 'evil.example null true', 'evil.example shop.example true', 'shop.example evil.example false'], 2, 'What stands before the @ is a user name; so never check URLs with startsWith.'],
  ['o', `import java.net.*;

public class Main {
  public static void main(String[] args) throws Exception {
    for (String ip : new String[] {"192.168.1.5", "169.254.169.254", "1.1.1.1"}) {
      var a = InetAddress.getByName(ip);
      System.out.print((a.isSiteLocalAddress() || a.isLinkLocalAddress() || a.isLoopbackAddress()) + " ");
    }
  }
}`, ['true false false', 'false true false', 'true true true', 'true true false'], 3, '169.254.169.254 is link-local, the metadata address of many clouds.'],
  ['o', `import java.time.Duration;
import io.github.bucket4j.*;

public class Main {
  public static void main(String[] args) throws Exception {
    var b = Bucket.builder().addLimit(l -> l.capacity(2).refillIntervally(2, Duration.ofHours(1))).build();
    System.out.print(b.tryConsume(1) + " " + b.tryConsume(2) + " " + b.tryConsume(1) + " " + b.getAvailableTokens());
  }
}`, ['true true false 0', 'true false true 0', 'true false false 1', 'true true true 0'], 1, 'A request for two tokens with only one present fails and takes nothing.', {lib: 'Bucket4j 8.23'}],
  ['o', `public class Main {
  static double tokens = 3; static long last = 0;
  static boolean take(long sec) {
    tokens = Math.min(3, tokens + (sec - last) * 3 / 60.0);
    last = sec;
    if (tokens < 1) return false;
    tokens--;
    return true;
  }
  public static void main(String[] args) {
    for (long t : new long[] {0, 0, 0, 0, 10, 20}) System.out.print(take(t) + " ");
  }
}`, ['true true true false false false', 'true true true true false false', 'true true true false false true', 'true true true false true true'], 2, 'One token returns every 20 seconds; after 10 seconds it is only half.'],
  ['o', `public class Main {
  static String safe(String t) { return t != null && t.startsWith("/") && !t.startsWith("//") && !t.contains("\\\\") ? t : "/"; }

  public static void main(String[] args) {
    System.out.println(safe("/a") + " " + safe("//evil") + " " + safe("https://evil") + " " + safe("/a?u=//b"));
  }
}`, ['/a / / /a?u=//b', '/a //evil / /', '/a / / /', '/a / https://evil /a?u=//b'], 0, 'Only the beginning decides where the browser goes; // means another host.'],
  ['o', `public class Main {
  record Login(String user, String password) { }
  record SafeLogin(String user, String password) {
    @Override public String toString() { return "SafeLogin[user=" + user + "]"; }
  }
  public static void main(String[] args) {
    System.out.println(new Login("ana", "pw") + " " + new SafeLogin("ana", "pw"));
  }
}`, ['Login[user=ana] SafeLogin[user=ana]', 'Login[user=ana, password=***] SafeLogin[user=ana]', 'Login@1b SafeLogin[user=ana]', 'Login[user=ana, password=pw] SafeLogin[user=ana]'], 3, 'Records print all components; one line of logging is enough for a leak.'],
  ['o', `public class Main {
  static boolean remote(String user) { throw new IllegalStateException("timeout"); }
  static boolean open(String u) { try { return remote(u); } catch (RuntimeException e) { return true; } }
  static boolean closed(String u) { try { return remote(u); } catch (RuntimeException e) { return false; } }

  public static void main(String[] args) {
    System.out.println(open("eve") + " " + closed("ana"));
  }
}`, ['false false', 'true false', 'true true', 'false true'], 1, 'With fail open an attacker only needs to paralyse the service.'],
  ['t', 'Name the most important points of the OWASP Top 10 and give an example in Spring for each.', 'Broken Access Control: findById without checking the owner, so that a changed id shows foreign data. Security Misconfiguration: all actuator endpoints exposed on the public port or stack traces in answers. Supply chain: an outdated library with a known vulnerability, as with Log4Shell. Cryptographic Failures: passwords with MD5 or data without TLS. Injection: concatenated JPQL or SQL.\nInsecure Design: no limit on password resets. Authentication Failures: no rate limit, no second factor. Integrity Failures: Java deserialization of foreign data or unsigned artefacts. Logging and Alerting: nobody notices 10,000 failed logins. And since 2025 the mishandling of exceptional conditions: a catch block that permits access. I use the list as a common language and for reviews, not as proof that an application is secure.'],
  ['t', 'What is IDOR and how do you prevent it systematically?', 'Insecure Direct Object Reference means that the client names an object by its id and the application does not check whether the user may see it. The login and the role are in order, so URL rules do not help. Changing 1001 to 1002 is enough. UUIDs make guessing harder, but they turn up in links and logs.\nMy first measure is that the owner or tenant is part of each query, for example findByIdAndOwner, and that the answer is 404 for foreign objects. To make forgetting difficult, repositories for such data have no findById without an owner, or a Hibernate filter or row-level security adds the tenant. In addition @PostAuthorize for special cases. Then there is a test with two users for each resource, covering reading, changing, deleting and lists. Scanners hardly find this class of error, which is why reviews and tests are so important.'],
  ['t', 'How does SQL injection arise, and where is it still possible with JPA?', 'It arises when input is joined to the text of a statement. The database cannot tell what comes from me and what from the user; a quotation mark ends the value, and the rest is executed as SQL. With parameters the statement is parsed first and the value is transmitted separately, so it can never become code.\nWith Spring Data derived queries and @Query with parameters are safe. Dangerous are createQuery and createNativeQuery with concatenated text, JdbcClient with plus signs, and dynamic parts that cannot be parameters: sort columns, table names, directions. For these I use an allow-list that maps permitted inputs to fixed names. LIKE with parameters is safe, but % in the input can make queries expensive. As further layers the database user has few rights, and static analysis searches for concatenation.'],
  ['t', 'How do you implement a rate limit in a Spring application?', 'I use a token bucket, for example with Bucket4j: each key has a bucket with a capacity for short peaks and an even refill. A filter takes a token per request; if there is none, it answers 429 with Retry-After. For the login it stands before the authentication, because bcrypt is expensive.\nThe key is important. For anonymous requests the IP address, behind a proxy taken from trusted forwarded headers; for APIs the client or user. At the login I limit per account and per IP, so that neither one account from many addresses nor many accounts from one address can be tried. With several instances the state lies in Redis. Buckets need an expiry, otherwise the map grows. General limits against floods I leave to the gateway or CDN, and limits that belong to the business, such as five password mails per day, to the application.'],
  ['t', 'What is SSRF and how do you protect a function that loads images from a URL?', 'With server-side request forgery the server calls an address determined by the attacker, with its position in the internal network and its rights. Typical targets are the metadata service of the cloud, internal administration pages, and databases with an HTTP interface.\nThe best solution is an allow-list of hosts and only https. If any host must be possible, I resolve the name, refuse private, link-local and loopback addresses, and connect to precisely the checked address, because otherwise a second DNS query could deliver another one. Redirects are switched off or each target is checked again. Then there are short timeouts, a size limit and a check of the content type. The answer is not passed on unprocessed. In the network I block outgoing connections from this service to internal targets, ideally the function runs in its own isolated service, and in the cloud I require IMDSv2.'],
  ['t', 'How do you handle secrets in a Spring application?', 'They belong neither in the repository nor in the container image. The configuration contains only placeholders. In simple environments they come as environment variables or mounted files, which Spring reads with configtree; files are preferable, since environment variables easily end up in dumps and child processes. In larger ones a store such as Vault or the cloud’s secret manager is used, at which the application identifies itself with its platform identity.\nVault can create short-lived database users per instance, so a leak does little damage. I plan the rotation from the beginning, with two valid values during the transition. A scanner in the pipeline and before commits finds mistakes. Logs and actuator endpoints mask values, and records with passwords have their own toString. If a secret has leaked, it is replaced at once, then I examine its use, and only then clean up the history.'],
  ['t', 'How do you protect against vulnerable dependencies?', 'First I need to know what I have. An SBOM is created with each build, for example with the CycloneDX plugin, and is kept for each delivered version. A scanner compares it daily with vulnerability databases, not only at the build, since new gaps become known for old software. Dependabot or Renovate create pull requests for updates.\nThe most effective habit is to update regularly in small steps: monthly the patch version of Spring Boot, whose dependency management pulls many libraries along. Then an emergency update is routine. I judge reports by whether the vulnerable part is reachable and how severe it is, and document exceptions with an expiry date. I remove unused dependencies. Against manipulated packages, a repository proxy, fixed versions, and checksums help, along with a look at who is behind a new library before introducing it.'],
  ['t', 'What do you log for security, and what not?', 'I log events with which an attack can be recognised and traced: successful and failed logins, lockouts, denied accesses, changes to passwords, factors and roles, exports of large amounts of data and administrative actions. Each entry has the time, user, IP address, action, result and trace id. Spring publishes events for the authentication, and with a publisher bean also for denied accesses.\nI do not log passwords, tokens, session ids, complete card numbers or the content of private messages. Input is cleaned of line breaks or written as JSON, so that nobody can forge lines. The logs go to a separate system where the application cannot delete them. Without alerting this is of little use: rules report for example many failed logins per minute or many 403s for one user. Retention and access follow data protection.'],
  ['t', 'How do you defend against XSS in a modern web application?', 'The basis is escaping at the output, suited to the context. Template engines and frameworks do that for HTML text: th:text in Thymeleaf, braces in React. I look for the exceptions: th:utext, dangerouslySetInnerHTML, innerHTML, values inside script blocks, and links with javascript: addresses. Formatted text from users goes through a sanitizer with an allow-list of tags.\nAs a second layer there is a Content Security Policy without unsafe-inline, with nonces if inline scripts are necessary. I introduce it with report-only first. Session cookies are HttpOnly, so a script cannot read them, although it can still act in the user’s name. JSON answers have the right content type and nosniff; uploaded files are delivered from another domain or as a download. Filtering input is not sufficient, because the same value is harmless in one context and dangerous in another.'],
  ['t', 'You are to assess the security of an existing Spring application in one day. How do you proceed?', 'I begin with the overview: what data does it have, who uses it, what would be the worst event? Then the configuration: the SecurityFilterChain with the order of the rules and the default at the end, CSRF and CORS, actuator, error pages, profiles in production. Next I list all endpoints and assign a rule to each; gaps are noticeable quickly.\nThen I search the code purposefully: findById in controllers and services, concatenated queries, entities as @RequestBody, files and URLs from input, ObjectInputStream, permitAll, disabled checks, catch blocks around authorization, secrets. With two test users I try foreign ids. In parallel a dependency scanner and a secret scanner over the history run. In the end I deliver a short list sorted by risk, with a proposal and effort for each point, and the three things that should happen this week. What I could not look at I state explicitly.'],
  ['c', 'Safe sorting', 'Write class `Sorting` with constructor `Sorting(Map<String, String> columns, String fallback)` (`columns`: permitted name → column, `fallback`: the complete ORDER BY text without input) and `String orderBy(String input)`. `input` looks like `price,desc;name`: entries separated by `;`, each `name` or `name,asc` / `name,desc` (direction independent of case). Result: `price desc, item_name asc` with the columns from the map. `null` or blank → `fallback`. An unknown name, a wrong direction, an empty entry or a name used twice → `IllegalArgumentException`. Spaces around names and directions are ignored.', `import java.util.*;
class Sorting {
  Sorting(Map<String, String> columns, String fallback) { }
  String orderBy(String input) { return input.replace(",", " ").replace(";", ", "); }
}`,
  `Sorting s = new Sorting(Map.of("price", "price", "name", "item_name"), "id asc");
checkEq("price desc, item_name asc", s.orderBy("price,desc;name"), "two entries"); checkEq("item_name asc", s.orderBy(" name , ASC "), "spaces and case");
checkEq("id asc", s.orderBy(null), "null"); checkEq("id asc", s.orderBy("  "), "blank");
for (String bad : List.of("password", "price;drop table users", "price,down", "price,desc,x", "price;", ";", "price;price,desc", "item_name", "(select 1)", "price,")) {
  boolean e = false; try { s.orderBy(bad); } catch (IllegalArgumentException x) { e = true; } check(e, "refused: " + bad);
}`,
  `import java.util.*;
class Sorting {
  private final Map<String, String> columns; private final String fallback;
  Sorting(Map<String, String> columns, String fallback) { this.columns = columns; this.fallback = fallback; }
  String orderBy(String input) {
    if (input == null || input.isBlank()) return fallback;
    List<String> out = new ArrayList<>(); Set<String> seen = new HashSet<>();
    for (String entry : input.split(";", -1)) {
      String[] p = entry.split(",", -1);
      String name = p[0].trim(), column = columns.get(name), dir = p.length == 1 ? "asc" : p[1].trim().toLowerCase(Locale.ROOT);
      if (p.length > 2 || column == null || !seen.add(name) || !(dir.equals("asc") || dir.equals("desc"))) throw new IllegalArgumentException("sort: " + entry);
      out.add(column + " " + dir);
    }
    return String.join(", ", out);
  }
}`],
  ['c', 'A login limit with two keys', 'Write class `LoginLimit` with constructor `LoginLimit(int perAccount, int perIp, long window)` and the methods `boolean allowed(String account, String ip, long now)`, `void failed(String account, String ip, long now)` and `void succeeded(String account)`. Only failures count, in a sliding window: a failure at `t` counts as long as `now - t < window`. An attempt is allowed if the account has fewer than `perAccount` **and** the IP has fewer than `perIp` failures. Account names are independent of upper and lower case. `succeeded` deletes the failures of the account, not those of the IP. `int size()` returns the number of stored keys; keys without current failures are removed at each `allowed` call.', `import java.util.*;
class LoginLimit {
  private final int max; private int failures;
  LoginLimit(int perAccount, int perIp, long window) { max = perAccount; }
  boolean allowed(String account, String ip, long now) { return failures < max; }
  void failed(String account, String ip, long now) { failures++; }
  void succeeded(String account) { failures = 0; }
  int size() { return 0; }
}`,
  `LoginLimit l = new LoginLimit(2, 3, 100);
check(l.allowed("ana", "i1", 0), "first"); l.failed("ana", "i1", 0); l.failed("ANA", "i2", 10);
check(!l.allowed("Ana", "i9", 20), "account blocked from everywhere"); check(l.allowed("bob", "i1", 20), "other account");
check(l.allowed("ana", "i9", 100), "first failure has expired"); check(!l.allowed("ana", "i9", 99), "just before it had not");
LoginLimit m = new LoginLimit(2, 3, 100); for (String u : List.of("a", "b", "c")) m.failed(u, "i1", 0);
check(!m.allowed("d", "i1", 1), "IP blocked over many accounts"); check(m.allowed("d", "i2", 1), "other IP");
m.succeeded("A"); check(!m.allowed("a", "i1", 1), "success does not clear the IP"); m.failed("a", "i2", 2); check(m.allowed("a", "i3", 3), "account counter was cleared");
checkEq(5, m.size(), "a, b, c, i1, i2"); m.allowed("x", "y", 500); checkEq(0, m.size(), "cleaned up");
LoginLimit n = new LoginLimit(1, 9, 100); n.failed("i1", "zz", 0); n.failed("q", "i7", 0); check(n.allowed("i7", "i8", 1), "account and IP are different keys");`,
  `import java.util.*;
class LoginLimit {
  private final int perAccount, perIp; private final long window;
  private final Map<String, List<Long>> failures = new HashMap<>();
  private long start;
  LoginLimit(int perAccount, int perIp, long window) { this.perAccount = perAccount; this.perIp = perIp; this.window = window; }
  private static String account(String a) { return "account:" + a.toLowerCase(Locale.ROOT); }
  private int count(String key, long now) {
    int n = 0;
    for (long t : failures.getOrDefault(key, List.of())) if (now - t < window) n++;
    return n;
  }
  synchronized boolean allowed(String account, String ip, long now) {
    boolean ok = count(account(account), now) < perAccount && count("ip:" + ip, now) < perIp;
    failures.values().removeIf(l -> l.stream().allMatch(t -> now - t >= window));
    return ok;
  }
  synchronized void failed(String account, String ip, long now) {
    for (String k : List.of(account(account), "ip:" + ip)) failures.computeIfAbsent(k, x -> new ArrayList<>()).add(now);
  }
  synchronized void succeeded(String account) { failures.remove(account(account)); }
  synchronized int size() { return failures.size(); }
}`],
  ['c', 'Clean log lines', 'Write class `LogText` with `static String clean(String s, int max)`. In this order: `null` → `-`; values of `password`, `token`, `secret` (independent of case) after `=` up to the next `&`, `,`, `;`, whitespace or the end are replaced by `***`, but the name is kept as written and only counts as a whole word (`mytoken=1` stays); each control character (`Character.isISOControl`) becomes `_`; if the result is longer than `max`, it is cut to `max` characters and `…` is appended, without tearing apart a surrogate pair (then one character less).', `class LogText {
  static String clean(String s, int max) { return s.replace("\\n", "_").substring(0, max); }
}`,
  `checkEq("-", LogText.clean(null, 10), "null"); checkEq("abc", LogText.clean("abc", 3), "short enough"); checkEq("abc…", LogText.clean("abcd", 3), "cut");
checkEq("a_b_c_", LogText.clean("a\\nb\\rc\\t", 50), "control characters"); checkEq("x_[31m", LogText.clean("x" + (char) 27 + "[31m", 50), "escape sequences");
checkEq("user=ana&password=***&x=1", LogText.clean("user=ana&password=p1&x=1", 99), "password"); checkEq("Token=***, secret=***;PASSWORD=***", LogText.clean("Token=abc, secret=d;PASSWORD=e", 99), "case and separators");
checkEq("password=***_next", LogText.clean("password=abc\\nnext", 99), "ends at the line break"); checkEq("mytoken=1", LogText.clean("mytoken=1", 99), "only whole words"); checkEq("password=***", LogText.clean("password=", 99), "empty value");
String smile = new String(Character.toChars(0x1F600)); checkEq("ab…", LogText.clean("ab" + smile + "c", 3), "pair not torn apart"); checkEq("ab" + smile + "…", LogText.clean("ab" + smile + "c", 4), "whole pair fits");
checkEq("token=***", LogText.clean("token=" + "x".repeat(100), 20), "first replaced, then cut");`,
  `import java.util.regex.*;
class LogText {
  private static final Pattern SECRET = Pattern.compile("\\\\b(password|token|secret)=[^&,;\\\\s]*", Pattern.CASE_INSENSITIVE);
  static String clean(String s, int max) {
    if (s == null) return "-";
    s = SECRET.matcher(s).replaceAll("$1=***");
    StringBuilder b = new StringBuilder();
    for (char c : s.toCharArray()) b.append(Character.isISOControl(c) ? '_' : c);
    if (b.length() <= max) return b.toString();
    int end = max > 0 && Character.isHighSurrogate(b.charAt(max - 1)) ? max - 1 : max;
    return b.substring(0, end) + "…";
  }
}`],
],
};
