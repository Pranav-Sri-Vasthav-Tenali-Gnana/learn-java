import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'The rules';

const servlet = [
  sc(`b browser /h || s socket: bytes || t Tomcat /g || d DispatcherServlet /v || c your method /g`, [
    ['You write @GetMapping and get JSON. What happens in between?', '-s,t,d'],
    ['The browser sends bytes. Nothing but bytes.', '+s, b>s GET /orders'],
    ['Tomcat cuts them up: method, path, headers. And takes a thread.', '+t, s>t'],
    ['One servlet for everything finds the right method.', '+d, t>d, d>c orders()'],
    ['And back the same way.', 'c>d list, d>t JSON, t>s, s>b 200'],
    ['Under every Spring controller there is a servlet.', '^d'],
  ]),
  sc(`c container /v || s HelloServlet /g
      i init() || d doGet() || p doPost() || x destroy()`, [
    ['Who calls whom? You only write the class.', ''],
    ['The container starts it, once.', 'c>s new, c>i, i:g'],
    ['GET comes: it calls doGet.', 'c>d GET, d:g'],
    ['POST comes. doPost has not been written: 405.', 'c>p! POST, p=doPost() → 405:b'],
    ['At the end destroy.', 'c>x, x:h, i,d:d'],
    ['“Don’t call us, we call you.”', 'L0'],
  ], 'public class HelloServlet extends HttpServlet { protected void doGet(…) { … } }'),
  sc(`s ONE servlet object /g
      a thread 1 /v || b thread 2 /h || c thread 3 /v
      n $objects=1 || i $init()=1`, [
    ['How many objects are there for a thousand requests?', '-a,b,c'],
    ['One. Created once, prepared once.', '^s,n,i'],
    ['Every request brings a thread of its own.', '+a, a>s'],
    ['And they all walk through the same object at the same time.', '+b,c, a>s, b>s, c>s'],
    ['Local variables: each thread has its own. Fields: shared!', 's:h'],
  ], '@WebServlet(urlPatterns = "/hello", loadOnStartup = 1)'),
  sc(`a thread Ann /v || f $user=null || b thread Bob /h
      x to Ann || _ || y to Bob`, [
    ['A field in the servlet: private String user.', 'L0, -x,y'],
    ['Ann writes her name in.', 'a>f ann, f=ann:v'],
    ['Before she reads it, Bob comes.', 'b>f bob, f=bob:h'],
    ['Ann reads: bob!', '+x, f>x! bob, x=Hello bob:b'],
    ['She sees Bob’s data. On your laptop you never notice: you are alone there.', '^x'],
    ['Request data always into local variables.', '+y, x=Hello ann:g, y=Hello bob:g, f=—:d, C1, L0'],
  ], ['private String user;   // data leak under load', 'String user = req.getParameter("user");']),
  sc(`m main() /v || t new Tomcat() /h || p port 0 → 54321 /g
      c /shop /v || h /hello/* /g || b browser /h`, [
    ['A whole server in forty lines.', '-t,p,c,h,b'],
    ['An ordinary object.', '+t, m>t'],
    ['Port 0 means: give me any free one.', '+p, t>p'],
    ['An application under /shop, in it a servlet.', '+c,h, t>c, c>h'],
    ['Now a request.', '+b, b>h GET /shop/hello/ann, h>b Hello ann'],
    ['Spring Boot does exactly this for you.', '^m'],
  ], 'http://localhost:54321/shop/hello/ann'),
  sc(`r /api/hello /v
      a exact: /api/hello /g || b prefix: /api/* /h || c ending: *.jsp /v || d default: / /d`, [
    ['Four servlets, one request. Who gets it?', ''],
    ['First exact. Fits: finished.', 'r>a, ^a'],
    ['/api/orders: not exact. Then the longest prefix.', 'r=/api/orders, r>a!, r>b, a:d, b:g'],
    ['/item.jsp: by the ending.', 'r=/item.jsp, r>c, b:d, c:g'],
    ['Everything else: default. That is where Spring sits.', 'r=/orders/5, r>d, c:d, d:g'],
    ['Not /*: otherwise it would swallow the JSPs as well.', 'L0'],
  ], 'DispatcherServlet → "/"     (not "/*")'),
  sc(`r %request;?q=tea&page=;Accept=json;body={ … } /v
      a "tea" /g || b "" /h || c null /b || d stream: once /h`, [
    ['What is in a request?', '-a,b,c,d'],
    ['getParameter("q"): tea.', 'r>>a'],
    ['page is there, but empty: "".', 'r>>b'],
    ['sort is not there at all: null. Two different things!', 'r>>c'],
    ['The body flows by. Whoever has read it has emptied it.', 'r>>d, d=empty now:b'],
    ['If a filter reads it first, the controller gets nothing.', '^d'],
  ], 'String q = req.getParameter("q");   // null, "" or text'),
  sc(`a é /g || b %C3%A9 /v || c read as Latin-1 /b || d Ã© /b
      e read as UTF-8 /g || f é /g`, [
    ['Why does é become Ã©?', '-b,c,d,e,f'],
    ['The browser sends two bytes: C3 and A9.', 'a>>b'],
    ['It does not say which alphabet. Then the old rule applies: Latin-1.', '+c, b>c'],
    ['There each byte is a letter of its own: Ã and ©.', 'c>>d'],
    ['Say it BEFORE the first reading.', '+e, b>e, e>>f, c,d:d, L0'],
  ], 'req.setCharacterEncoding("UTF-8");'),
  sc(`h 200 OK + headers /g || b buffer 8 KB~90 /v || c browser /h`, [
    ['The head goes out first, then the body.', ''],
    ['Your output first collects in a buffer.', 'b*160'],
    ['As long as nothing has gone you can change your mind.', '^h'],
    ['Buffer full: the head is off. Committed!', 'b*260, h>c, b>c, b:h'],
    ['Now you want to redirect?', 'h=302 ✗:b, L0!'],
    ['Too late: “200 OK” has already arrived.', 'c:b'],
  ], 'IllegalStateException: Cannot call sendRedirect() after the response has been committed'),
  sc(`b browser /h || a /orders /v || c /orders/5 /g
      n $requests=0`, [
    ['forward: passed on inside.', 'b>a, a>c forward, c>b, n=1'],
    ['The browser notices nothing. The address stays.', '^b'],
    ['redirect: “go there yourself!”', 'b>a POST, a>b! 302 /orders/5, n=1'],
    ['Second request.', 'b>c GET, c>b, n=2'],
    ['After a POST always redirect: otherwise F5 orders again.', 'n=2:g, L0'],
  ], 'POST /orders → 302 Location: /orders/5 → GET /orders/5'),
  sc(`a web.xml /v || b @WebServlet /g || c Java code /h
      t container /v`, [
    ['Who tells the container what there is?', ''],
    ['The oldest: a file. Changeable without compiling.', 'a>t'],
    ['An annotation on the class.', 'b>t'],
    ['Code that runs at start-up. That is how Spring does it.', 'c>t'],
    ['The container finds this class by itself in the jar.', 'L0'],
  ], 'META-INF/services/jakarta.servlet.ServletContainerInitializer'),
  sc(`r requests /h || d DispatcherServlet /v
      a orders() /g || b items() /g || c login() /g`, [
    ['A class for each address? Not with 300 of them.', ''],
    ['One reception for all.', 'r>d'],
    ['It looks: which method fits?', 'd>a /orders, ^a'],
    ['It takes the parameters apart and builds JSON.', 'd>b /items, d>c /login'],
    ['And yet it is only a servlet, mapped to “/”.', 'L0'],
  ], 'DispatcherServlet extends FrameworkServlet extends HttpServletBean extends HttpServlet'),
  sc(`a javax.servlet /b || b jakarta.servlet /g
      c Tomcat 9 /b || d Tomcat 10.1 / 11 /g
      e Spring Boot 2 /b || f Spring Boot 3 / 4 /g`, [
    ['Two worlds. Only the name has changed.', '-c,d,e,f'],
    ['Up to 4.0: javax.', '^a, a>>c, c>>e'],
    ['From 5.0: jakarta.', '^b, b>>d, d>>f'],
    ['Same classes, other name: do not fit together!', 'c>f!, L0!'],
    ['Look at the import and you know which side you are on.', '^a,b'],
  ], 'NoClassDefFoundError: javax/servlet/Filter'),
  qa('What to look for when …', [['405', 'doPost missing', 'Not written.'], ['404, servlet is there', '/shop forgotten', 'The context path.'], ['Ã© instead of é', 'Latin-1', 'Set UTF-8 beforehand.'], ['empty body', 'already read', 'By a filter.'], ['strange names', 'field in the servlet', 'Shared by all.']], 'One object, many threads, no request data in fields.'),
];

