export default {
'api-gateway': [
  ['m', 'What is the main task of an API gateway?', ['Storing data', 'One entrance that routes requests to services', 'Replacing the services', 'Building user interfaces'], 1, 'Clients do not need to know how the system is divided.'],
  ['m', 'Which task does **not** belong in the gateway?', ['Checking the signature of a token', 'Limiting requests per client', 'Creating a request id', 'Deciding whether a customer may cancel this order'], 3, 'That is business logic and needs data of the order service.'],
  ['m', 'What are predicates of a route?', ['Conditions that decide whether the route matches', 'Changes to the response', 'Addresses of services', 'Error handlers'], 0, 'Path, method, header, host and so on; all must be true.'],
  ['m', 'Two routes match. What happens?', ['The most specific one wins', 'An error at start-up', 'The first one wins', 'Both are called'], 2, 'So the order is part of the configuration.'],
  ['m', 'A route has `Path=/api/stock/**` and `Method=GET`. A `POST /api/stock/1` arrives. What happens?', ['405 at once', 'The search goes on with the following routes', 'The POST becomes a GET', 'The route is used anyway'], 1, 'It may land in a general route further down, or end in 404.'],
  ['m', 'Which engine does `spring-cloud-starter-gateway-server-webmvc` use?', ['Netty with event loop', 'Node.js', 'nginx', 'The servlet container'], 3, 'So filters may block; virtual threads fit well.'],
  ['m', 'What is forbidden in a filter of the WebFlux variant?', ['A blocking JDBC call', 'Reading a header', 'Returning a Mono', 'Logging'], 0, 'It would hold up one of the few event loop threads.'],
  ['m', 'What does `StripPrefix=1` make of `/api/stock/lamp`?', ['/api/lamp', '/api/stock', '/stock/lamp', '/lamp'], 2, 'One path segment is removed from the front.'],
  ['m', 'Why is `$\\{rest}` written with a backslash in YAML?', ['YAML does not allow $', 'Spring would otherwise take ${rest} for a placeholder', 'Regular expressions demand it', 'It is only habit'], 1, 'The gateway removes the backslash again.'],
  ['m', 'In which order do the parts of filters run after the call?', ['Same order as before the call', 'Random', 'All at the same time', 'Reverse order'], 3, 'Like an onion: the outermost one is the last.'],
  ['m', 'Should a service check the JWT again although the gateway has already done so?', ['Yes, it is cheap and protects against access from inside', 'No, that is wasted time', 'Only at weekends', 'Only if it is written in Go'], 0, 'Whoever is in the internal network should not have free access.'],
  ['m', 'What does the filter `TokenRelay` do?', ['It creates passwords', 'It limits requests', 'It passes the OAuth 2 access token of the logged-in user on to the service', 'It encrypts the body'], 2, 'So the browser only needs a session cookie.'],
  ['m', 'What happens to `X-Forwarded-Host` of a client if no `trusted-proxies` are configured?', ['It is passed on', 'It is removed', 'The request is refused', 'It is encrypted'], 1, 'Otherwise anybody could forge the host.'],
  ['m', 'Services believe the header `X-User-Id`. What is the danger?', ['The header is too long', 'It slows down the call', 'It cannot be logged', 'Whoever reaches the service directly, or whose header is not removed, can be anyone'], 3, 'Identity should come from a signed token.'],
  ['m', 'Which status fits a backend that has not answered in time?', ['504', '404', '429', '401'], 0, 'Gateway timeout; 502 is for “not reachable” or an invalid answer.'],
  ['m', 'Which status fits an exceeded limit?', ['503', '403', '429', '408'], 2, 'Too many requests, together with Retry-After.'],
  ['m', 'What does the capacity of a token bucket determine?', ['The average rate', 'The size of a possible burst', 'The number of clients', 'The time limit'], 1, 'The average is determined by the refill rate.'],
  ['m', 'Three gateway instances limit with a counter in memory. What is the effect?', ['Nothing gets through', 'The limit is a third', 'Everything is right', 'Up to three times as much gets through'], 3, 'The counter must be in a common store, such as Redis.'],
  ['m', 'Which requests may a retry filter repeat without further ado?', ['GET', 'POST', 'All', 'PATCH'], 0, 'Reading requests have no effect; others need an idempotency key.'],
  ['m', 'Two services, one front end, TLS and paths. What is sufficient?', ['Spring Cloud Gateway with Redis', 'A service mesh', 'A path rule in the ingress of the platform', 'Three gateways one after another'], 2, 'No code, nothing additional to operate.'],
  ['o', `Map<String, String> routes = new LinkedHashMap<>();
routes.put("/api", "monolith");
routes.put("/api/stock", "stock");
String path = "/api/stock/1", found = "404";
for (var r : routes.entrySet()) if (path.startsWith(r.getKey())) { found = r.getValue(); break; }
System.out.println(found);`, ['stock', 'monolith', '404', 'monolithstock'], 1, 'The general route stands first and catches everything.'],
  ['o', `String path = "/api/stock/lamp";
int strip = 2;
String[] parts = path.substring(1).split("/");
System.out.println("/" + String.join("/", Arrays.copyOfRange(parts, strip, parts.length)));`, ['/stock/lamp', '/api/stock', '/lamp', '/'], 2, 'StripPrefix=2 removes api and stock.'],
  ['o', `String path = "/api/orders/17";
System.out.println(path.replaceAll("/api/(.*)", "/old/$1"));`, ['/old/orders/17', '/old/api/orders/17', '/old/rest', '/orders/17'], 0, 'The group is put into the replacement; that is what RewritePath does.'],
  ['o', `StringBuilder log = new StringBuilder();
Function<Supplier<String>, Supplier<String>> time = next -> () -> { log.append("T("); String r = next.get(); log.append(")T"); return r; };
Function<Supplier<String>, Supplier<String>> token = next -> () -> { log.append("K("); String r = next.get(); log.append(")K"); return r; };
time.apply(token.apply(() -> { log.append("call"); return "ok"; })).get();
System.out.println(log);`, ['T(K(call)T)K', 'K(T(call)T)K', 'T()TK()Kcall', 'T(K(call)K)T'], 3, 'The outer filter begins first and ends last.'],
  ['o', `StringBuilder log = new StringBuilder();
Function<Supplier<String>, Supplier<String>> token = next -> () -> { log.append("token "); return "401"; };
String r = token.apply(() -> { log.append("call "); return "200"; }).get();
System.out.println(log + r);`, ['token call 200', 'token 401', 'call token 401', 'token call 401'], 1, 'A filter that does not call next ends the request.'],
  ['o', `double tokens = 0, rate = 2;
int capacity = 10;
long idleSeconds = 60;
tokens = Math.min(capacity, tokens + idleSeconds * rate);
System.out.println((int) tokens);`, ['120', '60', '10', '2'], 2, 'The bucket does not get fuller than its capacity.'],
  ['o', `int capacity = 3, ok = 0;
double tokens = capacity;
for (int second = 0; second < 4; second++) {
    if (second > 0) tokens = Math.min(capacity, tokens + 1);
    for (int i = 0; i < 2; i++) if (tokens >= 1) { tokens--; ok++; }
}
System.out.println(ok);`, ['6', '8', '4', '3'], 0, 'Per second: 2, 2, 1, 1 (3 in stock, 3 refilled).'],
  ['o', `Map<String, List<String>> headers = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
headers.put("X-User-Id", List.of("4"));
headers.put("Cookie", List.of("SESSION=1"));
headers.put("Authorization", List.of("Bearer t"));
headers.remove("x-user-id");
headers.remove("cookie");
System.out.println(headers.keySet());`, ['[Authorization, Cookie, X-User-Id]', '[Authorization, Cookie]', '[]', '[Authorization]'], 3, 'Header names are not case-sensitive; the comparator takes care of that.'],
  ['o', `import java.util.*;
public class Main {
    static int status(Exception e) {
        return switch (e) {
            case java.net.http.HttpTimeoutException t -> 504;
            case java.io.IOException io -> 502;
            default -> 500;
        };
    }
    public static void main(String[] args) {
        System.out.println(status(new java.net.http.HttpTimeoutException("slow")) + " " + status(new java.net.ConnectException("refused")) + " " + status(new IllegalStateException()));
    }
}`, ['502 502 500', '504 502 500', '504 500 500', '502 504 500'], 1, 'HttpTimeoutException is an IOException too, so it has to come first.'],
  ['o', `int gateway = 3, service = 2, saved = 0;
for (int g = 0; g < gateway; g++)
    for (int s = 0; s < service; s++)
        saved++;                 // each attempt is saved, only the answer is late
System.out.println(saved);`, ['3', '5', '6', '1'], 2, 'Retries on two levels: six orders from one click.'],
  ['o', `int hash = 0;
int toNew = 0;
for (int user = 0; user < 200; user++)
    if (user % 100 < 5) toNew++;
System.out.println(toNew);`, ['10', '5', '100', '20'], 0, 'Five percent of 200 users go to the new version, and always the same ones.'],
  ['o', `Pattern trusted = Pattern.compile("10\\\\.0\\\\..*");
System.out.println(trusted.matcher("10.0.3.7").matches() + " " + trusted.matcher("203.0.113.9").matches() + " " + trusted.matcher("10x0.1.1").matches());`, ['true true false', 'true false true', 'false false false', 'true false false'], 3, 'The points are escaped; without this, 10x0 would be trusted as well.'],
  ['t', 'Which tasks do you give to an API gateway, and which deliberately not?', 'Into the gateway go technical tasks that are the same for all: routing, TLS, checking signature and expiry of tokens, coarse rate limits, CORS, request ids, removing internal headers, splitting traffic for a canary. This relieves the services and hides their structure from clients.\nNot into it go decisions that need business knowledge, such as whether this customer may see this order, calculations over several answers, or database access. Otherwise all teams have to change the same component, and it becomes a bottleneck. If a front end needs combined answers, I build a backend for frontend which belongs to the team of this front end.'],
  ['t', 'Compare the WebMVC and the WebFlux variant of Spring Cloud Gateway.', 'Both have the same model of routes, predicates and filters. The WebFlux variant runs on Netty with few event loop threads; it is the older one with more filters, for example for WebSocket or the Redis rate limiter. Its filters must never block, and everything is written with Mono and Flux.\nThe WebMVC variant runs in a servlet container, routes are RouterFunctions, and filters may use blocking libraries such as JDBC. With virtual threads it can hold many waiting requests as well. For a team that works with Spring MVC I would take this one, and the reactive one if its special functions are needed or the team knows Reactor well.'],
  ['t', 'How do you secure services behind a gateway?', 'The gateway checks the JWT: signature, issuer, audience, expiry, and refuses invalid ones early. It passes the token on, and each service is a resource server itself and checks it again. Then it decides on the basis of its data whether the action is allowed. This is defence in depth: access from inside the network is not automatically trusted.\nThe network should allow access to the services only from the gateway and known callers, for instance by network policies, possibly with mTLS. Headers such as X-User-Id from outside are removed. For browsers, the gateway as an OAuth 2 client with a session cookie and token relay is better, since then no token lies in the browser.'],
  ['t', 'What does the client see when a backend fails, and what should you configure?', 'Without configuration, an exception of the HTTP client goes through the WebMVC gateway and becomes 500. This looks like an error of the gateway itself. Besides, a slow backend can hold requests for a long time if no time limit has been set.\nI set connect and read timeouts, longer than those of the services behind. Then failures are translated: not reachable 502 or 503, too slow 504, with a short body without internal details. For important routes there is a circuit breaker, so that a dead service does not bind threads, and if sensible a fallback, such as cached data. The metrics per route then show which backend is the cause.'],
  ['t', 'Explain the token bucket algorithm and how it works with several instances.', 'A bucket has a capacity and is refilled at a constant rate. Each request takes one token; if there is none, the answer is 429 with Retry-After. One does not need a timer: on each access, the tokens since the last one are calculated from the time passed, limited by the capacity. So the capacity allows a burst, and the rate limits the average.\nWith several instances the state must be shared, usually in Redis. Reading, calculating and writing have to be atomic, for example in a Lua script, otherwise two instances take the same token. One has to decide what happens if Redis fails; mostly requests are then let through, and an alarm is raised.'],
  ['t', 'What can go wrong with retries in the gateway?', 'The gateway does not know whether a request that timed out was carried out. If it repeats a POST, orders are created twice. So only safe methods are repeated, or requests with an idempotency key that the service evaluates.\nRetries also increase the load at exactly the moment when a service is overloaded. If the client, the gateway and the service each make three attempts, up to 27 calls arrive. So one repeats at one level only, a few times, with growing random intervals, and only for errors that may pass quickly. A circuit breaker stops the attempts when the failure lasts longer. Limits on the share of retries (a retry budget) are a further protection.'],
  ['t', 'Why does the gateway remove `X-Forwarded-*` headers by default, and what follows from this?', 'These headers tell a service the original address, host and protocol. But any client can set them. If they are trusted, somebody can pretend to have another IP address and get around limits, or with a forged host cause wrong links, for example in e-mails for resetting a password.\nTherefore current versions only accept them from proxies which are entered in `trusted-proxies` as a regular expression, and otherwise remove them. After an upgrade, it may happen that services suddenly generate internal links or http in place of https. The remedy is to enter the address range of the load balancer in front, and to have the services evaluate the headers with `server.forward-headers-strategy`.'],
  ['t', 'How do you use a gateway to replace a monolith step by step?', 'At first the gateway has one route that sends everything to the monolith. As soon as a function has been extracted, a more specific route is put **before** the general one, for instance for reading requests of `/api/stock`. With a weight or by a stable share of the users, first 5 % go to the new service. If there are problems, the route is changed back without a deployment of the services.\nImportant are the order of the routes and the methods: a POST that is not extracted yet must go on to the monolith. Rewriting paths hides the different structures from the clients. When everything has been moved, the general route is removed, and with it the old system.'],
  ['t', 'When would you not use Spring Cloud Gateway?', 'If only TLS, host names and paths are needed, the ingress or the Gateway API of Kubernetes does this without additional code and without a JVM. If I need API keys, quotas, billing or a developer portal, products of the cloud providers or Kong and Apigee are better. With a few services and one front end, no gateway may be necessary at all.\nSpring Cloud Gateway is good when logic of our own is needed at the border and the team knows Java: login with several identity providers, exchange of tokens, special routing during a migration. One has to operate it like any critical service: at least two instances, metrics, careful rollouts, load tests.'],
  ['t', 'How do you test a gateway configuration?', 'I start the gateway in the test on a random port and a small HTTP server as the backend, for example WireMock or the HttpServer of the JDK, that records or returns what arrives. Then I check for each route: which target, which path after rewriting, which headers are missing or added, what happens with other methods and unknown paths.\nThe unpleasant cases are at least as important: backend not reachable, too slow, answer 500, expired token, forged X-Forwarded-Host and X-User-Id, limit exceeded. These tests take seconds and run in every build. In addition I check the order of the routes, since one general route too far forward makes all behind it ineffective, without any error message.'],
  ['c', 'Route table', 'Write `class Routes` with `Routes add(String id, String method, String pattern, int strip)` and `String find(String method, String path)`. `method` `"*"` = any. Pattern: `/api/stock/**` matches `/api/stock` and everything below it (whole segments), without `/**` exactly. The first match wins. Result: `"id /rest"` after removing `strip` segments (nothing left: `"id /"`), or `"404"`. In addition `java.util.List<String> unreachable()`: ids of routes that can never match, since an **earlier single** route covers them completely (same or any method, and its pattern includes all paths of the later one).', `class Routes {
    Routes add(String id, String method, String pattern, int strip) { return this; }
    String find(String method, String path) { return "404"; }
    java.util.List<String> unreachable() { return java.util.List.of(); }
}`, `Routes r = new Routes().add("stock", "GET", "/api/stock/**", 1).add("ping", "*", "/ping", 0).add("old", "*", "/api/**", 1);
checkEq("stock /stock/lamp", r.find("GET", "/api/stock/lamp"), "special route");
checkEq("stock /stock", r.find("GET", "/api/stock"), "without anything behind");
checkEq("old /stock/lamp", r.find("POST", "/api/stock/lamp"), "other method goes on");
checkEq("old /stocktaking", r.find("GET", "/api/stocktaking"), "whole segments");
checkEq("ping /ping", r.find("GET", "/ping"), "exact");
checkEq("404", r.find("GET", "/ping/x"), "exact means exact");
checkEq("old /", r.find("GET", "/api"), "nothing left");
checkEq(List.of(), r.unreachable(), "all reachable");
Routes bad = new Routes().add("all", "*", "/api/**", 0).add("stock", "GET", "/api/stock/**", 0).add("x", "GET", "/x/**", 0).add("x2", "*", "/x/y", 0).add("x3", "GET", "/x/y", 0).add("one", "GET", "/one", 0).add("one2", "GET", "/one/**", 0);
checkEq(List.of("stock", "x3"), bad.unreachable(), "covered by an earlier route");`, `class Routes {
    private record Route(String id, String method, String base, boolean deep, int strip) {
        boolean covers(String path) { return path.equals(base) || deep && path.startsWith(base + "/"); }
    }
    private final java.util.List<Route> routes = new java.util.ArrayList<>();
    Routes add(String id, String method, String pattern, int strip) {
        boolean deep = pattern.endsWith("/**");
        routes.add(new Route(id, method, deep ? pattern.substring(0, pattern.length() - 3) : pattern, deep, strip));
        return this;
    }
    String find(String method, String path) {
        for (Route r : routes)
            if ((r.method().equals("*") || r.method().equals(method)) && r.covers(path)) {
                String[] p = path.substring(1).split("/");
                return r.id() + " /" + java.util.Arrays.stream(p).skip(r.strip()).collect(java.util.stream.Collectors.joining("/"));
            }
        return "404";
    }
    java.util.List<String> unreachable() {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (int i = 0; i < routes.size(); i++) {
            Route later = routes.get(i);
            for (int j = 0; j < i; j++) {
                Route e = routes.get(j);
                boolean method = e.method().equals("*") || e.method().equals(later.method());
                boolean paths = e.covers(later.base()) && (!later.deep() || e.deep());
                if (method && paths) { out.add(later.id()); break; }
            }
        }
        return out;
    }
}`],
  ['c', 'Filter chain', 'Write `class Chain` with `interface Filter { String handle(java.util.Map<String, String> request, Next next); }`, `interface Next { String go(java.util.Map<String, String> request); }`, `Chain add(int order, Filter f)` and `String run(java.util.Map<String, String> request, Next target)`. Filters run by `order` (small = outside; same order: as added). A filter may refuse by not calling `next`, or call it several times (retry). The chain must be usable again and by several requests; a filter gets a **mutable copy** of the headers, so that changes only reach the inside and never the caller’s map. If a filter or the target throws a `RuntimeException` that nobody handles, `run` returns `"500"`.', `class Chain {
    interface Next { String go(java.util.Map<String, String> request); }
    interface Filter { String handle(java.util.Map<String, String> request, Next next); }
    Chain add(int order, Filter f) { return this; }
    String run(java.util.Map<String, String> request, Next target) { return target.go(request); }
}`, `StringBuilder log = new StringBuilder();
Chain c = new Chain()
    .add(20, (r, n) -> { log.append("b("); String s = n.go(r); log.append(")b"); return s; })
    .add(10, (r, n) -> { log.append("a("); r.remove("Cookie"); String s = n.go(r); log.append(")a"); return s + "!"; });
Map<String, String> req = new HashMap<>(Map.of("Cookie", "x", "Path", "/p"));
checkEq("200!", c.run(req, r -> { log.append(r.keySet()); return "200"; }), "result passes through");
checkEq("a(b([Path])b)a", log.toString(), "onion, sorted by order");
checkEq(Map.of("Cookie", "x", "Path", "/p"), req, "caller’s map untouched");
log.setLength(0);
c.run(Map.of("Path", "/q"), r -> "x");
checkEq("a(b()b)a", log.toString(), "usable again, also with an unmodifiable map");
int[] calls = {0};
Chain guard = new Chain().add(1, (r, n) -> r.containsKey("Token") ? n.go(r) : "401").add(2, (r, n) -> { for (int i = 0; ; i++) try { return n.go(r); } catch (IllegalStateException e) { if (i == 2) throw e; } });
checkEq("401", guard.run(Map.of(), r -> { calls[0]++; return "200"; }), "refused");
checkEq(0, calls[0], "target not called");
checkEq("200", guard.run(Map.of("Token", "t"), r -> { if (++calls[0] < 3) throw new IllegalStateException(); return "200"; }), "retry inside");
checkEq("500", guard.run(Map.of("Token", "t"), r -> { throw new IllegalStateException(); }), "unhandled");
checkEq("plain", new Chain().run(Map.of(), r -> "plain"), "without filters");`, `class Chain {
    interface Next { String go(java.util.Map<String, String> request); }
    interface Filter { String handle(java.util.Map<String, String> request, Next next); }
    private record Entry(int order, Filter filter) {}
    private final java.util.List<Entry> filters = new java.util.ArrayList<>();
    Chain add(int order, Filter f) {
        filters.add(new Entry(order, f));
        filters.sort(java.util.Comparator.comparingInt(Entry::order));
        return this;
    }
    String run(java.util.Map<String, String> request, Next target) {
        Next next = target;
        for (int i = filters.size() - 1; i >= 0; i--) {
            Filter f = filters.get(i).filter();
            Next inner = next;
            next = r -> f.handle(new java.util.HashMap<>(r), inner);
        }
        try { return next.go(request); } catch (RuntimeException e) { return "500"; }
    }
}`],
  ['c', 'Sliding window limiter', 'Another algorithm: write `class SlidingWindow` with constructor `SlidingWindow(int limit, long windowMs)` and `long ask(String key, long now)`. A request is allowed (result 0) if fewer than `limit` **allowed** ones of this key lie in the interval `(now − windowMs, now]`; refused ones do not count. Otherwise the result is the number of milliseconds after which the next one will be allowed. `int size()` returns the number of keys in memory; keys without requests in the window must disappear at the latest with the next call for **any** key.', `class SlidingWindow {
    private int count;
    private final int limit;
    SlidingWindow(int limit, long windowMs) { this.limit = limit; }
    long ask(String key, long now) { return count++ < limit ? 0 : 1; }
    int size() { return 1; }
}`, `SlidingWindow w = new SlidingWindow(3, 1000);
checkEq("0 0 0", w.ask("a", 0) + " " + w.ask("a", 100) + " " + w.ask("a", 900), "three are allowed");
checkEq(50L, w.ask("a", 950), "the first one leaves the window at 1000");
checkEq(0L, w.ask("b", 950), "own window per key");
checkEq(0L, w.ask("a", 1000), "at 1000 the request from 0 is out");
checkEq(99L, w.ask("a", 1001), "refused ones have not been counted");
checkEq(2, w.size(), "a and b");
checkEq(0L, w.ask("c", 1950), "c is new");
checkEq(2, w.size(), "b (950) has gone, a (1000) is still there");
w.ask("c", 9000);
checkEq(1, w.size(), "only c");`, `class SlidingWindow {
    private final int limit; private final long window;
    private final java.util.Map<String, java.util.ArrayDeque<Long>> hits = new java.util.HashMap<>();
    SlidingWindow(int limit, long windowMs) { this.limit = limit; this.window = windowMs; }
    synchronized long ask(String key, long now) {
        hits.values().removeIf(q -> { while (!q.isEmpty() && q.peekFirst() <= now - window) q.pollFirst(); return q.isEmpty(); });
        var q = hits.computeIfAbsent(key, k -> new java.util.ArrayDeque<>());
        if (q.size() < limit) { q.addLast(now); return 0; }
        return q.peekFirst() + window - now;
    }
    synchronized int size() { return hits.size(); }
}`],
],

'discovery-config': [
  ['m', 'What does a service registry store?', ['Passwords', 'The addresses of the running instances per service name', 'The source code', 'Orders'], 1, 'Callers ask for a name and receive addresses.'],
  ['m', 'What is a lease in a registry?', ['A licence for the server', 'A fixed IP address', 'A type of load balancer', 'An entry that expires if it is not renewed'], 3, 'Heartbeats renew it.'],
  ['m', 'A process crashes. How does Eureka notice?', ['Heartbeats fail to arrive and the lease runs out', 'The process deregisters', 'Eureka reads its logs', 'The operating system informs Eureka'], 0, 'So it takes some time.'],
  ['m', 'What does self-preservation in Eureka do?', ['It restarts services', 'It encrypts entries', 'It deletes nothing if very many heartbeats stop at once', 'It limits requests'], 2, 'The assumption: the network is disturbed, not all services are dead.'],
  ['m', 'Which statement about Consul is correct?', ['It is part of Spring Boot', 'It uses Raft, so it decides for consistency', 'It only works in Kubernetes', 'It has no health checks'], 1, 'Besides, it offers DNS and a key-value store.'],
  ['m', 'What is the minimum a caller must expect, even with a registry?', ['That names change', 'That the list is encrypted', 'That there is only one instance', 'That an address in the list no longer answers'], 3, 'Short connect timeout and then another instance.'],
  ['m', 'Which part of Kubernetes corresponds to the lookup in a registry?', ['Service with DNS name', 'ConfigMap', 'Namespace', 'CronJob'], 0, 'Behind it are the ready pods.'],
  ['m', 'When does a pod receive traffic through a Service?', ['As soon as the image has been loaded', 'After exactly 30 s', 'If its readiness probe is successful', 'If it has registered with Eureka'], 2, 'Not ready means: not among the endpoints.'],
  ['m', 'With which property does a current service connect to the Config Server?', ['`bootstrap.server`', '`spring.config.import`', '`eureka.client.url`', '`server.config`'], 1, 'For example `configserver:http://config:8888`.'],
  ['m', 'Service `order`, profile `prod`. Which file has the highest priority?', ['`application.yml`', '`order.yml`', '`application-prod.yml`', '`order-prod.yml`'], 3, 'Name and profile together are the most special.'],
  ['m', 'What does `optional:` before `configserver:` mean?', ['The service also starts if the server is not reachable', 'The values are encrypted', 'The values are read on each access', 'Only optional values are loaded'], 0, 'It then uses the values in its jar, which can be dangerous.'],
  ['m', 'What does `POST /actuator/refresh` return?', ['All values', 'Nothing', 'The names of the changed keys', 'The new version'], 2, 'For example `["shop.limit"]`.'],
  ['m', 'What does Spring do with a `@RefreshScope` bean on refresh?', ['It calls its setters', 'It discards it and creates it anew at the next access', 'It restarts the application', 'Nothing'], 1, 'A proxy leads to the current object.'],
  ['m', 'What happens with a `@ConfigurationProperties` class with setters on refresh?', ['It keeps the old values', 'It is deleted', 'An error is thrown', 'The values are bound to the same object again'], 3, 'That is why it does not need @RefreshScope.'],
  ['m', 'How many instances does `/actuator/refresh` update?', ['Only the one that was called', 'All of the service', 'All services', 'None, it is only a check'], 0, 'For all, there is Spring Cloud Bus, or a rolling restart.'],
  ['m', 'What is the advantage of a rolling restart over a refresh of all instances?', ['It is faster', 'It needs no probes', 'A wrong value only hits the first instance', 'It works without Kubernetes only'], 2, 'If it does not become ready, the rollout stops.'],
  ['m', 'A ConfigMap whose values are environment variables is changed. What happens in running pods?', ['The variables change at once', 'Nothing until they are restarted', 'They change after a minute', 'The pods stop'], 1, 'The environment of a process is fixed at its start.'],
  ['m', 'The Config Server is down. What is the effect?', ['All services stop at once', 'All values become null', 'Nothing at all, for ever', 'Running services continue, new instances do not start'], 3, 'Without `optional:`; scaling is therefore not possible.'],
  ['m', 'Where do passwords belong?', ['In a Secret or better in a vault', 'In the ConfigMap', 'In `application.yml` in Git', 'In the image'], 0, 'Values in Git and images remain readable for a long time.'],
  ['m', 'Which file was used in old projects for the Config Server, and is unnecessary today?', ['`pom.xml`', '`application.yml`', '`bootstrap.yml`', '`logback.xml`'], 2, 'Since Spring Cloud 2020.0 by spring.config.import.'],
  ['o', `Map<String, Long> last = new TreeMap<>(Map.of("A", 100L, "B", 20L, "C", 60L));
long now = 120, ttl = 90;
last.values().removeIf(t -> now - t > ttl);
System.out.println(last.keySet());`, ['[A, B, C]', '[A, C]', '[A]', '[B]'], 1, 'B is 100 old, more than 90; C is 60 old.'],
  ['o', `int lease = 90, serverCache = 30, clientCache = 30;
System.out.println("worst case " + (lease + serverCache + clientCache) + " s");`, ['worst case 90 s', 'worst case 30 s', 'worst case 60 s', 'worst case 150 s'], 3, 'Times of caches one behind the other add up.'],
  ['o', `Map<String, String> values = new TreeMap<>();
List<Map<String, String>> generalToSpecial = List.of(Map.of("limit", "10", "region", "eu"), Map.of("limit", "20"), Map.of("limit", "500"));
for (var m : generalToSpecial) values.putAll(m);
System.out.println(values);`, ['{limit=500, region=eu}', '{limit=10, region=eu}', '{limit=500}', '{limit=20, region=eu}'], 0, 'The special one overrides; what it does not contain remains.'],
  ['o', `List<Map<String, String>> specialFirst = List.of(Map.of("limit", "500"), Map.of("limit", "20"), Map.of("limit", "10", "region", "eu"));
String limit = null;
for (var m : specialFirst) if (m.containsKey("limit")) { limit = m.get("limit"); break; }
System.out.println(limit);`, ['10', '20', '500', 'null'], 2, 'The Environment takes the first source that knows the key.'],
  ['o', `int[] config = {500};
int frozen = config[0];
IntSupplier fresh = () -> config[0];
config[0] = 700;
System.out.println(frozen + " " + fresh.getAsInt());`, ['700 700', '500 700', '500 500', '700 500'], 1, 'Like @Value in a singleton compared with a look into the source.'],
  ['o', `Map<String, Object> cache = new HashMap<>();
int[] created = {0};
Supplier<Object> bean = () -> cache.computeIfAbsent("client", k -> "client#" + ++created[0]);
bean.get(); bean.get();
cache.clear();                         // refresh
System.out.println(bean.get());`, ['client#1', 'client#3', 'null', 'client#2'], 3, 'The refresh scope is such a cache.'],
  ['o', `Map<String, String> before = Map.of("a", "1", "b", "2", "c", "3");
Map<String, String> after = Map.of("a", "1", "b", "9", "d", "4");
Set<String> keys = new TreeSet<>(before.keySet());
keys.addAll(after.keySet());
keys.removeIf(k -> Objects.equals(before.get(k), after.get(k)));
System.out.println(keys);`, ['[b, c, d]', '[b]', '[a]', '[a, b, c, d]'], 0, 'Changed, removed and added keys count.'],
  ['o', `int expected = 200, received = 150;
boolean preserve = received < expected * 0.85;
System.out.println(preserve ? "delete nothing" : "delete expired");`, ['delete expired', '150', 'delete nothing', 'true'], 2, '150 is less than 170: self-preservation.'],
  ['o', `String env = "SHOP_LIMIT_PERDAY";
System.out.println(env.toLowerCase().replace('_', '.'));`, ['shop_limit_perday', 'shop.limit.perday', 'SHOP.LIMIT.PERDAY', 'shop-limit-perday'], 1, 'This is how Spring Boot maps environment variables; `perDay` or `per-day` fits as well, since binding is relaxed.'],
  ['o', `List<String> cached = new ArrayList<>(List.of("A", "B"));
Set<String> alive = Set.of("A");
int attempts = 0; String used = null;
for (String i : List.of("B", "A")) { attempts++; if (alive.contains(i)) { used = i; break; } }
System.out.println(used + " after " + attempts);`, ['B after 1', 'A after 1', 'null after 2', 'A after 2'], 3, 'An old entry costs one failed attempt.'],
  ['o', `int total = 12, bad = 0;
for (int i = 0; i < total; i++) {
    boolean ready = false;             // the new value is wrong
    bad++;
    if (!ready) break;                 // the rollout stops
}
System.out.println(total - bad + " still fine");`, ['11 still fine', '0 still fine', '12 still fine', '1 still fine'], 0, 'The probe protects the rest.'],
  ['o', `Optional<String> server = Optional.empty();
String limit = server.orElse("10");
System.out.println("limit " + limit);`, ['limit null', 'an exception', 'limit 10', 'limit '], 2, 'Just like optional:configserver — it works, but with the value from the jar.'],
  ['t', 'Explain how a service registry works and what its limits are.', 'Each instance registers with name and address when starting, and renews this lease by heartbeats. On an orderly stop it deregisters; after a crash the lease runs out. Callers ask by name, keep the list in memory and refresh it regularly.\nThe list is therefore always somewhat old. With the defaults of Eureka, a crashed instance can be called for around two minutes, since lease and caches add up. A new one is only seen after some delay. For this reason a caller needs a short connect timeout and must try another instance. A shorter interval reduces the window but creates traffic and wrong decisions when there are short network problems.'],
  ['t', 'Do you need Eureka in Kubernetes?', 'Mostly not. Kubernetes knows the pods, since it starts them. A Service gives them a stable DNS name, and only pods whose readiness probe succeeds receive traffic. An ordinary HTTP client with `http://stock:8080` is sufficient. A second registry would have to be operated, and both can have different opinions about who is alive.\nReasons for something more: a choice per request with long-lived connections such as HTTP/2, where kube-proxy only distributes connections; there a mesh or client-side balancing helps. Or services outside the cluster which have to be found as well; there Consul is a possibility. In a migration from virtual machines, Eureka can remain for a time.'],
  ['t', 'Compare Eureka and Consul.', 'Eureka is a Spring Boot application, simple for Java teams. It decides for availability: servers copy entries to each other without agreement and answer also during a network partition, possibly with old data. It recognises dead instances by missing heartbeats and has self-preservation against mass deletion.\nConsul is a separate program with agents. The servers agree by Raft, so without a majority no writing is possible; entries are consistent. It carries out active health checks, offers DNS, a key-value store and functions of a service mesh, and works for all languages. For discovery, availability is usually more important, since an old address only costs one failed attempt; Consul can also answer with stale reads.'],
  ['t', 'How does a Spring Boot service get its values from a Config Server?', 'The service has the starter config client, a name in `spring.application.name`, active profiles, and `spring.config.import=configserver:http://config:8888`. During the start, before beans are created, it asks the server for name, profile and label. The server reads for instance from Git and returns a list of property sources: `order-prod.yml`, `order.yml`, `application-prod.yml`, `application.yml`. The first source with the key wins, and they take precedence over the files in the jar.\nIf the server cannot be reached, the start fails. With `optional:` it continues with local values. In production I prefer the failure with some retries, because starting with wrong values is worse. `bootstrap.yml` is the old way.'],
  ['t', 'Which beans see a changed value after a refresh?', 'A refresh loads the property sources again and determines the changed keys. Whoever asks the Environment gets the new value. Classes with `@ConfigurationProperties` and setters are bound again in place. Beans in the `@RefreshScope` are discarded and created again at the next access, since a proxy has been injected.\nA normal singleton with `@Value` does not change: the value was injected once. The same applies to values which another bean copied in its constructor, such as the size of a pool, and to properties classes with constructor binding. So after a refresh, an application may be in a mixed state. For this reason I prefer a restart with a rolling deployment for everything that is not explicitly intended to be changed live.'],
  ['t', 'What are the disadvantages of `@RefreshScope`?', 'The bean is behind a proxy: state in fields is lost at a refresh, `final` methods and direct access to fields do not work as expected. The new object is only created at the next call, so an error in the new configuration shows up in a user’s request and not at start.\nWith resources such as connection pools, the old object is closed while requests may still use it. Several beans change independently, so for a moment old and new values are mixed. And the refresh has to reach every instance. It is suited for small stateless clients, for example with a changed URL or time limit. For many cases, properties with setters or a rolling restart are simpler and more reliable.'],
  ['t', 'How do you roll out a change of configuration safely?', 'Like code: a change in Git with review and an automatic check, for example that the application starts with it. Then a rolling restart: the first instance starts with the new value, and only if its readiness probe is successful does the next follow. With an error the rollout stops, and one goes back with a revert.\nIn Kubernetes I give the ConfigMap a name with a hash of its content, because a change of the content alone restarts nothing. Validation with `@Validated` on the properties class ensures that a wrong value prevents the start. For values that are to be changed live and for a part of the users, I use feature flags; for log levels the actuator endpoint.'],
  ['t', 'What happens if registry and Config Server fail, and how do you prepare for it?', 'Running services keep the last list of instances and their values in memory, so they continue to work for the time being. The list becomes older: new instances are not found, and stopped ones remain. New instances have a problem: without the Config Server they do not start, and without a registry they are not found. So it is precisely scaling and restarts that do not work, and these are often needed during an incident.\nThe preparation: several instances in different zones, no circular dependencies between them, retries at start, consciously chosen `optional:` where local values are safe. And one tests it by switching both off and starting a service.'],
  ['t', 'Config Server or ConfigMaps?', 'ConfigMaps need no additional service, are applied by the same tools as the deployment, and Spring Boot reads them as environment variables or files. With GitOps there are history and review too. They fit if everything runs in one or a few clusters.\nA Config Server is worthwhile with many services outside Kubernetes or in several environments, with common values for all (`application.yml`), encrypted values, or Vault as a further source, all by one interface. But it is a service that has to be available at each start. Both have the question of how a change reaches running processes. In a pure Kubernetes environment I would start with ConfigMaps and only take the server with a concrete reason.'],
  ['t', 'How do you stop an instance so that no caller notices anything?', 'The order counts. First the instance is taken out of the distribution: it deregisters from the registry or its readiness becomes negative. Then it continues to answer for some seconds, since callers and proxies still have the old list. Only after this does it stop accepting new connections, finishes running requests and ends.\nIn Spring Boot `server.shutdown=graceful` is the default today, with a time limit through `spring.lifecycle.timeout-per-shutdown-phase`. In Kubernetes, deletion from the endpoints and SIGTERM happen at the same time, therefore a short `preStop` pause helps. The time limit of the pod must be longer than both together. The callers’ retry on another instance covers the remaining cases.'],
  ['c', 'Registry with leases', 'Write `class Leases` with constructor `Leases(long ttl, double preserveBelow)`, `void beat(String service, String id, long now)`, `void leave(String service, String id)` and `java.util.List<String> lookup(String service, long now)` (ids sorted). An entry has expired if `now − last beat > ttl`. **Self-preservation:** at a `lookup`, look at all entries of all services; if the share of those not expired is **smaller** than `preserveBelow`, nothing is deleted and expired ones are returned as well. Otherwise all expired ones are deleted for good.', `class Leases {
    Leases(long ttl, double preserveBelow) {}
    void beat(String service, String id, long now) {}
    void leave(String service, String id) {}
    java.util.List<String> lookup(String service, long now) { return java.util.List.of(); }
}`, `Leases l = new Leases(90, 0.5);
for (String id : List.of("B", "A", "C")) l.beat("stock", id, 0);
l.beat("order", "X", 0);
checkEq(List.of("A", "B", "C"), l.lookup("stock", 90), "exactly 90 is still valid");
checkEq(List.of(), l.lookup("nix", 90), "unknown service");
l.beat("stock", "A", 80); l.beat("order", "X", 80); l.beat("stock", "C", 80);
checkEq(List.of("A", "C"), l.lookup("stock", 100), "B has expired, 3 of 4 are alive");
l.leave("stock", "C"); l.leave("stock", "zzz");
checkEq(List.of("A"), l.lookup("stock", 100), "deregistered at once");
l.beat("stock", "D", 100); l.beat("stock", "E", 100);
checkEq(List.of("A", "D", "E"), l.lookup("stock", 1000), "all gone at once: keep them");
l.beat("stock", "D", 1000);
checkEq(List.of("A", "D", "E"), l.lookup("stock", 1000), "1 of 4 is still less than half");
l.beat("order", "X", 1000);
checkEq(List.of("D"), l.lookup("stock", 1000), "2 of 4 is half: delete again");
checkEq(List.of("X"), l.lookup("order", 1000), "other service");`, `class Leases {
    private record Key(String service, String id) {}
    private final long ttl; private final double preserveBelow;
    private final java.util.Map<Key, Long> beats = new java.util.HashMap<>();
    Leases(long ttl, double preserveBelow) { this.ttl = ttl; this.preserveBelow = preserveBelow; }
    void beat(String service, String id, long now) { beats.put(new Key(service, id), now); }
    void leave(String service, String id) { beats.remove(new Key(service, id)); }
    java.util.List<String> lookup(String service, long now) {
        long alive = beats.values().stream().filter(t -> now - t <= ttl).count();
        if (!beats.isEmpty() && (double) alive / beats.size() >= preserveBelow) beats.values().removeIf(t -> now - t > ttl);
        return beats.keySet().stream().filter(k -> k.service().equals(service)).map(Key::id).sorted().toList();
    }
}`],
  ['c', 'Merging sources', 'Write `class Sources` with `static java.util.Map<String, String> resolve(java.util.Map<String, java.util.Map<String, String>> files, String app, java.util.List<String> profiles)`. File names have no ending: `application`, `application-prod`, `order`, `order-prod`. Priority as in the Config Server: files with a profile before those without; within this, those of the app before `application`; with several profiles the **last** one is the strongest (its app file and its application file before those of the other profiles). Afterwards replace placeholders `${key}` and `${key:default}` in the values (also nested through other keys, not within a default). An unknown key without a default or a circle: `IllegalArgumentException`. The result is sorted by key.', `class Sources {
static java.util.Map<String, String> resolve(java.util.Map<String, java.util.Map<String, String>> files, String app, java.util.List<String> profiles) {
    return new java.util.TreeMap<>(files.getOrDefault("application", java.util.Map.of()));
}
}`, `Map<String, Map<String, String>> f = new HashMap<>();
f.put("application", Map.of("limit", "10", "region", "eu", "host", "h1"));
f.put("order", Map.of("limit", "20", "url", "http://" + "$" + "{host}:" + "$" + "{port:8080}/" + "$" + "{region}"));
f.put("application-prod", Map.of("host", "h2", "limit", "30"));
f.put("order-prod", Map.of("limit", "500"));
f.put("application-blue", Map.of("limit", "7"));
checkEq("{host=h1, limit=20, region=eu, url=http://h1:8080/eu}", Sources.resolve(f, "order", List.of()).toString(), "without a profile");
checkEq("{host=h2, limit=500, region=eu, url=http://h2:8080/eu}", Sources.resolve(f, "order", List.of("prod")).toString(), "prod");
checkEq("7", Sources.resolve(f, "order", List.of("prod", "blue")).get("limit"), "last profile is the strongest");
checkEq("500", Sources.resolve(f, "order", List.of("blue", "prod")).get("limit"), "other order");
checkEq("{host=h1, limit=10, region=eu}", Sources.resolve(f, "stock", List.of("x")).toString(), "only the common file");
Map<String, Map<String, String>> chain = Map.of("application", Map.of("a", "$" + "{b}!", "b", "<" + "$" + "{c}>", "c", "1"));
checkEq("{a=<1>!, b=<1>, c=1}", Sources.resolve(chain, "x", List.of()).toString(), "nested");
for (var bad : List.of(Map.of("a", "$" + "{nix}"), Map.of("a", "$" + "{b}", "b", "$" + "{a}"))) {
    boolean thrown = false;
    try { Sources.resolve(Map.of("application", bad), "x", List.of()); } catch (IllegalArgumentException e) { thrown = true; }
    check(thrown, "must fail: " + bad);
}`, `class Sources {
static java.util.Map<String, String> resolve(java.util.Map<String, java.util.Map<String, String>> files, String app, java.util.List<String> profiles) {
    java.util.List<String> weakToStrong = new java.util.ArrayList<>(java.util.List.of("application", app));
    for (String p : profiles) { weakToStrong.add("application-" + p); weakToStrong.add(app + "-" + p); }
    java.util.Map<String, String> raw = new java.util.TreeMap<>(), out = new java.util.TreeMap<>();
    for (String name : weakToStrong) raw.putAll(files.getOrDefault(name, java.util.Map.of()));
    for (String k : raw.keySet()) out.put(k, value(raw, k, new java.util.HashSet<>()));
    return out;
}
static String value(java.util.Map<String, String> raw, String key, java.util.Set<String> open) {
    if (!open.add(key)) throw new IllegalArgumentException("circle at " + key);
    String text = raw.get(key);
    StringBuilder sb = new StringBuilder();
    int pos = 0, start;
    while ((start = text.indexOf("$" + "{", pos)) >= 0) {
        int end = text.indexOf('}', start);
        String inner = text.substring(start + 2, end);
        int colon = inner.indexOf(':');
        String name = colon < 0 ? inner : inner.substring(0, colon);
        sb.append(text, pos, start);
        if (raw.containsKey(name)) sb.append(value(raw, name, open));
        else if (colon >= 0) sb.append(inner.substring(colon + 1));
        else throw new IllegalArgumentException("unknown " + name);
        pos = end + 1;
    }
    open.remove(key);
    return sb.append(text.substring(pos)).toString();
}
}`],
  ['c', 'Refresh scope', 'Write `class Scope` with `<T> java.util.function.Supplier<T> bean(String name, java.util.Set<String> keys, java.util.function.Function<java.util.Map<String, String>, T> factory)`, constructor `Scope(java.util.Map<String, String> config)` and `java.util.Set<String> refresh(java.util.Map<String, String> newConfig)`. Beans are created at the first `get()` and kept. `refresh` returns the sorted names of the changed, added and removed keys. Only beans which depend on one of these keys are discarded; a discarded object that is `AutoCloseable` is closed (exceptions of `close` are ignored). If the factory fails after a refresh, `get()` throws, and the next `get()` tries again. The scope copies the maps.', `class Scope {
    private final java.util.Map<String, String> config;
    Scope(java.util.Map<String, String> config) { this.config = config; }
    <T> java.util.function.Supplier<T> bean(String name, java.util.Set<String> keys, java.util.function.Function<java.util.Map<String, String>, T> factory) {
        return () -> factory.apply(config);
    }
    java.util.Set<String> refresh(java.util.Map<String, String> newConfig) { return java.util.Set.of(); }
}`, `Map<String, String> cfg = new HashMap<>(Map.of("url", "a", "limit", "1", "old", "x"));
Scope s = new Scope(cfg);
List<String> log = new ArrayList<>();
class Client implements AutoCloseable {
    final String url;
    Client(String u) { url = u; log.add("+" + u); }
    public void close() { log.add("-" + url); throw new IllegalStateException(); }
}
Supplier<Client> client = s.bean("client", Set.of("url"), c -> { if (c.get("url").isEmpty()) throw new IllegalArgumentException(); return new Client(c.get("url")); });
Supplier<Object> limit = s.bean("limit", Set.of("limit"), c -> new Object());
checkEq(List.of(), log, "lazy");
cfg.put("url", "changed outside");
Object l1 = limit.get();
check(client.get() == client.get() && client.get().url.equals("a"), "one object, copy of the map");
checkEq("[neu, old, url]", s.refresh(Map.of("url", "b", "limit", "1", "neu", "y")).toString(), "changed keys");
checkEq(List.of("+a", "-a"), log, "old one closed, new one not created yet");
checkEq("b", client.get().url, "new value");
check(limit.get() == l1, "unaffected bean is kept");
checkEq("[]", s.refresh(Map.of("url", "b", "limit", "1", "neu", "y")).toString(), "nothing changed");
checkEq(List.of("+a", "-a", "+b"), log, "nothing discarded");
s.refresh(Map.of("url", "", "limit", "1"));
int failures = 0;
for (int i = 0; i < 2; i++) try { client.get(); } catch (IllegalArgumentException e) { failures++; }
checkEq(2, failures, "each get tries again");
s.refresh(Map.of("url", "c", "limit", "2"));
checkEq("c", client.get().url, "repaired");
check(limit.get() != l1, "limit changed");`, `class Scope {
    private java.util.Map<String, String> config;
    private final java.util.Map<String, Object> cache = new java.util.HashMap<>();
    private final java.util.Map<String, java.util.Set<String>> depends = new java.util.HashMap<>();
    Scope(java.util.Map<String, String> config) { this.config = java.util.Map.copyOf(config); }
    <T> java.util.function.Supplier<T> bean(String name, java.util.Set<String> keys, java.util.function.Function<java.util.Map<String, String>, T> factory) {
        depends.put(name, java.util.Set.copyOf(keys));
        return () -> {
            synchronized (this) {
                @SuppressWarnings("unchecked") T old = (T) cache.get(name);
                if (old != null) return old;
                T created = factory.apply(config);
                cache.put(name, created);
                return created;
            }
        };
    }
    synchronized java.util.Set<String> refresh(java.util.Map<String, String> newConfig) {
        java.util.Set<String> changed = new java.util.TreeSet<>(config.keySet());
        changed.addAll(newConfig.keySet());
        java.util.Map<String, String> before = config;
        changed.removeIf(k -> java.util.Objects.equals(before.get(k), newConfig.get(k)));
        config = java.util.Map.copyOf(newConfig);
        depends.forEach((name, keys) -> {
            if (java.util.Collections.disjoint(keys, changed)) return;
            Object old = cache.remove(name);
            if (old instanceof AutoCloseable c) try { c.close(); } catch (Exception e) { /* the old one is gone anyway */ }
        });
        return changed;
    }
}`],
],

'client-load-balancing': [
  ['m', 'Who chooses the instance with client-side load balancing?', ['nginx', 'The DNS server', 'The caller itself', 'The called service'], 2, 'It has the list of addresses and decides per request.'],
  ['m', 'What is an advantage of client-side load balancing?', ['No additional network hop', 'It works for every language without a library', 'The list is never old', 'It needs no list'], 0, 'The price is logic in each client.'],
  ['m', 'What does `@LoadBalanced` on a `RestClient.Builder` do?', ['It starts several clients', 'It caches answers', 'It repeats failed calls', 'It adds an interceptor that replaces a service name by an address'], 3, 'Choosing only; repeating needs additional configuration.'],
  ['m', 'You use the `@LoadBalanced` builder for `https://api.payment.example`. What happens?', ['It works normally', 'It looks for a service with this name and finds no instances', 'It becomes faster', 'It uses HTTP/3'], 1, 'So use a second builder for external addresses.'],
  ['m', 'Which component did Spring Cloud LoadBalancer replace?', ['Hystrix', 'Zuul', 'Ribbon', 'Eureka'], 2, 'It was removed with Spring Cloud 2020.0.'],
  ['m', 'What does an interface with `@HttpExchange` need to work?', ['A proxy generated by Spring', 'A handwritten implementation', 'A code generator in Maven', 'A servlet container'], 0, 'HttpServiceProxyFactory creates it at runtime.'],
  ['m', 'What does `@ImportHttpServices(group = "stock", types = …)` do?', ['It imports Java classes from the stock service', 'It starts the stock service', 'It creates OpenAPI documents', 'It registers the interfaces as beans with common settings'], 3, 'Address and time limits of the group are in the YAML.'],
  ['m', 'What is the state of Spring Cloud OpenFeign?', ['It was deleted', 'Feature-complete: corrections, but no new functions', 'It is the recommended new client', 'It only works with Java 8'], 1, 'New clients are better written as HTTP interfaces.'],
  ['m', 'Which rule does Spring Cloud LoadBalancer use by default?', ['Least load', 'Random', 'Round robin', 'Always the first one'], 2, 'A random one can be configured instead.'],
  ['m', 'An instance is slow but alive. Which distribution handles this worst?', ['Round robin', 'Least running calls', 'Best of two', 'Outlier detection'], 0, 'It continues to give it the full share.'],
  ['m', 'How does “best of two” work?', ['It sends each request twice', 'It uses only two instances', 'It asks two registries', 'It picks two at random and takes the one with less load'], 3, 'Cheap, and it avoids that everybody runs to the same one.'],
  ['m', 'Which value reveals that one of three instances is slow?', ['The median', 'p99', 'The minimum', 'The number of requests'], 1, 'The median comes from the healthy ones.'],
  ['m', 'What does `zone-preference` do?', ['It sorts by name', 'It encrypts between zones', 'It prefers instances in the same zone', 'It starts instances in all zones'], 2, 'Saves latency and traffic costs.'],
  ['m', 'Apache HttpClient allows 5 connections per target. 50 threads call at the same time. What happens?', ['45 wait for a free connection', '45 receive 503', '50 connections are opened', 'The program ends'], 0, 'It looks as if the other service were slow.'],
  ['m', 'Which time limit protects against a service that accepts the connection but does not answer?', ['Connect timeout', 'DNS timeout', 'Keep-alive timeout', 'Read timeout'], 3, 'The connection exists already; what is missing is the answer.'],
  ['m', 'The stock service answers your service with 401. What should your customer see?', ['401', 'An error of the server, for example 502', '200', '404'], 1, 'Your service has the wrong token, not the customer.'],
  ['m', 'Which test says almost nothing about an HTTP client?', ['WireMock on a random port', '`@RestClientTest`', 'Mocking the call chain of `RestClient` with Mockito', 'A contract test'], 2, 'The mock also answers with a wrong URL.'],
  ['m', 'Why does a gRPC caller in Kubernetes often load only one pod?', ['It uses one long HTTP/2 connection, and the Service distributes connections', 'gRPC does not allow several servers', 'Kubernetes does not know gRPC', 'The pods have the same name'], 0, 'Client-side round robin or an L7 proxy helps.'],
  ['m', 'What does a headless service (`clusterIP: None`) provide?', ['No access at all', 'A virtual address', 'An external address', 'The addresses of all ready pods by DNS'], 3, 'So the client can distribute itself.'],
  ['m', 'Which calls may a client repeat on another instance without further ado?', ['All', '`GET`', '`POST`', 'Only those with a body'], 1, 'Safe methods; others with an idempotency key.'],
  ['o', `List<String> nodes = List.of("A", "B", "C");
var turn = new java.util.concurrent.atomic.AtomicInteger();
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.append(nodes.get(turn.getAndIncrement() % nodes.size()));
System.out.println(sb);`, ['ABCCC', 'AABBC', 'ABCAB', 'BCABC'], 2, 'Round robin: one after another, then from the start.'],
  ['o', `int turn = Integer.MAX_VALUE;
turn++;
System.out.println(turn % 3 + " " + Math.floorMod(turn, 3));`, ['-2 1', '2 2', '1 1', '-2 -2'], 0, 'After the overflow % gives a negative index; floorMod is safe.'],
  ['o', `Map<String, Integer> load = new TreeMap<>(Map.of("A", 3, "B", 1, "C", 7));
String pick = load.entrySet().stream().min(Map.Entry.comparingByValue()).get().getKey();
load.merge(pick, 1, Integer::sum);
System.out.println(pick + " " + load);`, ['C {A=3, B=1, C=8}', 'A {A=4, B=1, C=7}', 'B {A=3, B=1, C=7}', 'B {A=3, B=2, C=7}'], 3, 'The one with the fewest running calls, and one more on it.'],
  ['o', `var u = java.net.URI.create("http://stock/stock/lamp?size=2");
var real = java.net.URI.create("http://10.0.0.4:8080");
System.out.println(real.getScheme() + "://" + real.getAuthority() + u.getPath() + "?" + u.getQuery());`, ['http://stock/stock/lamp?size=2', 'http://10.0.0.4:8080/stock/lamp?size=2', 'http://10.0.0.4/stock/lamp?size=2', 'http://10.0.0.4:8080/lamp?size=2'], 1, 'Only host and port are replaced.'],
  ['o', `Map<String, List<String>> registry = Map.of("stock", List.of("A", "B"));
String name = "stocks";
List<String> l = registry.getOrDefault(name, List.of());
System.out.println(l.isEmpty() ? "No instances available for " + name : l.get(0));`, ['A', 'null', 'No instances available for stocks', '[]'], 2, 'A typing error looks like a failure of all instances.'],
  ['o', `Set<String> dead = Set.of("B");
List<String> nodes = List.of("A", "B");
int ok = 0, failed = 0;
for (int i = 0; i < 10; i++) if (dead.contains(nodes.get(i % 2))) failed++; else ok++;
System.out.println(ok + " " + failed);`, ['5 5', '10 0', '9 1', '0 10'], 0, 'Without retry, every second call hits the dead one.'],
  ['o', `Set<String> dead = Set.of("B");
List<String> nodes = List.of("A", "B");
int calls = 0, ok = 0;
for (int i = 0; i < 10; i++)
    for (int attempt = 0; attempt < 2; attempt++) {
        calls++;
        if (!dead.contains(nodes.get((i + attempt) % 2))) { ok++; break; }
    }
System.out.println(ok + " ok with " + calls + " attempts");`, ['10 ok with 10 attempts', '5 ok with 10 attempts', '10 ok with 20 attempts', '10 ok with 15 attempts'], 3, 'Five of them need a second attempt on the next instance.'],
  ['o', `import java.util.*;
public class Main {
    interface StockClient { int count(String sku); }
    public static void main(String[] args) {
        StockClient fake = sku -> sku.equals("lamp") ? 7 : 0;
        System.out.println(fake.count("lamp") + fake.count("rope"));
    }
}`, ['70', '7', '0', 'It does not compile'], 1, 'An interface with one method can be faked by a lambda; int + int is a sum.'],
  ['o', `import java.util.*;
public class Main {
    record Instance(String id, String zone) {}
    public static void main(String[] args) {
        List<Instance> all = List.of(new Instance("A", "1"), new Instance("B", "2"), new Instance("C", "1"));
        String mine = "3";
        List<Instance> near = all.stream().filter(i -> i.zone().equals(mine)).toList();
        System.out.println((near.isEmpty() ? all : near).size());
    }
}`, ['0', '1', '3', '2'], 2, 'If there is none in the own zone, all are used; never an empty list.'],
  ['o', `int threads = 50, perTarget = 5, callMs = 100;
System.out.println(threads / perTarget * callMs + " ms");`, ['1000 ms', '100 ms', '5000 ms', '10 ms'], 0, 'Ten rounds of five calls; the last ones wait 900 ms for a connection.'],
  ['o', `import java.util.*;
public class Main {
    interface Api { @Deprecated String find(String id); }
    public static void main(String[] args) {
        Api api = (Api) java.lang.reflect.Proxy.newProxyInstance(Api.class.getClassLoader(), new Class<?>[]{Api.class},
            (p, m, a) -> "GET /" + m.getName() + "/" + a[0]);
        System.out.println(api.find("lamp"));
    }
}`, ['null', 'lamp', 'GET /lamp', 'GET /find/lamp'], 3, 'This is how HTTP interfaces work: a proxy makes a request from method and arguments.'],
  ['o', `long[] ms = {20, 20, 20, 20, 20, 20, 20, 20, 20, 5000};
Arrays.sort(ms);
System.out.println(ms[ms.length / 2] + " " + Arrays.stream(ms).sum() / ms.length + " " + ms[ms.length - 1]);`, ['518 20 5000', '20 518 5000', '20 20 5000', '20 500 5000'], 1, 'The median hides the slow one, the average hints at it, the maximum shows it.'],
  ['t', 'Compare server-side and client-side load balancing.', 'Server-side means: a component with one address stands in front of the instances, for example nginx, a cloud load balancer or the Service in Kubernetes. The callers stay simple, in every language, and the list is kept in one place. It costs an additional hop and must itself be highly available. On level 4 it distributes connections, on level 7 requests.\nClient-side means: the caller knows the list and chooses per request. No hop, and it can use its own knowledge such as latency or zone. For this, the logic is in each client, and its list ages. In Kubernetes I normally use the Service; client-side with gRPC or special requirements. A service mesh is a mixture: the proxy next to the process does the client-side choice.'],
  ['t', 'What happens in detail with `@LoadBalanced RestClient` and `http://stock/stock/lamp`?', 'The annotated builder receives an interceptor. It reads the host `stock` as a service name and asks the ReactiveLoadBalancer for an instance. This one gets the list from a ServiceInstanceListSupplier, which asks the DiscoveryClient and caches the result for 35 seconds; filters such as zone or health check are possible. The default choice is round robin with a random start.\nThen scheme, host and port in the URI are replaced, and the ordinary HTTP client carries out the call with its pool and time limits. If there is no instance, there is an exception “No instances available for stock”. If the chosen one does not answer, the error is passed on; it is only repeated on another instance if spring-retry is present and configured.'],
  ['t', 'Why is an HTTP interface client better than RestClient calls in the service class?', 'The interface describes method, path, parameters and result in one place, and the business code calls ordinary methods. It contains no URLs, headers or status codes. The address and time limits lie outside in the configuration of the group. All calls to a service are visible at a glance, which helps with contract tests.\nIn tests I implement the interface by a small class or lambda, without mocking a fluent chain. The generated proxy is tested once against a real port. If something special is needed, such as streaming or signatures, one can still use RestClient directly in a class behind the same interface. The translation of errors belongs to the client configuration, so the service class sees only own exceptions.'],
  ['t', 'OpenFeign or HTTP interface? What do you say about an existing project with 40 Feign clients?', 'For new clients, HTTP interfaces: they are part of Spring Framework, work with RestClient and WebClient, therefore also reactively, and are developed further. Spring Cloud OpenFeign is feature-complete; it gets corrections, but no new functions.\nI would not rewrite the 40 clients all at once, since this brings no benefit for users and has risks: other exceptions, other handling of 404, interceptors and retries that behave differently. I would write new ones in the new way and convert old ones when they are touched anyway, each protected by a test against WireMock. If the support for a version ends or the reactive variant is needed, a planned conversion is worthwhile; much of it is mechanical.'],
  ['t', 'One of ten instances is slow. What do you see, and what helps?', 'With round robin it gets a tenth of the calls, but can process fewer. Its queue grows, its callers wait up to the time limit. The median and even p90 look fine, p99 is very bad; so one needs metrics per instance. If a page makes ten calls, almost two thirds of the pages are affected.\nHelpful are: distribution by load, such as least running calls or best of two; short read timeouts and a retry on another instance; outlier detection, which leaves out an instance after several errors or because of high latency; and a readiness probe that notices the condition. For reading requests there are hedged requests: after p95 a second one is sent to another instance. In addition one looks for the cause, such as a noisy neighbour or garbage collection.'],
  ['t', 'Which time limits does an HTTP client have, and how do you choose them?', 'Time for obtaining a connection from the pool, time for establishing the connection, and time for the answer; additionally perhaps one for the entire call including retries. The connect timeout can be short within a data centre, 200 to 500 ms, because a connection succeeds in a few milliseconds or not at all.\nThe read timeout follows the measured p99 of the target plus a reserve, and it must fit into the budget of the caller: if my caller waits for 2 s and I make two calls one after another, each one cannot have 2 s. The pool timeout is short too, since a full pool is a sign of overload. Without a read timeout, a hanging service blocks threads and pool, and the failure spreads.'],
  ['t', 'How do you handle error answers of another service?', 'The client translates them into the language of the caller. A 404 for an article becomes an empty Optional or UnknownSku, a 409 perhaps OutOfStock, 429 and 503 become a temporary failure that may be repeated, and everything unexpected a general exception “stock service failed” with status and request id in the log.\nI do not pass foreign status codes on unchanged: a 401 there means that my service is not logged in, which is my mistake and not that of the user. With problem details, I evaluate `type` and not the text. The translation is in one place, for example a defaultStatusHandler, and is tested with a fake server that supplies each of these cases, and also broken JSON.'],
  ['t', 'Why can a load balancer make a failure worse?', 'If one instance fails quickly, for instance with an immediate 500 because of a lost database connection, it has the fewest running calls. A “least load” rule then sends it more and more requests, a black hole: a healthy instance is slower than a broken one. So errors have to count too, by outlier detection or a penalty.\nRetries increase the load on the remaining ones, if there are few left they are overloaded one after another. Therefore Envoy has a panic threshold: if too many are regarded as unhealthy, all are used again. And with zone preference, a zone with few instances may be overloaded although others are idle. So the protection must always have a limit.'],
  ['t', 'How do you distribute gRPC calls in Kubernetes evenly?', 'gRPC uses one HTTP/2 connection with many streams. The Service works on level 4 and distributes connections, therefore all calls of a client go to one pod, and new pods get nothing as long as the connections live.\nFirst possibility: a headless service, whose DNS name returns all pod addresses, and `round_robin` as the policy in the gRPC client. The list must be renewed; for this one sets a maximum connection age on the server. Second: a proxy on level 7, that is Envoy, Linkerd or Istio, which distributes individual requests and also gives metrics and mTLS. Third: xDS, with which the gRPC client gets its lists from a control plane. For a few services I would start with the first one.'],
  ['t', 'How do you test an HTTP client?', 'I test the client against a real HTTP server on a random port, for example WireMock. I check the request: method, path, query with special characters, headers such as authorization and idempotency key, and the JSON. For answers: the normal case, additional unknown fields, missing fields, 404, 409, 500, an empty body, an answer after the time limit, and a broken connection.\nI do not mock RestClient, since a mock also accepts a wrong URL. The business code, in contrast, gets a simple implementation of the interface. That the fake server behaves like the real one is ensured by contract tests, in which the provider checks the same examples. Distribution and retry I test with two servers, one of which is stopped.'],
  ['c', 'Best of two', 'Write `class Balancer` with constructor `Balancer(java.util.List<String> nodes, java.util.function.IntUnaryOperator random)` (`random.applyAsInt(n)` returns 0…n−1), `String start()` and `void done(String node, boolean ok)`. `start` picks two **different** nodes: the first index from `random(n)`, the second one from `random(n−1)`, increased by one if it is ≥ the first. The one with fewer running calls wins, with a tie the first one. After **3 failures in a row** a node is blocked: it does not take part in the choice (indices refer to the list of the unblocked ones) until `void unblock(String node)`. If only one is free, take it without asking `random`; if all are blocked, use all (panic).', `class Balancer {
    private final java.util.List<String> nodes;
    Balancer(java.util.List<String> nodes, java.util.function.IntUnaryOperator random) { this.nodes = nodes; }
    String start() { return nodes.get(0); }
    void done(String node, boolean ok) {}
    void unblock(String node) {}
}`, `Deque<Integer> dice = new ArrayDeque<>();
List<Integer> asked = new ArrayList<>();
IntUnaryOperator rnd = n -> { asked.add(n); return dice.isEmpty() ? 0 : dice.poll(); };
Balancer b = new Balancer(List.of("A", "B", "C"), rnd);
dice.addAll(List.of(1, 1));
checkEq("B", b.start(), "tie: the first of B and C");
checkEq(List.of(3, 2), asked, "random(3), random(2)");
dice.addAll(List.of(1, 1));
checkEq("C", b.start(), "B has 1 running, C has 0");
dice.addAll(List.of(1, 0));
checkEq("A", b.start(), "second index 0 stays 0");
b.done("A", true); b.done("B", true); b.done("C", true);
dice.addAll(List.of(2, 0));
checkEq("C", b.start(), "all free again");
b.done("C", false);
for (int i = 0; i < 2; i++) { dice.addAll(List.of(2, 0)); b.start(); b.done("C", i == 5); }
asked.clear();
dice.addAll(List.of(0, 0));
checkEq("A", b.start(), "C is blocked: only A and B");
checkEq(List.of(2, 1), asked, "two candidates");
b.done("A", true);
for (int i = 0; i < 3; i++) { dice.addAll(List.of(0, 0)); checkEq("A", b.start(), "A"); b.done("A", false); }
asked.clear();
checkEq("B", b.start(), "only B is left"); b.done("B", true);
checkEq(List.of(), asked, "no random needed");
for (int i = 0; i < 3; i++) { b.start(); b.done("B", false); }
dice.addAll(List.of(2, 1));
checkEq("C", b.start(), "panic: all take part"); b.done("C", true);
b.unblock("A");
checkEq("A", b.start(), "only A is free");`, `class Balancer {
    private final java.util.List<String> nodes;
    private final java.util.function.IntUnaryOperator random;
    private final java.util.Map<String, Integer> running = new java.util.HashMap<>(), failures = new java.util.HashMap<>();
    private final java.util.Set<String> blocked = new java.util.HashSet<>();
    Balancer(java.util.List<String> nodes, java.util.function.IntUnaryOperator random) { this.nodes = nodes; this.random = random; }
    synchronized String start() {
        java.util.List<String> free = nodes.stream().filter(n -> !blocked.contains(n)).toList();
        if (free.isEmpty()) free = nodes;
        String pick = free.get(0);
        if (free.size() > 1) {
            int i = random.applyAsInt(free.size()), j = random.applyAsInt(free.size() - 1);
            if (j >= i) j++;
            String x = free.get(i), y = free.get(j);
            pick = running.getOrDefault(x, 0) <= running.getOrDefault(y, 0) ? x : y;
        }
        running.merge(pick, 1, Integer::sum);
        return pick;
    }
    synchronized void done(String node, boolean ok) {
        running.merge(node, -1, Integer::sum);
        if (ok) failures.remove(node);
        else if (failures.merge(node, 1, Integer::sum) >= 3) blocked.add(node);
    }
    synchronized void unblock(String node) { blocked.remove(node); failures.remove(node); }
}`],
  ['c', 'HTTP interface by proxy', 'Build the core of `@HttpExchange`. Given are the annotations `@Get("/stock/{sku}")`, `@Post(…)` on methods and `@Name("sku")` on parameters. Write `static <T> T create(Class<T> type, java.util.function.Function<String, String> http)` in `class Clients`. Each call creates the text `"GET /stock/lamp?size=2"`: parameters in `{…}` are inserted into the path, the others are appended as a query in the order of the parameters, `null` is left out; values are encoded with `URLEncoder` (UTF-8, and `+` becomes `%20`). The return type is `String`, `int` or `void`. `default` methods must run normally, and `toString()` returns `"client <simple name>"`. A method without an annotation: `IllegalStateException`.', `@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Get { String value(); }
@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Post { String value(); }
@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Name { String value(); }
class Clients {
    static <T> T create(Class<T> type, java.util.function.Function<String, String> http) { return null; }
}`, `interface StockApi {
    @Get("/stock/{sku}") String find(@Name("sku") String sku, @Name("size") Integer size, @Name("color") String color);
    @Get("/count/{a}/{b}") int count(@Name("b") String b, @Name("a") String a);
    @Post("/stock/{sku}/reserve") void reserve(@Name("sku") String sku, @Name("n") int n);
    String nothing();
    default String lamp() { return find("lamp", null, null) + "!"; }
}
List<String> sent = new ArrayList<>();
StockApi api = Clients.create(StockApi.class, r -> { sent.add(r); return "42"; });
checkEq("42", api.find("lamp", 2, "red"), "answer");
checkEq("GET /stock/lamp?size=2&color=red", sent.getLast(), "path and query");
api.find("a/b c", null, "x&y");
checkEq("GET /stock/a%2Fb%20c?color=x%26y", sent.getLast(), "encoded, null left out");
checkEq(42, api.count("1", "2"), "int");
checkEq("GET /count/2/1", sent.getLast(), "by name, not by position");
api.reserve("lamp", 3);
checkEq("POST /stock/lamp/reserve?n=3", sent.getLast(), "void");
checkEq("42!", api.lamp(), "default method");
checkEq("GET /stock/lamp", sent.getLast(), "no question mark without a query");
checkEq("client StockApi", api.toString(), "toString");
boolean thrown = false;
try { api.nothing(); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "method without annotation");`, `@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Get { String value(); }
@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Post { String value(); }
@java.lang.annotation.Retention(java.lang.annotation.RetentionPolicy.RUNTIME) @interface Name { String value(); }
class Clients {
    static <T> T create(Class<T> type, java.util.function.Function<String, String> http) {
        return type.cast(java.lang.reflect.Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, (proxy, m, args) -> {
            if (m.getDeclaringClass() == Object.class) return switch (m.getName()) {
                case "toString" -> "client " + type.getSimpleName();
                case "hashCode" -> System.identityHashCode(proxy);
                default -> proxy == args[0];
            };
            if (m.isDefault()) return java.lang.reflect.InvocationHandler.invokeDefault(proxy, m, args);
            Get get = m.getAnnotation(Get.class);
            Post post = m.getAnnotation(Post.class);
            if (get == null && post == null) throw new IllegalStateException("no annotation: " + m.getName());
            String path = get != null ? get.value() : post.value();
            StringBuilder query = new StringBuilder();
            for (int i = 0; i < m.getParameterCount(); i++) {
                if (args[i] == null) continue;
                String name = m.getParameters()[i].getAnnotation(Name.class).value(), hole = "{" + name + "}";
                String value = java.net.URLEncoder.encode(String.valueOf(args[i]), java.nio.charset.StandardCharsets.UTF_8).replace("+", "%20");
                if (path.contains(hole)) path = path.replace(hole, value);
                else query.append(query.isEmpty() ? "?" : "&").append(name).append("=").append(value);
            }
            String answer = http.apply((get != null ? "GET " : "POST ") + path + query);
            return m.getReturnType() == int.class ? (Object) Integer.parseInt(answer) : m.getReturnType() == void.class ? null : answer;
        }));
    }
}`],
  ['c', 'Connection pool per target', 'Write `class Pool` with constructor `Pool(int perTarget, int total, long idleMs)` and the methods `int take(String target, long now)`, `void give(int id, long now)`, `int open()`. `take` returns the id of a connection: preferably the idle one of the same target **used last**; otherwise a new one (ids 1, 2, 3 …) if the target has fewer than `perTarget` and there are fewer than `total` in all. If only `total` is in the way, the **longest idle** connection of another target is closed for it. If nothing is possible, the result is `-1`. Before each `take`, idle ones are closed whose idle time is ≥ `idleMs`. `open()` counts used and idle ones. `give` of an unknown or already returned id: `IllegalArgumentException`.', `class Pool {
    private int next = 1;
    Pool(int perTarget, int total, long idleMs) {}
    int take(String target, long now) { return next++; }
    void give(int id, long now) {}
    int open() { return next - 1; }
}`, `Pool p = new Pool(2, 3, 1000);
checkEq("1 2 -1", p.take("a", 0) + " " + p.take("a", 0) + " " + p.take("a", 0), "at most 2 per target");
checkEq(3, p.take("b", 0), "other target");
checkEq(-1, p.take("c", 0), "total is full, nothing idle");
p.give(1, 10); p.give(2, 20);
checkEq(2, p.take("a", 30), "used last comes first");
checkEq(4, p.take("c", 40), "1 is closed for c");
checkEq(3, p.open(), "2, 3, 4");
checkEq(-1, p.take("a", 50), "nothing idle any more");
p.give(2, 100); p.give(3, 200); p.give(4, 300);
checkEq(5, p.take("d", 400), "longest idle one (2) goes");
checkEq(4, p.take("c", 1250), "4 is only 950 idle");
checkEq(2, p.open(), "3 was idle too long");
for (int bad : new int[]{3, 99}) {
    boolean thrown = false;
    try { p.give(bad, 1300); } catch (IllegalArgumentException e) { thrown = true; }
    check(thrown, "give " + bad);
}
p.give(5, 1300);
boolean twice = false;
try { p.give(5, 1300); } catch (IllegalArgumentException e) { twice = true; }
check(twice, "returned twice");`, `class Pool {
    private static final class Conn { final int id; final String target; long idleSince = -1; Conn(int id, String t) { this.id = id; target = t; } }
    private final int perTarget, total; private final long idleMs;
    private final java.util.Map<Integer, Conn> all = new java.util.LinkedHashMap<>();
    private int next = 1;
    Pool(int perTarget, int total, long idleMs) { this.perTarget = perTarget; this.total = total; this.idleMs = idleMs; }
    private java.util.stream.Stream<Conn> idle() { return all.values().stream().filter(c -> c.idleSince >= 0); }
    synchronized int take(String target, long now) {
        all.values().removeIf(c -> c.idleSince >= 0 && now - c.idleSince >= idleMs);
        var byAge = java.util.Comparator.comparingLong((Conn c) -> c.idleSince);
        var warm = idle().filter(c -> c.target.equals(target)).max(byAge);
        if (warm.isPresent()) { warm.get().idleSince = -1; return warm.get().id; }
        if (all.values().stream().filter(c -> c.target.equals(target)).count() >= perTarget) return -1;
        if (all.size() >= total) {
            var victim = idle().min(byAge);
            if (victim.isEmpty()) return -1;
            all.remove(victim.get().id);
        }
        Conn c = new Conn(next++, target);
        all.put(c.id, c);
        return c.id;
    }
    synchronized void give(int id, long now) {
        Conn c = all.get(id);
        if (c == null || c.idleSince >= 0) throw new IllegalArgumentException("not in use: " + id);
        c.idleSince = now;
    }
    synchronized int open() { return all.size(); }
}`],
],

'resilience4j': [
  ['m', 'Which part stops asking a service for a while after many errors?', ['Retry', 'Bulkhead', 'Circuit breaker', 'Rate limiter'], 2, 'In the open state calls are refused at once.'],
  ['m', 'Which exception do you get from an open circuit breaker?', ['`CallNotPermittedException`', '`TimeoutException`', '`BulkheadFullException`', '`RequestNotPermitted`'], 0, 'Without a call over the network.'],
  ['m', 'What does the state HALF_OPEN mean?', ['Half of the instances are dead', 'Every second call fails', 'Only reading calls are allowed', 'A few trial calls decide whether to close or to open again'], 3, 'By default there are 10.'],
  ['m', 'How many calls must a breaker have recorded by default before it calculates a rate?', ['1', '100', '10', '1000'], 1, 'minimumNumberOfCalls = 100; too many for rarely used endpoints.'],
  ['m', 'The waiting time in OPEN is over, but no call arrives. State with the default settings?', ['CLOSED', 'HALF_OPEN', 'Still OPEN', 'DISABLED'], 2, 'The change happens with the next call, unless the automatic transition is switched on.'],
  ['m', '`maxAttempts = 3` in the retry means …', ['one call and at most two repetitions', 'three repetitions after the first call', 'three calls at the same time', 'three seconds'], 0, 'The first call counts.'],
  ['m', 'Why should pauses between attempts have a random part?', ['For security', 'It saves memory', 'Because the clock is inexact', 'So that not all callers come back at the same moment'], 3, 'Jitter spreads the load.'],
  ['m', 'Which error should you not repeat?', ['Connection refused', '400 Bad Request', '503', 'A lost connection on GET'], 1, 'The request itself is wrong and stays wrong.'],
  ['m', 'What does a bulkhead limit?', ['Calls per second', 'The size of answers', 'The number of simultaneous calls', 'The number of instances'], 2, 'So one slow service cannot occupy all threads.'],
  ['m', 'What does a rate limiter limit?', ['Calls per period', 'Duration of a call', 'Simultaneous calls', 'Memory'], 0, 'For instance to keep to the quota of an SMS provider.'],
  ['m', 'Why does a circuit breaker need a time limit for the calls?', ['It measures the time of day', 'Otherwise it cannot close', 'Because of the licence', 'A hanging call is not a failure yet and is not counted'], 3, 'The time limit turns hanging into an error.'],
  ['m', 'In which order do the annotations of Resilience4j work by default?', ['Breaker outside, retry inside', 'Retry outside, then breaker, rate limiter, time limiter, bulkhead', 'As written in the source', 'Random'], 1, 'Each attempt therefore passes through the breaker.'],
  ['m', '`@Retry` and `@CircuitBreaker(fallbackMethod = "f")` on one method. What is the effect of this fallback?', ['It runs after all attempts', 'It is ignored', 'The retry sees a success and does not repeat', 'It doubles the attempts'], 2, 'So put the fallback on the outermost annotation.'],
  ['m', 'A method with `@CircuitBreaker` is called by another method of the same class. What happens?', ['No protection, since the call goes past the proxy', 'It works normally', 'A compile error', 'The breaker opens'], 0, 'As with @Transactional.'],
  ['m', 'Which fallback is acceptable if the price service is down?', ['Price 0', 'A random price', 'Payment accepted', 'The last known price with a note, if the business agrees'], 3, 'A fallback has to be honest and decided by the business.'],
  ['m', 'Customers often ask for unknown articles (404). How do you prevent the breaker from opening because of it?', ['Set the window to 1', 'Put this exception into `ignoreExceptions`', 'Switch off the breaker', 'Increase the time limit'], 1, 'The service is healthy; it is a mistake of the caller.'],
  ['m', 'Why does a bulkhead matter more with virtual threads?', ['Virtual threads are slower', 'Virtual threads cannot wait', 'The small thread pool as an involuntary limit is missing', 'They share a transaction'], 2, 'Thousands of simultaneous calls can now reach a weak service.'],
  ['m', 'Should an open breaker make the liveness probe fail?', ['No, a restart does not heal the other service', 'Yes, always', 'Only at night', 'Only with one instance'], 0, 'Healthy instances would be restarted for no reason.'],
  ['m', 'What does the time limiter need so that it can work?', ['A database', 'A servlet container', 'Two instances', 'A Future or CompletionStage'], 3, 'It waits for at most x and then cancels.'],
  ['m', 'What is a retry storm?', ['A test tool', 'Repetitions multiply the load on a service that is already overloaded', 'Many breakers closing', 'Many log entries'], 1, 'Budget, jitter and breakers help against it.'],
  ['o', `int size = 4; double threshold = 50;
Deque<Boolean> window = new ArrayDeque<>();
String state = "CLOSED"; int n = 0;
for (boolean ok : new boolean[]{true, true, false, true, false, false}) {
    n++;
    window.addLast(ok); if (window.size() > size) window.pollFirst();
    long bad = window.stream().filter(x -> !x).count();
    if (window.size() == size && 100.0 * bad / size >= threshold) { state = "OPEN after " + n; break; }
}
System.out.println(state);`, ['OPEN after 3', 'OPEN after 6', 'OPEN after 5', 'CLOSED'], 2, 'After the 5th the window is [ok, bad, ok, bad]: 50 %.'],
  ['o', `int recorded = 20, failed = 20, minimum = 100;
String s = recorded < minimum ? "CLOSED" : 100 * failed / recorded >= 50 ? "OPEN" : "CLOSED";
System.out.println(s);`, ['CLOSED', 'OPEN', 'HALF_OPEN', '100'], 0, 'Too few calls for a rate, although everything fails.'],
  ['o', `long wait = 100; int attempts = 4;
StringBuilder sb = new StringBuilder();
for (int i = 1; i < attempts; i++) { sb.append(wait).append(" "); wait *= 2; }
System.out.println(sb.toString().trim());`, ['100 200 400 800', '100 100 100', '200 400 800', '100 200 400'], 3, 'Four attempts have three pauses.'],
  ['o', `int attempts = 3, timeout = 2000, pause1 = 100, pause2 = 200;
System.out.println(attempts * timeout + pause1 + pause2);`, ['2000', '6300', '6000', '2300'], 1, 'So long can one call take in the worst case.'],
  ['o', `int[] calls = {0};
Supplier<String> service = () -> { calls[0]++; throw new IllegalStateException(); };
Supplier<String> inner = () -> { try { return service.get(); } catch (RuntimeException e) { return "cached"; } };
String r = null;
for (int i = 0; i < 3; i++) try { r = inner.get(); break; } catch (RuntimeException e) { }
System.out.println(r + " " + calls[0]);`, ['null 3', 'cached 3', 'cached 1', 'null 1'], 2, 'The inner fallback makes the retry believe in a success.'],
  ['o', `int[] calls = {0};
Supplier<String> service = () -> { calls[0]++; throw new IllegalStateException(); };
String r = "cached";
for (int i = 0; i < 3; i++) try { r = service.get(); break; } catch (RuntimeException e) { }
System.out.println(r + " " + calls[0]);`, ['cached 3', 'cached 1', 'null 3', 'cached 0'], 0, 'Fallback outside: first all attempts, then the substitute.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        Semaphore s = new Semaphore(2);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < 4; i++) {
            sb.append(s.tryAcquire() ? "ok " : "full ");
            if (i == 2) s.release();
        }
        System.out.println(sb.toString().trim());
    }
}`, ['ok ok full full', 'ok ok ok ok', 'ok full ok full', 'ok ok full ok'], 3, 'After the third attempt one place becomes free.'],
  ['o', `int perSecond = 200; double seconds = 0.25;
