import { lesson } from '../mk.js';

export default {
'api-gateway': lesson({
  min: 26,
  learn: ['Say which tasks belong in a gateway, and which do not', 'Read and write routes: predicates, filters, target', 'Choose between the WebMVC and the WebFlux variant', 'Handle tokens and forwarded headers at the border safely', 'Turn failures of a backend into sensible answers', 'Limit requests with a token bucket, also with several gateway instances'],
  met: ['Question', 'Gateway part', 'Trap'],
  boxes: [['cli', 'Client', 'user', 'web, app, partner'], ['pred', 'Predicate', 'search', 'path, method, header'], ['pre', 'Filters before', 'filter', 'token, limit, rewrite'], ['svc', 'Service', 'server', 'orders, stock'], ['post', 'Filters after', 'filter', 'headers, errors'], ['red', 'Redis', 'db', 'common counters']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'REQUEST', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twelve services, one address',
      p: ['The mobile app needs orders, stock, customer data and prices. If it knows the addresses of all twelve services, then each split or move of a service is a new release of the app, each service has to check tokens, allow CORS and limit requests itself, and twelve doors to the internet have to be guarded.',
          'An **API gateway** is one door. It accepts all requests, decides by path, host or header which service is meant, and does the tasks that are the same for everybody. In the Spring world the usual tool is **Spring Cloud Gateway**. The general side of the topic is covered by the REST course; here the question is what it looks like in Java, and which defaults surprise you.'],
      c: ['key', 'The gateway hides the cut of the services from the outside world.'], on: ['cli', 'pred', 'svc'], f: [['cli', 'pred', 'good', '/api/…']],
      note: 'https://api.shop.example/api/stock/lamp → http://stock:8080/stock/lamp', m: ['who is meant?', 'one door', '12 addresses in the app'], hub: [['rest', 'api-gateway']] },
    { tag: 'CONCEPT', n: 'Tasks', h: 'What belongs in it, and what does not',
      p: ['In: routing, ending TLS, checking the **signature** of a token, coarse limits, CORS, a request id for tracing, removing internal headers, sending 5 % to a new version. All of this is the same for every service and needs no knowledge about orders or customers.',
          'Out: everything with business meaning. “A customer may only see their own orders” belongs to the order service, since the gateway does not know whose order 17 is. Joining several answers with calculations, transactions, or access to a database do not belong here either. Otherwise the gateway becomes the next monolith, on which all teams have to wait. If the app needs combined answers, a **backend for frontend** (BFF), owned by the team of that front end, is the better place.'],
      table: [['Task', 'Gateway', 'Service'], ['token signature, expiry', 'yes', 'yes, again'], ['own orders only', 'no', 'yes'], ['100 requests/s per client', 'yes', 'no'], ['maximum of 3 open orders', 'no', 'yes'], ['request id', 'creates', 'passes on']],
      c: ['warn', 'Business rules in the gateway make it a monolith that everybody waits for.'], on: ['pre', 'svc'], note: 'gateway: who are you?   service: are you allowed to do this?', m: ['whose task?', 'technical | business', 'logic in filters'] },
    { tag: 'CONCEPT', n: 'Route', h: 'A route: predicates, filters, target',
      p: ['A route has an id, a **target** (`uri`), a list of **predicates** that must all be true, and a list of **filters**. For each request the routes are checked in order, and the **first** match wins. If a general route `/api/**` stands before the special one `/api/stock/**`, the special one is never reached, and no warning appears. If no route matches, the answer is 404 from the gateway itself.',
          'There are predicates for path, method, host, header, query parameter, cookie, time (`After`, `Between`) and `Weight` for splitting traffic. A detail that surprises: if the path matches but the method does not, the gateway simply goes on searching. So a `POST` to a route that only allows `GET` may end up in a later, more general route. The first code tab shows it: the `POST` arrives at the old system.'],
      c: ['key', 'First match wins: special routes before general ones.'], on: ['pred'], o: { mem: { l: 'ROUTES IN ORDER', c: ['1 GET /api/stock/**', '2 /api/**', 'POST /api/stock → 2'], hl: [2] } }, note: 'predicates: Path=/api/stock/**, Method=GET', m: ['which route?', 'order', '/api/** first'] },
    { tag: 'VERSION', n: 'Two variants', h: 'WebMVC or WebFlux: the same idea, two engines',
      p: ['Spring Cloud Gateway began as a purely reactive product on WebFlux and Netty. Since 2023 there is a second one for the servlet world, on Spring MVC and Tomcat. The starters are called `spring-cloud-starter-gateway-server-webmvc` and `…-server-webflux`; the properties are under `spring.cloud.gateway.server.webmvc` and `….webflux`. The older short names were deprecated in 2025.',
          'Which one? A gateway mostly waits, so it needs a model that copes with many open requests: WebFlux, or MVC with virtual threads (`spring.threads.virtual.enabled=true`). If your team writes own filters and knows servlets and JDBC, MVC is easier, since a filter may block. If you need WebSocket proxying or special filters that only the older variant has, take WebFlux. **Never** put a blocking call into a filter of the reactive one.'],
      v: 'Spring Cloud 2026.0 / Gateway 5.1', c: ['tip', 'MVC variant + virtual threads: ordinary code and many waiting requests.'], on: ['pred', 'pre', 'post'], note: 'spring-cloud-starter-gateway-server-webmvc', m: ['which engine?', 'webmvc | webflux', 'JDBC in a reactive filter'], table: [['', 'server-webmvc', 'server-webflux'], ['runs on', 'Tomcat/Jetty, servlet', 'Netty'], ['routes in Java', '`RouterFunction`', '`RouteLocatorBuilder`'], ['blocking filter', 'allowed', 'forbidden']] },
    { tag: 'SOLUTION', n: 'YAML and Java', h: 'Two ways of writing: configuration and code',
      p: ['Simple routes are written in YAML: `Path=/api/stock/**` and `StripPrefix=1` are short forms for predicate and filter factories. That suits operation, since a route can be changed without compiling. In Java, routes in the MVC variant are `RouterFunction` beans: `route("stock").route(path("/api/stock/**"), http()).before(uri("…")).before(stripPrefix(1)).build()`. This is checked by the compiler and can contain conditions.',
          'The filters that you need most often: `StripPrefix` removes parts of the path from the front, `RewritePath` uses a regular expression, `AddRequestHeader` and `RemoveRequestHeader` do what they say, `CircuitBreaker` calls a substitute, `Retry` repeats, `TokenRelay` passes on the OAuth 2 token. In YAML, a `$` in the replacement must be written as `$\\`, since Spring otherwise takes `${…}` for a placeholder.'],
      c: ['tip', 'In YAML: RewritePath=/api/(?<rest>.*), /$\\{rest}'], on: ['pre', 'post'], o: { mem: { l: 'PATH', c: ['/api/stock/lamp', 'StripPrefix=1', '/stock/lamp'], hl: [2] } }, note: 'route("stock").route(path("/api/stock/**"), http()).before(uri(target)).before(stripPrefix(1))', m: ['YAML or Java?', 'both', '$ without a backslash'] },
    { tag: 'SOLUTION', n: 'Order of filters', h: 'Filters are an onion: in from the left, out from the right',
      p: ['Each filter can do something before the call and after it. On the way in they run in one order, on the way out in the reverse one. That makes the order important: a limit must be **before** the retry, so that repeated attempts are not all counted as the customer’s; the time measurement must be outermost, so that it includes everything; the check of the token comes before anything expensive.',
          'An own filter in the MVC variant is a `HandlerFilterFunction`: it receives the request and `next`, and may refuse without calling `next`, or change the response afterwards. Keep filters small and without state per request in fields, since one object serves all requests. What is needed later goes into the attributes of the request. And do not read the body in a filter if it is not necessary: large uploads then land in memory.'],
      c: ['key', 'Before: outside to inside. After: inside to outside.'], on: ['pre', 'svc', 'post'], f: [['pre', 'svc', 'good', ''], ['svc', 'post', 'good', '']], o: { mem: { l: 'ONION', c: ['time ▶', 'token ▶', 'limit ▶', 'call', '◀ limit', '◀ token', '◀ time'], hl: [3] } }, note: '.filter((request, next) -> { /* before */ var r = next.handle(request); /* after */ return r; })', m: ['which order?', 'onion', 'fields in a filter'] },
    { tag: 'SOLUTION', n: 'Tokens', h: 'Security at the door, and again in the room',
      p: ['The gateway is a **resource server** (`spring-boot-starter-oauth2-resource-server`): it checks signature, issuer, audience and expiry of the JWT and refuses with 401 before a service has any work. Then it passes the token on, for the `Authorization` header is forwarded as it is. For browser applications it can be an OAuth 2 **client** instead: the browser only has a session cookie, and `TokenRelay` puts the token into the request inside. So no token lies in the browser.',
          'The services check the token **again**. It costs microseconds, and whoever gets into the internal network does not have free access to everything. The dangerous shortcut looks like this: the gateway checks and sends `X-User-Id: 4`, and the services believe this header. If a request can go past the gateway, or the gateway does not delete the header when the client sends it, anybody can be user 4.'],
      c: ['warn', 'A service that believes X-User-Id has no login of its own.'], on: ['pre', 'svc'], bad: ['cli'], o: { mem: { l: 'HEADERS', c: ['Authorization: Bearer … → on', 'Cookie → remove', 'X-User-Id from outside → remove'], hl: [2] } }, note: 'filters: [ TokenRelay=, RemoveRequestHeader=Cookie ]', m: ['who are you?', 'JWT, checked twice', 'X-User-Id trusted'], hub: [['rest', 'jwt']] },
    { tag: 'VERSION', n: 'Forwarded headers', h: 'X-Forwarded-For: trusted only from known proxies',
      p: ['Behind a proxy, a service sees the address of the proxy. So proxies write the original one into `Forwarded` or `X-Forwarded-For`, `-Host`, `-Proto`. But a client can send these headers itself, and pretend to be another address or, with a forged host, get links to a foreign domain into e-mails. That was a security hole in several versions of the gateway.',
          'Therefore Spring Cloud Gateway now **removes** these headers unless you state which proxies are trusted, by a regular expression in `…trusted-proxies`. The effect in practice after an update: services suddenly create links with `http://stock:8080`, since the host is missing. The first code tab shows the default, with none of these headers arriving. On the side of the service, `server.forward-headers-strategy=framework` makes Spring evaluate them.'],
      v: 'since 2025.0', c: ['key', 'Without trusted-proxies the gateway drops X-Forwarded-*.'], on: ['pre'], bad: ['cli'], note: 'spring.cloud.gateway.server.webmvc.trusted-proxies: "10\\\\.0\\\\..*"', m: ['whose address?', 'trusted-proxies', 'every client may write it'] },
    { tag: 'PROBLEM', n: 'Failures', h: 'If the service does not answer: 500 is the wrong message',
      p: ['A service is down, or it takes too long. In the MVC variant an exception (`ResourceAccessException`) then flies through the gateway, and the client gets **500**, as if the gateway itself were broken. Correct would be 502 (bad gateway) or 503 for “not reachable” and **504** for “too slow”. This is not cosmetics: clients and monitoring decide by it whether to repeat, and whom to wake up at night.',
          'So set time limits first, because by default a slow service may hold a request for a long time: `spring.http.clients.connect-timeout` and `read-timeout`. Then translate the exceptions, for a route with `onError(…)`. A `CircuitBreaker` filter with a `fallbackUri` gives a substitute answer if there is a meaningful one. The time limit of the gateway must be **longer** than that of the services behind it, else it gives up while they are still working.'],
      c: ['warn', 'Default without care: 500 for a dead backend.'], bad: ['svc'], on: ['post'], o: { mem: { l: 'STATUS', c: ['refused → 502', 'timeout → 504', 'limit → 429', 'no route → 404'], hl: [0, 1] } }, note: '.onError(ResourceAccessException.class, (e, request) -> ServerResponse.status(504).build())', m: ['whose fault?', '502 | 504', '500 for everything'] },
    { tag: 'SOLUTION', n: 'Rate limits', h: 'Rate limit: the bucket with tokens',
      p: ['The **token bucket** has a capacity and is filled at a fixed rate. Each request takes a token; an empty bucket means 429 with `Retry-After`. The capacity permits short bursts, the rate limits the average: capacity 20 and 10 per second lets through 20 at once and then ten a second. The key decides who shares a bucket: user, API key, or IP address (whole offices share one of those).',
          'With three gateway instances, a counter in memory is wrong, since each one allows the full amount. The WebFlux variant brings `RequestRateLimiter` with Redis, where a Lua script calculates atomically; the MVC variant uses **Bucket4j**, with Redis or another common store. Decide as well what happens if Redis is down: mostly one lets requests through (fail open), since a limiter should not bring down the shop. The second code tab contains the algorithm.'],
      c: ['tip', 'Capacity = burst, rate = average, key = who shares.'], on: ['pre', 'red'], f: [['pre', 'red', 'good', 'take 1']], o: { mem: { l: 'BUCKET 4, 2/s', c: ['●●●● 4 requests', '○ 429', '+1 s ●●', '2 requests'], hl: [1] } }, note: 'tokens = min(capacity, tokens + elapsed × rate)', m: ['too many?', 'token bucket in Redis', 'counter per instance'], hub: [['rest', 'rate-limit-algorithms']] },
    { tag: 'CASE', n: 'Case', h: 'Case: the retry that tripled the orders',
      p: ['Somebody adds a `Retry` filter to all routes with three attempts, “for stability”. During a slow phase of the database, the time limit of the gateway strikes after two seconds, the gateway repeats, and the order service has in the meantime saved the first order. Some customers have three. At the same time the load on the slow database rises to three times as much, and it now fails completely.',
          'Three corrections. Only repeat **safe** methods: `GET`, and `POST` only with an idempotency key. Only for errors that may pass: 502, 503, connection refused, not on a time limit during an overload. And repeat at **one** level; here the services already had retries of their own. The filter’s default in the reactive variant is only `GET` and only 5xx, and whoever extends the list must know why.'],
      c: ['key', 'Retry at one level, only for idempotent requests.'], bad: ['pre', 'svc'], note: 'Retry: { retries: 2, methods: GET, statuses: BAD_GATEWAY, SERVICE_UNAVAILABLE }', m: ['repeat?', 'GET only', 'POST × 3'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'TRADE-OFF', n: 'Need it?', h: 'Spring, nginx, cloud: which gateway?',
      p: ['A gateway does not have to be written in Java. The Kubernetes **Gateway API** with Envoy or nginx does routing, TLS, traffic splitting and simple limits, without a JVM and by configuration only. Cloud providers offer gateways with keys, quotas and billing. Spring Cloud Gateway is worthwhile when your team needs its own logic at the border, for example a login with several identity providers, token exchange or a slow migration of a monolith.',
          'Often there are two levels: the ingress of the platform for TLS and hosts, behind it a Spring gateway for tokens and routes. Bear in mind that every request passes through here. So run at least two instances, without state, with metrics per route, and with rollouts that let running requests finish. For two services and one front end, a path rule in the ingress is sufficient.'],
      table: [['Need', 'Tool'], ['TLS, hosts, paths', 'ingress / Gateway API'], ['API keys, quotas, billing', 'product of the cloud, Kong, Apigee'], ['own logic in Java, token relay', 'Spring Cloud Gateway'], ['answers for one front end', 'BFF']],
      c: ['tip', 'Take the simplest one that can do it; config beats code at the edge.'], on: ['cli', 'pred'], note: 'ingress (TLS) → gateway (token, routes) → services', m: ['which one?', 'platform first', 'gateway for 2 services'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['A gateway is simple as long as it remains technical. Most problems come from four places: order of the routes, missing time limits, trusted headers and retries on several levels. All four can be tested, for example with a fake backend as in the first code tab, which takes a few seconds.',
          'The target in the examples was a fixed address. The next lesson asks how the gateway and the services find each other when instances come and go, and where their configuration comes from.'],
      table: [['Topic', 'Rule'], ['routes', 'special before general'], ['logic', 'technical only'], ['token', 'check at the border and in the service'], ['forwarded headers', 'only from trusted proxies'], ['errors', '502 / 504, time limits set'], ['limit', 'bucket in a common store, 429 + Retry-After'], ['retry', 'GET, one level']],
      c: ['key', 'Route, check, limit, translate errors; nothing more.'], on: ['pred', 'pre', 'post'], note: 'match → filters → call → filters', m: ['what remains?', '7 rules', 'second monolith'] },
  ],
  code: { title: 'JAVA', name: 'RealGateway.java', lib: 'Spring Boot 4.2 + Spring Cloud Gateway 5.1', note: 'A real Spring Cloud Gateway (WebMVC) in front of a small fake backend that reports what reaches it: path rewriting, removed headers, the method predicate, forged X-Forwarded headers, a dead and a slow service, with and without onError.', src: `package shop;

import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.Executors;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.annotation.Bean;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.web.client.*;
import org.springframework.web.servlet.function.*;
import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.*;
import static org.springframework.cloud.gateway.server.mvc.filter.AfterFilterFunctions.addResponseHeader;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.web.servlet.function.RequestPredicates.*;

@SpringBootApplication
public class RealGateway {
    static String backend;

    @Bean @Order(1) RouterFunction<ServerResponse> stock() {
        return route("stock").route(path("/api/stock/**").and(method(HttpMethod.GET)), http())
                .before(uri(backend)).before(stripPrefix(1)).before(removeRequestHeader("Cookie"))
                .after(addResponseHeader("X-Version", "2")).build();
    }
    @Bean @Order(2) RouterFunction<ServerResponse> careful() {
        return route("careful").route(path("/api/careful/**"), http()).before(uri(backend)).before(stripPrefix(2))
                .onError(ResourceAccessException.class, (e, request) ->
                        ServerResponse.status(e.getCause() instanceof HttpTimeoutException ? 504 : 502).body("backend: try again later")).build();
    }
    @Bean @Order(3) RouterFunction<ServerResponse> dead() {
        return route("dead").route(path("/api/dead/**"), http()).before(uri("http://127.0.0.1:1")).build();
    }
    @Bean @Order(4) RouterFunction<ServerResponse> monolith() {                    // everything that has not been extracted yet
        return route("monolith").route(path("/api/**"), http()).before(uri(backend)).before(rewritePath("/api/(?<rest>.*)", "/old/\${rest}")).build();
    }

    static HttpServer startBackend() throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        s.setExecutor(Executors.newCachedThreadPool());
        s.createContext("/", x -> {
            if (x.getRequestURI().getPath().contains("slow")) try { Thread.sleep(4000); } catch (InterruptedException e) { return; }
            var h = x.getRequestHeaders();
            byte[] b = (x.getRequestMethod() + " " + x.getRequestURI() + ", token " + h.containsKey("Authorization") + ", cookie " + h.containsKey("Cookie")
                    + ", x-forwarded-host " + h.containsKey("X-Forwarded-Host")).getBytes(StandardCharsets.UTF_8);
            x.sendResponseHeaders(200, b.length); x.getResponseBody().write(b); x.close();
        });
        s.start();
        return s;
    }
    static void ask(RestClient c, HttpMethod m, String path) {
        String r = c.method(m).uri(path).header("Authorization", "Bearer abc").header("Cookie", "SESSION=1").header("X-Forwarded-Host", "evil.example")
                .exchange((q, a) -> {
                    String body = new String(a.getBody().readAllBytes(), StandardCharsets.UTF_8);
                    return a.getStatusCode().value() + " " + (body.startsWith("{") ? "(error of the gateway)" : body) + (a.getHeaders().containsHeader("X-Version") ? ", X-Version" : "");
                });
        System.out.println(m + " " + path + "\\n    " + r);
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = startBackend();
        backend = "http://127.0.0.1:" + server.getAddress().getPort();
        var app = new SpringApplication(RealGateway.class);
        app.setDefaultProperties(Map.of("server.port", "0", "spring.http.clients.read-timeout", "2s"));
        try (var ctx = app.run()) {
            var c = RestClient.create("http://localhost:" + ((ServletWebServerApplicationContext) ctx).getWebServer().getPort());
            ask(c, HttpMethod.GET, "/api/stock/lamp?size=2");
            ask(c, HttpMethod.POST, "/api/stock/lamp");
            ask(c, HttpMethod.GET, "/api/dead/1");
            ask(c, HttpMethod.GET, "/api/careful/slow");
            ask(c, HttpMethod.GET, "/admin");
        }
        System.exit(0);
    }
}`, out: `GET /api/stock/lamp?size=2
    200 GET /stock/lamp?size=2, token true, cookie false, x-forwarded-host false, X-Version
POST /api/stock/lamp
    200 POST /old/stock/lamp, token true, cookie true, x-forwarded-host false
GET /api/dead/1
    500 (error of the gateway)
GET /api/careful/slow
    504 backend: try again later
GET /admin
    404 (error of the gateway)` },
  codes: [
    { title: 'JAVA', name: 'TokenBucket.java', note: 'The core of a gateway in plain Java: routes in order, a token bucket per client with a clock that can be set, and what goes wrong with three instances and a counter in memory.', src: `import java.util.*;

public class TokenBucket {
    record Route(String id, String method, String prefix) {
        boolean matches(String m, String path) { return (method.equals("*") || method.equals(m)) && path.startsWith(prefix); }
    }
    static String find(List<Route> routes, String m, String path) {
        for (Route r : routes) if (r.matches(m, path)) return r.id();             // the first match wins
        return "404";
    }

    static class Bucket {
        final int capacity; final double perSecond; double tokens; long last;
        Bucket(int capacity, double perSecond, long now) { this.capacity = capacity; this.perSecond = perSecond; tokens = capacity; last = now; }
        /** 0 = allowed, otherwise the seconds for Retry-After. */
        long take(long now) {
            tokens = Math.min(capacity, tokens + (now - last) / 1000.0 * perSecond);
            last = now;
            if (tokens >= 1) { tokens--; return 0; }
            return (long) Math.ceil((1 - tokens) / perSecond);
        }
    }
    static class Limiter {
        final Map<String, Bucket> buckets = new HashMap<>(); final int capacity; final double rate;
        Limiter(int capacity, double rate) { this.capacity = capacity; this.rate = rate; }
        long take(String key, long now) { return buckets.computeIfAbsent(key, k -> new Bucket(capacity, rate, now)).take(now); }
    }

    public static void main(String[] args) {
        Route stock = new Route("stock", "GET", "/api/stock"), all = new Route("monolith", "*", "/api");
        System.out.println("special first: " + find(List.of(stock, all), "GET", "/api/stock/1") + ", " + find(List.of(stock, all), "POST", "/api/stock/1"));
        System.out.println("general first: " + find(List.of(all, stock), "GET", "/api/stock/1") + ", " + find(List.of(all, stock), "GET", "/x"));

        Limiter limiter = new Limiter(4, 2);                                      // burst of 4, then 2 per second
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 6; i++) sb.append(limiter.take("ana", 0) == 0 ? "200 " : "429 ");
        System.out.println("6 at once:     " + sb.toString().trim() + ", Retry-After " + limiter.take("ana", 0));
        System.out.println("ben:           " + (limiter.take("ben", 0) == 0 ? "200" : "429") + " (own bucket)");
        sb.setLength(0);
        for (int i = 0; i < 3; i++) sb.append(limiter.take("ana", 1000) == 0 ? "200 " : "429 ");
        System.out.println("1 s later:     " + sb.toString().trim());

        List<Limiter> instances = List.of(new Limiter(4, 2), new Limiter(4, 2), new Limiter(4, 2));
        int ok = 0;
        for (int i = 0; i < 12; i++) if (instances.get(i % 3).take("ana", 0) == 0) ok++;
        System.out.println("3 instances, each with its own memory: " + ok + " instead of 4");
    }
}`, out: `special first: stock, monolith
general first: monolith, 404
6 at once:     200 200 200 200 429 429, Retry-After 1
ben:           200 (own bucket)
1 s later:     200 200 429
3 instances, each with its own memory: 12 instead of 4` },
    { title: 'YAML', name: 'application.yml', note: 'The same routes as configuration, with a token check, a circuit breaker and a canary. Note the backslash in RewritePath.', src: `spring:
  threads.virtual.enabled: true
  http.clients:
    connect-timeout: 1s
    read-timeout: 5s                       # longer than the timeouts inside the services
  security.oauth2.resourceserver.jwt.issuer-uri: https://login.shop.example/realms/shop
  cloud.gateway.server.webmvc:
    trusted-proxies: "10\\\\.0\\\\..*"           # otherwise X-Forwarded-* is dropped
    routes:
      - id: stock                          # special routes first
        uri: lb://stock                    # name from service discovery, see the next lessons
        predicates:
          - Path=/api/stock/**
          - Method=GET
        filters:
          - StripPrefix=1
          - RemoveRequestHeader=Cookie
          - name: CircuitBreaker
            args: { id: stock, fallbackUri: "forward:/fallback/stock" }
      - id: monolith                       # the strangler fig: the rest goes to the old system
        uri: http://monolith:8080
        predicates:
          - Path=/api/**
        filters:
          - RewritePath=/api/(?<rest>.*), /$\\{rest}` },
  ],
  quiz: [
    ['Two routes match a request. Which one is used?', ['The more specific one', 'The first one in the order', 'Both', 'The faster one'], 1, 'So special routes have to stand before general ones.'],
    ['A backend is dead, and nothing has been configured. What does the client get from the WebMVC gateway?', ['502', '504', '500', '404'], 2, 'The exception flies through; translate it with onError or a circuit breaker.'],
    ['Where is it decided that Ana may only see her own orders?', ['In the gateway', 'In the order service', 'In the ingress', 'In Redis'], 1, 'Only this service knows whose order it is.'],
  ],
  cheat: ['Route = id + uri + predicates (all) + filters; first match wins.', 'Starters: `gateway-server-webmvc` (with virtual threads) or `…-webflux` (never block).', 'Technical tasks only; business rules stay in the services.', 'JWT: check at the gateway **and** in the service; remove `X-User-Id` from outside.', '`X-Forwarded-*` is dropped without `trusted-proxies`.', 'Set timeouts; map refused → 502, timeout → 504.', 'Token bucket in a common store; 429 + `Retry-After`.', 'Retry: `GET` only, at one level only.'],
}),

'discovery-config': lesson({
  min: 26,
  learn: ['Explain what a service registry does, with leases and heartbeats', 'Estimate how long a dead instance is still called', 'Set up a Config Server and import its values', 'Say which beans see a changed value, and which do not', 'Compare Eureka and Config Server with what Kubernetes offers', 'Decide what should happen if registry or Config Server are down'],
  met: ['Question', 'Mechanism', 'Trap'],
  boxes: [['cal', 'Caller', 'user', 'order service'], ['reg', 'Registry', 'search', 'who lives where?'], ['ia', 'stock A', 'server', '10.0.0.4'], ['ib', 'stock B', 'server', '10.0.0.5'], ['cfg', 'Config Server', 'gear', 'values per service'], ['git', 'Git', 'folder', 'order-prod.yml']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Two questions', h: 'Where is the stock service, and what is my limit?',
      p: ['On your laptop the order service calls `http://localhost:8081`, and the limit for open orders is in `application.yml`. In production there are three instances of the stock service, whose addresses change with each release, and the limit is different in test and production and is sometimes changed in the middle of the day.',
          'So each service needs answers to two questions from outside. **Discovery**: under which addresses can I currently reach the stock service? **Configuration**: which values apply to me, in this environment? Spring Cloud has its own servers for both. Kubernetes has its own answers, and today that decides in many projects which of the parts you need at all.'],
      c: ['key', 'Addresses and values come from outside; the jar is the same everywhere.'], on: ['cal', 'reg', 'cfg'], note: 'order → stock ???     order-prod → limit ???', m: ['where? which value?', 'registry | config', 'IP in the YAML'] },
    { tag: 'CONCEPT', n: 'Registry', h: 'The registry: a phone book that forgets',
      p: ['Each instance **registers** when it starts: “I am stock, instance A, at 10.0.0.4:8080”. After this it sends a **heartbeat** at fixed intervals. If the heartbeats stop, its entry (the lease) runs out and is deleted. On an orderly stop the instance deregisters itself. The caller asks for the name and receives the list of addresses.',
          'In code this is the interface `DiscoveryClient` with `getInstances("stock")`. There are implementations for **Eureka**, **Consul**, Zookeeper and Kubernetes, and a simple one that reads a list from the properties, which is good for tests. You seldom call it yourself; the load balancer does that, as the next lesson shows.'],
      c: ['key', 'Register, renew, expire: a lease and not an entry for ever.'], on: ['reg', 'ia', 'ib'], f: [['ia', 'reg', 'good', '♥'], ['ib', 'reg', 'good', '♥'], ['reg', 'cal', 'good', 'A, B']], o: { mem: { l: 'stock', c: ['A 10.0.0.4 ♥ 3 s ago', 'B 10.0.0.5 ♥ 12 s ago'], hl: [0, 1] } }, note: 'discoveryClient.getInstances("stock") → [A, B]', m: ['who is alive?', 'heartbeat + lease', 'entries for ever'] },
    { tag: 'PROBLEM', n: 'Stale', h: 'Stale: B is dead, and is still being called',
      p: ['A process that crashes does not say goodbye. Eureka sends heartbeats every 30 seconds and deletes after 90 without one. The clients keep a copy of the list and fetch it every 30 seconds, and the server has a cache for its answers as well. These times add up. In the second code tab B crashes at second 40, and callers use it until second 150: **almost two minutes**.',
          'You can shorten the intervals, at the price of more traffic and more false alarms. But the window never becomes zero. So a caller must always expect that an address from the list does not answer: short connect timeout, and one attempt at **another** instance. The registry makes calls probable, not certain. With an orderly stop the window is small, if the instance deregisters **first** and continues to answer for a while.'],
      c: ['warn', 'A registry is always a little out of date. Timeout + next instance.'], on: ['cal', 'reg'], bad: ['ib'], f: [['cal', 'ib', 'bad', 'refused']], o: { mem: { l: 'TIMES ADD UP', c: ['lease 90 s', '+ client cache 30 s', '+ server cache'], hl: [0, 1] } }, note: 'crash t=40 → registry forgets t=130 → client forgets t=150', m: ['is B alive?', 'expect refusal', 'trust the list'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Eureka', h: 'Eureka: rather old addresses than none',
      p: ['Eureka comes from Netflix. The server is a Spring Boot application with `@EnableEurekaServer`; the clients only need the starter and the address of the server. Eureka chooses **availability**: if the network between two Eureka servers breaks, both continue answering, perhaps with different lists.',
          'Its special feature is **self-preservation**. If many heartbeats suddenly stop at once (fewer than 85 % of those expected), Eureka assumes that its own network is disturbed, not that all services have died, and deletes nothing any more. That is sensible with hundreds of instances. With three instances on your laptop, however, it is puzzling: you stop one, and it stays in the list with a red warning. **Consul** chooses the other direction: agreement by Raft, active health checks of its own, and a key-value store as well.'],
      c: ['tip', 'An old address costs one failed attempt; an empty list costs everything.'], on: ['reg'], table: [['', 'Eureka', 'Consul'], ['decides for', 'availability', 'consistency (Raft)'], ['finds dead ones by', 'missing heartbeats', 'health checks'], ['also', 'dashboard', 'key-value store, DNS'], ['runs as', 'your Boot application', 'separate program']], note: 'renewals < 85 % → self-preservation: delete nothing', m: ['AP or CP?', 'Eureka: AP', 'ghosts on the laptop'] },
    { tag: 'TRADE-OFF', n: 'Kubernetes', h: 'In Kubernetes there is a registry already',
      p: ['Kubernetes knows every pod, since it started them itself. A `Service` named `stock` gets a DNS name and a virtual address; behind it are the pods whose **readiness probe** says yes. So the order service simply calls `http://stock:8080`, with an ordinary HTTP client and without a line of Spring Cloud. If you operate Eureka in there too, you have two registries with two opinions.',
          'What you give up: the choice is made by the platform per **connection**. With long-lived connections (HTTP/2, gRPC, keep-alive) all requests may go to one pod. If you need a choice per request, there are three ways: a service mesh, the Gateway API or Spring Cloud Kubernetes, which provides the pods as a `DiscoveryClient`. Eureka and Consul remain useful on virtual machines, or if services in and outside Kubernetes have to find each other.'],
      c: ['key', 'On Kubernetes: Service name + readiness probe, no Eureka.'], on: ['cal', 'ia', 'ib'], f: [['cal', 'ia', 'good', 'http://stock']], note: 'restClient.get().uri("http://stock:8080/stock/lamp")', m: ['Eureka in K8s?', 'Service + DNS', 'two registries'], hub: [['docker', 'intro-kubernetes'], ['docker', 'container-networking']] },
    { tag: 'CONCEPT', n: 'Config Server', h: 'The Config Server: values in Git, delivered by HTTP',
      p: ['The Config Server is a small application with `@EnableConfigServer`. Behind it is mostly a Git repository; also possible are directories (`native`), Vault, JDBC and the stores of cloud providers. A service asks with its **name**, its **profile** and a label (branch): `GET /order/prod/main`. The answer is a list of sources, the most special first.',
          'The rule is that the special file wins: `order-prod.yml` before `order.yml`, before `application-prod.yml`, before `application.yml`, which applies to **all** services. You see this in the first code tab: the region comes from the common file, the limit from the most special one. What you gain is history (who changed the limit, when, why), review by pull request, and one place for forty services.'],
      c: ['key', 'name + profile + label → merged values; the special one wins.'], on: ['cfg', 'git'], f: [['git', 'cfg', 'good', 'pull'], ['cfg', 'cal', 'good', 'order/prod']], o: { mem: { l: 'order, prod', c: ['order-prod.yml limit=500', 'order.yml limit=20', 'application.yml limit=10, region=eu'], hl: [0] } }, note: 'GET /order/prod → propertySources[]', m: ['which value?', 'special wins', 'a copy per service'] },
    { tag: 'SOLUTION', n: 'Import', h: 'The client: one line, spring.config.import',
      p: ['The service gets the starter `spring-cloud-starter-config` and `spring.config.import=configserver:http://config:8888`. Many older articles use a file `bootstrap.yml`; this has been unnecessary since 2020. The import takes place **before** the beans are created, so all values are there in time, and values of the server override those in the jar.',
          'What if the server is not reachable? By default the start fails, with a clear message. With `optional:configserver:…` the service starts with the values from its jar. Both can be right. Failing is better if otherwise wrong values would be used, for example the test database in production. In that case set retries (`spring.cloud.config.fail-fast=true` and `spring-retry` on the classpath), so that a short restart of the server does not stop everything.'],
      c: ['tip', 'spring.config.import, no longer bootstrap.yml.'], on: ['cal', 'cfg'], f: [['cal', 'cfg', 'good', 'at start']], note: 'spring:\n  application.name: order\n  config.import: configserver:http://config:8888', m: ['how?', 'spring.config.import', 'bootstrap.yml'], v: 'since Spring Cloud 2020.0' },
    { tag: 'PROBLEM', n: 'Changed', h: 'A value is changed in Git. Who notices?',
      p: ['At first nobody. The values were read at start. On `POST /actuator/refresh` the service loads its configuration again, compares, and publishes the names of the changed keys. Then it depends on **how** a bean got the value. The first code tab shows four ways after a change from 500 to 700.',
          'The environment has the new value. Beans with `@ConfigurationProperties` are **bound again**, the object stays the same and its setters are called. Beans with `@RefreshScope` are discarded and created again at the next access. An ordinary bean with `@Value` keeps **500** until the restart, without any message. That is the most frequent surprise, and after a refresh some parts of an application then calculate with 500 and others with 700.'],
      table: [['Way', 'after refresh'], ['`Environment`', 'new'], ['`@ConfigurationProperties` (setters)', 'new, bound again'], ['`@RefreshScope` + `@Value`', 'new, bean created again'], ['only `@Value`', '**old**']],
      c: ['warn', '@Value in a normal bean is frozen until the restart.'], on: ['cfg', 'cal'], bad: ['cal'], note: 'refresh() → [shop.limit]', m: ['who sees 700?', 'properties, refresh scope', '@Value'] },
    { tag: 'CONCEPT', n: 'RefreshScope', h: '@RefreshScope: a proxy with an exchangeable inside',
      p: ['For `@RefreshScope` Spring injects a **proxy**. The real object lies in a cache; a refresh clears the cache, and the next call creates a new object with the new values. You see “Fresh is created” twice in the output. It follows that state in fields is lost, that the creation takes place on the first call, and that `final` methods or access to fields go past the proxy.',
          'Do not put it on everything. A connection pool in this scope is closed while requests are using it. Records with constructor binding cannot be bound again in place, since they have no setters, so a restart is needed for them. And several values that belong together should be in **one** properties class, so that nobody reads the new limit with the old price.'],
      c: ['key', 'Proxy → cache → object. Refresh empties the cache.'], on: ['cal'], o: { mem: { l: 'REFRESH SCOPE', c: ['proxy', '→ Fresh(500) ✗', '→ Fresh(700)'], hl: [2] } }, note: '@Bean @RefreshScope PriceClient client(@Value("${price.url}") String url)', m: ['new object?', 'proxy', 'state in fields'] },
    { tag: 'CASE', n: 'Rollout', h: 'Refresh or restart? Twelve instances, one after another',
      p: ['`/actuator/refresh` applies to **one** instance. With twelve, someone has to call all of them. **Spring Cloud Bus** distributes the event by a broker (`/actuator/busrefresh`); that is one more dependency. And then all twelve change at the same moment. If the new value is wrong, everything is broken at once.',
          'So many teams treat configuration like code: a change is a **rolling restart**. The first instance starts with the new value; if its readiness probe fails, the rollout stops, and eleven are still working. It takes two minutes, and all beans have the same state for certain. Changing without a restart is for things which are made for it: log levels (`/actuator/loggers`) and **feature flags** with their own tool, which can switch for 1 % of users.'],
      c: ['tip', 'Configuration = code: rolling restart. Switches = feature flags.'], on: ['ia', 'ib', 'cfg'], bad: ['ib'], o: { mem: { l: 'ROLLOUT', c: ['1 of 12 new: not ready', 'stop', '11 of 12 old: fine'], hl: [2] } }, note: 'kubectl rollout restart deployment/order', m: ['live change?', 'rolling restart', 'all wrong at once'], hub: [['sys', 'deployments']] },
    { tag: 'SOLUTION', n: 'ConfigMap', h: 'Kubernetes: ConfigMap and Secret without a server',
      p: ['A **ConfigMap** is a set of keys and values, or whole files, in the cluster. It is handed to the pod as environment variables or as files in a directory. Spring Boot reads both without Spring Cloud: `SHOP_LIMIT=700` becomes `shop.limit`, and with `spring.config.import=configtree:/etc/config/` or a mounted `application.yml` next to the jar the rest is done as well.',
          'The history is in Git as well, if the YAML files are there and a tool such as Argo CD applies them. Mind one trap: a change of the ConfigMap does **not** restart the pods. Environment variables never change in a running process; files are exchanged after about a minute, but nobody reads them again. Tools such as Kustomize append a hash to the name, so each change leads to a rollout. Passwords belong in Secrets, better in a vault, never in the ConfigMap or in the Git repository in plain text.'],
      c: ['warn', 'New ConfigMap ≠ new values. Without a rollout nothing happens.'], on: ['git', 'ia', 'ib'], f: [['git', 'ia', 'good', 'env / file']], note: 'envFrom: [{ configMapRef: { name: order-config-7f3a } }]', m: ['without a server?', 'ConfigMap + hash', 'password in Git'] },
    { tag: 'CASE', n: 'Failure', h: 'What happens if the helper itself is down?',
      p: ['Registry and Config Server are used by all, so you must know what their failure means. **Registry** down: clients continue with the copy in memory. Existing instances are found, new ones are not. A client that starts right now has no copy. **Config Server** down: running services notice nothing. New instances do not start, and that means no scaling and no restart after a crash.',
          'This is dangerous at the worst time: load rises, Kubernetes wants to start five more, and none of them comes up. So run at least two instances, let the Config Server depend on as little as possible (it must not look for its own address in the Eureka that gets its configuration from the Config Server), and test it: switch off both in the test environment and start a service.'],
      c: ['key', 'Running ones survive; starting ones do not.'], bad: ['reg', 'cfg'], on: ['cal'], table: [['Down', 'running services', 'new instances'], ['Registry', 'work with old list', 'find nobody'], ['Config Server', 'notice nothing', 'do not start'], ['Kubernetes API', 'DNS works on', 'none are started']], note: 'test: switch off, then start a service', m: ['if it fails?', 'cached copy', 'circle of dependencies'] },
    { tag: 'TRADE-OFF', n: 'What do I take?', h: 'What do I take? A table for the start',
      p: ['Ask first where the services run. In Kubernetes: DNS and ConfigMaps, no additional servers. On virtual machines: Consul or Eureka, and a Config Server with Git. In a cloud without Kubernetes: the services of the provider (Cloud Map, Parameter Store, App Configuration), for which Spring Cloud modules exist.',
          'In interviews you often hear “microservices need Eureka, Config Server and Zuul”. That was right in 2016. Today the better answer is: these are **tasks**, namely finding, configuring and routing, and the platform often fulfils them. Whoever can name the task, the mechanism and the window in which data is stale has understood more than somebody who knows the annotations by heart.'],
      table: [['Environment', 'Finding', 'Configuring'], ['Kubernetes', 'Service + DNS', 'ConfigMap, Secret, rollout'], ['virtual machines', 'Consul, Eureka', 'Config Server + Git'], ['cloud provider', 'Cloud Map and similar', 'Parameter Store and similar'], ['laptop, test', 'simple client / localhost', '`application-local.yml`']],
      c: ['tip', 'Name the task first, then the tool.'], on: ['cal', 'reg', 'cfg'], note: 'platform first, library second', m: ['which one?', 'depends on the platform', '2016 stack'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Finding and configuring are both copies of a truth that is somewhere else. Every copy ages. Therefore the questions are the same: how old may it get, who notices the change, and what happens if the source is missing?',
          'With the list of addresses in hand, one question remains: **which** of them do I take? That is the subject of the next lesson.'],
      table: [['Topic', 'Rule'], ['registry', 'lease + heartbeat; always a bit stale'], ['caller', 'connect timeout, next instance'], ['Kubernetes', 'Service + readiness, no Eureka'], ['import', '`spring.config.import=configserver:`'], ['refresh', '`@Value` stays old'], ['change', 'rolling restart, flags for switches'], ['failure', 'test the start without both servers']],
      c: ['key', 'Every copy ages: know the window.'], on: ['reg', 'cfg'], note: 'find · configure · expect failure', m: ['what remains?', '7 rules', 'trust in the list'] },
  ],
  code: { title: 'JAVA', name: 'RefreshDemo.java', lib: 'Spring Boot 4.2 + Spring Cloud + Config Server 5.1', note: 'A real Config Server (directory in place of Git) and a real client in one program. The file is changed while the client is running; then a refresh. Four ways to read the value give different answers. (`spring.cloud.config.enabled=true` is only necessary because server and client share one classpath here.)', src: `package shop;

import java.nio.file.*;
import java.util.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.context.properties.*;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.cloud.config.server.EnableConfigServer;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.cloud.context.refresh.ContextRefresher;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.*;

public class RefreshDemo {
    @EnableAutoConfiguration @EnableConfigServer
    static class ConfigServer {}

    static class Fixed { @Value("\${shop.limit}") int limit; int get() { return limit; } }
    static class Fresh { @Value("\${shop.limit}") int limit; int get() { return limit; } }
    @ConfigurationProperties("shop")
    static class ShopProps { private int limit; public int getLimit() { return limit; } public void setLimit(int l) { limit = l; } }

    @EnableAutoConfiguration @EnableConfigurationProperties(ShopProps.class)
    static class OrderService {
        @Bean Fixed fixed() { return new Fixed(); }
        @Bean @RefreshScope Fresh fresh() { System.out.println("  (Fresh is created)"); return new Fresh(); }
    }

    static void show(String when, ApplicationContext c) {
        System.out.println(when + ": environment " + c.getEnvironment().getProperty("shop.limit") + ", @Value " + c.getBean(Fixed.class).get()
                + ", @RefreshScope " + c.getBean(Fresh.class).get() + ", @ConfigurationProperties " + c.getBean(ShopProps.class).getLimit());
    }

    public static void main(String[] args) throws Exception {
        Path repo = Files.createTempDirectory("config-repo");
        Files.writeString(repo.resolve("application.yml"), "shop: { limit: 10, region: eu }\\n");
        Files.writeString(repo.resolve("order.yml"), "shop: { limit: 20 }\\n");
        Files.writeString(repo.resolve("order-prod.yml"), "shop: { limit: 500 }\\n");

        var serverApp = new SpringApplication(ConfigServer.class);
        serverApp.setAdditionalProfiles("native");
        serverApp.setDefaultProperties(Map.of("server.port", "0", "spring.cloud.config.server.native.search-locations", repo.toUri().toString()));
        try (var server = serverApp.run()) {
            int port = ((ServletWebServerApplicationContext) server).getWebServer().getPort();
            var app = new SpringApplication(OrderService.class);
            app.setWebApplicationType(WebApplicationType.NONE);
            try (var order = app.run("--spring.application.name=order", "--spring.cloud.config.enabled=true", "--spring.profiles.active=prod",
                    "--spring.config.import=configserver:http://localhost:" + port)) {
                System.out.println("region from application.yml: " + order.getEnvironment().getProperty("shop.region"));
                show("start  ", order);
                Files.writeString(repo.resolve("order-prod.yml"), "shop: { limit: 700 }\\n");
                show("changed", order);
                System.out.println("refresh: " + order.getBean(ContextRefresher.class).refresh());
                show("after  ", order);
            }
        }
        System.exit(0);
    }
}`, out: `  (Fresh is created)
region from application.yml: eu
start  : environment 500, @Value 500, @RefreshScope 500, @ConfigurationProperties 500
changed: environment 500, @Value 500, @RefreshScope 500, @ConfigurationProperties 500
refresh: [shop.limit]
  (Fresh is created)
after  : environment 700, @Value 500, @RefreshScope 700, @ConfigurationProperties 700` },
  codes: [
    { title: 'JAVA', name: 'Registry.java', noviz: true, note: 'A registry with leases, and a client with a cache. How long is a crashed instance still called?', src: `import java.util.*;

public class Registry {
    record Instance(String service, String id, String url) {}
    static class Server {
        final long ttl; final Map<Instance, Long> lastBeat = new LinkedHashMap<>();
        Server(long ttl) { this.ttl = ttl; }
        void beat(Instance i, long now) { lastBeat.put(i, now); }                   // registration and renewal are the same thing
        void deregister(Instance i) { lastBeat.remove(i); }
        List<String> lookup(String service, long now) {
            lastBeat.values().removeIf(t -> now - t > ttl);                         // the lease has run out
            return lastBeat.keySet().stream().filter(i -> i.service().equals(service)).map(Instance::id).toList();
        }
    }
    static class CachingClient {
        final Server server; final long maxAge; List<String> cache = List.of(); long loaded = Long.MIN_VALUE / 2;
        CachingClient(Server s, long maxAge) { server = s; this.maxAge = maxAge; }
        List<String> instances(String service, long now) {
            if (now - loaded >= maxAge) { cache = server.lookup(service, now); loaded = now; }
            return cache;
        }
    }

    public static void main(String[] args) {
        Instance a = new Instance("stock", "A", "http://10.0.0.4:8080"), b = new Instance("stock", "B", "http://10.0.0.5:8080");
        Server server = new Server(90);                                             // seconds, as in Eureka
        CachingClient client = new CachingClient(server, 30);
        long gone = -1, forgotten = -1;
        for (long t = 0; t <= 200; t += 10) {
            if (t % 30 == 0) { server.beat(a, t); if (t < 40) server.beat(b, t); }  // B crashes at t = 40
            List<String> direct = server.lookup("stock", t), cached = client.instances("stock", t);
            if (t == 0 || t == 50) System.out.println("t=" + t + "  registry " + direct + ", client " + cached);
            if (gone < 0 && !direct.contains("B")) { gone = t; System.out.println("t=" + t + " registry " + direct + ", client " + cached); }
            if (forgotten < 0 && !cached.contains("B")) { forgotten = t; System.out.println("t=" + t + " registry " + direct + ", client " + cached); }
        }
        System.out.println("crash at 40, callers still use B until " + forgotten + " -> window of " + (forgotten - 40) + " s");

        server.beat(b, 200);
        server.deregister(b);                                                       // an orderly stop says goodbye
        System.out.println("orderly stop: registry " + server.lookup("stock", 200) + " at once, clients after 30 s at the latest");
    }
}`, out: `t=0  registry [A, B], client [A, B]
t=50  registry [A, B], client [A, B]
t=130 registry [A], client [A, B]
t=150 registry [A], client [A]
crash at 40, callers still use B until 150 -> window of 110 s
orderly stop: registry [A] at once, clients after 30 s at the latest` },
    { title: 'YAML', name: 'config.yml', note: 'Three variants side by side: Config Server, Eureka, and only Kubernetes.', src: `# 1) Client of a Config Server
spring:
  application.name: order
  config.import: "configserver:http://config:8888"      # optional:configserver:… = start without it
  cloud.config:
    fail-fast: true                                     # with retries, if spring-retry is present
    label: main                                         # branch or tag
---
# 2) Client of Eureka
eureka:
  client.service-url.defaultZone: http://eureka-1:8761/eureka/,http://eureka-2:8761/eureka/
  instance:
    lease-renewal-interval-in-seconds: 10               # default 30
    lease-expiration-duration-in-seconds: 30            # default 90
    prefer-ip-address: true
---
# 3) Kubernetes: no additional server
apiVersion: v1
kind: Service
metadata: { name: stock }                               # the DNS name: http://stock:8080
spec:
  selector: { app: stock }
  ports: [{ port: 8080 }]
---
apiVersion: v1
kind: ConfigMap
metadata: { name: order-config-7f3a }                   # new content = new name = rollout
data: { SHOP_LIMIT: "700", SHOP_REGION: eu }` },
  ],
  quiz: [
    ['After `/actuator/refresh`, which bean still has the old value?', ['one with `@ConfigurationProperties` and setters', 'one with `@RefreshScope`', 'a normal singleton with `@Value`', 'none'], 2, 'The value was injected once at creation.'],
    ['An instance crashes. How long may callers with a cached list still use it (Eureka defaults)?', ['0 s', 'up to 5 s', 'up to 30 s', 'about 2 minutes'], 3, 'Lease 90 s plus caches; the caller needs timeouts and a second instance.'],
    ['Your services run in Kubernetes. What do you need so that `order` finds `stock`?', ['Eureka', 'a Service named `stock`', 'Consul', 'a Config Server'], 1, 'DNS name, and only ready pods behind it.'],
  ],
  cheat: ['Registry: register, heartbeat, lease; `DiscoveryClient.getInstances(name)`.', 'Eureka: 30 s heartbeat, 90 s lease, caches → stale for ~2 min; AP with self-preservation.', 'Kubernetes: `Service` DNS + readiness probe replaces Eureka.', 'Config: `spring.config.import=configserver:…`; `order-prod.yml` > `order.yml` > `application.yml`.', 'Refresh: Environment, `@ConfigurationProperties`, `@RefreshScope` new; `@Value` **old**.', 'Prefer a rolling restart; use feature flags for switches.', 'A changed ConfigMap does not restart pods: hash in the name.', 'Server down: running services go on, new instances do not start.'],
}),

'client-load-balancing': lesson({
  min: 26,
  learn: ['Explain the difference between server-side and client-side load balancing', 'Call a service by its name with @LoadBalanced RestClient', 'Write an HTTP client as an interface with @HttpExchange', 'Compare OpenFeign with HTTP interface clients', 'Say what round robin does with a slow instance', 'Configure timeouts, pools, errors and retries of a client'],
  met: ['Question', 'Mechanism', 'Trap'],
  boxes: [['code', 'Your code', 'code', 'client.find("lamp")'], ['prox', 'Proxy', 'gear', 'made from the interface'], ['lb', 'LoadBalancer', 'route', 'name → one address'], ['pool', 'HTTP client', 'layers', 'connections, timeouts'], ['ia', 'stock A', 'server', 'fast'], ['ic', 'stock C', 'server', '10 × slower']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CALL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three addresses in the hand: which one do I take?',
      p: ['The registry from the last lesson says: stock is at A, B and C. Now the order service wants to know the stock of a lamp. Somebody has to choose one of the three, open a connection, set a time limit, turn JSON into an object, and translate a 404 into something the code understands.',
          'You could write all this by hand for each call. This lesson shows the parts that do it for you: a **load balancer** in the client, an HTTP client with a **pool**, and an **interface** from which Spring generates the class. It also shows where these parts do less than most people think: they do not repeat automatically, and round robin does not notice that C is ten times slower.'],
      c: ['key', 'Choose, connect, wait at most x ms, convert, translate errors.'], on: ['code', 'ia', 'ic'], f: [['code', 'ia', 'good', '?'], ['code', 'ic', 'good', '?']], note: 'Stock s = client.find("lamp");', m: ['which one?', '5 tasks', 'all by hand'] },
    { tag: 'CONCEPT', n: 'Where?', h: 'In front of the servers, or in the client',
      p: ['**Server-side**: between caller and instances there is a component (nginx, a cloud load balancer, kube-proxy) with one address. Callers know nothing of the instances. It works for every language, costs one more hop and has to be available itself.',
          '**Client-side**: the caller has the list and chooses for itself. No additional hop, a choice per **request** instead of per connection, and knowledge that only the caller has: how long did A take last time? The price is logic in each client, for each language, and a list that ages. In Kubernetes the first is the normal case. The second becomes interesting with HTTP/2 and gRPC: there one connection lives for hours, and a balancer that distributes connections sends everything to one pod.'],
      table: [['', 'server-side', 'client-side'], ['chooses per', 'connection or request', 'request'], ['additional hop', 'yes', 'no'], ['knows', 'all callers', 'its own calls'], ['for', 'every language', 'clients with the library']],
      c: ['key', 'Client-side = the caller has the list and decides per request.'], on: ['lb'], note: 'order → [LB] → stock     |     order[LB] → stock', m: ['who chooses?', 'both possible', 'HTTP/2 on one pod'], hub: [['sys', 'load-balancing']] },
    { tag: 'SOLUTION', n: '@LoadBalanced', h: '@LoadBalanced: the host name is a service name',
      p: ['With `spring-cloud-starter-loadbalancer` you mark a `RestClient.Builder` or `WebClient.Builder` as `@LoadBalanced`. An interceptor is added to it. If the code calls `http://stock/stock/lamp`, the interceptor takes `stock` as the **service name**, asks for the instances, chooses one and replaces host and port. The rest is an ordinary HTTP call.',
          'Ribbon from Netflix did this earlier; it was removed in 2020, and Spring Cloud LoadBalancer has taken its place. Two traps. A typing error in the name gives `No instances available for stocks`, no DNS error. And this builder can **only** do service names: for `https://api.payment.example` you need a second builder without the annotation, otherwise it looks for a service with that name.'],
      c: ['warn', 'One builder for services, another one for the internet.'], on: ['lb', 'pool', 'ia'], f: [['lb', 'ia', 'good', '10.0.0.4']], o: { mem: { l: 'URL', c: ['http://stock/stock/lamp', '→ choose A', 'http://10.0.0.4:8080/stock/lamp'], hl: [2] } }, note: '@Bean @LoadBalanced RestClient.Builder balanced() { return RestClient.builder(); }', m: ['who is “stock”?', 'interceptor', 'also used for external URLs'] },
    { tag: 'CONCEPT', n: 'Interface', h: '@HttpExchange: write down the call, not the code',
      p: ['An HTTP interface is an ordinary Java interface with annotations: `@GetExchange("/{sku}") Stock find(@PathVariable String sku)`. Spring generates a proxy that builds the request, sends it with `RestClient` or `WebClient`, and converts the answer. The parameter annotations are the same as in a controller.',
          'The benefits: the calling code reads like an ordinary method call, is easy to replace in tests (you implement the interface yourself, without a mock server), and all calls to one service are in one place. Since it is part of Spring Framework 6, you need no Spring Cloud for it. A record as return type with only the fields you **need** makes the client tolerant: the new field `color` in the first code tab does not disturb it.'],
      c: ['key', 'Contract as an interface, implementation from Spring.'], on: ['code', 'prox'], f: [['code', 'prox', 'good', 'find("lamp")'], ['prox', 'lb', 'good', 'GET']], note: '@HttpExchange("/stock") interface StockClient {\n  @GetExchange("/{sku}") Stock find(@PathVariable String sku); }', m: ['how do I write it?', 'interface', 'URL strings everywhere'] },
    { tag: 'VERSION', n: 'Groups', h: 'Registered in one line: @ImportHttpServices',
      p: ['In Spring 6 one built the proxy by hand with `HttpServiceProxyFactory`, as in the first code tab. That shows well what is happening, but with ten interfaces it is boring. Since Spring Framework 7 and Boot 4 there is `@ImportHttpServices(group = "stock", types = StockClient.class)`: Spring registers beans for the interfaces.',
          'A **group** is a set of interfaces with the same target. Its settings are in the YAML under `spring.http.serviceclient.stock`: `base-url`, `connect-timeout`, `read-timeout`. If Spring Cloud is present, a group can be balanced and be protected by a circuit breaker as well. So the class contains no address and no time limit, and these can be different in test and production.'],
      v: 'Spring Framework 7 / Boot 4', c: ['tip', 'New project: @HttpExchange + @ImportHttpServices, settings per group.'], on: ['prox'], o: { mem: { l: 'GROUP stock', c: ['base-url http://stock', 'connect 500ms', 'read 2s'], hl: [0, 1, 2] } }, note: '@ImportHttpServices(group = "stock", types = StockClient.class)', m: ['many clients?', 'groups', 'URL in the annotation'] },
    { tag: 'TRADE-OFF', n: 'Feign', h: 'OpenFeign: the older brother',
      p: ['**OpenFeign** had the same idea ten years earlier: `@FeignClient(name = "stock")` on an interface, with the annotations of Spring MVC. It is found in very many existing projects, together with an `ErrorDecoder`, `RequestInterceptor` and fallback classes. The third code tab shows the core without Spring.',
          'The Spring Cloud team declared the module **feature-complete** in 2022: errors are corrected, new functions go to HTTP interfaces. Therefore: leave running code as it is, write new clients with `@HttpExchange`. A conversion is mostly mechanical. Watch three differences: Feign’s retry in Spring Cloud is **off** by default (`NEVER_RETRY`), errors become `FeignException` and not `RestClientException`, and interceptors have to be written again.'],
      table: [['', 'OpenFeign', 'HTTP interface'], ['from', 'Spring Cloud', 'Spring Framework'], ['annotation', '`@FeignClient` + `@GetMapping`', '`@HttpExchange`, `@GetExchange`'], ['underneath', 'own client, exchangeable', 'RestClient, WebClient'], ['reactive', 'no', 'yes, with WebClient'], ['state', 'maintained, no new functions', 'recommended']],
      c: ['tip', 'Old code: keep Feign. New code: HTTP interfaces.'], on: ['prox'], note: '@FeignClient(name = "stock") → @HttpExchange("/stock")', m: ['which one?', 'HTTP interface', 'rewrite for no reason'] },
    { tag: 'PROBLEM', n: 'Dead', h: 'B is dead: every second call fails',
      p: ['In the first code tab B is stopped after ten calls. The list still contains it, for no registry has noticed anything yet. The result: five of ten calls fail with a refused connection, at once and visibly for the user, although A is healthy. The load balancer has **chosen**, nothing more. It does not remember that B has just refused.',
          'Three aids. A **retry** on another instance: Spring Cloud LoadBalancer can do this if `spring-retry` is on the classpath, for `GET` by default, with one attempt at the next instance. **Health checks** by the client (`spring.cloud.loadbalancer.configurations=health-check`): it asks the instances regularly itself. And a circuit breaker **per instance** or in a mesh (outlier detection), which leaves out an address after several errors.'],
      c: ['warn', 'Choosing is not repeating: without retry, half of the calls fail.'], bad: ['ic'], on: ['lb'], f: [['lb', 'ia', 'good', 'ok'], ['lb', 'ic', 'bad', 'refused']], o: { mem: { l: '10 CALLS', c: ['A ✓5', 'B ✗5'], hl: [1] } }, note: 'B is dead: 5 ok, 5 refused', m: ['who notices?', 'retry on the next', '“the LB will do it”'] },
    { tag: 'THEORY', n: 'Slow', h: 'C is slow, and round robin does not see it',
      p: ['Worse than a dead instance is a slow one, for it accepts everything. In the second code tab C takes ten times as long. Round robin gives it a third of the calls. It can manage only a fraction, so its queue grows and grows. The median looks healthy (20 ms), but one per cent of the callers wait more than twenty **seconds**.',
          '**Least load** gives the call to the instance with the fewest running ones, and C gets only 50 of 2000. The difficulty: a client only knows its **own** calls, not those of the others. **Best of two** (power of two choices) picks two at random and takes the one with less load: almost as good, cheap, and not everybody runs to the same instance at once. Envoy, nginx (`random two least_conn`) and gRPC know it; with Spring you write your own `ReactorServiceInstanceLoadBalancer`.'],
      c: ['key', 'The median hides it, p99 shows it: round robin ignores load.'], bad: ['ic'], on: ['lb', 'ia'], table: [['Rule', 'share of C', 'p99'], ['round robin', '666', '22.7 s'], ['random', '652', '22.1 s'], ['best of two', '225', '1.8 s'], ['least load', '50', '0.2 s']], note: 'x = random(), y = random() → the one with fewer running calls', m: ['fair = good?', 'best of two', 'only looking at the median'], hub: [['sys', 'lb-algorithms']] },
    { tag: 'CONCEPT', n: 'Zones', h: 'Near before far: zones, hints and sticky ones',
      p: ['Spring Cloud LoadBalancer first filters the list, then chooses. The filters are called `ServiceInstanceListSupplier` and are chosen by `spring.cloud.loadbalancer.configurations`: `zone-preference` keeps calls in the same data centre, which saves milliseconds and money for traffic between zones. `same-instance-preference` stays with the last one, `health-check` removes sick ones, and `weighted` takes a weight from the metadata.',
          'The list is **cached** for 35 seconds. This comes on top of the cache of the registry client. With zones, consider the failure: if the only instance in your zone is overloaded, preference makes it worse; and if zone A has two instances and zone B ten, those in A get far more work each. “The same number per zone” is the assumption behind it.'],
      c: ['tip', 'Filter first (zone, health), then choose (round robin).'], on: ['lb'], o: { mem: { l: 'LIST', c: ['A zone 1', 'B zone 1', 'C zone 2 → out', '→ choose'], hl: [0, 1] } }, note: 'spring.cloud.loadbalancer.configurations: zone-preference', m: ['which ones at all?', 'filter, then choose', 'uneven zones'] },
    { tag: 'SOLUTION', n: 'Pool, time', h: 'Beneath it: pool and time limits',
      p: ['Below everything there is a real HTTP client: Apache HttpClient 5, Jetty, Reactor Netty or the one from the JDK. It holds **connections** open, since TCP and TLS each cost round trips. Mind the limit: Apache by default allows **5** connections per target and 25 in total. With 50 virtual threads that all call the stock service, 45 of them wait for a connection, and it looks as if the other service were slow.',
          'There are three times, and all three have to be set. **Connection from the pool**: short. **Connect**: short, 200 to 500 ms, since in the data centre it takes one millisecond or never succeeds. **Read**: from the p99 of the service, plus some reserve, and shorter than what your own caller grants you. Without a read timeout a hanging service holds your threads for as long as it likes.'],
      c: ['warn', 'Virtual threads do not help if the pool only has 5 connections.'], on: ['pool'], bad: ['pool'], o: { mem: { l: 'POOL FOR stock', c: ['5 in use', '45 waiting', 'server: bored'], hl: [1] } }, note: 'spring.http.clients: { connect-timeout: 500ms, read-timeout: 2s }', m: ['how long?', '3 time limits', 'no read timeout'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'SOLUTION', n: 'Errors', h: 'Translate errors where the client is',
      p: ['`RestClient` throws `HttpClientErrorException` for 4xx, `HttpServerErrorException` for 5xx, and `ResourceAccessException` if no answer came. If these run through your whole application, business code knows about HTTP. Better: the client translates. A 404 becomes `UnknownSku` or an empty `Optional`, a 409 becomes `OutOfStock`, and the rest becomes “stock service not available”.',
          'With `defaultStatusHandler` this is one place for all methods of the interface. If the other service answers with **problem details** (RFC 9457), read its `type` instead of the text. And never pass a foreign error through unchanged: a 401 from the stock service means that **your** service has a wrong token; if your customer gets it, their app logs them out.'],
      c: ['key', '404 → UnknownSku. A foreign 401 is your 500 or 502.'], on: ['prox', 'code'], f: [['prox', 'code', 'bad', 'UnknownSku']], note: '.defaultStatusHandler(HttpStatusCode::is4xxClientError, (q, r) -> { throw new UnknownSku(…); })', m: ['whose error?', 'translate in the client', 'pass on 401'] },
    { tag: 'CASE', n: 'Tests', h: 'Testing a client: against a real port',
      p: ['Two levels. The business code gets a **hand-written** implementation of the interface: `StockClient fake = sku -> new Stock(sku, 7)`, quick and without a network. The client itself is tested against a real HTTP server on a random port, for example WireMock or, as in the tabs, `HttpServer` from the JDK. For Spring’s own test slices there is `@RestClientTest` with `MockRestServiceServer`.',
          'What you should check: path, query and headers of the request, unknown fields, 404, 500, an answer that is too slow, an answer that breaks off, an empty list of instances. Mocking `RestClient` with Mockito, on the other hand, checks practically nothing: the chain of `get().uri().retrieve()` always returns what you told it to, even if the URL is wrong.'],
      c: ['tip', 'Fake the interface for logic; use a real port for the client.'], on: ['code', 'prox', 'pool'], table: [['Test', 'with'], ['business logic', 'own implementation of the interface'], ['client', 'WireMock, HttpServer, @RestClientTest'], ['agreement', 'contract test'], ['**not**', '`mock(RestClient.class)`']], note: 'stubFor(get("/stock/lamp").willReturn(aResponse().withFixedDelay(3000)))', m: ['test what?', 'request and failure', 'mock(RestClient)'], hub: [['rest', 'contract-testing']] },
    { tag: 'CASE', n: 'gRPC, K8s', h: 'Case: ten pods, one is glowing',
      p: ['A team changes an internal interface to gRPC in Kubernetes. The service has ten pods. After the release one of them has 100 % CPU, nine have nothing to do. Scaling to twenty changes nothing. What is going on?',
          'gRPC uses HTTP/2, with one long-lived connection for all calls. The Kubernetes Service distributes **connections**, and there is only one per caller. Ways out: client-side distribution (a **headless** service gives all pod addresses by DNS, and the gRPC client gets the policy `round_robin`), a mesh or Envoy, which distributes per request, or as an aid a maximum connection age on the server (`maxConnectionAge`), so that connections are regularly distributed anew. The same thing happens with keep-alive in HTTP/1.1, only less visibly.'],
      c: ['key', 'L4 distributes connections, L7 and clients distribute requests.'], bad: ['ic'], on: ['ia'], o: { mem: { l: 'PODS', c: ['pod 1: 100 %', 'pods 2–10: 0 %'], hl: [0] } }, note: 'spec: { clusterIP: None }  +  round_robin in the client', m: ['why only one?', 'one connection', 'more pods'], hub: [['docker', 'container-networking']] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['A good client consists of layers with one task each: the interface describes, the balancer chooses, the pool connects, a handler translates errors. If something goes wrong, ask which layer it was: no instances, no free connection, no connection, no answer in time, or a wrong answer.',
          'Still missing is what happens if the other service fails for longer: do not go on asking, limit your own damage, and have an alternative ready. This is what Resilience4j is for in the next lesson.'],
      table: [['Layer', 'Rule'], ['interface', '`@HttpExchange`, record with only the necessary fields'], ['balancer', '`@LoadBalanced` only for service names'], ['choice', 'round robin is blind to load; best of two'], ['pool', 'size ≥ simultaneous calls per target'], ['time', 'pool, connect, read: set all three'], ['errors', 'translate in the client'], ['retry', 'next instance, GET only']],
      c: ['key', 'Which layer failed? The message tells you, if you separate them.'], on: ['prox', 'lb', 'pool'], note: 'describe · choose · connect · translate', m: ['what remains?', '7 rules', 'defaults unseen'] },
  ],
  code: { title: 'JAVA', name: 'BalancedClients.java', lib: 'Spring Boot 4.2 + Spring Cloud LoadBalancer 5.1', note: 'An HTTP interface over a @LoadBalanced RestClient, with two real instances. Then B is stopped without the list knowing it, and at the end there is a typing error in the service name.', src: `package shop;

import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.DiscoveryClient;
import org.springframework.cloud.client.loadbalancer.LoadBalanced;
import org.springframework.context.annotation.Bean;
import org.springframework.http.HttpStatusCode;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@SpringBootApplication
public class BalancedClients {
    record Stock(String sku, int count, String from) {}
    static class UnknownSku extends RuntimeException { UnknownSku(String m) { super(m); } }

    @HttpExchange("/stock")
    interface StockClient {                                                        // only the contract, Spring writes the class
        @GetExchange("/{sku}") Stock find(@PathVariable String sku);
        @PostExchange("/{sku}/reservations") Stock reserve(@PathVariable String sku, @RequestParam int count, @RequestHeader("Idempotency-Key") String key);
    }

    @Bean @LoadBalanced RestClient.Builder balanced() { return RestClient.builder(); }   // understands http://<service name>
    @Bean StockClient stockClient(@LoadBalanced RestClient.Builder builder) {
        RestClient rest = builder.baseUrl("http://stock")
                .defaultStatusHandler(HttpStatusCode::is4xxClientError, (q, r) -> { throw new UnknownSku(q.getURI().getPath() + " " + r.getStatusCode().value()); })
                .build();
        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(rest)).build().createClient(StockClient.class);
    }

    static HttpServer instance(String name) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        s.createContext("/stock/", x -> {
            boolean known = x.getRequestURI().getPath().startsWith("/stock/lamp");
            String key = x.getRequestHeaders().getFirst("Idempotency-Key");
            byte[] b = ("{\\"sku\\":\\"lamp\\",\\"count\\":" + (key == null ? 7 : 5) + ",\\"from\\":\\"" + name + "\\",\\"color\\":\\"new field\\"}").getBytes(StandardCharsets.UTF_8);
            x.getResponseHeaders().add("Content-Type", "application/json");
            x.sendResponseHeaders(known ? 200 : 404, b.length); x.getResponseBody().write(b); x.close();
        });
        s.start();
        return s;
    }
    static String uri(HttpServer s) { return "http://127.0.0.1:" + s.getAddress().getPort(); }

    public static void main(String[] args) throws Exception {
        HttpServer a = instance("A"), b = instance("B");
        var app = new SpringApplication(BalancedClients.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        String p = "spring.cloud.discovery.client.simple.instances.stock";
        app.setDefaultProperties(Map.of(p + "[0].uri", uri(a), p + "[1].uri", uri(b)));
        try (var ctx = app.run()) {
            System.out.println("instances: " + ctx.getBean(DiscoveryClient.class).getInstances("stock").size());
            StockClient client = ctx.getBean(StockClient.class);
            Map<String, Integer> hits = new TreeMap<>();
            for (int i = 0; i < 10; i++) hits.merge(client.find("lamp").from(), 1, Integer::sum);
            System.out.println("10 calls:  " + hits);
            System.out.println("reserve:   " + client.reserve("lamp", 2, "k-1").count() + " left");
            try { client.find("unicorn"); } catch (UnknownSku e) { System.out.println("404:       UnknownSku " + e.getMessage()); }

            b.stop(0);                                                             // one of the two dies, the list does not know it
            int ok = 0, refused = 0;
            for (int i = 0; i < 10; i++) try { client.find("lamp"); ok++; } catch (ResourceAccessException e) { refused++; }
            System.out.println("B is dead: " + ok + " ok, " + refused + " refused (no retry configured)");
            try { ctx.getBean(RestClient.Builder.class).build().get().uri("http://stocks/x").retrieve().toBodilessEntity(); }
            catch (IllegalStateException e) { System.out.println("typo:      " + e.getMessage()); }
        }
        a.stop(0);
        System.exit(0);
    }
}`, out: `instances: 2
10 calls:  {A=5, B=5}
reserve:   5 left
404:       UnknownSku /stock/unicorn 404
B is dead: 5 ok, 5 refused (no retry configured)
typo:      No instances available for stocks` },
  codes: [
    { title: 'JAVA', name: 'Choices.java', noviz: true, note: 'Four rules for the choice in a simulation: 200 calls per second, three instances with 4 workers each, one of them ten times slower. Compare median and p99.', src: `import java.util.*;
import java.util.function.*;

public class Choices {
    static class Node {
        final String name; final int millis; final PriorityQueue<Long> running = new PriorityQueue<>(); int calls; int most;
        Node(String name, int millis) { this.name = name; this.millis = millis; }
        int load(long now) { while (!running.isEmpty() && running.peek() <= now) running.poll(); return running.size(); }
        long start(long now) {                                                    // 4 workers, the rest waits
            int l = load(now);
            long begin = l < 4 ? now : new ArrayList<>(running).stream().sorted(Comparator.reverseOrder()).skip(3).findFirst().orElse(now);
            long end = Math.max(now, begin) + millis;
            running.add(end); calls++; most = Math.max(most, running.size());
            return end - now;
        }
    }
    interface Rule { Node pick(List<Node> nodes, long now); }

    static void run(String title, Rule rule) {
        List<Node> nodes = List.of(new Node("A", 20), new Node("B", 20), new Node("C", 200));     // C is ten times slower
        long[] times = new long[2000];
        for (int i = 0; i < times.length; i++) { long now = i * 5L; times[i] = rule.pick(nodes, now).start(now); }
        Arrays.sort(times);
        StringJoiner share = new StringJoiner(" ");
        for (Node n : nodes) share.add(n.name + "=" + n.calls);
        System.out.printf("%-18s %-22s median %3d ms, p99 %5d ms%n", title, share, times[1000], times[1980]);
    }

    public static void main(String[] args) {
        int[] turn = {0};
        Random random = new Random(7);
        run("round robin", (n, now) -> n.get(turn[0]++ % n.size()));
        run("random", (n, now) -> n.get(random.nextInt(n.size())));
        run("least load", (n, now) -> n.stream().min(Comparator.comparingInt((Node x) -> x.load(now))).orElseThrow());
        run("best of two", (n, now) -> {
            Node x = n.get(random.nextInt(n.size())), y = n.get(random.nextInt(n.size()));
            return x.load(now) <= y.load(now) ? x : y;
        });
    }
}`, out: `round robin        A=667 B=667 C=666      median  20 ms, p99 22740 ms
random             A=679 B=669 C=652      median  20 ms, p99 22095 ms
least load         A=1000 B=950 C=50      median  20 ms, p99   200 ms
best of two        A=887 B=888 C=225      median  20 ms, p99  1770 ms` },
    { title: 'JAVA', name: 'FeignDemo.java', lib: 'OpenFeign 13', note: 'The core of OpenFeign without Spring: an interface, an ErrorDecoder, time limits, and the difference between NEVER_RETRY and a Retryer.', src: `import com.sun.net.httpserver.HttpServer;
import feign.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

public class FeignDemo {
    interface StockApi {
        @RequestLine("GET /stock/{sku}") @Headers("Accept: text/plain") String find(@Param("sku") String sku);
    }
    static class Gone extends RuntimeException { Gone(String m) { super(m); } }

    public static void main(String[] args) throws Exception {
        int[] calls = {0};
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        s.createContext("/", x -> {
            calls[0]++;
            String path = x.getRequestURI().getPath();
            int status = path.endsWith("unicorn") ? 404 : path.endsWith("busy") && calls[0] < 3 ? 503 : 200;
            if (status == 503) x.getResponseHeaders().add("Retry-After", "0");
            byte[] b = ("7 x " + path).getBytes(StandardCharsets.UTF_8);
            x.sendResponseHeaders(status, b.length); x.getResponseBody().write(b); x.close();
        });
        s.start();
        String url = "http://127.0.0.1:" + s.getAddress().getPort();
        Feign.Builder builder = Feign.builder()
                .options(new Request.Options(1, TimeUnit.SECONDS, 2, TimeUnit.SECONDS, true))
                .errorDecoder((method, r) -> r.status() == 404 ? new Gone(method) : new StandardDecoder().decode(method, r));

        StockApi plain = builder.retryer(Retryer.NEVER_RETRY).target(StockApi.class, url);
        System.out.println(plain.find("lamp"));
        try { plain.find("unicorn"); } catch (Gone e) { System.out.println("404 -> Gone: " + e.getMessage()); }

        calls[0] = 0;
        try { plain.find("busy"); } catch (FeignException e) { System.out.println("NEVER_RETRY: " + e.status() + " after " + calls[0] + " call"); }
        calls[0] = 0;
        StockApi patient = builder.retryer(new Retryer.Default(1, 10, 3)).target(StockApi.class, url);
        System.out.println("Retryer(3): " + patient.find("busy") + " after " + calls[0] + " calls");
        s.stop(0);
    }
    static class StandardDecoder extends feign.codec.ErrorDecoder.Default {}
}`, out: `7 x /stock/lamp
404 -> Gone: StockApi#find(String)
NEVER_RETRY: 503 after 1 call
Retryer(3): 7 x /stock/busy after 3 calls` },
  ],
  quiz: [
    ['One of three instances is ten times slower. What does round robin do?', ['It skips it', 'It gives it a third of the calls all the same', 'It gives it a tenth', 'It stops it'], 1, 'It does not know the load; the queue there grows.'],
    ['A `@LoadBalanced` client calls `http://stocks/x`, but the service is called `stock`. Result?', ['DNS error', '404', 'No instances available for stocks', 'The call goes to stock'], 2, 'The host is treated as a service name.'],
    ['Which client do you choose for new code with Boot 4?', ['Ribbon', '`@FeignClient`', '`HttpURLConnection`', '`@HttpExchange` interface'], 3, 'Part of Spring Framework; Feign only gets corrections.'],
  ],
  cheat: ['Server-side: one address, extra hop. Client-side: list in the caller, choice per request.', '`@LoadBalanced RestClient.Builder` → `http://<service name>/…`; separate builder for external URLs.', '`@HttpExchange` + `@GetExchange` + `@ImportHttpServices(group=…)` (Spring 7).', 'OpenFeign: feature-complete; keep it, but do not start with it.', 'The balancer only chooses; retry on the next instance must be configured.', 'Round robin ignores load; best of two is cheap and good.', 'Pool per target (Apache default 5), plus connect, read and pool timeouts.', 'HTTP/2 and gRPC: L4 balancing sends everything to one pod.'],
}),

'resilience4j': lesson({
  min: 28,
  learn: ['Say which pattern helps against which kind of failure', 'Configure a circuit breaker and follow its three states', 'Set up retry with backoff, and exclude what must not be repeated', 'Limit simultaneous calls and calls per time', 'Combine several patterns in the right order', 'Write a fallback that does not hide the failure'],
  met: ['Question', 'Pattern', 'Trap'],
  boxes: [['call', 'Caller', 'user', 'order service'], ['re', 'Retry', 'route', 'try again'], ['cb', 'Circuit breaker', 'bolt', 'do not even ask'], ['bh', 'Bulkhead', 'layers', 'at most n at once'], ['tl', 'Time limiter', 'clock', 'at most x ms'], ['svc', 'Price service', 'server', 'sometimes ill']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The price service is ill. Do we fall ill as well?',
      p: ['The order service asks the price service for each article. One afternoon the price service does not answer any more, or only after 30 seconds. The threads of the order service wait. New requests come in and wait too. After a minute all are busy, and now even the page that needs no price at all is dead. A failure has **spread**.',
          'Not every error can be avoided, but the spreading can. **Resilience4j** is the usual library for this in Java. It contains small independent parts, each of which wraps a function: circuit breaker, retry, rate limiter, bulkhead and time limiter. Its predecessor Hystrix from Netflix has not been developed since 2018.'],
      c: ['key', 'Others will fail. The question is whether you fail with them.'], bad: ['svc'], on: ['call'], f: [['call', 'svc', 'bad', '30 s …']], note: '200 threads × 30 s waiting = nobody is left for the rest', m: ['why are we dead?', '5 small parts', 'waiting without limit'], hub: [['sys', 'circuit-breakers']] },
    { tag: 'CONCEPT', n: 'Which one?', h: 'Five parts, five different illnesses',
      p: ['A short stumble (a lost packet, a restart) is something for **retry**. A longer failure is something for the **circuit breaker**: stop asking for a while. A slow service needs a **time limit**. So that one slow service does not take up all threads, a **bulkhead** limits how many calls may be under way at the same time. And if the other side only permits 50 calls per second, a **rate limiter** on your side keeps to it.',
          'The most frequent mistake is to use one part against the wrong illness. Retry against an overload makes the overload worse. A circuit breaker without a time limit sees no errors, since a hanging call is no error yet. So the time limit always comes first; it turns “hangs” into “failed”, and everything else can work with that.'],
      table: [['Illness', 'Part'], ['short stumble', 'Retry'], ['down for longer', 'CircuitBreaker'], ['slow, hanging', 'time limit'], ['occupies all threads', 'Bulkhead'], ['quota of the other side', 'RateLimiter']],
      c: ['key', 'Time limit first. Without it the rest sees nothing.'], on: ['re', 'cb', 'bh', 'tl'], note: 'hangs → time limit → failed → counted', m: ['which illness?', 'time limit first', 'retry against overload'] },
    { tag: 'CONCEPT', n: 'Circuit breaker', h: 'Circuit breaker: closed, open, half open',
      p: ['**Closed** is the normal state: calls go through, and their results are recorded in a **window**, for example the last 4. If the failure rate reaches 50 %, it changes to **open**: now calls are refused immediately with `CallNotPermittedException`, without a network. That protects you (no waiting) and the other side (peace to recover).',
          'After a waiting time a few **trial calls** are let through: **half open**. If they are successful, it closes, otherwise it opens again. In the first code tab the fourth error opens it, calls 5 and 6 do not reach the service any more, and after the wait two trial calls close it. Notice the line “still OPEN”: by default the change to half open only happens with the **next call**, there is no timer.'],
      c: ['key', 'CLOSED → too many errors → OPEN → wait → HALF_OPEN → trial → CLOSED.'], on: ['cb'], bad: ['svc'], f: [['call', 'cb', 'bad', 'refused at once']], o: { mem: { l: 'WINDOW 4', c: ['✗', '✗', '✗', '✗ → OPEN', 'call 5 refused', 'call 6 refused'], hl: [3] } }, note: 'real calls: 4 of 6', m: ['ask again?', 'OPEN: no', 'it changes only with a call'] },
    { tag: 'PROBLEM', n: 'Defaults', h: 'The defaults: why your breaker never opens',
      p: ['The default window has 100 calls, and at least **100** must have been recorded before a rate is calculated at all. With an endpoint that is called ten times an hour, the breaker needs ten hours. This is why the first test by hand always disappoints: twenty errors, and nothing happens. Set `minimumNumberOfCalls` according to your traffic, for example 10 or 20, or a **time-based** window of the last 30 seconds.',
          'The second default worth knowing: slow calls count only from **60 seconds**. Set `slowCallDurationThreshold` to what is really too slow for you, such as 1 s; then the breaker opens as well if 80 % of the calls are slow without a single error. The waiting time in the open state is 60 s; for services which are back quickly, 5 to 10 s are enough.'],
      table: [['Setting', 'default', 'often better'], ['slidingWindowSize', '100 calls', '20–50, or 30 s'], ['minimumNumberOfCalls', '100', '10–20'], ['failureRateThreshold', '50 %', '50 %'], ['slowCallDurationThreshold', '60 s', '1–2 s'], ['waitDurationInOpenState', '60 s', '5–10 s'], ['calls in half open', '10', '3–5']],
      c: ['warn', '20 errors and still closed? minimumNumberOfCalls is 100.'], on: ['cb'], bad: ['cb'], note: 'failure rate = -1 % until minimumNumberOfCalls is reached', m: ['why not open?', 'minimum 100', 'defaults kept'] },
    { tag: 'CONCEPT', n: 'What counts?', h: 'What is a failure? A 404 is not one',
      p: ['By default every exception counts. But if a customer asks for an article that does not exist, the service answers 404, your client throws `UnknownSku`, and with a hundred such customers the breaker opens, although the service is in perfect health. So state what counts: `recordExceptions` (connection refused, time limit, 5xx), and `ignoreExceptions` for errors caused by the caller.',
          'Ignored ones count neither as success nor as failure. The other way round, a result without an exception can also be a failure, for example an answer with `status: ERROR`; for this there is `recordResult`. And one breaker **per service** is mostly right: if one instance out of ten fails, that is the job of the load balancer. If one endpoint of the service is much slower than the others, it gets its own.'],
      c: ['key', 'Count failures of the service, not mistakes of the caller.'], on: ['cb', 'svc'], note: 'ignoreExceptions: [ shop.UnknownSku ]', m: ['is 404 a failure?', 'no', '4xx opens the breaker'], o: { mem: { l: 'COUNTS?', c: ['timeout ✓', '503 ✓', 'refused ✓', '404 ✗', '400 ✗'], hl: [0, 1, 2] } } },
    { tag: 'SOLUTION', n: 'Retry', h: 'Retry: with growing pauses, and not for everything',
      p: ['`Retry` calls again until it works or `maxAttempts` is reached. The default is **three attempts in total** (not three repetitions) with 500 ms between them. Better are growing pauses, for instance 100, 200, 400 ms, with **random** variation (`ofExponentialRandomBackoff`), so that a thousand callers do not all come back at the same moment.',
          'Repeat only what may be repeated: reading calls, or writing ones with an idempotency key. Only errors which can pass: refused, 503, perhaps the time limit. A 400 remains a 400. And add up the time: three attempts at 2 s each plus pauses are 6.3 s; your own caller has perhaps long since given up. Repeat at **one** level only, or 3 × 3 × 3 calls arrive at the bottom.'],
      c: ['warn', 'maxAttempts = 3 means one call and two repetitions.'], on: ['re'], bad: ['svc'], f: [['re', 'svc', 'bad', '1 ✗'], ['re', 'svc', 'bad', '2 ✗'], ['re', 'svc', 'good', '3 ✓']], note: 'attempt 1 failed, wait 10 ms → attempt 2 failed, wait 20 ms', m: ['how often?', '3 with backoff + jitter', 'POST without a key'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Bulkhead', h: 'Bulkhead: a ship with compartments',
      p: ['A ship has walls between its compartments, so a hole does not sink everything. A **bulkhead** permits, say, at most 20 simultaneous calls to the price service. If it hangs, 20 threads hang, and the other 180 continue to serve the rest. Whoever comes too much gets `BulkheadFullException` at once (`maxWaitDuration` is 0) or waits for a short time.',
          'There are two types. The **semaphore** variant counts in the thread of the caller; it is light and suits virtual threads. The **thread pool** variant runs the call in its own pool with a queue, and returns a `CompletionStage`. With virtual threads, bulkheads have become more important, not less: earlier the 200 Tomcat threads were an involuntary limit, now 10 000 calls can run to a service that can cope with 50.'],
      c: ['key', 'At most n under way: a hole floods one compartment only.'], on: ['bh'], o: { mem: { l: '200 THREADS', c: ['20 hang at the price', '180 work'], hl: [1] } }, note: 'n ≈ calls per second × duration + reserve: 50/s × 0.1 s = 5 → 20', m: ['how many hang?', 'semaphore', 'no limit with virtual threads'] },
    { tag: 'CONCEPT', n: 'Rate, time', h: 'Rate limiter and time limiter',
      p: ['The **rate limiter** permits n calls per period, such as 50 per second. It limits **your** calls to others: the SMS provider bills or blocks above the quota. It counts per instance; with four instances each one gets a quarter, or you need a common store. The default (50 per 500 **nanoseconds**) limits practically nothing, so always set it.',
          'The **time limiter** ends waiting. It needs a `Future` or `CompletionStage`, because a normal method call cannot be interrupted from outside. On expiry it calls `cancel(true)`; whether the work really stops depends on whether it reacts to interruption. For an HTTP call, the read timeout of the client is therefore the better limit: it closes the connection. Take the time limiter for work which has no time limit of its own.'],
      c: ['tip', 'HTTP: read timeout of the client. The rest: time limiter.'], on: ['tl', 'bh'], note: 'limitForPeriod: 2, limitRefreshPeriod: 1m → [ok, ok, RequestNotPermitted]', m: ['too fast, too long?', 'quota | limit', 'default 50 per 500 ns'], hub: [['sys', 'rate-limiting']] },
    { tag: 'THEORY', n: 'Order', h: 'Which one is outside? The order changes the meaning',
      p: ['With the annotations, Resilience4j uses a fixed order: `Retry( CircuitBreaker( RateLimiter( TimeLimiter( Bulkhead( call )))))`. So the retry is **outside**: each attempt passes through the breaker and counts there. If the breaker opens during the attempts, the next one is refused at once. You see it in part 5 of the first tab: 3 real calls, then 1, then 0.',
          'The other way round (breaker outside, retry inside) the breaker only sees the final result of three attempts; it needs three times as many errors to open. The time limit must be inside the retry, so that it applies to **each** attempt. If you want a limit for the whole, put a second one outside. And tell the retry to ignore `CallNotPermittedException`, otherwise it waits and asks a breaker that has just said no.'],
      c: ['key', 'Retry outside, breaker inside, time limit per attempt.'], on: ['re', 'cb', 'tl', 'bh'], f: [['re', 'cb', 'good', '1'], ['re', 'cb', 'good', '2'], ['cb', 'svc', 'bad', '✗']], o: { mem: { l: 'REAL CALLS', c: ['1st: 3', '2nd: 1, then OPEN', '3rd: 0'], hl: [2] } }, note: 'Retry(CircuitBreaker(RateLimiter(TimeLimiter(Bulkhead(fn)))))', m: ['who is outside?', 'Retry', 'retrying against OPEN'] },
    { tag: 'SOLUTION', n: 'With Spring', h: 'With Spring: annotations, values in YAML',
      p: ['With `resilience4j-spring-boot4` and AspectJ you write `@CircuitBreaker(name = "price")` and `@Retry(name = "price")` on a method, and the values are in the YAML under `resilience4j.circuitbreaker.instances.price`. `configs.default` applies to all that do not say otherwise. The order of the annotations in the source has no influence.',
          'As with `@Transactional`, this works by a **proxy**. A call from the same class goes past it: in the second code tab, `inside()` makes one real call and gets the bare exception, with neither retry nor fallback. Besides this library there are also Spring’s own means: Spring Framework 7 has `@Retryable` and `@ConcurrencyLimit` in the core (with `@EnableResilientMethods`), so for retry and a simple limit alone you no longer need an additional dependency.'],
      v: 'Resilience4j 2.4 / Spring 7', c: ['warn', 'this.price() goes past the proxy: no protection.'], on: ['re', 'cb'], bad: ['call'], note: '@Retry(name = "price", fallbackMethod = "last") @CircuitBreaker(name = "price")', m: ['how in Spring?', 'annotation + YAML', 'self-invocation'] },
    { tag: 'PROBLEM', n: 'Fallback', h: 'The fallback in the wrong place switches off the retry',
      p: ['A fallback method has the same parameters plus an exception at the end; the most special type fits. In the second code tab the first method has the fallback on the **circuit breaker**, that is, inside. It turns the exception into a value. The retry outside sees a success and does **not** repeat: one real call instead of three. No message, no warning.',
          'So the fallback belongs on the **outermost** annotation, the retry. And what does it return? Good ones are: the last known price with a note about its age, an empty list of recommendations, “we will send you the confirmation later”. Bad ones are: price 0, stock 0, “payment accepted”. If there is no honest answer, let the error through. A fallback that is hardly ever used is also hardly ever tested; test it on purpose.'],
      c: ['warn', 'Fallback inside = success for the retry outside.'], on: ['re'], bad: ['cb'], table: [['Fallback on', 'real calls'], ['`@CircuitBreaker` (inside)', '1, no retry'], ['`@Retry` (outside)', '3'], ['none, same class', '1, exception']], note: 'String last(String sku, CallNotPermittedException e)', m: ['where?', 'outermost one', 'price 0'] },
    { tag: 'SOLUTION', n: 'Watching', h: 'You must see it: metrics and events',
      p: ['A breaker which opens unnoticed is dangerous: customers see yesterday’s prices for three days and nobody knows. With Micrometer there are values such as `resilience4j_circuitbreaker_state`, `…_failure_rate`, `…_not_permitted_calls_total`, for retry `…_retry_calls_total` by kind (successful without retry, with retry, failed). Set an alarm on “open for more than a minute”, and look at the rate of fallbacks.',
          'The number of successful repetitions is an early warning: if 10 % of the calls only work at the second attempt, something is ill that nobody complains about yet. Events (`getEventPublisher().onStateTransition`) go into the log. Do **not** connect the state of the breaker with the liveness probe: if the price service is down, Kubernetes would restart the order service, which is perfectly healthy.'],
      c: ['tip', 'Alarm on OPEN; watch the share that needed a retry.'], on: ['cb', 're'], note: 'resilience4j_circuitbreaker_state{name="price",state="open"} 1', m: ['who sees it?', 'metrics + alarm', 'breaker in the liveness probe'], hub: [['sys', 'observability']] },
    { tag: 'CASE', n: 'Case', h: 'Case: the healing that made everyone ill',
      p: ['Black Friday. The price service is overloaded, answers slowly, and time limits strike. Each caller has a retry with three attempts at fixed intervals of 500 ms. From 1000 requests per second there are now 3000, all in the same rhythm. The service cannot recover: whenever it restarts, it is overrun at once. That is a **retry storm**.',
          'The way out, in this order: switch retry off or limit it (a **retry budget**: at most 10 % additional calls), use random pauses, let breakers open, and on the side of the price service reject early with 503 and `Retry-After` rather than queue everything. Afterwards increase the load step by step. Lesson: a retry helps the individual and harms everybody if all do it. With an overload the only medicine is **fewer** calls.'],
      c: ['key', 'Against overload only fewer calls help, never more.'], bad: ['re', 'svc'], o: { mem: { l: 'CALLS PER SECOND', c: ['1000 normal', '× 3 attempts', '3000 into an ill service'], hl: [2] } }, note: 'retry budget: repetitions ≤ 10 % of the calls', m: ['what helps?', 'fewer calls', 'fixed interval'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Start small: time limits everywhere; retry for reading calls; a breaker for each remote service on whose failure you can do something sensible; a bulkhead if one slow service could take everything with it. Each further part is one more thing that can be configured wrongly.',
          'And test it: a fake service that answers slowly, fails, and recovers. What you have not seen happening in a test will surprise you in production.'],
      table: [['Part', 'Rule'], ['time limit', 'always, and first'], ['retry', '3 attempts, backoff + jitter, idempotent only'], ['breaker', 'minimum calls to suit the traffic; ignore 4xx'], ['bulkhead', 'rate × duration + reserve'], ['order', 'retry outside'], ['fallback', 'outermost, honest, measured'], ['probe', 'breaker not in liveness']],
      c: ['key', 'Fail fast, repeat little, say honestly what is missing.'], on: ['re', 'cb', 'bh', 'tl'], note: 'limit → count → stop → try → recover', m: ['what remains?', '7 rules', 'untested'] },
  ],
  code: { title: 'JAVA', name: 'ResilienceBasics.java', lib: 'Resilience4j 2.4', note: 'All five parts without Spring, with small numbers so that you see each change: states of the breaker, backoff, a full bulkhead, a used-up quota, a time limit, and retry outside of a breaker.', src: `import io.github.resilience4j.bulkhead.*;
import io.github.resilience4j.circuitbreaker.*;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig.SlidingWindowType;
import io.github.resilience4j.core.IntervalFunction;
import io.github.resilience4j.ratelimiter.*;
import io.github.resilience4j.retry.*;
import io.github.resilience4j.timelimiter.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Supplier;

public class ResilienceBasics {
    static int calls;
    static boolean broken = true;
    static String price() { calls++; if (broken) throw new IllegalStateException("503"); return "9.90"; }

    static String attempt(Callable<String> c) { try { return c.call(); } catch (Exception e) { return e.getClass().getSimpleName(); } }

    public static void main(String[] args) throws Exception {
        CircuitBreaker cb = CircuitBreaker.of("price", CircuitBreakerConfig.custom()
                .slidingWindowType(SlidingWindowType.COUNT_BASED).slidingWindowSize(4).minimumNumberOfCalls(4).failureRateThreshold(50)
                .waitDurationInOpenState(Duration.ofMillis(200)).permittedNumberOfCallsInHalfOpenState(2).build());
        cb.getEventPublisher().onStateTransition(e -> System.out.println("      " + e.getStateTransition()));
        System.out.println("1) circuit breaker");
        for (int i = 1; i <= 6; i++) System.out.println("   call " + i + ": " + attempt(() -> cb.executeSupplier(ResilienceBasics::price)));
        System.out.println("   real calls: " + calls + ", state " + cb.getState());
        Thread.sleep(250);
        broken = false;
        System.out.println("   after the wait, still " + cb.getState());
        for (int i = 1; i <= 2; i++) System.out.println("   trial " + i + ": " + attempt(() -> cb.executeSupplier(ResilienceBasics::price)));

        System.out.println("2) retry");
        broken = true; calls = 0;
        Retry retry = Retry.of("price", RetryConfig.custom().maxAttempts(3)
                .intervalFunction(IntervalFunction.ofExponentialBackoff(Duration.ofMillis(10), 2)).ignoreExceptions(IllegalArgumentException.class).build());
        retry.getEventPublisher().onRetry(e -> System.out.println("      attempt " + e.getNumberOfRetryAttempts() + " failed, wait " + e.getWaitInterval().toMillis() + " ms"));
        System.out.println("   " + attempt(() -> retry.executeSupplier(ResilienceBasics::price)) + " after " + calls + " calls");
        calls = 0;
        attempt(() -> retry.executeSupplier(() -> { calls++; throw new IllegalArgumentException("400"); }));
        System.out.println("   a mistake of the caller: " + calls + " call");

        System.out.println("3) bulkhead and rate limiter");
        Bulkhead bulkhead = Bulkhead.of("price", BulkheadConfig.custom().maxConcurrentCalls(2).maxWaitDuration(Duration.ZERO).build());
        bulkhead.tryAcquirePermission(); bulkhead.tryAcquirePermission();         // two calls are under way
        System.out.println("   third at the same time: " + attempt(() -> bulkhead.executeSupplier(() -> "ok")));
        RateLimiter limiter = RateLimiter.of("sms", RateLimiterConfig.custom().limitForPeriod(2).limitRefreshPeriod(Duration.ofMinutes(1)).timeoutDuration(Duration.ZERO).build());
        List<String> l = new ArrayList<>();
        for (int i = 0; i < 3; i++) l.add(attempt(() -> limiter.executeSupplier(() -> "ok")));
        System.out.println("   2 per minute: " + l);

        System.out.println("4) time limiter");
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            TimeLimiter time = TimeLimiter.of(Duration.ofMillis(50));
            System.out.println("   " + attempt(() -> time.executeFutureSupplier(() -> pool.submit(() -> { Thread.sleep(2000); return "late"; }))));
        }

        System.out.println("5) together, with a fallback");
        calls = 0;
        CircuitBreaker fresh = CircuitBreaker.of("p2", CircuitBreakerConfig.custom().slidingWindowSize(4).minimumNumberOfCalls(4).build());
        Supplier<String> guarded = Retry.decorateSupplier(retryQuiet(), CircuitBreaker.decorateSupplier(fresh, ResilienceBasics::price));   // retry outside
        for (int i = 1; i <= 3; i++) {
            int before = calls;
            String result;
            try { result = guarded.get(); }
            catch (CallNotPermittedException e) { result = "yesterday's price (open)"; }
            catch (IllegalStateException e) { result = "yesterday's price (failed)"; }
            System.out.println("   " + result + ", real calls " + (calls - before));
        }
    }
    static Retry retryQuiet() {
        return Retry.of("quiet", RetryConfig.custom().maxAttempts(3).waitDuration(Duration.ofMillis(1)).ignoreExceptions(CallNotPermittedException.class).build());
    }
}`, out: `1) circuit breaker
   call 1: IllegalStateException
   call 2: IllegalStateException
   call 3: IllegalStateException
      State transition from CLOSED to OPEN
   call 4: IllegalStateException
   call 5: CallNotPermittedException
   call 6: CallNotPermittedException
   real calls: 4, state OPEN
   after the wait, still OPEN
      State transition from OPEN to HALF_OPEN
   trial 1: 9.90
      State transition from HALF_OPEN to CLOSED
   trial 2: 9.90
2) retry
      attempt 1 failed, wait 10 ms
      attempt 2 failed, wait 20 ms
   IllegalStateException after 3 calls
   a mistake of the caller: 1 call
3) bulkhead and rate limiter
   third at the same time: BulkheadFullException
   2 per minute: [ok, ok, RequestNotPermitted]
4) time limiter
   TimeoutException
5) together, with a fallback
   yesterday's price (failed), real calls 3
   yesterday's price (open), real calls 1
   yesterday's price (open), real calls 0` },
  codes: [
    { title: 'JAVA', name: 'ResilienceBoot.java', lib: 'Spring Boot 4.2 + Resilience4j 2.4 + AspectJ', note: 'The same with annotations. Compare the number of real calls: a fallback on the inner annotation switches off the retry, and a call from the same class has no protection at all.', src: `package shop;

import io.github.resilience4j.circuitbreaker.*;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import java.util.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.stereotype.Component;

@SpringBootApplication
public class ResilienceBoot {
    @Component
    static class Prices {
        private int calls;
        public int calls() { return calls; }

        @Retry(name = "price")
        @CircuitBreaker(name = "hidden", fallbackMethod = "last")                  // the fallback sits on the INNER one
        public String wrong(String sku) { calls++; throw new IllegalStateException("503"); }

        @Retry(name = "price", fallbackMethod = "last")                            // the fallback sits on the OUTER one
        @CircuitBreaker(name = "right")
        public String right(String sku) { calls++; throw new IllegalStateException("503"); }

        public String inside(String sku) { return right(sku); }                    // self-invocation: past the proxy

        String last(String sku, CallNotPermittedException e) { return "cached (open)"; }
        String last(String sku, Exception e) { return "cached"; }
    }

    static void show(String title, Prices p, java.util.function.Function<String, String> f, int times) {
        System.out.println(title);
        for (int i = 0; i < times; i++) {
            int before = p.calls();
            String r;
            try { r = f.apply("lamp"); } catch (RuntimeException e) { r = e.getClass().getSimpleName(); }
            System.out.println("   " + r + ", real calls " + (p.calls() - before));
        }
    }

    public static void main(String[] args) {
        var app = new SpringApplication(ResilienceBoot.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setDefaultProperties(Map.of(
                "resilience4j.retry.instances.price.max-attempts", "3",
                "resilience4j.retry.instances.price.wait-duration", "1ms",
                "resilience4j.retry.instances.price.ignore-exceptions", "io.github.resilience4j.circuitbreaker.CallNotPermittedException",
                "resilience4j.circuitbreaker.configs.default.sliding-window-size", "6",
                "resilience4j.circuitbreaker.configs.default.minimum-number-of-calls", "6"));
        try (var ctx = app.run()) {
            Prices p = ctx.getBean(Prices.class);
            show("fallback on the circuit breaker:", p, p::wrong, 2);
            show("fallback on the retry:", p, p::right, 3);
            show("called from the same class:", p, p::inside, 1);
            System.out.println("state of right: " + ctx.getBean(CircuitBreakerRegistry.class).circuitBreaker("right").getState());
        }
    }
}`, out: `fallback on the circuit breaker:
   cached, real calls 1
   cached, real calls 1
fallback on the retry:
   cached, real calls 3
   cached, real calls 3
   cached (open), real calls 0
called from the same class:
   IllegalStateException, real calls 1
state of right: OPEN` },
    { title: 'YAML', name: 'application.yml', note: 'A sensible starting point with common defaults and one exception.', src: `resilience4j:
  circuitbreaker:
    configs:
      default:
        sliding-window-type: TIME_BASED
        sliding-window-size: 30                     # seconds
        minimum-number-of-calls: 20                 # default 100: often never reached
        failure-rate-threshold: 50
        slow-call-duration-threshold: 1s            # default 60s
        slow-call-rate-threshold: 80
        wait-duration-in-open-state: 10s
        permitted-number-of-calls-in-half-open-state: 5
        ignore-exceptions: [ shop.stock.UnknownSku ]
    instances:
      price: { base-config: default }
      payment: { base-config: default, wait-duration-in-open-state: 30s }
  retry:
    instances:
      price:
        max-attempts: 3                             # including the first one
        wait-duration: 100ms
        enable-exponential-backoff: true
        exponential-backoff-multiplier: 2
        enable-randomized-wait: true
        ignore-exceptions:
          - io.github.resilience4j.circuitbreaker.CallNotPermittedException
          - shop.stock.UnknownSku
      # payment: no retry without an idempotency key
  bulkhead.instances.price: { max-concurrent-calls: 20, max-wait-duration: 0 }
management.endpoints.web.exposure.include: health,prometheus` },
  ],
  quiz: [
    ['Twenty calls in a row have failed, and the breaker (defaults) is still closed. Why?', ['It is broken', 'It needs at least 100 recorded calls', 'Exceptions do not count', 'It only counts 404'], 1, 'minimumNumberOfCalls is 100 by default.'],
    ['`@Retry` and `@CircuitBreaker(fallbackMethod = …)` are on a method that fails. How many real calls?', ['0', '1', '3', '6'], 1, 'The inner fallback turns the error into a value, so the retry sees a success.'],
    ['What helps an overloaded service?', ['More retries', 'Longer time limits', 'Fewer calls', 'A fixed retry interval'], 2, 'Open breakers, limits and early rejection reduce the load.'],
  ],
  cheat: ['Time limit first, then retry, breaker, bulkhead, rate limiter as needed.', 'Breaker: CLOSED → OPEN → HALF_OPEN; defaults 100 calls, 50 %, 60 s; `CallNotPermittedException`.', 'Set `minimumNumberOfCalls`, `slowCallDurationThreshold`, `ignoreExceptions` (4xx).', 'Retry: `maxAttempts` includes the first call; exponential + random; idempotent only.', 'Bulkhead ≈ rate × duration + reserve; more important with virtual threads.', 'Order: `Retry(CircuitBreaker(RateLimiter(TimeLimiter(Bulkhead(fn)))))`.', 'Fallback on the **outermost** annotation, honest and measured.', 'Proxy: no protection for `this.method()`.', 'Never in the liveness probe.'],
}),

'spring-cloud-stream-contract': lesson({
  min: 27,
  learn: ['Write message processing as a function and connect it to a broker by configuration', 'Explain binder, binding, destination and group', 'Say what happens to a message that fails', 'Describe how Spring Cloud Contract tests both sides with one file', 'Name what Spring Cloud Kubernetes adds, and when it is unnecessary', 'Explain dynamic secrets with a lease from Vault'],
  met: ['Question', 'Project', 'Trap'],
  boxes: [['in', 'orders', 'layers', 'topic'], ['fn', 'Function', 'code', 'check | bill'], ['out', 'invoices', 'layers', 'topic'], ['dlq', 'orders.DLT', 'folder', 'failed ones'], ['ct', 'Contract', 'doc', 'one file, two tests'], ['va', 'Vault', 'lock', 'secrets with an end']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four tools from the box: which problem does each solve?',
      p: ['Spring Cloud is not one product but a box with some twenty projects. You know the gateway, configuration, load balancing and circuit breaker already. Four more turn up in job advertisements and interviews: **Stream**, **Contract**, **Kubernetes** and **Vault**.',
          'Each answers its own question. How do I process messages without tying my code to Kafka or RabbitMQ? How do I notice **before** the release that a change breaks another team? What do I still need from Spring if Kubernetes already does so much? And how do I get passwords which nobody knows, and which expire by themselves? For each of them you will also see when to leave it in the box.'],
      c: ['key', 'First the problem, then the project. You need none of them by default.'], on: ['fn', 'ct', 'va'], note: 'Stream · Contract · Kubernetes · Vault', m: ['what for?', '4 projects', 'taking them all'] },
    { tag: 'CONCEPT', n: 'Function', h: 'Stream: your code is a function, nothing else',
      p: ['In Spring Cloud Stream you write a bean of type `Function<Order, Invoice>`, `Consumer<Order>` or `Supplier<Tick>`. The framework reads messages from the broker, converts the JSON to `Order`, calls your function, converts the result, and sends it on. The code contains no topic, no broker, no `poll`.',
          'Which broker it is, is decided by the **binder** on the classpath: Kafka, RabbitMQ, Kafka Streams or Pulsar. The first code tab uses the **test binder**, which works in memory: the same functions, no broker, a test in a few seconds. Several functions can be connected with `|`: `check|bill` is a pipeline whose parts can be tested individually with a simple `apply`.'],
      c: ['key', 'Code = function. Broker = binder on the classpath.'], on: ['in', 'fn', 'out'], f: [['in', 'fn', 'good', 'Order'], ['fn', 'out', 'good', 'Invoice']], note: '@Bean Function<Order, Invoice> bill() { return o -> …; }', m: ['where is Kafka?', 'in the binder', 'broker API in business code'] },
    { tag: 'CONCEPT', n: 'Binding', h: 'Bindings: the connection by name',
      p: ['Each function has an input and an output with a generated name: `bill-in-0` and `bill-out-0`. This is a **binding**. In the YAML you connect it with a **destination** (topic or exchange) and a **group**. The group is the most important word: instances with the same group **share** the messages, and each group gets all of them.',
          'If you forget the group, every instance gets an **anonymous** one. Then all three instances each process every order, and after a restart messages which arrived in the meantime are lost, since an anonymous group has no saved position. This is mostly noticed only when there is a second instance, that is, in production. If there are several functions, name those to be bound in `spring.cloud.function.definition`, separated by `;`.'],
      c: ['warn', 'Without a group each instance processes everything.'], on: ['in', 'fn'], bad: ['fn'], o: { mem: { l: 'order o1, 3 INSTANCES', c: ['group billing: 1 ×', 'no group: 3 ×'], hl: [1] } }, note: 'spring.cloud.stream.bindings.bill-in-0: { destination: orders, group: billing }', m: ['who gets it?', 'group shares', 'group forgotten'], hub: [['kafka', 'consumer-groups']] },
    { tag: 'PROBLEM', n: 'Failure', h: 'The function throws: three attempts, then what?',
      p: ['An order with a negative amount arrives, and `check` throws. The framework calls the function again: **three attempts** in total by default, with growing pauses. The first code tab counts them. This helps for short failures. For a wrong message it is useless, since it will still be wrong the third time.',
          'And after this? By default the error is logged and the message is **gone**: the position moves on. So for important data configure a **dead letter** destination: `enableDlq: true` with Kafka, `autoBindDlq: true` with RabbitMQ. There the message lies with the reason in its headers until somebody looks. This requires an alarm and a way back. Exclude exceptions that will never succeed from the repetition with `retryable-exceptions`.'],
      c: ['warn', 'By default a message is lost after 3 attempts. Switch on the DLQ.'], on: ['fn'], bad: ['in'], f: [['fn', 'dlq', 'bad', 'after 3']], o: { mem: { l: 'ORDER o2', c: ['1 ✗', '2 ✗', '3 ✗', '→ DLQ, or gone'], hl: [3] } }, note: 'bad order: 3 attempts, invoice: nothing', m: ['where to?', 'DLQ + alarm', 'only a line in the log'], hub: [['kafka', 'retries-dlq']] },
    { tag: 'SOLUTION', n: 'StreamBridge', h: 'Sending from ordinary code: StreamBridge',
      p: ['A function reacts to a message. But the most frequent case is different: a REST controller saves an order and afterwards wants to send a message. For this there is `StreamBridge`: `streamBridge.send("invoices", new Invoice(…))`. The target is a binding or simply a destination.',
          'Note the old problem from the saga lesson: saving and sending are **two** steps. If the process dies between them, the message is missing. `StreamBridge` does not solve this; for facts that must not get lost, you write into an **outbox** in the same transaction. For headers, such as the key for the partition, send a `Message` built with `MessageBuilder`; the function in the code tab does the same for its answer.'],
      c: ['tip', 'Reacting = function. Sending from code = StreamBridge (or outbox).'], on: ['fn', 'out'], f: [['fn', 'out', 'good', 'send()']], note: 'streamBridge.send("invoices", new Invoice("o3", "5.00"))', m: ['how do I send?', 'StreamBridge', 'save + send without outbox'], hub: [['kafka', 'outbox']] },
    { tag: 'TRADE-OFF', n: 'Stream or direct?', h: 'Stream, or directly Spring Kafka?',
      p: ['The promise is: exchange the broker without changing the code. In practice hardly anybody changes the broker, and the common interface only covers what all have in common. Offsets, transactions, partitions, headers and priorities are configured by properties of the respective binder, so the YAML knows very well that it is Kafka.',
          'Stream is good for many small steps of the type “read, transform, write”, for teams with different brokers, and because the functions can be tested so easily. With **Spring Kafka** or Spring AMQP directly you have full control and find more examples; that is what the next module shows. My advice: one broker and special requirements: directly. Many simple pipelines: Stream. But not both in the same service.'],
      table: [['', 'Cloud Stream', 'Spring Kafka / AMQP'], ['code', 'functions', 'listener, template'], ['configuration', 'much YAML', 'YAML + beans'], ['special features', 'by binder properties', 'directly'], ['test without a broker', 'test binder', 'mocks, embedded broker'], ['good for', 'pipelines', 'full control']],
      c: ['tip', 'Exchangeable brokers are seldom the real benefit; simple functions are.'], on: ['fn'], note: 'read → transform → write: Stream', m: ['which one?', 'pipelines | control', 'both mixed'] },
    { tag: 'PROBLEM', n: 'Contract: why?', h: 'Both sides green, together red',
      p: ['The order team tests its client against a WireMock stub that it has written itself: `count: 7`. The stock team renames the field to `available` and adapts its own tests. Both builds are green. In production the order service reads `null`. The stub was a **memory** of how the other side used to be, and nobody has checked it against reality.',
          'A test with all services together would find it, but such environments are slow, often broken, and say “something is wrong” rather than “what”. The idea of **contract tests** is: one file describes an example of request and response, and **both** sides are tested with precisely this file. If one deviates, its **own** build becomes red, before the release.'],
      c: ['key', 'A stub nobody checks is a memory, not a test.'], on: ['ct'], bad: ['fn', 'out'], note: 'stub: { count: 7 }     reality: { available: 7 }', m: ['why did nobody notice?', 'one file for both', 'self-written stubs'], hub: [['rest', 'contract-testing']] },
    { tag: 'SOLUTION', n: 'Contract: how?', h: 'One file: a test here, a stub there',
      p: ['In **Spring Cloud Contract** the file lies with the **provider**, in YAML, Groovy, Java or Kotlin. The build plugin generates a JUnit test from it, which calls the real controller and compares the answer. If it is green, the plugin creates a **stub jar** with WireMock files and uploads it to the repository like any other library.',
          'The consumer writes `@AutoConfigureStubRunner(ids = "shop:stock:+:stubs")` on its test. A WireMock starts with exactly those answers which the provider has proved. The second code tab shows the core in 80 lines: the same two contracts supply the stub and check three versions of the provider. The new field does no harm; the renamed one and the wrong status are found.'],
      c: ['key', 'Contract → generated test (provider) + stub (consumer).'], on: ['ct'], f: [['ct', 'fn', 'good', 'test'], ['ct', 'out', 'good', 'stub']], table: [['Provider', 'Result'], ['1.0', 'ok, ok'], ['1.1 one more field', 'ok, ok'], ['2.0 renamed', 'BROKEN: count missing; status 200']], note: '@AutoConfigureStubRunner(ids = "shop:stock:+:stubs", stubsMode = LOCAL)', m: ['how is it checked?', 'generated from one file', 'exact values'] },
    { tag: 'TRADE-OFF', n: 'Pact?', h: 'Spring Cloud Contract or Pact? And what neither can do',
      p: ['**Pact** goes the other way: the **consumer** writes in its test what it needs, this results in a file, and a server (the broker) keeps it. The provider checks itself against all consumers. The provider therefore knows who uses which field, and may delete the rest. Pact exists for many languages. Spring Cloud Contract is convenient if both sides use Spring; consumers propose changes by a pull request to the provider’s repository.',
          'Both check the **form**, not the meaning. Whether `price` is gross or net, whether 100 stands for euros or cents, no contract test reveals. Use patterns instead of fixed values (a number, not exactly 7), and describe only what somebody **uses**. A contract with all 40 fields makes every harmless change red. It works for messages as well: the same file, with a message in place of a response.'],
      table: [['', 'Spring Cloud Contract', 'Pact'], ['who writes', 'provider (with proposals)', 'consumer'], ['lies in', 'provider’s repository, stub jar', 'Pact broker'], ['languages', 'JVM first', 'many'], ['who uses what?', 'not visible', 'visible']],
      c: ['warn', 'Contracts check form. “Gross or net?” they do not know.'], on: ['ct'], note: 'count: $(regex("\\\\d+")) and not count: 7', m: ['which one?', 'provider or consumer', 'all 40 fields'] },
    { tag: 'CONCEPT', n: 'Kubernetes', h: 'Spring Cloud Kubernetes: a bridge you often do not need',
      p: ['Spring Boot itself already does most things in Kubernetes: liveness and readiness under `/actuator/health`, orderly shutdown, configuration from environment variables and mounted files, and calls by the name of the Service. For this you need **no** Spring Cloud module.',
          '**Spring Cloud Kubernetes** talks to the API of the cluster. It provides pods as a `DiscoveryClient` (for client-side balancing), reads ConfigMaps directly and can reload beans when they change, and offers a **leader election**, so that a scheduled job runs in one instance only. The price: the pod needs a service account with **rights** to read ConfigMaps or even Secrets. An attacker in this pod has them as well. Files that Kubernetes mounts need no such rights.'],
      c: ['tip', 'First Boot + mounted files. The module only for a concrete need.'], on: ['fn'], table: [['Need', 'Boot alone', 'Spring Cloud Kubernetes'], ['probes, shutdown', '✓', ''], ['ConfigMap as env / file', '✓', ''], ['reload without a restart', '', '✓ (reload controller)'], ['pods as a list', '', '✓'], ['leader election', '', '✓']], note: 'spring.config.import: configtree:/etc/secrets/', m: ['needed at all?', 'mostly not', 'rights on Secrets'], hub: [['docker', 'intro-kubernetes']] },
    { tag: 'CONCEPT', n: 'Vault', h: 'Vault: passwords that expire by themselves',
      p: ['A password in a Kubernetes Secret is only encoded in Base64, is the same for all instances, and often lives for years. **HashiCorp Vault** (and its open branch OpenBao) stores secrets encrypted, records each access, and can do something better: create them **on demand**. With `spring.config.import=vault://` the service asks for access to the database. Vault creates a new user there and gives it with a **lease**, for example for one hour.',
          'Each instance has its own user. If one leaks, you see whose it was, revoke it, and nobody else is affected. The service logs in to Vault without a password: the pod shows its service account token, and Vault has it confirmed by Kubernetes. This solves the riddle of the first secret: the **platform** guarantees for the identity.'],
      c: ['key', 'A secret on demand, for one instance, with an end.'], on: ['va'], f: [['va', 'fn', 'good', 'user v-order-x7, 1 h']], o: { mem: { l: 'LEASE', c: ['v-order-x7', 'ttl 1 h', 'renew up to 24 h', 'then new user'], hl: [1, 3] } }, note: 'spring.config.import: vault://', m: ['who knows the password?', 'nobody, for 1 hour', 'Base64 = encrypted'] },
    { tag: 'PROBLEM', n: 'Lease', h: 'After 24 hours: password authentication failed',
      p: ['A lease can be **renewed**, and Spring Cloud Vault does this in the background. But there is a maximum (`max_ttl`), say 24 hours. After that Vault deletes the user in the database. The connection pool, however, was created at start with the old user. So exactly one day after the deployment new connections fail, in all instances almost at the same time.',
          'Ways out: exchange the pool **before** the end (listen to the lease event and give HikariCP new credentials; new connections then use them, old ones run out through `maxLifetime`), or restart instances regularly in a staggered manner. Test it with a `max_ttl` of ten minutes in the test environment. Generally: whoever introduces expiring secrets must practise the change, otherwise security becomes a failure with a timer.'],
      c: ['warn', 'Renewing has an end. The pool must learn the new user before it.'], on: ['va'], bad: ['fn'], o: { mem: { l: 'HOURS', c: ['0 start', '1 … 23 renewed', '24 user deleted', 'pool: login failed'], hl: [2, 3] } }, note: 'hikari.getHikariConfigMXBean().setCredentials(…) + softEvictConnections()', m: ['why after a day?', 'max_ttl', 'pool with the old user'] },
    { tag: 'CASE', n: 'Versions', h: 'Version chaos: the release train',
      p: ['Someone adds `spring-cloud-starter-gateway` with a version found in a blog, and at start there is `NoSuchMethodError`. Spring Cloud projects have individual numbers, but they are only tested **together**. The set is called a **release train** and has a year as its name: 2026.0 belongs to Boot 4.2.',
          'So import the BOM `spring-cloud-dependencies` once, and write all starters **without** a version. When updating Boot, look at the table on the project page first: Spring Cloud usually follows some weeks after Boot. If they do not match, a check at start (`CompatibilityVerifier`) ends the application with a clear message. Do not switch it off; it is right.'],
      c: ['tip', 'One BOM, no single versions; Boot and train updated together.'], on: ['fn'], table: [['Train', 'Boot'], ['2024.0', '3.4'], ['2025.0', '3.5'], ['2025.1', '4.0'], ['2026.0', '4.2']], note: 'implementation(platform("org.springframework.cloud:spring-cloud-dependencies:2026.0.1"))', m: ['which version?', 'BOM', 'version from a blog'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Spring Cloud is a box with tools: the more of it your platform does, the less you take out. Many teams on Kubernetes today use three things: gateway, Resilience4j and perhaps contract tests.',
          'The next module looks at the messages themselves: what a queue and a topic are, how JMS, RabbitMQ and Kafka are used from Java, and how to choose.'],
      table: [['Project', 'Rule'], ['Stream', 'function + binding; always a group; DLQ on'], ['StreamBridge', 'does not replace the outbox'], ['Contract', 'one file, two tests; patterns; used fields only'], ['Kubernetes', 'Boot alone is mostly sufficient'], ['Vault', 'lease, renew, exchange before the end'], ['versions', 'BOM of the train']],
      c: ['key', 'Problem → project → smallest part of it.'], on: ['fn', 'ct', 'va'], note: 'what does the platform already do?', m: ['what remains?', '6 rules', 'the whole box'] },
  ],
  code: { title: 'JAVA', name: 'StreamDemo.java', lib: 'Spring Boot 4.2 + Spring Cloud + Cloud Stream 5.1', note: 'Two functions as one pipeline, with the test binder in place of a broker: JSON in, JSON and a header out, a bad message with its attempts, and StreamBridge.', src: `package shop;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.function.*;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.stream.binder.test.*;
import org.springframework.cloud.stream.function.StreamBridge;
import org.springframework.context.annotation.*;
import org.springframework.messaging.Message;
import org.springframework.messaging.support.MessageBuilder;

@SpringBootApplication
@Import(TestChannelBinderConfiguration.class)                                      // a binder in memory instead of Kafka
public class StreamDemo {
    record Order(String id, int cents) {}
    record Invoice(String orderId, String total) {}
    static int attempts;

    @Bean Function<Order, Order> check() {
        return o -> { attempts++; if (o.cents() < 0) throw new IllegalArgumentException("negative: " + o.id()); return o; };
    }
    @Bean Function<Order, Message<Invoice>> bill() {
        return o -> MessageBuilder.withPayload(new Invoice(o.id(), o.cents() / 100 + "." + o.cents() % 100)).setHeader("customer-group", "b2b").build();
    }

    static Message<byte[]> json(String s) { return MessageBuilder.withPayload(s.getBytes(StandardCharsets.UTF_8)).build(); }
    static String text(Message<byte[]> m) { return m == null ? "nothing" : new String(m.getPayload(), StandardCharsets.UTF_8); }

    public static void main(String[] args) {
        var app = new SpringApplication(StreamDemo.class);
        app.setWebApplicationType(WebApplicationType.NONE);
        app.setDefaultProperties(Map.of(
                "spring.cloud.function.definition", "check|bill",                  // two functions, one pipeline
                "spring.cloud.stream.bindings.checkbill-in-0.destination", "orders",
                "spring.cloud.stream.bindings.checkbill-in-0.group", "billing",
                "spring.cloud.stream.bindings.checkbill-out-0.destination", "invoices",
                "spring.cloud.stream.bindings.checkbill-in-0.consumer.back-off-initial-interval", "10"));
        try (var ctx = app.run()) {
            InputDestination in = ctx.getBean(InputDestination.class);
            OutputDestination out = ctx.getBean(OutputDestination.class);
            in.send(json("{\\"id\\":\\"o1\\",\\"cents\\":1990,\\"color\\":\\"new field\\"}"), "orders");
            Message<byte[]> m = out.receive(1000, "invoices");
            System.out.println("invoice:      " + text(m) + ", header " + m.getHeaders().get("customer-group") + ", type " + m.getHeaders().get("contentType"));

            attempts = 0;
            try { in.send(json("{\\"id\\":\\"o2\\",\\"cents\\":-5}"), "orders"); }
            catch (RuntimeException e) { System.out.println("error:        " + e.getClass().getSimpleName()); }
            System.out.println("bad order:    " + attempts + " attempts, invoice: " + text(out.receive(100, "invoices")));

            ctx.getBean(StreamBridge.class).send("invoices", new Invoice("o3", "5.00"));   // from ordinary code, without a function
            System.out.println("StreamBridge: " + text(out.receive(1000, "invoices")));
        }
        System.exit(0);
    }
}`, out: `invoice:      {"orderId":"o1","total":"19.90"}, header b2b, type application/json
bad order:    3 attempts, invoice: nothing
StreamBridge: {"orderId":"o3","total":"5.00"}` },
  codes: [
    { title: 'JAVA', name: 'Contracts.java', noviz: true, note: 'The idea of contract tests in plain Java: two contracts supply a stub for the consumer and tests for the provider. Three versions of the provider: which change is harmless?', src: `import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.regex.Pattern;

public class Contracts {
    /** One example that both sides have agreed on. The body holds patterns, so the provider may return other data. */
    record Contract(String name, String method, String path, int status, Map<String, String> body, Map<String, String> example) {}
    record Answer(int status, String body) {}
    interface Handler { Answer handle(String method, String path); }

    static final List<Contract> CONTRACTS = List.of(
            new Contract("known article", "GET", "/stock/lamp", 200, Map.of("sku", "[a-z]+", "count", "\\\\d+"), Map.of("sku", "lamp", "count", "7")),
            new Contract("unknown article", "GET", "/stock/unicorn", 404, Map.of("type", "unknown-sku"), Map.of("type", "unknown-sku")));

    static String toJson(Map<String, String> m) {
        StringJoiner j = new StringJoiner(",", "{", "}");
        new TreeMap<>(m).forEach((k, v) -> j.add("\\"" + k + "\\":" + (v.matches("\\\\d+") ? v : "\\"" + v + "\\"")));
        return j.toString();
    }
    static String field(String json, String name) {
        var m = Pattern.compile("\\"" + name + "\\":\\"?([^\\",}]*)").matcher(json);
        return m.find() ? m.group(1) : null;
    }
    static HttpServer serve(Handler h) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        s.createContext("/", x -> {
            Answer a = h.handle(x.getRequestMethod(), x.getRequestURI().getPath());
            byte[] b = a.body().getBytes(StandardCharsets.UTF_8);
            x.sendResponseHeaders(a.status(), b.length); x.getResponseBody().write(b); x.close();
        });
        s.start();
        return s;
    }
    static Answer call(HttpServer s, String method, String path) throws Exception {
        try (HttpClient c = HttpClient.newHttpClient()) {
            var q = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + s.getAddress().getPort() + path)).method(method, HttpRequest.BodyPublishers.noBody()).build();
            var r = c.send(q, HttpResponse.BodyHandlers.ofString());
            return new Answer(r.statusCode(), r.body());
        }
    }

    /** Provider side: one test per contract, against the real service. */
    static void verifyProvider(String title, Handler provider) throws Exception {
        System.out.println(title);
        HttpServer s = serve(provider);
        for (Contract c : CONTRACTS) {
            Answer r = call(s, c.method(), c.path());
            List<String> errors = new ArrayList<>();
            if (r.status() != c.status()) errors.add("status " + r.status());
            new TreeMap<>(c.body()).forEach((name, pattern) -> {
                String v = field(r.body(), name);
                if (v == null) errors.add(name + " missing"); else if (!v.matches(pattern)) errors.add(name + "=" + v);
            });
            System.out.println("   " + c.name() + ": " + (errors.isEmpty() ? "ok" : "BROKEN " + errors));
        }
        s.stop(0);
    }

    public static void main(String[] args) throws Exception {
        HttpServer stub = serve((m, p) -> CONTRACTS.stream().filter(c -> c.method().equals(m) && c.path().equals(p)).findFirst()   // consumer side
                .map(c -> new Answer(c.status(), toJson(c.example()))).orElse(new Answer(501, "no contract for " + m + " " + p)));
        System.out.println("consumer against the stub");
        System.out.println("   lamp:       " + call(stub, "GET", "/stock/lamp").body());
        System.out.println("   not agreed: " + call(stub, "DELETE", "/stock/lamp").body());
        stub.stop(0);

        Answer unknown = new Answer(404, "{\\"type\\":\\"unknown-sku\\"}");
        verifyProvider("provider 1.0", (m, p) -> p.endsWith("lamp") ? new Answer(200, "{\\"sku\\":\\"lamp\\",\\"count\\":42}") : unknown);
        verifyProvider("provider 1.1, one more field", (m, p) -> p.endsWith("lamp") ? new Answer(200, "{\\"sku\\":\\"lamp\\",\\"count\\":42,\\"color\\":\\"red\\"}") : unknown);
        verifyProvider("provider 2.0, renamed", (m, p) -> p.endsWith("lamp") ? new Answer(200, "{\\"sku\\":\\"lamp\\",\\"available\\":42}") : new Answer(200, "{}"));
    }
}`, out: `consumer against the stub
   lamp:       {"count":7,"sku":"lamp"}
   not agreed: no contract for DELETE /stock/lamp
provider 1.0
   known article: ok
   unknown article: ok
provider 1.1, one more field
   known article: ok
   unknown article: ok
provider 2.0, renamed
   known article: BROKEN [count missing]
   unknown article: BROKEN [status 200, type missing]` },
    { title: 'YAML', name: 'cloud.yml', note: 'Stream with Kafka, a contract, and database access from Vault.', src: `# application.yml: Stream with the Kafka binder
spring:
  cloud:
    function.definition: check|bill;audit               # two bindings: a pipeline and a consumer
    stream:
      bindings:
        checkbill-in-0:
          destination: orders
          group: billing                                # never forget it
          consumer: { max-attempts: 3, concurrency: 3 }
        checkbill-out-0: { destination: invoices }
        audit-in-0: { destination: invoices, group: audit }
      kafka.bindings.checkbill-in-0.consumer:
        enable-dlq: true
        dlq-name: orders.DLT
---
# src/test/resources/contracts/stock/known_article.yml (repository of the provider)
name: known_article
request: { method: GET, url: /stock/lamp }
response:
  status: 200
  headers: { Content-Type: application/json }
  body: { sku: lamp, count: 7 }
  matchers:
    body:
      - { path: $.count, type: by_regex, predefined: number }
---
# application.yml: database access from Vault, login with the service account
spring:
  config.import: "vault://"
  cloud.vault:
    uri: https://vault.internal:8200
    authentication: KUBERNETES
    kubernetes.role: order
    database: { enabled: true, role: order-db }         # sets spring.datasource.username/password
    config.lifecycle: { enabled: true, min-renewal: 10s, expiry-threshold: 1m }` },
  ],
  quiz: [
    ['Three instances consume `orders` without a `group`. What happens to one order?', ['One instance processes it', 'All three process it', 'It is refused', 'It lands in the DLQ'], 1, 'Anonymous groups: each instance is its own subscriber.'],
    ['What does Spring Cloud Contract generate from one contract?', ['Only documentation', 'A test for the provider and a stub for the consumer', 'The controller', 'A database schema'], 1, 'So both sides are checked with the same example.'],
    ['With dynamic database users from Vault, logins fail exactly 24 h after the start. Why?', ['The database restarts daily', 'Vault is down', 'The `max_ttl` of the lease has expired, the pool still has the old user', 'The clock is wrong'], 2, 'Renewing has an end; exchange the credentials before it.'],
  ],
  cheat: ['Stream: bean `Function<In, Out>`; binding `name-in-0` / `name-out-0`; destination + **group**.', '3 attempts by default, then lost unless a DLQ is switched on.', '`StreamBridge.send(…)` from ordinary code; not a replacement for the outbox.', 'Test binder: `InputDestination`, `OutputDestination`.', 'Contract: provider test + stub jar from one file; patterns, only used fields. Pact: consumer writes.', 'Boot alone covers most of Kubernetes; the module for reload, pod list, leader election.', 'Vault: dynamic secret + lease; `max_ttl` ends renewal → swap pool credentials.', 'Versions only by `spring-cloud-dependencies` (2026.0 ↔ Boot 4.2).'],
}),

};