const containers = [
  sc(`a thread 1 /b || b thread 2 /b || c … 200 /b || p payment service /d
      n $CPU=5 % || u user /h`, [
    ['Monday, 10 o’clock. The shop does not answer.', 'u>a!'],
    ['CPU 5 %. Memory free. Nothing in the log.', '^n'],
    ['Look at the threads: all 200 are standing there.', '^a,b,c'],
    ['They are waiting for the payment service. It does not answer.', 'a>p!, b>p!, c>p!'],
    ['No time limit: they wait for ever, and nobody is left for new users.', 'L0!'],
  ], '"http-nio-8080-exec-87" … waiting on socket read'),
  sc(`k Connector: port 8080 /h || w servlet /g
      box c Context /shop /v : w
      r GET /shop/hello /v`, [
    ['Two halves: outside the ear …', '-c,w'],
    ['… it understands HTTP and turns bytes into a request.', 'r>k, k:g'],
    ['Inside: engine, host, context, servlet. Like a Russian doll.', '+c,w'],
    ['The request is passed on inwards.', 'k>w'],
    ['Each application is a context of its own.', 'L0'],
  ], 'Service { Connector*, Engine { Host { Context { Wrapper } } } }'),
  sc(`c 5000 connections /v || p poller: 1 thread /h || w 200 worker threads /g
      n $busy=0`, [
    ['5,000 browsers keep a line open. 5,000 threads?', ''],
    ['No. ONE watches all of them.', 'c>p, ^p'],
    ['As long as nobody says anything, nothing happens.', 'n=0'],
    ['Bytes have arrived: only now a worker.', 'p>w request, n=1:h'],
    ['Finished: the worker is free again, the line stays open.', 'w>c, n=0:g'],
    ['Connections are cheap. Requests are not.', 'c:g'],
  ], 'org.apache.coyote.http11.Http11NioProtocol'),
  sc(`a threads 200~200 /g || b waiting connections 8192~420 /v || c backlog 100~120 /h || d refused /b`, [
    ['Where does a request wait? Four stations.', '-d'],
    ['200 are being worked on.', '^a'],
    ['Up to 8,192 may be connected and wait.', 'b>a, ^b'],
    ['Beyond that: 100 more in the queue of the operating system.', 'c>b, ^c'],
    ['And then: “connection refused”.', 'c>>d!'],
    ['A long queue is not a gift: whoever waits 30 seconds has already gone.', 'L0'],
  ], 'server.tomcat.threads.max=200\nserver.tomcat.accept-count=100'),
  sc(`r $per second=500 || t $each takes=0.1 s || n $threads=50
      b used~60 /g
      m limit 200~200 /d`, [
    ['How many threads do you need? Arrivals × duration.', 'L0'],
    ['500 × 0.1 = 50. Relaxed.', '^n'],
    ['The payment service gets slow: 2 seconds.', 't=2 s:b'],
    ['500 × 2 = 1,000!', 'n=1000:b, b*480, b:b'],
    ['There are 200. Everybody else waits, although nothing is calculating.', 'm:b'],
    ['The cure is not more threads but a time limit.', 't=0.5 s:g, n=250:h, b*240, b:h'],
  ], 'L = λ · W'),
  sc(`a request 1 /v || b request 2 /v || c request 3 /v || d request 4 /v
      x thread 1 /g || y thread 2 /g || n $at the same time=0`, [
    ['Two threads, four requests at once.', ''],
    ['Two get in.', 'a>x, b>y, a,b:g, n=2'],
    ['The other two stand in front of the door.', 'c,d:d'],
    ['The CPU could do more. But there is nobody left.', '^x,y'],
    ['Finished: the next two.', 'a,b:d, c>x, d>y, c,d:g'],
    ['With virtual threads: all four at once.', 'x=virtual × 4:g, -y, a>x, b>x, c>x, d>x, a,b,c,d:g, n=4:g'],
  ]),
  sc(`v 5000 virtual threads /v || s semaphore 50 /h || p payment /g
      d 10 DB connections /b`, [
    ['Waiting costs nothing any more. So let everybody in!', '-s'],
    ['5,000 rush to 10 connections.', 'v>d!, d:b'],
    ['And to the payment service, which cannot stand that.', 'v>p!, p:b'],
    ['The 200 threads used to be a protection, without anybody noticing.', '^v'],
    ['Now you must limit yourself: 50 at a time.', '+s, v>s, s>p, p:g, L0'],
  ], 'Semaphore payment = new Semaphore(50);'),
  sc(`r request /h || w worker thread /g || p slow service /v
      o answer later /v`, [
    ['The answer only comes in ten seconds. Does a thread have to stand there?', '-o, r>w'],
    ['startAsync: “I’ll be in touch”.', 'w>p, L0'],
    ['The worker goes back and serves others.', 'w=worker thread: free:g'],
    ['The line to the browser stays open.', '^r'],
    ['Then ANY thread writes the answer.', 'p>>o, o>r, L2'],
    ['Without complete() the browser waits for ever.', 'L2!'],
  ], 'AsyncContext ac = req.startAsync();\n…\nac.complete();'),
  sc(`w shop.war /v || t Tomcat (installed) /g
      a classes || b lib || c web.xml
      box x WEB-INF /v : a b c`, [
    ['The classic way: the server is already there.', '-x,a,b,c'],
    ['You deliver a package …', '^w'],
    ['… with a fixed shape inside.', '+x,a,b,c'],
    ['Put it into webapps/. Tomcat unpacks and starts it.', 'w>t, t:h'],
    ['The file name becomes the address.', 'L0'],
    ['Which version is running there? Operations know. Perhaps.', '^t'],
  ], 'webapps/shop.war → http://host:8080/shop'),
  sc(`j shop.jar /v || c java -jar /h || p port 8080 /g
      t Tomcat || a your code
      box x inside /g : t a`, [
    ['Turned round: the server is IN the application.', '-x,t,a,c,p'],
    ['Tomcat is just a library.', '+x,t,a'],
    ['Start, and it is there.', '+c, j>c, c>>p'],
    ['Same version on your machine, in the test and in production.', '^t'],
    ['And in a container image: one file, one command.', '^j'],
  ], 'java -jar shop.jar'),
  sc(`a Tomcat /g || b Jetty /v || c Undertow /b || d Netty /h
      x default || y small and modular || z not in Boot 4 || w reactive`, [
    ['Which one is it to be?', '-x,y,z,w'],
    ['Tomcat: the most widespread. Take this one.', 'a>>x'],
    ['Jetty: small, many long connections.', 'b>>y'],
    ['Undertow: does not yet support Servlet 6.1.', 'c>>z!'],
    ['Netty: not a servlet container at all, for WebFlux.', 'd>>w'],
    ['Changing is one line in the build. Differences in speed: small.', 'L0'],
  ], 'spring-boot-starter-tomcat ⇄ spring-boot-starter-jetty'),
  sc(`u user 203.0.113.9 /h || n nginx /v || t Tomcat /g
      a $getRemoteAddr=? || b $getScheme=?`, [
    ['In production somebody stands in front.', ''],
    ['Outside https, inside http.', 'u>n https, n>t http'],
    ['Tomcat believes: the client is nginx, and it is http.', 'a=10.0.0.2:b, b=http:b'],
    ['Redirects then lead to http://. Wrong!', 't>u! http://…'],
    ['nginx writes the truth on a note. You must have it read.', 'n>t X-Forwarded-For, a=203.0.113.9:g, b=https:g, L0'],
  ], 'server.forward-headers-strategy=framework'),
  sc(`d thread dump /v
      a 180 × socket read~700 /b
      b 15 × getConnection~120 /h
      c 5 × working~60 /g`, [
    ['All are busy. With what?', '-a,b,c, L0'],
    ['Count what they are standing at.', '^d'],
    ['180 wait for a foreign service: here is the illness.', 'd>>a!'],
    ['15 wait for a database connection.', 'd>>b'],
    ['5 are really working.', 'd>>c'],
    ['Do it three times in 10 seconds: who is always in the same place?', '^a'],
  ], 'jcmd <pid> Thread.print | grep -A 12 http-nio'),
  qa('What to remember.', [['CPU low, threads full', 'slow neighbour', 'Set time limits.'], ['connection refused', 'all full', 'Queue as well.'], ['client is always 10.0.0.2', 'forwarded headers', 'Evaluate them.'], ['threads needed', 'per second × seconds', 'L = λ · W.']], 'threads 200 · connections 8192 · backlog 100.'),
];