System.out.println((int) (perSecond * seconds) + " calls under way");`, ['200 calls under way', '50 calls under way', '800 calls under way', '25 calls under way'], 1, 'Little’s law: rate × duration. The bulkhead needs a reserve on top.'],
  ['o', `int levels = 3, attempts = 3, calls = 1;
for (int i = 0; i < levels; i++) calls *= attempts;
System.out.println(calls);`, ['9', '3', '27', '6'], 2, 'Retries on several levels multiply.'],
  ['o', `Set<Class<?>> ignore = Set.of(IllegalArgumentException.class);
int failed = 0, counted = 0;
for (RuntimeException e : List.of(new IllegalStateException(), new NumberFormatException(), new IllegalStateException())) {
    if (ignore.stream().anyMatch(c -> c.isInstance(e))) continue;
    counted++; failed++;
}
System.out.println(failed + " of " + counted);`, ['2 of 2', '3 of 3', '2 of 3', '1 of 1'], 0, 'NumberFormatException is an IllegalArgumentException; ignored ones count neither way.'],
  ['o', `String state = "OPEN";
long openedAt = 0, wait = 10, now = 15;
System.out.print(state + " ");
if (state.equals("OPEN") && now - openedAt >= wait) state = "HALF_OPEN";   // on the next call
int good = 0, needed = 2;
for (boolean ok : new boolean[]{true, true}) if (ok) good++;
if (good == needed) state = "CLOSED";
System.out.println(state);`, ['HALF_OPEN CLOSED', 'OPEN HALF_OPEN', 'CLOSED CLOSED', 'OPEN CLOSED'], 3, 'It stays OPEN until a call comes; successful trials close it.'],
  ['o', `import java.util.*;
import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) throws Exception {
        ExecutorService pool = Executors.newSingleThreadExecutor();
        Future<String> f = pool.submit(() -> { Thread.sleep(5000); return "late"; });
        try { System.out.println(f.get(50, TimeUnit.MILLISECONDS)); }
        catch (TimeoutException e) { System.out.println("timeout, cancelled " + f.cancel(true)); }
        pool.shutdownNow();
    }
}`, ['late', 'timeout, cancelled true', 'timeout, cancelled false', 'nothing'], 1, 'This is what the time limiter does; sleep reacts to the interruption.'],
  ['t', 'Explain the circuit breaker and its states.', 'A circuit breaker wraps calls to a service. In the closed state calls go through, and success, failure and slow calls are recorded in a window of the last n calls or seconds. If the failure rate exceeds the threshold and enough calls are recorded, it opens. Now calls are refused at once with CallNotPermittedException. This saves the caller waiting and gives the service time to recover.\nAfter the waiting time it lets a limited number of trial calls through, the half-open state. If they are good enough, it closes, otherwise it opens again. In Resilience4j this change takes place with the next call by default. A breaker heals nothing; it limits the damage, and one must decide what the caller then gets: a substitute or a clear error.'],
  ['t', 'Which settings of the circuit breaker do you change, and why?', 'First minimumNumberOfCalls: the default of 100 means that it never opens with little traffic. I set it to 10 to 20, or use a time-based window of 30 seconds. Second slowCallDurationThreshold: 60 seconds are useless for a web request; 1 to 2 seconds with a rate of 80 % recognise a slow service. Third waitDurationInOpenState: 5 to 10 seconds rather than 60 if services come back quickly.\nThen which errors count: 4xx answers due to the caller are ignored, timeouts, connection errors and 5xx are recorded. In the half-open state 3 to 5 calls are sufficient. I check the values with a fake service in a test and with real metrics, since they depend on the traffic; there are no correct values for everybody.'],
  ['t', 'How do you combine retry and circuit breaker?', 'Retry outside, breaker inside; this is the default order of the annotations in Resilience4j. Each attempt is then recorded by the breaker, and if it opens during the attempts, the rest is refused at once. The retry ignores CallNotPermittedException, otherwise it waits and asks an open breaker again.\nIn the opposite order, the breaker sees only the result of all attempts together. It opens later, and in the meantime three times as many calls reach the ill service. The time limit must be inside, for each attempt, and the sum of attempts and pauses must fit in the time budget of the caller. A fallback is attached to the outermost part, the retry; on the breaker it would hide the error from the retry, which then does not repeat.'],
  ['t', 'What is a bulkhead, and how do you determine its size?', 'A bulkhead limits how many calls to a service run at the same time, so that a slow one does not take all threads, connections or memory. Whoever exceeds it is refused at once or waits a short time. The semaphore variant works in the calling thread, the thread pool variant has its own pool and queue.\nI calculate the size by Little’s law: calls per second times duration. With 50 calls per second at 100 ms, 5 run on average; with reserve for peaks and p99, I take about 15 to 20. It should also not be larger than the connection pool or than what the service can cope with. With virtual threads this is important, because the pool of the server no longer limits anything. Metrics on refused calls show whether it is too small.'],
  ['t', 'When do you use a fallback, and when better not?', 'A fallback makes sense if there is an honest substitute with which the business can live: recommendations are left out, a price that is ten minutes old with a note, an order is accepted and checked later. It must be simple and must not depend on the same broken service.\nI do without it if it would create wrong facts: stock 0, price 0, payment successful. A clear error is better there. A fallback must be visible, with a metric and an alarm, otherwise nobody notices that customers have been seeing old data for days. And it must be tested regularly, since it otherwise runs for the first time in an emergency. Falling back on the database when the cache is down, for instance, may take the database down too.'],
  ['t', 'What is a retry storm, and how do you prevent it?', 'A service is overloaded and answers too slowly. All callers run into time limits and repeat, so its load multiplies; with several levels, each with three attempts, by up to 27. Fixed pauses make the calls arrive in waves. The service does not recover, even if the original cause has gone.\nAgainst it: repeat at one level only, few attempts, exponential pauses with a random part, a retry budget which allows about 10 % additional calls, and circuit breakers. The service itself should reject early with 503 or 429 and Retry-After rather than let queues grow, and drop requests whose caller has given up. When recovering, load is added gradually. The basic idea: against overload only fewer calls help.'],
  ['t', 'Which calls may be repeated automatically?', 'Those which have the same effect when carried out twice: GET, HEAD, and by definition PUT and DELETE, if the service has really implemented them in this way. A POST may have been carried out although the answer got lost. If one repeats it, there are two orders or two payments.\nSo for writing calls the client creates an idempotency key, the same for all attempts, and the service saves it with the result in the same transaction and returns the stored answer for a repetition. In addition the kind of error counts: connection refused was certainly not carried out, 503 mostly not, with a timeout one does not know. 4xx is not repeated, with the exception of 429 after Retry-After. I put these rules into the configuration of the retry and test them.'],
  ['t', 'Why did your `@CircuitBreaker` have no effect? Name possible causes.', 'First the proxy: the method is called from the same class, is private or final, or the object was created with new. Then the aspect does not run. Second the dependency: AspectJ is missing, or the starter does not match the Boot version. Third the configuration: the name in the annotation differs from the one in the YAML, therefore the defaults apply, with a minimum of 100 calls.\nFourth the error does not arrive: the method catches it itself and returns null, or it is on the ignore list. Fifth there is no time limit, so calls hang and are not finished. Sixth, for asynchronous methods, the return type must be CompletionStage or a reactive type. I look at the actuator endpoint or the metrics to see whether calls are recorded under this name.'],
  ['t', 'How do you test resilience?', 'In the integration test I use a fake service, such as WireMock, that can be controlled: it answers normally, then with 503, then slowly, then normally again. I check how many real calls arrived, that the breaker opens after the configured number, that the answer then comes quickly, that the fallback is right, and that it closes again. Small numbers and short waiting times in the test configuration keep this fast.\nIn addition I check what must not happen: a POST is not repeated, a 404 does not open the breaker. In a test environment, tools like Toxiproxy or Chaos Mesh add delays and break connections under load. There one sees whether the thread pool and the connection pool hold and whether alarms go off. Such exercises belong in the calendar, not only before the release.'],
  ['t', 'Library or service mesh for resilience?', 'A mesh such as Istio does time limits, retries, limits on connections and outlier detection in the proxy, for every language, configured centrally and without changes to the code. It sees each request to each instance. But it knows nothing about the business: it does not know whether a POST is idempotent, and cannot supply yesterday’s price.\nA library works in the process, can use types and exceptions, has fallbacks and is testable with a unit test. For this, it only exists for its language and has to be maintained in each service. Often one uses both, and it has to be clear who repeats: retries in the mesh and in the code multiply. I would set time limits and outlier detection in the mesh if there is one, and breakers with fallbacks and retries with knowledge of the business in the code.'],
  ['c', 'Circuit breaker', 'Write `class Breaker` with constructor `Breaker(int window, int minimum, int percent, long waitMs, int trials, java.util.function.LongSupplier clock)`, `<T> T call(java.util.function.Supplier<T> f)` and `String state()` (`CLOSED`, `OPEN`, `HALF_OPEN`). Closed: the last `window` results count; with at least `minimum` results and a failure share ≥ `percent` it opens. Open: `call` throws `IllegalStateException("open")` without calling `f`; the first call after ≥ `waitMs` changes to half open. Half open: after `trials` results it is decided by the same percentage: close (empty window) or open again. Exceptions of `f` are passed on. `IllegalArgumentException` counts neither as success nor as failure, in no state.', `class Breaker {
    Breaker(int window, int minimum, int percent, long waitMs, int trials, java.util.function.LongSupplier clock) {}
    <T> T call(java.util.function.Supplier<T> f) { return f.get(); }
    String state() { return "CLOSED"; }
}`, `long[] now = {0};
int[] real = {0};
Breaker b = new Breaker(4, 3, 50, 100, 2, () -> now[0]);
Supplier<String> good = () -> { real[0]++; return "ok"; }, bad = () -> { real[0]++; throw new UnsupportedOperationException(); }, caller = () -> { real[0]++; throw new IllegalArgumentException(); };
Function<Supplier<String>, String> go = f -> { try { return b.call(f); } catch (RuntimeException e) { return e.getClass().getSimpleName(); } };
checkEq("UnsupportedOperationException", go.apply(bad), "passed on");
go.apply(bad);
checkEq("CLOSED", b.state(), "two results are fewer than the minimum");
for (int i = 0; i < 5; i++) go.apply(caller);
checkEq("CLOSED", b.state(), "mistakes of the caller do not count");
go.apply(good);
checkEq("OPEN", b.state(), "2 of 3 failed, checked after each result");
int before = real[0];
checkEq("IllegalStateException", go.apply(good), "refused");
checkEq(before, real[0], "no real call");
now[0] = 100;
checkEq("OPEN", b.state(), "no timer");
go.apply(good);
checkEq("HALF_OPEN", b.state(), "first trial");
go.apply(caller);
checkEq("HALF_OPEN", b.state(), "ignored in half open as well");
go.apply(bad);
checkEq("OPEN", b.state(), "1 of 2 failed is 50 percent");
now[0] = 199; checkEq("IllegalStateException", go.apply(good), "waiting time starts anew");
now[0] = 200; go.apply(good); go.apply(good);
checkEq("CLOSED", b.state(), "healed");
for (int i = 0; i < 4; i++) go.apply(good);
go.apply(bad);
checkEq("CLOSED", b.state(), "1 of the last 4");
go.apply(bad);
checkEq("OPEN", b.state(), "2 of the last 4");`, `class Breaker {
    private final int window, minimum, percent, trials; private final long waitMs;
    private final java.util.function.LongSupplier clock;
    private final java.util.ArrayDeque<Boolean> results = new java.util.ArrayDeque<>();
    private String state = "CLOSED"; private long openedAt;
    Breaker(int window, int minimum, int percent, long waitMs, int trials, java.util.function.LongSupplier clock) {
        this.window = window; this.minimum = minimum; this.percent = percent; this.waitMs = waitMs; this.trials = trials; this.clock = clock;
    }
    <T> T call(java.util.function.Supplier<T> f) {
        synchronized (this) {
            if (state.equals("OPEN")) {
                if (clock.getAsLong() - openedAt < waitMs) throw new IllegalStateException("open");
                state = "HALF_OPEN"; results.clear();
            }
        }
        T value;
        try { value = f.get(); }
        catch (IllegalArgumentException e) { throw e; }
        catch (RuntimeException e) { record(false); throw e; }
        record(true);
        return value;
    }
    private synchronized void record(boolean ok) {
        if (state.equals("OPEN")) return;
        results.addLast(ok);
        boolean half = state.equals("HALF_OPEN");
        if (!half && results.size() > window) results.pollFirst();
        if (results.size() < (half ? trials : minimum)) return;
        long failed = results.stream().filter(r -> !r).count();
        if (failed * 100 >= (long) percent * results.size()) { state = "OPEN"; openedAt = clock.getAsLong(); results.clear(); }
        else if (half) { state = "CLOSED"; results.clear(); }
    }
    synchronized String state() { return state; }
}`],
  ['c', 'Retry with a budget', 'Write `class Retrier` with constructor `Retrier(int maxAttempts, long firstWait, long maxWait, double budget, java.util.function.LongConsumer sleep)` and `<T> T call(java.util.function.Supplier<T> f, java.util.function.Predicate<RuntimeException> retryable)`. Waiting times double from `firstWait`, at most `maxWait`, and are given to `sleep`. **Budget:** over the life of the object, the number of repetitions must never exceed `budget × calls of call()` (the current one included); if it is used up, the error is passed on immediately. In addition `long deadline`: a second method `call(f, retryable, long budgetMs)` only repeats if the sum of the waiting times of **this** call would not exceed `budgetMs`. The last exception is thrown; the earlier ones are attached with `addSuppressed` (if they are different objects).', `class Retrier {
    Retrier(int maxAttempts, long firstWait, long maxWait, double budget, java.util.function.LongConsumer sleep) {}
    <T> T call(java.util.function.Supplier<T> f, java.util.function.Predicate<RuntimeException> retryable) { return call(f, retryable, Long.MAX_VALUE); }
    <T> T call(java.util.function.Supplier<T> f, java.util.function.Predicate<RuntimeException> retryable, long budgetMs) { return f.get(); }
}`, `List<Long> slept = new ArrayList<>();
int[] n = {0};
Supplier<String> third = () -> { if (++n[0] % 3 != 0) throw new IllegalStateException("e" + n[0]); return "ok" + n[0]; };
Supplier<String> never = () -> { throw new IllegalStateException("e" + ++n[0]); };
Retrier r = new Retrier(5, 100, 300, 10, slept::add);
checkEq("ok3", r.call(third, e -> true), "third attempt");
checkEq(List.of(100L, 200L), slept, "doubling");
slept.clear(); n[0] = 0;
try { r.call(never, e -> true); check(false, "must throw"); } catch (IllegalStateException e) {
    checkEq("e5", e.getMessage(), "last exception");
    checkEq(4, e.getSuppressed().length, "earlier ones attached");
    checkEq("e1", e.getSuppressed()[0].getMessage(), "in order");
}
checkEq(List.of(100L, 200L, 300L, 300L), slept, "at most maxWait, no wait at the end");
n[0] = 0;
try { r.call(never, e -> !e.getMessage().equals("e2")); } catch (IllegalStateException e) { checkEq("e2", e.getMessage(), "not retryable"); }
slept.clear(); n[0] = 0;
try { r.call(never, e -> true, 350); } catch (IllegalStateException e) { checkEq("e3", e.getMessage(), "100 + 200, the next 300 would be too much"); }
checkEq(List.of(100L, 200L), slept, "time budget");
Retrier small = new Retrier(3, 1, 1, 0.5, x -> {});
int[] calls = {0};
for (int i = 0; i < 10; i++) try { small.call(() -> { calls[0]++; throw new IllegalStateException(); }, e -> true); } catch (IllegalStateException e) { }
checkEq(15, calls[0], "10 calls, at most 5 repetitions");
RuntimeException same = new IllegalStateException("same");
try { new Retrier(3, 1, 1, 9, x -> {}).call(() -> { throw same; }, e -> true); } catch (IllegalStateException e) { checkEq(0, e.getSuppressed().length, "same object is not attached to itself"); }`, `class Retrier {
    private final int maxAttempts; private final long firstWait, maxWait; private final double budget; private final java.util.function.LongConsumer sleep;
    private long calls, repeats;
    Retrier(int maxAttempts, long firstWait, long maxWait, double budget, java.util.function.LongConsumer sleep) {
        this.maxAttempts = maxAttempts; this.firstWait = firstWait; this.maxWait = maxWait; this.budget = budget; this.sleep = sleep;
    }
    private synchronized boolean spend() {
        if (repeats + 1 > budget * calls) return false;
        repeats++;
        return true;
    }
    <T> T call(java.util.function.Supplier<T> f, java.util.function.Predicate<RuntimeException> retryable) { return call(f, retryable, Long.MAX_VALUE); }
    <T> T call(java.util.function.Supplier<T> f, java.util.function.Predicate<RuntimeException> retryable, long budgetMs) {
        synchronized (this) { calls++; }
        java.util.List<RuntimeException> earlier = new java.util.ArrayList<>();
        long wait = Math.min(firstWait, maxWait), total = 0;
        for (int attempt = 1; ; attempt++) {
            try { return f.get(); }
            catch (RuntimeException e) {
                if (attempt >= maxAttempts || !retryable.test(e) || total + wait > budgetMs || !spend()) {
                    for (RuntimeException x : earlier) if (x != e) e.addSuppressed(x);
                    throw e;
                }
                earlier.add(e);
            }
            sleep.accept(wait);
            total += wait;
            wait = Math.min(wait * 2, maxWait);
        }
    }
}`],
  ['c', 'Bulkhead with a waiting line', 'Write `class Bulkhead` with constructor `Bulkhead(int maxConcurrent, int maxWaiting)` and `<T> T call(java.util.concurrent.Callable<T> f, long waitMs) throws Exception`. At most `maxConcurrent` calls run at the same time. If all places are taken, a caller waits at most `waitMs`, but only if fewer than `maxWaiting` are already waiting; otherwise, or after the time has expired, `IllegalStateException("full")`. The place is released even with an exception. If the waiting thread is interrupted, `InterruptedException` is passed on. `int running()` and `int waiting()` return the current numbers.', `class Bulkhead {
    Bulkhead(int maxConcurrent, int maxWaiting) {}
    <T> T call(java.util.concurrent.Callable<T> f, long waitMs) throws Exception { return f.call(); }
    int running() { return 0; }
    int waiting() { return 0; }
}`, `Bulkhead b = new Bulkhead(2, 1);
var gate = new java.util.concurrent.CountDownLatch(1);
var inside = new java.util.concurrent.CountDownLatch(2);
var results = new java.util.concurrent.ConcurrentLinkedQueue<String>();
List<Thread> threads = new ArrayList<>();
for (int i = 0; i < 2; i++) { Thread t = new Thread(() -> { try { results.add(b.call(() -> { inside.countDown(); gate.await(); return "first"; }, 0)); } catch (Exception e) { results.add("error"); } }); t.start(); threads.add(t); }
inside.await();
checkEq(2, b.running(), "two are running");
String r;
try { r = b.call(() -> "x", 0); } catch (IllegalStateException e) { r = e.getMessage(); }
checkEq("full", r, "no waiting time");
try { r = b.call(() -> "x", 30); } catch (IllegalStateException e) { r = e.getMessage(); }
checkEq("full", r, "time expired");
Thread w = new Thread(() -> { try { results.add(b.call(() -> "waited", 5000)); } catch (Exception e) { results.add("error"); } });
w.start(); threads.add(w);
for (int i = 0; i < 400 && b.waiting() < 1; i++) Thread.sleep(5);
checkEq(1, b.waiting(), "one is waiting");
long t0 = System.nanoTime();
try { r = b.call(() -> "x", 4000); } catch (IllegalStateException e) { r = e.getMessage(); }
checkEq("full", r, "waiting line is full");
check(System.nanoTime() - t0 < 2_000_000_000L, "refused at once");
gate.countDown();
for (Thread t : threads) t.join(5000);
checkEq("[first, first, waited]", new TreeSet<>(results).equals(new TreeSet<>(Set.of("first", "waited"))) && results.size() == 3 ? "[first, first, waited]" : results.toString(), "all three finished");
try { b.call(() -> { throw new java.io.IOException("x"); }, 0); check(false, "must throw"); } catch (java.io.IOException e) { }
checkEq("0 0", b.running() + " " + b.waiting(), "places released");`, `class Bulkhead {
    private final java.util.concurrent.Semaphore places;
    private final int max, maxWaiting;
    private final java.util.concurrent.atomic.AtomicInteger waiting = new java.util.concurrent.atomic.AtomicInteger();
    Bulkhead(int maxConcurrent, int maxWaiting) { max = maxConcurrent; this.maxWaiting = maxWaiting; places = new java.util.concurrent.Semaphore(maxConcurrent); }
    <T> T call(java.util.concurrent.Callable<T> f, long waitMs) throws Exception {
        if (!places.tryAcquire() && !waitForPlace(waitMs)) throw new IllegalStateException("full");
        try { return f.call(); } finally { places.release(); }
    }
    private boolean waitForPlace(long waitMs) throws InterruptedException {
        if (waitMs <= 0) return false;
        if (waiting.incrementAndGet() > maxWaiting) { waiting.decrementAndGet(); return false; }
        try { return places.tryAcquire(waitMs, java.util.concurrent.TimeUnit.MILLISECONDS); } finally { waiting.decrementAndGet(); }
    }
    int running() { return max - places.availablePermits(); }
    int waiting() { return waiting.get(); }
}`],
],

'spring-cloud-stream-contract': [
  ['m', 'As what do you write message processing in Spring Cloud Stream today?', ['As a servlet', 'As a bean of type Function, Consumer or Supplier', 'As a thread with a loop', 'As a stored procedure'], 1, 'The framework does the reading, converting and sending.'],
  ['m', 'What does a binder do?', ['It connects the bindings with a concrete broker', 'It binds beans to properties', 'It joins two JSON files', 'It encrypts messages'], 0, 'There are some for Kafka, RabbitMQ and others, and one for tests.'],
  ['m', 'What is the name of the input binding of a function `bill`?', ['`input-bill`', '`bill.input`', '`bill-out-0`', '`bill-in-0`'], 3, 'Name of the function, direction, index.'],
  ['m', 'What does `group` in a consumer binding determine?', ['The rights', 'The order of functions', 'Which instances share the messages', 'The name of the topic'], 2, 'One group receives each message once in total.'],
  ['m', 'What happens without a group?', ['The start fails', 'Each instance gets all messages, without a saved position', 'Only the first instance works', 'Messages are sorted'], 1, 'An anonymous subscription.'],
  ['m', 'A function throws an exception. How many attempts are there by default?', ['3 in total', '1', '10', 'Unlimited'], 0, 'max-attempts = 3 with growing pauses.'],
  ['m', 'What happens after the last attempt without a DLQ?', ['The service stops', 'The message stays at the front for ever', 'The sender is informed by mail', 'It is logged and skipped, so it is lost'], 3, 'Therefore switch on a DLQ for important data.'],
  ['m', 'What is `StreamBridge` for?', ['Connecting two brokers', 'Reading files', 'Sending messages from ordinary code, such as a controller', 'Converting JSON to XML'], 2, 'Without a function that is triggered by a message.'],
  ['m', 'What does `check|bill` in `spring.cloud.function.definition` mean?', ['Either of the two', 'The result of `check` becomes the input of `bill`', 'Both at the same time', 'A regular expression'], 1, 'A `;` on the other hand separates independent functions.'],
  ['m', 'Which problem do contract tests solve?', ['Client stub and real provider drift apart unnoticed', 'Slow databases', 'Missing indices', 'Too many threads'], 0, 'Both sides are checked with the same file.'],
  ['m', 'Where does the contract usually lie with Spring Cloud Contract?', ['With the consumer', 'In the database', 'In the gateway', 'In the repository of the provider'], 3, 'Consumers propose changes there by pull request.'],
  ['m', 'What does the consumer get from the provider with Spring Cloud Contract?', ['The source code', 'A database copy', 'A stub jar, started by the Stub Runner', 'An API key'], 2, 'The answers in it have been proved by the provider’s test.'],
  ['m', 'Who writes the expectation with Pact?', ['The provider', 'The consumer', 'The operations team', 'It is generated from the database'], 1, 'Consumer-driven contracts; the provider checks them all.'],
  ['m', 'What does a contract test **not** find?', ['That `price` now means net and not gross', 'A missing field', 'A wrong status', 'A wrong type'], 0, 'It checks form, not meaning.'],
  ['m', 'Which change by the provider breaks a well-written contract?', ['One more field in the response', 'A faster answer', 'Another value of the right type', 'Renaming a used field'], 3, 'Patterns permit other values and additional fields.'],
  ['m', 'For what do you need Spring Cloud Kubernetes rather than Boot alone?', ['Liveness and readiness', 'Reading environment variables', 'Leader election or a list of the pods', 'Orderly shutdown'], 2, 'The others are part of Boot.'],
  ['m', 'What is the risk if a pod may read Secrets through the Kubernetes API?', ['It starts more slowly', 'An attacker in the pod has this right too', 'The Secret is deleted', 'None'], 1, 'Mounted files need no API rights.'],
  ['m', 'How is a value in a Kubernetes Secret protected by default?', ['Only encoded in Base64', 'With AES by the application', 'By a password', 'It is a hash'], 0, 'Encryption at rest and access rights have to be set up in addition.'],
  ['m', 'What is a dynamic secret in Vault?', ['A password with special characters', 'A password in a ConfigMap', 'A public key', 'Credentials created on demand, with an expiry date'], 3, 'For example a separate database user for each instance.'],
  ['m', 'How do you choose the versions of the Spring Cloud starters?', ['Always the newest of each', 'As in a blog', 'Through the BOM of the release train that fits the Boot version', 'The same number as Boot'], 2, 'They are only tested together.'],
  ['o', `Function<Integer, Integer> check = x -> x + 1;