const filters = [
  sc(`b browser /h || s server /v || m FA81 → Ann /g
      n # HTTP remembers nothing`, [
    ['Request 1: login. Ann is known.', '-m, b>s login'],
    ['Request 2: who are you? The server has forgotten everything.', 'b>s! basket?'],
    ['So the server makes a note …', '+m, s>m'],
    ['… and gives the browser the number.', 's>b Set-Cookie FA81'],
    ['It brings it along every time.', 'b>s Cookie FA81, s>m, ^m, L0'],
  ], 'Cookie: JSESSIONID=FA81F90150CD4C119D0F3FEBD8D20313'),
  sc(`r request /h || f filter /v || s servlet /g
      t $time=0 ms`, [
    ['A filter stands in front of the servlet, like a doorman.', ''],
    ['Before: start the stopwatch.', 'r>f, f:h, L0'],
    ['Pass on.', 'f>s chain.doFilter, L1'],
    ['After: on the way back it has its turn again.', 's>f, t=42 ms:g, L2'],
    ['Do not pass on? Then the servlet never learns about it.', 'f:b, L1!'],
  ], 'start = System.nanoTime();\ntry { chain.doFilter(req, resp); }\nfinally { log(System.nanoTime() - start); }'),
  sc(`r request /h || l log /v || a auth /h || s servlet /g
      o >order:5:260`, [
    ['Two filters, like the layers of an onion.', ''],
    ['In: log, then auth.', 'r>l, l>a, o+=log in, o+=auth in'],
    ['The core.', 'a>s, o+=servlet'],
    ['Out in reverse order: the first in is the last out.', 's>a, a>l, o+=auth out, o+=log out'],
    ['Without a login auth turns round itself: 401. The servlet sees nothing.', 'a>l! 401, s:d'],
    ['But log still writes. That is why it stands outside.', '^l'],
  ]),
  sc(`r request /d || w wrapper /h || s servlet /g`, [
    ['You want to add something to the request. But it has no setHeader.', 'r:b'],
    ['So put a cover round it.', 'r>w'],
    ['Nearly everything it just passes through.', '^w'],
    ['To ONE question it gives a different answer.', 's>w name?, w>s NEW'],
    ['The servlet does not notice.', 'w>s, L0'],
    ['The same with the answer: collect, change, then send.', '^w'],
  ], 'chain.doFilter(new HttpServletRequestWrapper(req) { … }, resp);'),
  sc(`a REQUEST /g || b FORWARD /v || c ERROR /b || d ASYNC /h
      f filter /v || n $ran=0`, [
    ['One request can walk through the house several times.', ''],
    ['Normally: once.', 'a>f, n=1'],
    ['Passed on to a JSP: again?', 'b>f'],
    ['An error leads to the error page: again?', 'c>f'],
    ['By default only at REQUEST. Or, if configured so, twice!', 'n=2:b'],
    ['Spring helps: at most once.', 'n=1:g, L0'],
  ], 'class CorrelationFilter extends OncePerRequestFilter { … }'),
  sc(`c container /v
      a started /g || b session created /h || d stopped /b
      l your listener /g`, [
    ['The container tells you when something happens.', ''],
    ['Application is starting: open the pool.', 'c>a, a>l'],
    ['A session appears.', 'c>b, b>l'],
    ['It is shutting down: close everything.', 'c>d, d>l'],
    ['Spring itself used to start like this, from a listener.', '^l, L0'],
  ], '@WebListener class Pools implements ServletContextListener { … }'),
  sc(`s server /v || b browser /h
      _ || n theme=dark /g`, [
    ['A cookie is a note that the browser keeps.', '-n'],
    ['The server writes it …', 's>b Set-Cookie, +n'],
    ['… and the browser shows it with EVERY fitting request.', 'b>s theme=dark'],
    ['Max-Age: how long. Without it until the browser closes.', 'n=theme=dark 3600 s, L0'],
    ['Delete: the same once more, with 0.', '-n, L1'],
    ['The user can read and change it. So no secrets in it!', 'b:b'],
  ], 'Set-Cookie: theme=dark; Max-Age=3600; Path=/\nc.setMaxAge(0);'),
  sc(`a HttpOnly /g || b Secure /g || c SameSite=Lax /g
      x foreign script || y open Wi-Fi || z foreign page /v
      k <key> session cookie /h`, [
    ['The cookie is as good as the password. Three locks.', '-x,y,z'],
    ['HttpOnly: JavaScript cannot see it. Injected script gets nothing.', '+x, x>k!, a:g'],
    ['Secure: only over HTTPS. Nobody reads along.', '+y, y>k!'],
    ['SameSite: if another page sends a form, it stays at home.', '+z, z>k!'],
    ['All three, always.', 'a,b,c:g, L0'],
  ], 'Set-Cookie: JSESSIONID=…; Path=/; Secure; HttpOnly; SameSite=Lax'),
  sc(`b browser /h || c FA81 /v || s %session FA81;user=ann;basket=[tea] /g`, [
    ['A session is a map on the server. In the browser there is only the number.', 'b~c'],
    ['With the number the server finds the map.', 'c>s, ^s'],
    ['getSession() without a cookie: creates a new one, at once.', 'L0'],
    ['Each search engine and each bot would get one! Then the memory is full.', 's:b, L0!'],
    ['getSession(false): only look, create nothing.', 's:g, L1'],
    ['30 minutes without a visit: thrown away.', 's:d'],
  ], 'req.getSession()         // creates one\nreq.getSession(false)    // null if there is none'),
  sc(`a attacker /b || k number X /h || v Ann /g || s %session X;user=– /v`, [
    ['The attacker fetches a number: X.', 'a>k'],
    ['And sees to it that Ann uses the same one.', 'k>v link + X'],
    ['Ann logs in.', 'v>s login, s.user=ann'],
    ['Now X belongs to Ann. And the attacker knows X!', 'a>s! X, s:b'],
    ['So hand out a new number at login.', 'v=Ann: number Y, k:d, s:g, a>k!, L0'],
    ['Spring Security does this by itself.', '^s'],
  ], 'String fresh = req.changeSessionId();'),
  sc(`b browser /h || l load balancer /v
      x server 1: session /g || y server 2 || z server 3
      r Redis: sessions /g`, [
    ['Three servers. Ann’s session lies in the first one.', '-r, b>l, l>x'],
    ['The next request lands at the second: “Who are you?”', 'l>y!, y:b'],
    ['Always to the same one? Works until it restarts.', 'l>x, y:n'],
    ['Put the sessions in a common place.', '+r, x=server 1, x>r, y>r, z>r'],
    ['Now it does not matter where you land.', 'l>z, z>r, x,y,z:g'],
    ['With one dependency.', 'L0'],
  ], 'spring-session-data-redis'),
  sc(`t Tomcat /v || p proxy filter /h || s Spring bean /g
      a CSRF || b login || c exceptions || d authorization
      box x one filter, inside fifteen /g : a b c d`, [
    ['Tomcat knows only ONE filter by Spring Security.', '-s,x,a,b,c,d, t>p'],
    ['It does nothing itself: it passes on to a Spring bean.', 'p>>s'],
    ['Inside there is a whole chain.', '+x,a,b,c,d'],
    ['One after the other.', 'a>b, b>c, c>d, a,b,c,d:g'],
    ['“May you?” comes last. If it says no, the exception step makes 403 of it.', 'd>c!, d:b, L0'],
  ], 'springSecurityFilterChain  =  DelegatingFilterProxy → FilterChainProxy'),
  sc(`f filter /v || d Dispatcher /h || i interceptor /v || c controller /g || a aspect /h`, [
    ['Many places where you can hang something in. Which one?', ''],
    ['Filter: sees EVERYTHING, also files and 404. Does not know the method.', 'f>d, ^f'],
    ['Interceptor: knows which method is coming.', 'd>i, ^i'],
    ['Aspect: round any Spring method, knows nothing of HTTP.', 'c>a, ^a'],
    ['Security: as far out as possible. So a filter.', 'f:g'],
    ['Measuring per method: interceptor or aspect.', 'i,a:g, L0'],
  ], 'filter → DispatcherServlet → interceptor → controller → aspect → service'),
  qa('What to look for when …', [['runs in spite of 401', 'return missing', 'After rejecting do not pass on.'], ['filter runs twice', 'ERROR / registered twice', 'OncePerRequestFilter.'], ['millions of sessions', 'getSession() for bots', 'Use false.'], ['logged out by chance', 'several servers', 'Sessions into Redis.']], 'log( auth( servlet ) ): in and out again.'),
];

const jakarta = [
  sc(`s Spring Boot project /g
      a persistence.Entity || b validation.NotNull || c servlet.http || d annotation.PostConstruct`, [
    ['An ordinary Spring project. Look at the imports.', '-a,b,c,d'],
    ['jakarta, jakarta, jakarta …', 's>>a, s>>b'],
    ['… although it is Spring.', 's>>c, s>>d'],
    ['Because Spring stands on standards that are older.', 'a,b,c,d:h'],
    ['They come from Jakarta EE. So it pays to know the map.', 'L0'],
  ], 'import jakarta.persistence.Entity;'),
  sc(`a document /v || b API jar /h || c test suite /v
      i Hibernate /g || j EclipseLink /g`, [
    ['A specification has three parts.', '-i,j'],
    ['A book: what has to happen.', '^a'], ['A jar with interfaces. It can do NOTHING itself!', '^b'], ['And an examination.', '^c'],
    ['Whoever passes may call themselves an implementation.', 'b>>i, b>>j'],
    ['Only the API jar in the project? “No Persistence provider”.', 'i,j:d, L0!'],
  ], 'jakarta.persistence-api (interfaces)  +  hibernate-core (work)'),
  sc(`h Jakarta EE|Spring /d
      a Servlet|uses it /g
      b Persistence|uses it /g
      c Validation|uses it /g
      d CDI: @Inject|own: @Autowired /v
      e JAX-RS: @Path|own: @GetMapping /v
      f EJB|own: @Transactional /h`, [
    ['Two maps of the same country.', 'a:n, b:n, c:n, d:n, e:n, f:n'],
    ['These three Spring simply uses.', 'a:g, b:g, c:g'],
    ['For injection and REST it has its own.', 'd:v, e:v'],
    ['And EJB it replaced: that is why it came into being.', 'f:h'],
    ['Whoever knows one side understands the other in a day.', '^d,e'],
  ]),
  sc(`c container /v
      o %Orders;payment=? /g || p PaymentA /h || q PaymentB /h`, [
    ['@Inject: “I need a Payment.”', '-q'],
    ['The container looks by TYPE and puts it in.', 'o>c Payment?, c>p, p>o, o.payment=PaymentA'],
    ['If there are two: error at start-up. “ambiguous”.', '+q, o.payment=??:b, p,q:b'],
    ['A label decides: a qualifier.', 'q:d, p:g, o.payment=PaymentA, L1'],
    ['Exactly as in Spring.', '^c'],
  ], '@ApplicationScoped class Orders { @Inject Payment payment; }\n@Inject @Fast Payment payment;'),
  sc(`r GET /orders/7 /h || a @Path("/orders") /v || b @GET @Path("/{id}") /v || m get(7) /g
      j {"id": 7} /g`, [
    ['REST without Spring. Read it like @GetMapping.', '-j'],
    ['The class: /orders.', 'r>a'], ['The method: GET, /{id}.', 'a>b'],
    ['The 7 goes into the parameter.', 'b>m id = 7'],
    ['The return value becomes JSON.', 'm>>j, j>r'],
    ['Other names, same idea.', 'L0'],
  ], 'public Order get(@PathParam("id") long id) { … }'),
  sc(`o %Order;name=(empty);quantity=0;items.1=– /v || v validator /h
      a name: must not be blank /b || b quantity: at least 1 /b || c items[1]: not null /b`, [
    ['The rules stand on the fields.', '-a,b,c'],
    ['The validator looks at everything …', 'o>v'],
    ['… and does NOT throw, but collects.', 'v>>a!, v>>b!, v>>c!'],
    ['Each finding knows where it is, even in a list: items[1].', '^c'],
    ['Empty set: all right.', 'L0'],
    ['In Spring @Valid does this. The same library.', '^v'],
  ], 'Set<ConstraintViolation<Order>> errors = validator.validate(order);'),
  sc(`a 1999 J2EE /b || b 2002 book → Spring /g || c 2006 Java EE 5 /v || d 2017 to Eclipse /h || e 2020 jakarta /g`, [
    ['A little history explains a lot.', '-a,b,c,d,e'],
    ['Heavy servers, much XML.', '+a'],
    ['Someone writes a book against it. From its code Spring comes into being.', 'a>>b'],
    ['The standard learns from it: annotations.', 'b>>c'],
    ['Oracle hands it on. But keeps the name “javax”.', 'c>>d'],
    ['So everything had to be renamed.', 'd>>e, L0'],
  ], 'javax.servlet.Filter → jakarta.servlet.Filter'),
  sc(`l old library /b || t new Tomcat /g
      a javax/…/Filter /b || b jakarta/…/Filter /g`, [
    ['You changed nothing, only Tomcat is newer.', 'l~a, t~b'],
    ['The library asks for javax.servlet.Filter.', 'l>a'],
    ['For the JVM a name is a name. These are two DIFFERENT classes.', 'a>b! ≠'],
    ['Not found: NoClassDefFoundError.', 'L0!'],
    ['No trick helps, only a newer version of the library.', 'l=library 6.x:g, l>b, a:d'],
  ], 'java.lang.NoClassDefFoundError: javax/servlet/Filter'),
  sc(`a javax.persistence /b || b javax.servlet /b || c javax.sql.DataSource /g || d javax.crypto /g
      x jakarta.persistence /g || y jakarta.servlet /g || z stays! /h || w stays! /h`, [
    ['Replace all javax by jakarta?', '-x,y,z,w'],
    ['These two: yes.', 'a>>x, b>>y'],
    ['These belong to the JDK. They stay!', 'c>>z, d>>w'],
    ['A blind “replace all” breaks them.', 'z,w:b'],
    ['A tool knows the difference.', 'z,w:g, L0'],
  ], 'mvn org.openrewrite.maven:rewrite-maven-plugin:run'),
  sc(`p Platform: everything~640 /v
      w Web Profile~400 /h
      c Core Profile~200 /g
      t plain Tomcat~120 /b`, [
    ['What does the server bring along?', '-p,w,c,t'],
    ['The full platform: every specification.', '+p'],
    ['Web Profile: what web applications need.', '+w'],
    ['Core: for small services.', '+c'],
    ['Tomcat: only servlets and JSP. @Inject there? null!', '+t, L0!'],
    ['With a full server your WAR is tiny: only your own code.', '^p'],
  ], '@Inject in plain Tomcat → null'),
  sc(`s service /v || p payment /h
      a @Timeout /g || b @Retry /g || c @CircuitBreaker /g || d /health /g`, [
    ['Small services need more than Jakarta EE offers.', '-a,b,c,d'],
    ['Do not wait for ever.', '+a, s>p!'],
    ['Try again.', '+b, s>p!, s>p'],
    ['And stop asking if it is broken.', '+c, p:b'],
    ['“Are you well?”', '+d, p:n'],
    ['MicroProfile adds this. In Spring: Actuator and Resilience4j.', 'L0'],
  ], '@Inject @ConfigProperty(name = "shop.timeout", defaultValue = "2") int timeout;'),
  sc(`j Jakarta EE /v || s Spring /g
      a standard: several vendors /v || b one ecosystem: many integrations /g
      c small packages /v || d faster pace, more jobs /g`, [
    ['Which is better? Soberly:', '-a,b,c,d'],
    ['Here a standard. You can change the vendor.', 'j>>a'],
    ['There one house with a solution for nearly everything.', 's>>b'],
    ['Small deliveries, long support.', 'a>>c'],
    ['New things sooner, and more vacancies.', 'b>>d'],
    ['And Spring itself stands on Jakarta APIs. So it is not either-or.', 'j>s, L0'],
  ], 'Spring Boot 4 → Jakarta EE 11 APIs'),
  qa('A small dictionary.', [['@Inject', '@Autowired', 'Injection.'], ['@ApplicationScoped', 'singleton', 'One for all.'], ['@Path, @GET', '@GetMapping', 'REST.'], ['ExceptionMapper', '@ExceptionHandler', 'Errors.'], ['@Observes', '@EventListener', 'Events.']], 'specification → API jar → implementation → server.'),
];