Function<Integer, String> bill = x -> "total " + x * 2;
System.out.println(check.andThen(bill).apply(5));`, ['total 11', 'total 12', 'total 10', '12'], 1, 'As with check|bill: first +1, then *2.'],
  ['o', `Map<String, Set<String>> groups = new TreeMap<>();
groups.put("audit", Set.of("a1"));
groups.put("billing", Set.of("b1", "b2", "b3"));
int processed = 0;
for (var g : groups.entrySet()) processed += 1;       // one instance per group
System.out.println(processed);`, ['4', '1', '3', '2'], 3, 'Each group receives the message once, however many instances it has.'],
  ['o', `int instances = 3, orders = 10;
String group = null;
int processed = group == null ? instances * orders : orders;
System.out.println(processed);`, ['30', '10', '3', '13'], 0, 'Without a group each instance processes everything.'],
  ['o', `int max = 3, attempts = 0; boolean done = false;
List<String> dlq = new ArrayList<>();
while (!done && attempts < max) {
    attempts++;
    try { Integer.parseInt("x1"); done = true; } catch (NumberFormatException e) { }
}
if (!done) dlq.add("x1");
System.out.println(attempts + " " + dlq);`, ['1 [x1]', '3 []', '3 [x1]', '4 [x1]'], 2, 'A broken message stays broken; then it goes to the DLQ.'],
  ['o', `String definition = "check|bill;audit";