const ssr = [
  sc(`s server /v || b browser /h
      h finished HTML /g || j empty page + JS /h || d JSON /v`, [
    ['Who puts the HTML together?', '-h,j,d'],
    ['Way 1: the server. Finished page, visible at once.', 's>>h, h>b, b=browser: page:g'],
    ['Way 2: an empty page …', 's>>j, j>b, b=browser: empty:d'],
    ['… the script fetches data …', 'b>s fetch, s>>d, d>b'],
    ['… and builds the page itself.', 'b=browser: page:g'],
    ['This lesson: way 1.', '^h, L0'],
  ], 'model.addAttribute("item", item);  return "item";'),
  sc(`r request /h || c controller /v || s service /g
      m %model;item=Pen;price=3 /h || v view item.html /v || o HTML /g`, [
    ['Three jobs, three places.', '-m,v,o'],
    ['The controller takes the request …', 'r>c, c>s, s>c Pen'],
    ['… puts the results into the model, a map …', 'c>>m'],
    ['… and says only a NAME: “item”.', 'c>>v "item", L0'],
    ['The view makes a page of it. It calculates nothing.', 'm>v, v>>o'],
  ], 'return "item";   // → templates/item.html'),
  sc(`a item.jsp /v || b item_jsp.java /h || c item_jsp.class /g || o HTML /g`, [
    ['A JSP looks like a page. In truth it is a servlet.', '-b,c,o'],
    ['At the first request it is translated into Java …', 'a>>b, L0'],
    ['… and compiled.', 'b>>c'],
    ['Then it runs like any servlet.', 'c>>o'],
    ['That is why the first request is so slow.', '^a,b,c'],
    ['And why errors point to lines in a file you never wrote.', '^b'],
  ], '<h1>${item.name}</h1>   →   out.write("<h1>"); out.write(…); out.write("</h1>");'),
  sc(`p page /v
      a <tr> || b SELECT … /b || c if (price > …) /b || d </tr>`, [
    ['Old pages: Java right in the middle of HTML.', '-a,b,c,d'],
    ['A table row, a database query, a business rule …', '+a,b,c,d'],
    ['Who is supposed to test this? Or use it again?', 'b,c:b'],
    ['Out with it: queries into the service, rules too.', '-b,c'],
    ['In the page only: repeat and show.', 'a,d:g, L0'],
  ], '<c:forEach items="${items}" var="i"><li><c:out value="${i.name}"/></li></c:forEach>'),
  sc(`t <h1>Sample</h1> /v
      d designer opens the file /h || s server /g
      x Sample /h || y Pen /g`, [
    ['Thymeleaf: the instructions hide in attributes.', '-x,y, L0'],
    ['The designer opens the file without a server: a valid page.', 't>d, d>>x'],
    ['On the server the sample is replaced.', 't>s, s>>y'],
    ['One file for both.', '^t'],
    ['Links are built safely too.', 'L1'],
  ], '<h1 th:text="${item.name}">Sample</h1>\n<a th:href="@{/item/{id}(id=${i.id})}">Pen</a>'),
  sc(`l [Pen Cup Pot] /v || t <li th:each> /h
      a 1 Pen /g || b 2 Cup /g || c 3 Pot /g`, [
    ['One line in the template …', '-a,b,c, l>t, L0'],
    ['… for each item one <li>.', 't>>a'], ['Next.', 't>>b'], ['And the last.', 't>>c'],
    ['st knows where you are: count, first, even.', '^a, a:h'],
    ['th:if false: the element is completely missing from the page.', 'b:d, L1'],
  ], '<li th:each="i, st : ${items}" th:text="${st.count} + i.name">\n<li th:if="${i.stock > 0}">'),
  sc(`a attacker /b || n <script>…</script> /b || d database /v || v every visitor /h
      x runs! /b || y harmless text /g`, [
    ['Somebody calls themselves <script>…', '-x,y, a>n, n>d saved'],
    ['The page writes the name in as it is.', 'd>v!, L0!'],
    ['The browser takes it for a program and runs it. For EVERYBODY.', 'v>>x!'],
    ['It can do everything the visitor may do.', '^x'],
    ['th:text makes &lt;script&gt; of it: only letters.', '-x, d>v, v>>y, C1, L0'],
  ], ['<p th:utext="${comment}">   // never!', '<p th:text="${comment}">']),
  sc(`f %ItemForm;name=;price=0 /v || h form in the browser /h || p POST name=Pen&price=3 /g`, [
    ['An empty object goes into the page.', '-p, f>h'],
    ['The user fills it in …', '^h'],
    ['… sends it …', 'h>>p'],
    ['… and Spring puts the fields into the object. Texts become numbers.', 'p>f, f.name=Pen, f.price=3'],
    ['A record of its own for the form, not the entity!', 'L0'],
    ['Otherwise somebody could send along admin=true.', 'L0!'],
  ], 'record ItemForm(@NotBlank String name, @Min(1) int price) {}'),
  sc(`f %form;name=;price=0 /b || v validation /h || e %errors;name=empty;price=at least 1 /b
      p same page again /v || s save /g`, [
    ['Sent: empty name, price 0.', '-e,p, f>v'],
    ['The findings land in “errors”.', 'v>>e!'],
    ['Errors? Then show the SAME page, with what was typed in.', 'e>>p, L0'],
    ['Next to each field its message.', '^p'],
    ['BindingResult must stand DIRECTLY behind the object. Otherwise: 400.', 'L1!'],
    ['No errors: save.', 'e.name=–, e.price=–, f:g, v>s'],
  ], 'if (errors.hasErrors()) return "item-form";\ncreate(@Valid ItemForm form, BindingResult errors, Model m)'),
  sc(`b browser /h || p POST /items /v || g GET /items/7 /g
      m Saved /g`, [
    ['Saved. And now?', '-m,g, b>p'],
    ['Show the page directly? Then F5 sends the form again.', 'b>p! F5'],
    ['So: “go there”.', 'p>b 302, +g, b>g'],
    ['F5 now only repeats the GET. Harmless.', 'b>g F5'],
    ['And the message “Saved”? Travels along for exactly one request.', 'g>>m, L0'],
    ['Next time it is gone.', '-m'],
  ], 'redirect.addFlashAttribute("msg", "Saved");  return "redirect:/items/" + id;'),
  sc(`l layout.html: menu /v
      a page 1 /g || b page 2 /g || c page 3 /g`, [
    ['Header and menu are the same on every page.', 'l:h'],
    ['Write once, use everywhere.', 'l>a, l>b, l>c'],
    ['A change in one place changes all.', 'l=layout.html: new menu:g, l>a, l>b, l>c'],
    ['And with htmx the server sends only a PIECE of a page.', '^b, L1'],
    ['Without writing any JavaScript.', 'L1'],
  ], '<nav th:replace="~{layout :: menu(\'items\')}"></nav>\n<button hx-get="/items?page=2" hx-target="#table">More</button>'),
  sc(`a admin tool || b public pages || c mail || d drawing program || e also a mobile app
      s HTML from the server /g || j JSON + JavaScript /h`, [
    ['When which?', ''],
    ['Forms and tables: server. One project, one delivery.', 'a>s, a:g'],
    ['Has to be found and be there quickly: server.', 'b>s, b:g'],
    ['Mails: always.', 'c>s, c:g'],
    ['Much movement without loading: JavaScript.', 'd>j, d:h'],
    ['Several clients need the same data: JSON.', 'e>j, e:h'],
  ]),
  sc(`t item.html changed /h || c cache /v || b browser /g`, [
    ['You change the template. Nothing happens!', 't>c! , c>b old'],
    ['The cache still has the old one.', 'c:b'],
    ['Switch it off in development only.', 'c:d, t>b new, L0'],
    ['Another evergreen: “Error resolving template”.', 't=Item.html:b, L1!'],
    ['Windows does not care about capitals. Linux does.', '^t'],
  ], 'spring.thymeleaf.cache=false     # only in dev\nError resolving template [item]'),
  qa('What to remember.', [['text', 'th:text', 'Never utext with foreign text.'], ['loop', 'th:each', 'Like c:forEach.'], ['form', 'a record of its own', 'Not the entity.'], ['after saving', 'redirect', 'F5 is harmless.'], ['errors', 'same page', 'With what was typed.']], 'The page shows. It does not calculate.'),
];