for (String f : definition.split(";")) System.out.print(f.replace("|", "") + "-in-0 ");`, ['check-in-0 bill-in-0 audit-in-0 ', 'checkbill-in-0 audit-in-0 ', 'checkbillaudit-in-0 ', 'check|bill-in-0 audit-in-0 '], 1, 'The names of a pipeline are joined.'],
  ['o', `Map<String, String> contract = new TreeMap<>(Map.of("sku", "[a-z]+", "count", "\\\\d+"));
Map<String, String> answer = Map.of("sku", "lamp", "count", "42", "color", "red");
boolean ok = contract.entrySet().stream().allMatch(e -> answer.getOrDefault(e.getKey(), "").matches(e.getValue()));
System.out.println(ok);`, ['false', 'an exception', 'null', 'true'], 3, 'An additional field and another number are allowed.'],
  ['o', `Map<String, String> contract = new TreeMap<>(Map.of("sku", "[a-z]+", "count", "\\\\d+"));
Map<String, String> answer = Map.of("sku", "lamp", "available", "42");
contract.forEach((k, p) -> { if (!answer.containsKey(k)) System.out.print(k + " missing"); });`, ['count missing', 'available missing', 'sku missing', 'nothing'], 0, 'The renamed field is found by its old name.'],
  ['o', `System.out.println(new String(Base64.getDecoder().decode("c2VjcmV0"), java.nio.charset.StandardCharsets.UTF_8));`, ['c2VjcmV0', '******', 'secret', 'an exception'], 2, 'Base64 is a notation and no encryption.'],
  ['o', `int ttl = 60, max = 150, now = 0, end = ttl;