export default {
  'servlet-api': lesson([Qn, 'The contract', 'Life cycle', 'Shared fields', 'A whole server', 'URL mapping', 'Reading the request', 'Encoding', 'Committed', 'Forward or redirect', 'Registration', 'DispatcherServlet', 'javax to jakarta', R], servlet),
  'web-containers': lesson([Qn, 'Inside Tomcat', 'The NIO connector', 'Four numbers', 'Little’s law', 'Two threads, four requests', 'Virtual threads', 'Async servlets', 'WAR', 'Embedded', 'Which container', 'Behind a proxy', 'Diagnosis', R], containers),
  'filters-listeners-sessions': lesson([Qn, 'A filter', 'The order', 'Wrapping', 'Dispatcher types', 'Listeners', 'Cookies', 'Cookie attributes', 'HttpSession', 'Session fixation', 'Several servers', 'Spring Security', 'Filter or interceptor', R], filters),
  'jakarta-ee-map': lesson([Qn, 'Specification and implementation', 'The map', 'CDI', 'JAX-RS', 'Bean Validation', 'History', 'The renaming', 'Migration', 'Server and profiles', 'MicroProfile', 'Spring or Jakarta EE?', R], jakarta),
  'server-side-rendering': lesson([Qn, 'MVC', 'JSP', 'Scriptlets', 'Thymeleaf', 'Loops and conditions', 'XSS', 'Forms', 'Errors in the form', 'Success', 'Layouts', 'Server or SPA', 'Operations', R], ssr),
};