while (true) {
    now = end - 10;                        // renew 10 before the end
    int next = Math.min(now + ttl, max);
    if (next == end) break;
    end = next;
}
System.out.println(end);`, ['60', '150', '160', 'endless loop'], 1, 'Renewing does not get beyond max_ttl.'],
  ['o', `Map<String, String> pool = new HashMap<>(Map.of("user", "v-1"));
Set<String> database = new HashSet<>(Set.of("v-1"));
database.add("v-2"); database.remove("v-1");           // new lease, old user deleted
System.out.println(database.contains(pool.get("user")) ? "ok" : "login failed");`, ['ok', 'v-2', 'null', 'login failed'], 3, 'The pool has not learned the new user.'],
  ['o', `import java.util.*;
public class Main {
    record Order(String id, int cents) {}
    public static void main(String[] args) {
        var o = new Order("o1", 1990);
        System.out.println(o.cents() / 100 + "." + o.cents() % 100 + " " + 505 / 100 + "." + 505 % 100);
    }
}`, ['19.90 5.5', '19.90 5.05', '19.9 5.5', '1990 505'], 0, 'With 5 cents the leading zero is missing: use String.format or BigDecimal.'],
  ['o', `import java.util.*;
public class Main {
    record Boot(int major, int minor) {}
    public static void main(String[] args) {
        Map<String, Boot> trains = new TreeMap<>(Map.of("2025.0", new Boot(3, 5), "2025.1", new Boot(4, 0), "2026.0", new Boot(4, 2)));
        Boot mine = new Boot(4, 0);
        trains.forEach((t, b) -> { if (b.equals(mine)) System.out.print(t); });
    }
}`, ['2025.0', '2026.0', '2025.1', 'nothing'], 2, 'Train and Boot version belong together.'],
  ['t', 'How does Spring Cloud Stream work? Explain function, binding, binder, destination and group.', 'The processing is an ordinary bean of the type Function, Consumer or Supplier. For its input and output the framework creates bindings with names such as `bill-in-0` and `bill-out-0`. In the configuration, each binding gets a destination, that is a topic or an exchange, and consumers a group. The binder on the classpath connects this with a concrete broker such as Kafka or RabbitMQ and converts the content, usually JSON.\nInstances with the same group share the messages, and different groups each get all. Without a group, there is an anonymous subscription: each instance processes everything and has no saved position. Functions can be combined with `|`. For tests there is a binder in memory, so that one needs no broker.'],
  ['t', 'What happens in Spring Cloud Stream if processing fails, and what do you configure?', 'By default the function is called up to three times in total, with growing pauses. If it still fails, the error is logged and the message is regarded as done: it is lost. For important data I switch on a dead letter destination, `enableDlq` with Kafka or `autoBindDlq` with RabbitMQ. The message lies there with the original topic and the exception in the headers.\nErrors that cannot pass, such as invalid data, I exclude from repetition so that they go to the DLQ at once. The DLQ needs an alarm, somebody responsible and a way to feed messages in again. Since a message can arrive several times, the function must be idempotent. With Kafka, repetition blocks the partition, so for long pauses separate retry topics are better.'],
  ['t', 'Spring Cloud Stream or Spring Kafka directly: how do you decide?', 'Stream is good for many simple steps, read, transform, write: the code consists of plain functions, tests with the test binder need no broker, and the style is the same with different brokers. The price is another level of abstraction and much configuration, whose properties are specific to the broker nevertheless. When looking for errors, one has to understand both levels.\nSpring Kafka gives direct access: listener with batch and manual acknowledgement, transactions, retry topics, seek. There is more documentation and there are more examples. With one broker and special requirements I take it directly. The argument “we can exchange the broker” rarely counts for me, since semantics such as order, replay and groups differ. I would not mix both in one service.'],
  ['t', 'What are contract tests, and which gap do they close?', 'Unit tests of a client run against a self-written stub, which shows how the client imagines the provider. If the provider changes something, both builds remain green, and the error only appears in a common environment or in production. End-to-end tests find it, but they are slow, unstable and imprecise.\nA contract test uses one description of request and response for both sides. From this a test for the provider is created that runs against the real controller, and a stub for the consumer. If the provider deviates, its own build becomes red, with the precise field. So each team can deploy independently and still knows that the used part of the interface is right. What is not checked is the business meaning, performance or the interplay of several steps.'],
  ['t', 'Compare Spring Cloud Contract and Pact.', 'With Spring Cloud Contract the contracts normally lie with the provider in YAML or Groovy. The build generates tests for the provider and publishes a stub jar; the consumer starts it with the Stub Runner. This fits well if both sides use the JVM and Spring. Consumers can propose contracts through a pull request.\nPact is driven by the consumer: its test describes what it needs and creates a pact file. A broker manages the files of all consumers, and the provider verifies them all. So the provider sees who uses which field, and `can-i-deploy` answers whether a version fits what runs in production. Pact supports many languages. With front ends in TypeScript and services in several languages I would take Pact; in a pure Spring landscape, Spring Cloud Contract.'],
  ['t', 'How do you write a contract that does not break at every harmless change?', 'It describes only the fields that a consumer really uses, not the entire answer. Values are patterns: any number, an ISO date, one of these statuses. The example in the stub contains a concrete value, and the test for the provider checks the type or pattern. Additional fields are allowed.\nI write a contract for each case that the consumer treats differently: found, not found, invalid, conflict. Not for each combination of business rules, since these belong in the provider’s own tests. The state is set up by the provider in the base class of the test, for example a stock service with a fake repository. If a contract is changed, this is a deliberate decision that consumers see in the pull request; first add, then remove once nobody uses the old field any longer.'],
  ['t', 'What does Spring Boot do in Kubernetes by itself, and when do you need Spring Cloud Kubernetes?', 'Boot offers probes for liveness and readiness, orderly shutdown, metrics, reads environment variables from ConfigMaps and Secrets, and with `configtree:` mounted files. Calls go to the DNS name of the Service. For most applications this is sufficient, and they do not depend on the Kubernetes API.\nSpring Cloud Kubernetes is useful if I need the list of pods for client-side balancing, want to have configuration reloaded without a rollout, or a leader election for a job. It requires a service account with rights to read these objects, which increases the damage in an attack. For the jobs, ShedLock or a Kubernetes CronJob are often simpler, and for configuration I prefer a rollout. So I add it only with a concrete reason.'],
  ['t', 'How does a service get its database password with Vault, without a first password?', 'The service proves its identity by something the platform guarantees. In Kubernetes, the pod has a signed token of its service account. It sends this to Vault, which has it checked by the cluster and assigns a role with a policy. Then the service receives a short-lived Vault token. In the cloud, this works in the same way with the identity of the instance.\nWith this token it asks for `database/creds/order-db`. Vault creates a user in the database with a random password and limited rights, and returns it with a lease. Spring Cloud Vault does this at start through `spring.config.import=vault://` and sets username and password of the DataSource. Every instance has its own user, each access is in the audit log, and a user can be revoked individually.'],
  ['t', 'Dynamic secrets expire. What must an application be able to do?', 'It has to renew leases in time and be prepared for renewal ending at the maximum. Then there is a new user, and the old one is deleted. A connection pool created at start only knows the old one: existing connections may continue, new ones fail. So the pool has to get new credentials before the end; with HikariCP one sets them through the config bean, and old connections are replaced through `maxLifetime` or soft eviction.\nAn alternative is a regular staggered restart before the end. In addition one needs an alarm for failed renewals, and a plan for the failure of Vault: the lease must be long enough to bridge a disturbance. I test it with very short times in the test environment, because otherwise the error only occurs a day after the deployment.'],
  ['t', 'What is a Spring Cloud release train, and what do you pay attention to when updating?', 'Spring Cloud consists of many projects with their own version numbers. A release train such as 2026.0 is a tested combination of them and belongs to certain Boot versions. One imports the BOM `spring-cloud-dependencies` and gives no version for the individual starters.\nWhen updating, I first check in the table which train belongs to the new Boot version, and wait if none is there yet. Boot and the train are raised together, in small steps, and I read the release notes, because modules and properties are renamed, such as those of the gateway. If the versions do not match, the CompatibilityVerifier stops the start; I do not switch it off, because otherwise NoSuchMethodError appears at runtime. Third-party starters such as Resilience4j have to match Boot too.'],
  ['c', 'Pipeline with groups', 'Write a tiny binder. `class Binder` with `void bind(String destination, String group, java.util.function.Function<String, String> f, String out)` (`out` may be `null`), `void send(String destination, String message)` and `java.util.List<String> read(String destination)` (all messages sent there so far). Several `bind` with the same destination and the same group are **instances**: they take turns, message by message, in the order in which they were bound. Different groups each get everything (in the order of their first `bind`). `group == null` means its own anonymous group for each call. The result of `f` is sent to `out` (`null` result: nothing). If `f` throws, it is called up to 3 times in total by the same instance; then the message goes to `"<destination>.<group>.dlq"`, or is lost if anonymous. Only messages sent after `bind` are delivered.', `class Binder {
    void bind(String destination, String group, java.util.function.Function<String, String> f, String out) {}
    void send(String destination, String message) {}
    java.util.List<String> read(String destination) { return java.util.List.of(); }
}`, `Binder b = new Binder();
b.send("orders", "early");
List<String> log = new ArrayList<>();
b.bind("orders", "billing", m -> { log.add("b1:" + m); return m + "!"; }, "invoices");
b.bind("orders", "audit", m -> { log.add("a:" + m); return null; }, "nowhere");
b.bind("orders", "billing", m -> { log.add("b2:" + m); return m + "?"; }, "invoices");
b.send("orders", "o1"); b.send("orders", "o2"); b.send("orders", "o3");
checkEq("[b1:o1, a:o1, b2:o2, a:o2, b1:o3, a:o3]", log.toString(), "instances take turns, groups get everything");
checkEq(List.of("o1!", "o2?", "o3!"), b.read("invoices"), "results");
checkEq(List.of(), b.read("nowhere"), "null is not sent");
checkEq(List.of("early", "o1", "o2", "o3"), b.read("orders"), "all sent messages");
int[] n = {0};
b.bind("bad", "g", m -> { if (++n[0] < 3) throw new IllegalStateException(); return m; }, "ok");
b.send("bad", "x");
checkEq(List.of("x"), b.read("ok"), "third attempt succeeds");
b.bind("worse", "g", m -> { n[0]++; throw new IllegalStateException(); }, "ok");
n[0] = 0; b.send("worse", "y");
checkEq("3 [y]", n[0] + " " + b.read("worse.g.dlq"), "3 attempts, then DLQ");
int[] c = {0};
for (int i = 0; i < 3; i++) b.bind("free", null, m -> { c[0]++; return null; }, null);
b.send("free", "z");
checkEq(3, c[0], "anonymous: each one gets it");
b.bind("lost", null, m -> { throw new IllegalStateException(); }, null);
b.send("lost", "z");
checkEq(List.of(), b.read("lost.null.dlq"), "anonymous has no DLQ");
b.bind("invoices", "mail", m -> "mail " + m, "mails");
b.send("orders", "o4");
checkEq(List.of("mail o4?"), b.read("mails"), "chained destinations");`, `class Binder {
    private record Instance(java.util.function.Function<String, String> f, String out) {}
    private static final class Group { final String name; final java.util.List<Instance> instances = new java.util.ArrayList<>(); int turn; Group(String n) { name = n; } }
    private final java.util.Map<String, java.util.List<Group>> groups = new java.util.HashMap<>();
    private final java.util.Map<String, java.util.List<String>> log = new java.util.HashMap<>();
    void bind(String destination, String group, java.util.function.Function<String, String> f, String out) {
        var list = groups.computeIfAbsent(destination, k -> new java.util.ArrayList<>());
        Group g = group == null ? null : list.stream().filter(x -> group.equals(x.name)).findFirst().orElse(null);
        if (g == null) list.add(g = new Group(group));
        g.instances.add(new Instance(f, out));
    }
    void send(String destination, String message) {
        log.computeIfAbsent(destination, k -> new java.util.ArrayList<>()).add(message);
        for (Group g : java.util.List.copyOf(groups.getOrDefault(destination, java.util.List.of()))) {
            Instance i = g.instances.get(g.turn++ % g.instances.size());
            deliver(destination, g.name, i, message);
        }
    }
    private void deliver(String destination, String group, Instance i, String message) {
        String result = null;
        for (int attempt = 1; ; attempt++) {
            try { result = i.f().apply(message); break; }
            catch (RuntimeException e) {
                if (attempt < 3) continue;
                if (group != null) send(destination + "." + group + ".dlq", message);
                return;
            }
        }
        if (result != null && i.out() != null) send(i.out(), result);
    }
    java.util.List<String> read(String destination) { return java.util.List.copyOf(log.getOrDefault(destination, java.util.List.of())); }
}`],
  ['c', 'Checking a contract', 'Write in `class Contract` the method `static java.util.List<String> check(Object expected, Object actual)`. Values are nested `Map<String, Object>`, `List`, `String`, `Number`, `Boolean`. Rules for `expected`: a string `"regex:…"` must match the text form of a non-null simple value completely; `"type:number"`, `"type:string"`, `"type:boolean"` check the type; other simple values must be equal (`equals`); a map: every expected key must exist and fit, additional ones are allowed; a list with **one** element is a pattern for all elements of the actual list, which must not be empty; other lists: same size, element by element. Result: a sorted list of the paths with errors, such as `$.items[1].count`; a missing key is reported with its path and ` missing`.', `class Contract {
    static java.util.List<String> check(Object expected, Object actual) {
        return expected.equals(actual) ? java.util.List.of() : java.util.List.of("$");
    }
}`, `Object c = Map.of("sku", "regex:[a-z]+", "count", "type:number", "open", true, "items", List.of(Map.of("id", "type:string")), "pair", List.of(1, "type:string"));
Map<String, Object> ok = new HashMap<>(Map.of("sku", "lamp", "count", 42, "open", true, "color", "red", "items", List.of(Map.of("id", "a", "x", 1), Map.of("id", "b")), "pair", List.of(1, "z")));
checkEq(List.of(), Contract.check(c, ok), "other values and more fields are fine");
Map<String, Object> bad = new HashMap<>(ok);
bad.put("sku", "Lamp"); bad.put("open", false); bad.remove("count"); bad.put("available", 42);
bad.put("items", List.of(Map.of("id", "a"), Map.of("id", 7), Map.of()));
checkEq(List.of("$.count missing", "$.items[1].id", "$.items[2].id missing", "$.open", "$.sku"), Contract.check(c, bad), "all errors");
bad = new HashMap<>(ok); bad.put("items", List.of()); bad.put("pair", List.of(1)); bad.put("count", null);
checkEq(List.of("$.count", "$.items", "$.pair"), Contract.check(c, bad), "empty list, size, null");
checkEq(List.of("$"), Contract.check(Map.of("a", 1), "text"), "wrong form at the top");
checkEq(List.of("$"), Contract.check("regex:\\\\d+", Map.of()), "regex only for simple values");
checkEq(List.of(), Contract.check("regex:\\\\d+", 42), "text form of a number");
checkEq(List.of("$[1]"), Contract.check(List.of("type:boolean"), List.of(true, "true")), "pattern for all elements");`, `class Contract {
    static java.util.List<String> check(Object expected, Object actual) {
        java.util.List<String> errors = new java.util.ArrayList<>();
        walk("$", expected, actual, errors);
        java.util.Collections.sort(errors);
        return errors;
    }
    private static void walk(String path, Object expected, Object actual, java.util.List<String> errors) {
        if (expected instanceof java.util.Map<?, ?> em) {
            if (!(actual instanceof java.util.Map<?, ?> am)) { errors.add(path); return; }
            em.forEach((k, v) -> { if (am.containsKey(k)) walk(path + "." + k, v, am.get(k), errors); else errors.add(path + "." + k + " missing"); });
        } else if (expected instanceof java.util.List<?> el) {
            if (!(actual instanceof java.util.List<?> al) || (el.size() == 1 ? al.isEmpty() : al.size() != el.size())) { errors.add(path); return; }
            for (int i = 0; i < al.size(); i++) walk(path + "[" + i + "]", el.get(el.size() == 1 ? 0 : i), al.get(i), errors);
        } else if (!simple(expected, actual)) errors.add(path);
    }
    private static boolean simple(Object expected, Object actual) {
        if (expected instanceof String s) {
            if (s.startsWith("regex:")) return (actual instanceof String || actual instanceof Number || actual instanceof Boolean) && actual.toString().matches(s.substring(6));
            if (s.equals("type:number")) return actual instanceof Number;
            if (s.equals("type:string")) return actual instanceof String;
            if (s.equals("type:boolean")) return actual instanceof Boolean;
        }
        return java.util.Objects.equals(expected, actual);
    }
}`],
  ['c', 'Leases for secrets', 'Write `class Secrets` with constructor `Secrets(long ttl, long maxTtl, java.util.function.Supplier<String> create, java.util.function.Consumer<String> revoke)` and `String current(long now)`. `current` returns credentials that are valid **now**. The first call creates them with an end at `now + ttl`. If less than a third of `ttl` remains (and it has not expired), the lease is renewed: new end `now + ttl`, but at most `created + maxTtl`. If renewing would not move the end any further, or if it has expired, new credentials are created. The old ones are revoked only when they were replaced **and** `ttl` has passed since then (so that running connections can finish); this is checked at the start of each `current`. If `create` throws while the old credentials are still valid, the old ones are returned; otherwise the exception is passed on.', `class Secrets {
    private final java.util.function.Supplier<String> create;
    Secrets(long ttl, long maxTtl, java.util.function.Supplier<String> create, java.util.function.Consumer<String> revoke) { this.create = create; }
    String current(long now) { return create.get(); }
}`, `int[] n = {0}; boolean[] down = {false};
List<String> revoked = new ArrayList<>();
Secrets s = new Secrets(60, 150, () -> { if (down[0]) throw new IllegalStateException("vault"); return "u" + ++n[0]; }, revoked::add);
checkEq("u1 u1", s.current(0) + " " + s.current(40), "valid until 60, 20 left is exactly a third");
checkEq("u1", s.current(41), "renewed until 101");
checkEq("u1", s.current(90), "renewed until 150 (maximum)");
checkEq("u1", s.current(130), "20 left");
down[0] = true;
checkEq("u1", s.current(135), "vault is down, old one still valid");
down[0] = false;
checkEq("u2", s.current(140), "cannot be extended: new user");
checkEq("[]", revoked.toString(), "old one still exists for running connections");
s.current(199); checkEq("[]", revoked.toString(), "59 after the change");
s.current(200); checkEq("[u1]", revoked.toString(), "60 after the change");
checkEq("u3", s.current(1000), "expired: new one");
down[0] = true;
boolean thrown = false;
try { s.current(2000); } catch (IllegalStateException e) { thrown = true; }
check(thrown, "expired and vault down");
down[0] = false;
checkEq("u4", s.current(2001), "works again");
checkEq("[u1, u2]", revoked.toString(), "u2 was replaced long ago");`, `class Secrets {
    private record Old(String value, long replacedAt) {}
    private final long ttl, maxTtl; private final java.util.function.Supplier<String> create; private final java.util.function.Consumer<String> revoke;
    private final java.util.ArrayDeque<Old> old = new java.util.ArrayDeque<>();
    private String value; private long created, end;
    Secrets(long ttl, long maxTtl, java.util.function.Supplier<String> create, java.util.function.Consumer<String> revoke) {
        this.ttl = ttl; this.maxTtl = maxTtl; this.create = create; this.revoke = revoke;
    }
    synchronized String current(long now) {
        while (!old.isEmpty() && now - old.peekFirst().replacedAt() >= ttl) revoke.accept(old.pollFirst().value());
        boolean valid = value != null && now < end;
        if (valid && (end - now) * 3 >= ttl) return value;
        if (valid) {
            long next = Math.min(now + ttl, created + maxTtl);
            if (next > end) { end = next; return value; }
        }
        String fresh;
        try { fresh = create.get(); } catch (RuntimeException e) { if (valid) return value; throw e; }
        if (value != null) old.addLast(new Old(value, now));
        value = fresh; created = now; end = now + Math.min(ttl, maxTtl);
        return value;
    }
}`],
],

};
