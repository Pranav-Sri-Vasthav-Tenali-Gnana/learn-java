import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const gateway = [
  sc(`m mobile app /v
      a orders /g || b stock /g || c customers /g || d prices /g || e … 12 /g
      g gateway /h`, [
    ['The app needs twelve services.', '-g, m>a, m>b, m>c, m>d, m>e'],
    ['It knows twelve addresses. Checks twelve times who you are.', 'm:b'],
    ['Stock is split in two? New version of the app!', 'b:b, m>b!'],
    ['One address in front.', '+g, m:v, b:g, m>g'],
    ['Behind it anything may move.', 'g>a, g>b, g>c, g>d, g>e'],
    ['The app notices nothing.', '^m'],
  ]),
  sc(`g gateway /h
      a routing /g || b TLS ends /g || c token valid? /g || d coarse limits /g || e request number /g
      x price calculation /b || y joining five answers /b || z database /b`, [
    ['What belongs in it?', '-a,b,c,d,e,x,y,z, ^g'],
    ['Technical things, the same for all.', '+a,b,c, g~a, g~b, g~c'],
    ['These too.', '+d,e'],
    ['Business logic?', '+x, x>g!'],
    ['Then every team has to change the gateway for every feature.', '+y,z, g:b'],
    ['A second monolith, in the worst place.', 'x,y,z:d, g:h'],
  ]),
  sc(`r GET /api/stock/lamp /h
      a route 1: /api/orders/** /v || b route 2: /api/stock/** /v || c route 3: /** /v
      f StripPrefix=1 /h || t http://stock/stock/lamp /g`, [
    ['A request. The routes are asked in order.', '-f,t, r>a!'],
    ['No. Next one.', 'a:d, r>b, b:g'],
    ['Fits. The first one wins.', 'c:d'],
    ['Change something on the way.', 'b>>f'],
    ['Off.', 'f>>t'],
    ['The general one first? Then it takes everything.', 'c=route 1: /**:b, L0'],
  ], 'id · uri · predicates · filters'),
  sc(`a …-gateway-server-webmvc /g || b …-gateway-server-webflux /h
      x Tomcat; virtual threads /g || y Netty; event loop /h
      s same idea: predicates; filters /v`, [
    ['Two variants.', '-x,y,s'],
    ['The new one: ordinary Java, blocking allowed.', 'a>>x'],
    ['The old one: reactive, for very many open connections.', 'b>>y'],
    ['The words are the same.', '+s'],
    ['Attention with examples from the net: look which one they mean.', '^a,b, L0'],
  ], 'spring.cloud.gateway.server.webmvc.routes'),
  sc(`y YAML /v || j Java /g
      a short; operations can change it /v || b conditions; own filters; compiler /g
      r the same route /h`, [
    ['The same route, written twice.', '-a,b,r, ^y, L0'],
    ['For the simple ones.', 'y>>a'],
    ['As code.', '^j, L1'],
    ['When you need logic.', 'j>>b'],
    ['Inside both become the same.', '+r, y>r, j>r'],
  ], 'predicates: [ Path=/api/stock/** ]   filters: [ StripPrefix=1 ]\nroute("stock").route(path("/api/stock/**"), http()).before(stripPrefix(1)).before(uri("http://stock"))'),
  sc(`c client /v || a request number /h || b token /h || l limit /h || s service /g`, [
    ['Filters are an onion.', '-s, c>a'],
    ['In.', 'a>b'],
    ['In.', 'b>l, +s, l>s'],
    ['And out in reverse.', 's>l, l>b, b>a, a>c'],
    ['Refused at the token: those in front have run, those behind not.', 'c>a, a>b, b>a!, l,s:d'],
    ['So the number first: then refused ones have one too.', '^a'],
  ]),
  sc(`c client + token /v || g gateway: genuine? /h || s stock: may they? /g || x intruder inside /b`, [
    ['The gateway looks: signature, expiry, for us?', '-x, c>g'],
    ['Broken: 401, before anybody else has work.', 'g>c!'],
    ['Good: pass it on.', 'g>s + token'],
    ['Does the service still have to look? Yes!', '^s'],
    ['Somebody can get inside past the gateway.', '+x, x>s!'],
    ['And only the service knows whose order it is.', 's:g, L0'],
  ], 'both: oauth2ResourceServer(o -> o.jwt(withDefaults()))'),
  sc(`c client 203.0.113.7 /v || p proxy 10.0.0.2 /h || s service /g
      h X-Forwarded-For: 203.0.113.7 /g || f forged: 127.0.0.1 /b`, [
    ['The service sees only the proxy.', '-h,f, c>p, p>s, s:b'],
    ['So the proxy writes down who it really was.', '+h, p>h, h>s, s:g'],
    ['But anybody can send such a line themselves.', '+f, c>f, f>s!'],
    ['“I am 127.0.0.1”: past every limit.', 's:b'],
    ['Believe it only from known proxies.', 'f:d, s:g, L0'],
  ], 'spring.cloud.gateway.server.webmvc.trusted-proxies=10\\.0\\..*'),
  sc(`c client /v || g gateway /h || s service: down /b
      x 500: “I am broken” /b || y 503 + Retry-After /g || z 504: took too long /g`, [
    ['The service is gone.', '-x,y,z, c>g, g>s!'],
    ['Without any help: 500.', 'g>>x!'],
    ['Wrong! Not the gateway is broken. And may one try again?', 'x:b'],
    ['Nobody there: 503, and when again.', '-x, g>>y'],
    ['Too slow: 504.', 'g>>z'],
    ['A limit must be set, otherwise it waits for ever.', 'L0'],
  ], 'spring.http.clients.read-timeout=2s'),
  sc(`b %bucket;tokens=5 /g || r refill: 2 per second /h || c client /v
      n 429 + Retry-After /b`, [
    ['A bucket for each client.', '-n, ^b'],
    ['Five quickly one after another: allowed.', 'c>b, c>b, b.tokens=0:h'],
    ['The sixth: empty.', 'c>b!, b>>n!'],
    ['Two trickle in every second.', 'r>b, b.tokens=2:g'],
    ['Several gateways? Then the bucket stands in Redis.', '^b'],
    ['Per whom? Per key or user, not only per IP: offices share one.', '^c, L0'],
  ], 'capacity 5 (burst) · refill 2 / s (average)'),
  sc(`c click /v || g gateway: Retry 3 /b || s orders: slow /h || d %database;orders=0 /g`, [
    ['“For stability”: repeat everything.', 'c>g, L0!'],
    ['The database is slow today. The gateway gives up after 2 s …', 'g>s, s:h'],
    ['… but the order gets saved all the same.', 's>d, d.orders=1'],
    ['Again.', 'g>s, s>d, d.orders=2:b'],
    ['And again. One click, three orders.', 'g>s, s>d, d.orders=3:b'],
    ['Only GET. For POST a key.', 'g=gateway: Retry GET only:g, d.orders=1:g, L1'],
  ], 'filters: [ Retry=3 ]\nRetry: { retries: 2, methods: GET, statuses: SERVICE_UNAVAILABLE }'),
  sc(`e Envoy or nginx; Gateway API /g || s Spring Cloud Gateway /h || c cloud service /v
      a routing; TLS; splitting: no JVM || b own logic in Java || d nothing to run; costs per call`, [
    ['Does it have to be Java?', '-a,b,d'],
    ['For plain routing: no.', 'e>>a'],
    ['If you need your own filters: good.', 's>>b'],
    ['Or somebody else’s.', 'c>>d'],
    ['Only one application? Then no gateway at all.', '^e,s,c'],
  ]),
  qa('What to remember.', [['order of the routes', 'special first', 'First one wins.'], ['business logic', 'not here', 'Only technical.'], ['token', 'here and there', 'Both check.'], ['forwarded headers', 'known proxies', 'Can be forged.'], ['retry', 'only GET', 'Otherwise three orders.']], 'Match, filters, call, filters back.'),
];

const discovery = [
  sc(`o order service /v || q http://localhost:8081 ? /b
      a <server> stock 10.0.0.4 /g || b <server> stock 10.0.0.7 /g || c <server> stock 10.0.0.9 /g
      l limit: 1000? /h`, [
    ['On the laptop: localhost.', '-a,b,c,l, o>q'],
    ['In production there are three.', '+a,b,c, q:b'],
    ['And tomorrow others, with other addresses.', 'b:d, c=<server> stock 10.0.0.31:g'],
    ['First question: where is it?', '^a,c'],
    ['Second question: which limit applies here?', '+l'],
    ['Neither belongs in the program.', '^o'],
  ]),
  sc(`r %registry;stock A=10.0.0.4;stock B=10.0.0.7 /h
      a <server> A /g || b <server> B /g || o order /v`, [
    ['A telephone book. Each one enters itself.', 'a>r, b>r'],
    ['And says regularly: I am still here.', 'a>r, b>r, L0'],
    ['Where is stock?', 'o>r, r>o A B'],
    ['Then straight there.', 'o>a'],
    ['B says nothing more.', 'b:b'],
    ['After a while it is crossed out. The book FORGETS.', 'r.stock B=–'],
  ], 'heartbeat every 30 s · lease 90 s'),
  sc(`b <server> B: crashed /b || r %registry;A=✓;B=✓ (90 s) /h || o %order: copy;A=✓;B=✓ (30 s) /v
      a <server> A /g || t $stale up to=2 min`, [
    ['Whoever crashes does not say goodbye.', '-t, ^b'],
    ['The registry waits 90 seconds.', 'r.B=✓ (90 s):h'],
    ['The callers have a copy, 30 seconds old.', 'o.B=✓ (30 s):h'],
    ['Altogether up to two minutes.', '+t, t=2 min:b'],
    ['So long every second call goes nowhere.', 'o>b!'],
    ['The list is ALWAYS a little old. So: short time limit, next one.', 'o>a, L0'],
  ], 'connect-timeout=1s, then the next instance'),
  sc(`e Eureka server /h || a A /g || b B /g || c C /g || n network fault /b
      x cross them all out? /b || y keep the old ones /g`, [
    ['Suddenly no signs of life from anybody.', '-n,x,y, a>e, b>e, c>e'],
    ['Are all of them dead? Or is it the network?', '+n, a>n!, b>n!, c>n!'],
    ['Cross them all out: then nothing works any more.', '+x, x:b'],
    ['Eureka: rather old addresses than none.', 'x:d, +y, e>y'],
    ['A in CAP. For a telephone book right.', '^y, L0'],
  ], 'EMERGENCY! … self preservation mode'),
  sc(`o order /v || d DNS: stock /h || s Service stock /g
      a pod A: ready /g || b pod B: ready /g || c pod C: starting /h`, [
    ['In Kubernetes the telephone book is already there.', '^s'],
    ['Simply the name.', 'o>d, d>s, L0'],
    ['Behind it are the pods that are READY.', 's>a, s>b'],
    ['C is just starting: not in it yet.', 's>c!'],
    ['Now.', 'c=pod C: ready:g, s>c'],
    ['No Eureka on top. That would be two books.', '^s'],
  ], 'http://stock:8080'),
  sc(`g Git: stock-prod.yml /v || c Config Server /h || s stock (profile prod) /g || o order (profile prod) /g
      v %answer;limit=1000;from=stock-prod.yml /g`, [
    ['Settings of all services, in one place.', '-v, ^g'],
    ['With a history: who changed what, when?', '^g'],
    ['A small application reads that.', 'c>g'],
    ['Each asks at the start: “I am stock, prod”.', 's>c, L0'],
    ['Put together from general to special.', 'c>>v, v>s'],
    ['Passwords do not belong in Git. Vault.', '^g'],
  ], 'GET /stock/prod'),
  sc(`s stock starts /v || i spring.config.import /g || c Config Server /h || b bootstrap.yml /d
      x server away: start fails /b || o optional: /h`, [
    ['One line with the client.', '-x,o, s>i, L0'],
    ['First fetch, then start.', 'i>c, c>i'],
    ['In old articles: another file. Out of date.', '^b, b:b'],
    ['The server does not answer?', 'c:b, i>c!, +x'],
    ['Better not to start than to start wrongly.', '^x'],
    ['Only for the laptop: optional.', '+o, L1'],
  ], 'spring.config.import=configserver:http://config:8888\nspring.config.import=optional:configserver:…'),
  sc(`g Git: limit 1000 /v || c Config Server /h || s %stock;limit=1000 /g
      r POST /actuator/refresh /h`, [
    ['Somebody changes the value.', '-r, g=Git: limit 2000:h'],
    ['And stock? Does not notice.', 's.limit=1000:b'],
    ['It read it at the start.', '^s'],
    ['Say so.', '+r, r>s, s>c, c>g'],
    ['Now it compares and sets the new one.', 's.limit=2000:g, L0'],
    ['Only in certain beans. Which ones?', '^s'],
  ], '["orders.limit"]'),
  sc(`c caller /v || p proxy @RefreshScope /h || a %object;limit=1000 /v || b %object;limit=2000 /g
      d connection pool /b`, [
    ['A cover with something exchangeable inside.', '-b,d, c>p, p>a'],
    ['Refresh: throw the inside away.', 'a:d'],
    ['Next call: build a new one, with the new values.', '+b, c>p, p>b, L0'],
    ['Nobody had to restart.', '^p'],
    ['For a connection pool? Then all connections break off.', '+d, d:b'],
    ['@ConfigurationProperties are refreshed even without it.', '^b'],
  ], '@RefreshScope @Service class Limits'),
  sc(`a 1: 2000 /g || b 2: 1000 /b || c 3: 1000 /b || d … 12: 1000 /b
      u user /v || r rolling restart /g`, [
    ['Refresh concerns ONE instance.', '-r, ^a'],
    ['Twelve are running. Now they contradict each other.', 'u>a, u>b!'],
    ['Call all of them? A bus can do it.', 'b,c:g'],
    ['Did number 12 hear it?', 'd:h'],
    ['Simpler: restart one after another.', '+r, r>d, d=… 12: 2000:g, b=2: 2000, c=3: 2000'],
    ['Then the way is the same as with a new version. And tested.', '^r, L0'],
  ], '/actuator/busrefresh'),
  sc(`m ConfigMap: limit=1000 /g || s Secret: Base64 /b
      p pod /g || e environment /v || f file /v`, [
    ['Kubernetes can do it without a server.', '-e,f, ^m'],
    ['As environment variables …', 'm>>e, e>p'],
    ['… or as files.', 'm>>f, f>p, L0'],
    ['Changed? The environment stays old until the restart.', 'm=ConfigMap: limit=2000, e:b'],
    ['The file gets the new one, but Spring only read it once.', 'f:h'],
    ['And a Secret is only wrapped, not encrypted.', '^s'],
  ], 'spring.config.import=configtree:/etc/config/'),
  sc(`r registry: down /b || c Config Server: down /b
      o running services: go on /g || n new ones: cannot start /b`, [
    ['Everybody hangs on these two. What if they fall over?', '-o,n, ^r,c'],
    ['Registry gone: everybody has a copy.', 'r>>o'],
    ['New ones are not found.', 'r>>n'],
    ['Config gone: whoever is running has the values.', 'c>o'],
    ['But just now three more are to start …', 'c>n!, n:b'],
    ['Two instances of each. And TRY IT OUT.', 'r,c:g'],
  ]),
  sc(`k in Kubernetes /g || v on virtual machines /h || c in the cloud without Kubernetes /v
      a DNS + ConfigMap /g || b Consul or Eureka + Config Server /h || d the cloud’s own /v`, [
    ['First ask: where does it run?', '-a,b,d'],
    ['No further servers.', 'k>>a'],
    ['You need your own telephone book.', 'v>>b'],
    ['It has everything.', 'c>>d'],
    ['Three services and rare changes? A YAML file is enough.', '^k,v,c'],
  ]),
  qa('What to remember.', [['the list', 'always a bit old', 'Try the next one.'], ['Kubernetes', 'name + readiness', 'No Eureka.'], ['settings', 'config.import', 'Not bootstrap.'], ['change', 'rolling restart', 'Rather than refresh.'], ['passwords', 'Vault', 'Not Git.']], 'Find, configure, and reckon with failure.'),
];

const lb = [
  sc(`o order /v || a A 10.0.0.4 /g || b B 10.0.0.7 /g || c C 10.0.0.9 /g
      q which one? /h`, [
    ['The list is there.', '^a,b,c'],
    ['Somebody has to choose one.', 'o>q'],
    ['Always the first? Then the others are bored.', 'q>a, a:b'],
    ['In turn.', 'a:g, q>a, q>b, q>c'],
    ['And if B is dead? Or C slow?', 'b:b, c:h'],
    ['Then it gets interesting.', '^q'],
  ]),
  sc(`o order /v || p proxy /h || a A /g || b B /g || c C /g
      l list + choice inside the client /g`, [
    ['Way one: something stands in between.', '-l, o>p, p>a, p>b'],
    ['Callers know nothing. Any language.', '^p'],
    ['One more hop, one more thing.', 'p:h'],
    ['Way two: the caller chooses for itself.', '-p, +l, o~l, l>a, l>c'],
    ['Direct. But each caller needs the library.', '^l'],
    ['Kubernetes: way one is already there.', 'L0'],
  ], 'http://stock  →  kube-proxy'),
  sc(`r http://stock/lamp /h || i interceptor /h || l list: A B C /v || u http://10.0.0.7:8080/lamp /g || b B /g
      n UnknownHostException: stock /b`, [
    ['“stock” is no host. It is a service name.', '-i,l,u,n, ^r'],
    ['Without the annotation: nobody knows this host.', '+n, r>n!'],
    ['With it somebody joins in.', '-n, r>>i, L0'],
    ['Looks into the list, chooses.', 'i>>l'],
    ['Exchanges the name for an address.', 'l>>u'],
    ['Off.', 'u>b'],
    ['Do not use the same builder for real hosts!', '^i'],
  ], '@Bean @LoadBalanced RestClient.Builder balanced() { return RestClient.builder(); }'),
  sc(`y interface StockClient /v || p proxy /g || r RestClient /v || s GET /stock/lamp /h || t Stock(lamp 7) /g`, [
    ['Write down WHAT, not how.', '-p,r,s,t, L0'],
    ['Spring builds the class.', 'y>>p'],
    ['Call: read the annotation, build the request.', 'p>>r, r>>s'],
    ['Answer: a record.', 's>>t'],
    ['In your service: an ordinary interface.', '^y'],
    ['In a test: one lambda.', 'L1'],
  ], '@GetExchange("/{sku}") Stock find(@PathVariable String sku);\nStockClient fake = sku -> new Stock(sku, 7);'),
  sc(`f HttpServiceProxyFactory × 10 /b || i @ImportHttpServices /g
      g group “stock” /v || h group “price” /v
      y %application.yml;stock=http://stock;price=http://price /h`, [
    ['Before: one bean for each interface, by hand.', '-i,g,h,y, ^f'],
    ['Now one line.', '+i, f:d, L0'],
    ['Interfaces of one partner form a group.', 'i>>g, i>>h'],
    ['Address and time limits stand in the configuration.', '+y, y>g, y>h, L1'],
    ['One place per partner.', '^g,h'],
  ], '@ImportHttpServices(group = "stock", types = StockClient.class)\nspring.http.serviceclient.stock.base-url=http://stock'),
  sc(`f @FeignClient (2013) /h || h @HttpExchange (2022) /g || p existing projects /v || n new projects /v`, [
    ['The older brother. The same idea.', '^f, L0'],
    ['You will meet it in very many projects.', 'f>p'],
    ['Finished: only repairs, nothing new.', 'f:d'],
    ['For new things: this.', 'h>n'],
    ['Rewrite everything? No. It works.', '^p, f:h'],
  ], '@FeignClient(name = "stock") interface StockClient { @GetMapping("/{sku}") Stock find(…); }'),
  sc(`o order /v || a A ✓ /g || b B ✗ /b || c next one /h
      n $failed=0 of 10`, [
    ['Two instances. B dies.', '-c, o>a, o>b'],
    ['The list does not know that yet.', 'b:b'],
    ['Every second one fails.', 'o>b!, o>a, o>b!, n=5 of 10:b'],
    ['Refused: that is QUICK. So simply try the next one.', '+c, o>b!, b>c'],
    ['A.', 'c>a, n=0 of 10:g, L0'],
    ['Only the next one, once. And only if it is harmless.', '^c'],
  ], 'spring.cloud.loadbalancer.retry.max-retries-on-next-service-instance=1'),
  sc(`a A: 10 ms /g || b B: 10 ms /g || c C: 100 ms /b
      r in turn /h || w waiting at C: 0 /v || l fewest open ones /g`, [
    ['Worse than a dead one: a slow one.', '-l, ^c'],
    ['In turn: C gets a third too.', 'r>a, r>b, r>c'],
    ['It cannot manage. A queue grows.', 'w=waiting at C: 400:b'],
    ['A third of all users waits.', 'c:b'],
    ['Better: whoever has the fewest open ones.', '+l, r:d, l>a, l>b, w=waiting at C: 1:g, L0'],
    ['Two at random, take the better one: almost as good, much simpler.', '^l'],
  ], 'power of two choices'),
  sc(`o order (zone 1) /v || a A zone 1 /g || b B zone 1 /g || c C zone 2 /h || d D zone 2 /h
      t $extra=0 ms`, [
    ['Two data centres.', 'o>c, t=2 ms:h'],
    ['Over there: longer, and it costs money.', '^c,d'],
    ['Filter first: only the near ones.', 'c,d:d, o>a, t=0 ms:g, L0'],
    ['Zone 1 empty? Then the far ones after all.', 'a,b:b, c,d:h, o>c'],
    ['Careful: if everybody sits in zone 1, it gets too full there.', 'a,b:h'],
  ], 'spring.cloud.loadbalancer.configurations=zone-preference'),
  sc(`h HTTP client /v || p pool per host: 5 /b || c connect 1 s /g || r read 2 s /g || q queue /b
      t TCP + TLS: 3 trips /h`, [
    ['Right at the bottom there is a real client.', '-q, ^h'],
    ['A new connection: three trips before anything happens.', 't>h'],
    ['So keep them open. How many per host?', '^p'],
    ['Five? With 200 threads: queue.', 'p>>q!'],
    ['Look at the number, enlarge it.', 'p=pool per host: 50:g, q:d'],
    ['And both limits. Otherwise infinite.', '^c,r, L0'],
  ], 'spring.http.clients.connect-timeout=1s   spring.http.clients.read-timeout=2s'),
  sc(`c StockClient /v || a 404 /h || b 5xx or silence /b
      x UnknownSku /g || y StockUnavailable /g || s your service /v`, [
    ['Foreign exceptions through your whole application?', '-x,y, a>s!, b>s!, s:b'],
    ['Translate where the client is.', '^c'],
    ['Does not exist: a thing of the business.', 'a>>x'],
    ['Gone: a technical matter.', 'b>>y'],
    ['The service knows only these two.', 'x>s, y>s, s:v, L0'],
  ], 'RestClientCustomizer: .defaultStatusHandler(s -> s.value() == 404, (rq, rs) -> { throw new UnknownSku(); })'),
  sc(`b business code /v || f fake: sku -> new Stock(sku 7) /g
      c real client /v || w WireMock on a port /g || q address? headers? limits? /h`, [
    ['Two levels.', '-f,w,q'],
    ['The business gets one written by hand.', 'b>>f, L0'],
    ['No network, no mock library.', '^f'],
    ['The client itself: against a real port.', 'c>>w'],
    ['Only there do you see what really goes over the line.', 'w>>q'],
  ], 'StockClient fake = sku -> new Stock(sku, 7);'),
  sc(`g gRPC client /v || k kube-proxy /h
      a pod 1: 100 % /b || b pod 2: 0 % /d || c … pod 10: 0 % /d
      h headless Service + choice in the client /g`, [
    ['After the change to gRPC: one pod glows.', '-h, g>k, k>a'],
    ['HTTP/2: ONE connection for everything. For days.', 'g~k, k~a'],
    ['Kubernetes distributes connections, not calls.', '^k'],
    ['Twenty pods? Changes nothing.', 'b,c:b'],
    ['The client must know all of them and distribute itself.', '-k, +h, g>h, h>a, h>b, h>c, a=pod 1: 10 %:g, b=pod 2: 10 %:g, c=… pod 10: 10 %:g, L0'],
  ], 'dns:///stock-headless:9090  +  round_robin'),
  qa('What to remember.', [['interface', '@HttpExchange', 'Own small record.'], ['service name', '@LoadBalanced', 'Only for those.'], ['in turn', 'blind to slow ones', 'Fewest open.'], ['dead one', 'next one', 'Short connect limit.'], ['gRPC', 'one connection', 'Choose in the client.']], 'Describe, choose, connect, translate.'),
];

const r4j = [
  sc(`o order service /v || p price service: ill /b
      t threads: 200 /g || x everything else /g`, [
    ['The price service only answers after 30 seconds.', 'o>p!'],
    ['Each question holds a thread.', 't=threads: 120:h'],
    ['After a minute none are left.', 't=threads: 0:b'],
    ['Now even things that need no prices do not work.', 'x:b, o:b'],
    ['The illness was catching.', '^p,o'],
    ['How do we stay healthy?', 'o:v, x:g, t:g'],
  ]),
  sc(`a stumbles briefly /h || b gone for longer /h || c slow /h || d eats all threads /h || e quota /h
      v Retry /g || w CircuitBreaker /g || x TimeLimiter /g || y Bulkhead /g || z RateLimiter /g`, [
    ['Five illnesses, five medicines.', '-v,w,x,y,z'],
    ['Once more.', 'a>>v'],
    ['Do not ask for a while.', 'b>>w'],
    ['Do not wait any longer.', 'c>>x'],
    ['Never more than so many at once.', 'd>>y'],
    ['Never more than so many per second.', 'e>>z'],
    ['The wrong medicine makes it worse.', '^v,w,x,y,z'],
  ]),
  sc(`s state: CLOSED /g || w ✓ ✓ ✓ ✓ /v || r $failure rate=0 %
      c calls /v || p price /v || t wait 30 s /h`, [
    ['Closed: electricity flows.', '-t, c>s, s>p'],
    ['The last results are noted.', 'w=✓ ✗ ✓ ✗, r=50 %:b'],
    ['Half of them wrong: open.', 's=state: OPEN:b, p:b'],
    ['Nobody gets through. The answer comes at once.', 'c>s!'],
    ['After 30 seconds:', '+t, s=state: HALF_OPEN:h'],
    ['a few may try. Work? Closed.', 'p:v, s>p, s=state: CLOSED:g, r=0 %:g, t:d, L0'],
  ], 'CallNotPermittedException'),
  sc(`d minimumNumberOfCalls = 100 /b || c 10 calls per hour /h || t $opens after=10 h
      n = 10 /g`, [
    ['Built in, tested, never opens. Why?', '-n, ^c'],
    ['It only counts from 100 calls on.', '^d'],
    ['Ten an hour: ten hours.', 't=10 h:b'],
    ['Set it to suit your traffic.', 'd:d, +n, t=1 h:g, L0'],
    ['Or measure by time: the last 60 seconds.', 'L1'],
    ['Too small is wrong too: two errors, and it is off.', '^n'],
  ], 'slidingWindowSize: 20, minimumNumberOfCalls: 10\nslidingWindowType: TIME_BASED'),
  sc(`c customer types nonsense /v || e 404 UnknownSku /h || b breaker /g || o OPEN /b || i ignore-exceptions /g`, [
    ['Somebody asks for articles that do not exist.', '-o,i, c>e'],
    ['The client throws. The breaker counts.', 'e>b!'],
    ['A hundred such customers: open. The service is perfectly healthy!', 'b:b, b>>o!'],
    ['4xx is not a failure of the other side.', '-o, +i, i>e, b:g, L0'],
    ['Slow calls on the other hand should count.', 'L1'],
  ], 'ignore-exceptions: [ shop.UnknownSku ]\nslow-call-duration-threshold: 1s'),
  sc(`a 1st ✗ /b || p1 200~60 || b 2nd ✗ /b || p2 400~120 || c 3rd ✓ /g
      n max-attempts = 3 /h || x POST pay /b`, [
    ['Attempt.', '-p1,b,p2,c,x, ^a'],
    ['Pause.', '+p1, +b'],
    ['Longer pause.', '+p2, +c'],
    ['3 means three altogether, not three repetitions.', '^n'],
    ['With chance, so that not all come at once.', 'L0'],
    ['And what must not happen twice: not at all.', '+x'],
  ], 'enable-exponential-backoff: true, enable-randomized-wait: true'),
  sc(`t 200 threads /g
      a price: at most 20 /h || b stock: at most 40 /h || c the rest /g
      p price: hangs /b`, [
    ['A ship has walls inside. A hole does not sink it.', '-p, ^a,b,c'],
    ['Price gets 20 places.', 't>a'],
    ['Now it hangs.', '+p, a>p!, a:b'],
    ['The 21st is sent away at once.', 't>a!'],
    ['180 threads go on working.', 'b,c:g, t:g, L0'],
    ['With virtual threads even more important.', '^a'],
  ], 'BulkheadFullException'),
  sc(`r RateLimiter: 50 per s /h || s SMS provider: bills above that /b
      i 4 instances: 200 per s! /b
      t TimeLimiter /h || f Future: goes on running /b`, [
    ['Limit your own calls.', '-i,t,f, r>s'],
    ['Per instance! Four of them: four times as many.', '+i, i>s!'],
    ['So divide by the number.', 'i:d, L0'],
    ['TimeLimiter: only for futures.', '+t'],
    ['It stops waiting. The work itself goes on.', 't>>f'],
    ['So always set the limit in the HTTP client as well.', '^t, L1'],
  ], 'limit-for-period: 12\nspring.http.clients.read-timeout=2s'),
  sc(`r Retry /h || c CircuitBreaker /g || l RateLimiter /v || t TimeLimiter /v || b Bulkhead /v || k call /g
      n $breaker counts=0`, [
    ['With annotations the order is fixed.', 'r>c, c>l, l>t, t>b, b>k'],
    ['Retry outermost: each attempt goes through the breaker.', 'r>c, n=1, r>c, n=2, r>c, n=3'],
    ['One customer, three marks.', '^n'],
    ['Open? Then retry is pointless: do not repeat that.', 'c:b, r>c!, L0'],
    ['The order in the code of the annotations does not matter.', '^r'],
    ['Need another one? Write it as a chain.', 'L1'],
  ], 'retry: ignore-exceptions: CallNotPermittedException\nDecorators.ofSupplier(…).withRetry(…).withCircuitBreaker(…)'),
  sc(`m price(sku) /g || p proxy /h || y %application.yml;price.failure-rate=50;price.wait=30s /v
      s this.price(sku) /b`, [
    ['A name on the method.', '-s, p>m, L0'],
    ['Values to go with it in the YAML.', 'y>p, L1'],
    ['Change without a new version.', 'y.price.wait=60s:h'],
    ['this.price(): past the proxy. No protection at all.', '+s, s>m!'],
    ['And without the AOP starter nothing happens either.', 'p:b'],
  ], '@CircuitBreaker(name = "price") @Retry(name = "price") Price price(String sku)\nresilience4j.circuitbreaker.instances.price.…'),
  sc(`r Retry /d || b CircuitBreaker + fallback /b || c call ✗ /b
      f last known price /h || g Retry + fallback /g || n $attempts=0`, [
    ['The fallback hangs on the breaker.', '-f,g, r>b, b>c!, n=1'],
    ['It catches the error at once …', 'b>>f'],
    ['… and hands a value outwards. For Retry: all is well!', 'f>r, r:b'],
    ['One attempt. Retry is switched off.', 'n=1:b, L0!'],
    ['Put it on the OUTERMOST.', '-r, +g, b=CircuitBreaker:g, f:d, g>b, b>c, n=3:g'],
    ['Only when all attempts have failed.', 'f:h, g>f, L1'],
  ], '@Retry @CircuitBreaker(fallbackMethod = "lastPrice")\n@Retry(fallbackMethod = "lastPrice") @CircuitBreaker'),
  sc(`b breaker: open for 3 days /b || u customers: old prices /b || m metric state=open /h || a alarm /g || l log: transitions /g`, [
    ['Works perfectly: nobody notices anything.', '-m,a,l, b>u'],
    ['Not for three days.', 'u:b'],
    ['Make it visible.', '+m, b>m, L0'],
    ['Open for more than five minutes: ring.', 'm>>a'],
    ['And write down each change.', '+l, b>l'],
    ['A fallback without an alarm hides illnesses.', '^a'],
  ], 'resilience4j_circuitbreaker_state{name="price",state="open"} 1'),
  sc(`c callers: 1000 per s /v || p price: can stand 1200 /h || n $arriving=1000`, [
    ['Black Friday. It gets a bit slower.', 'c>p, p:h'],
    ['Time limits strike. Everybody tries again.', 'c>p!, n=2000:b'],
    ['And again.', 'n=3000:b, p:b'],
    ['Healthy again, but it cannot get up: too many are waiting.', 'c>p!, c>p!'],
    ['Breaker: silence. It recovers.', 'n=0:h, p:g, L0'],
    ['And at most 10 percent of the traffic may be repetitions.', 'n=1100:g, L1'],
  ], 'circuit breaker + jitter\nretry budget'),
  qa('Which medicine?', [['always first', 'time limit', 'In the HTTP client.'], ['stumbles', '3 attempts', 'Backoff, chance, harmless.'], ['gone', 'breaker', 'Suitable minimum.'], ['eats threads', 'bulkhead', 'Places.'], ['substitute', 'outermost', 'With an alarm.']], 'Limit, count, stop, try, recover.'),
];

const stream = [
  sc(`s Stream: messages /h || c Contract: tests /g || k Kubernetes: ConfigMaps /v || v Vault: passwords /b
      b box Spring Cloud /d`, [
    ['Spring Cloud is no product. It is a box.', '-s,c,k,v, ^b'],
    ['Four more tools from it. Messages without knowing the broker.', '+s'],
    ['Both sides against the same example.', '+c'],
    ['A bridge to Kubernetes. Often not needed.', '+k'],
    ['Passwords that run out by themselves.', '+v'],
    ['First ask which problem you have. Then open the box.', '^b'],
  ]),
  sc(`t topic orders /h || f Function<Order Invoice> bill /g || u topic invoices /h
      j JSON → Order /d || k Invoice → JSON /d`, [
    ['Your code: a function. Nothing else.', '-t,u,j,k, ^f, L0'],
    ['Message in.', '+t, +j, t>j, j>f'],
    ['Message out.', '+k, +u, f>k, k>u'],
    ['No word about Kafka in it.', '^f'],
    ['Test: call the function.', 'L1'],
  ], '@Bean Function<Order, Invoice> bill() { return o -> new Invoice(o.id(), o.total()); }\nassertThat(bill().apply(order))…'),
  sc(`i bill-in-0 /v || d %destination;topic=orders;group=billing /h
      a <server> instance 1 /g || b <server> instance 2 /g
      x without a group: both get everything /b`, [
    ['Function name, direction, number.', '-x, ^i'],
    ['Connected in the YAML.', 'i~d, L0'],
    ['With a group: the instances share the work.', 'd>a 1, d>b 2, d>a 3'],
    ['Without: each gets everything. Two invoices!', '+x, d>a 4, d>b! 4, L1!'],
    ['And what comes while it is switched off is gone.', 'x:b'],
    ['Always give a group.', '-x, d:g'],
  ], 'spring.cloud.stream.bindings.bill-in-0: { destination: orders, group: billing }\ngroup missing → anonymous'),
  sc(`m order: −5 € /b || f bill() ✗ /h || n $attempts=0 || x gone (only logged) /b || d orders.billing.dlq /g`, [
    ['A broken order. The function throws.', '-x,d, m>f!, n=1'],
    ['Again.', 'm>f!, n=2'],
    ['And a third time.', 'm>f!, n=3:b'],
    ['Then? By default: a line in the log, and gone.', 'f>>x!'],
    ['Switch on the drawer for hopeless ones.', '-x, f>>d, L0'],
    ['And somebody has to look in there.', '^d'],
  ], 'spring.cloud.stream.kafka.bindings.bill-in-0.consumer.enable-dlq=true'),
  sc(`c controller /v || d %database;order=– /g || b StreamBridge /h || t topic /h || x crash /b`, [
    ['Not a reaction, but simply: send something now.', '-x, ^c'],
    ['Save.', 'c>d, d.order=17'],
    ['And off.', 'c>b, b>t, L0'],
    ['Crash in between?', '+x, x>b!, t:d'],
    ['The old gap again. It does not close it.', 'b:b'],
    ['Must not get lost: outbox.', '^d'],
  ], 'bridge.send("orders-out-0", new OrderPlaced(id))'),
  sc(`s Spring Cloud Stream /h || k Spring Kafka /g
      a simple functions; several brokers /h || b offsets; transactions; batches /g || p you know what happens /g`, [
    ['“Exchange the broker without changing the code!”', '-a,b,p, ^s'],
    ['Has hardly ever happened to anybody.', 's:d'],
    ['Good for many small functions.', 's:h, s>>a'],
    ['As soon as you need more: directly.', 'k>>b'],
    ['And at three in the morning you want to know what is underneath.', '^b, b>>p'],
  ]),
  sc(`o order team: stub count: 7 ✓ /g || s stock team: available: 7 ✓ /g || p production /b`, [
    ['The stub was written by the order team itself.', '-s,p, ^o'],
    ['Stock renames the field and its tests.', '+s'],
    ['Both builds green.', '^o,s'],
    ['Together: broken.', '+p, o>p!, s>p!'],
    ['Everybody has tested their own idea of it.', 'o,s:b'],
    ['ONE file for both.', 'p:d, o,s:g, o~s'],
  ]),
  sc(`y contract.yml /h || t generated test /v || c real controller /g || j stubs.jar /g || o order team /v`, [
    ['The file lies with the provider.', '-t,c,j,o, ^y'],
    ['A test comes out of it …', 'y>>t'],
    ['… which calls the real controller.', 't>>c'],
    ['Green: then the stubs are packed.', 'c>>j'],
    ['The others test against them.', 'j>>o, L0'],
    ['Patterns instead of fixed values: any number, not 7.', '^y, L1'],
  ], '@AutoConfigureStubRunner(ids = "shop:stock:+:stubs")\navailable: $(anyPositiveInt())'),
  sc(`s Spring Cloud Contract /g || p Pact /h
      a provider writes; Java everywhere || b user writes; any language; broker
      x “does the price make sense?” /b`, [
    ['Which one?', '-a,b,x'],
    ['All Java, all in one house.', 's>>a'],
    ['Many languages, many teams.', 'p>>b'],
    ['What neither can do: say whether the CONTENT is right.', '+x'],
    ['And whether it is quick enough. So a few real ones all the same.', '^x'],
  ]),
  sc(`b Spring Boot alone /g || k Spring Cloud Kubernetes /h
      p probes /g || e environment; files /g || d DNS /g || r reload at a change /h || a rights on the API /b`, [
    ['What does Boot do in Kubernetes by itself?', '-p,e,d,r,a, ^b'],
    ['Alive and ready.', '+p, b>p'],
    ['Settings. Names.', '+e,d, b>e, b>d'],
    ['The bridge: read ConfigMaps directly and notice changes.', '+r, k>r'],
    ['For that every pod needs rights on the API.', '+a, k>a!'],
    ['Mostly not worth it.', 'k:d'],
  ]),
  sc(`s Secret: Base64; the same for years /b || a application /v || v Vault /g || d <db> database /g
      u user v-stock-x7 · 1 h /h`, [
    ['The password has been the same for years, and is only wrapped.', '-v,u, a>s'],
    ['Vault: “who are you?”', 's:d, +v, a>v, L0'],
    ['It makes a NEW database user …', 'v>d, v>>u'],
    ['… just for you, for one hour.', 'u>a, a>d'],
    ['Stolen? Worthless in an hour.', '^u'],
    ['And one sees which instance it was.', '^u'],
  ], 'spring.config.import=vault://'),
  sc(`l lease: 1 h + 1 h + 1 h … /g || m max_ttl: 24 h /b || p pool: old connections /h
      e password authentication failed /b || r restart or refresh the pool /g`, [
    ['A lease can be extended.', '-m,e,r, ^l'],
    ['Spring does that on the side.', 'l:g'],
    ['Until the maximum. Then the user is deleted.', '+m, l>m!'],
    ['The pool does not know.', 'p:b'],
    ['After exactly 24 hours, at night:', 'p>>e!, L0!'],
    ['Before that: fetch new ones and renew the pool.', '-e, +r, r>p, p:g'],
  ], 'FATAL: password authentication failed for user "v-stock-x7…"'),
  sc(`b Boot 4.0 /g || g gateway 3.1 (from a blog) /b || n NoSuchMethodError /b || t BOM: Spring Cloud 2025.1 /g || x gateway without a version /g`, [
    ['A version from a blog.', '-n,t,x, b~g'],
    ['Compiles. Starts. Bang.', 'g>>n!, L0!'],
    ['They are only tested TOGETHER.', '^b,g'],
    ['The train fits exactly one Boot.', '-g,n, +t, b~t, L1'],
    ['Then no numbers at all any more.', 't>>x'],
    ['start.spring.io does it right.', '^t'],
  ], 'java.lang.NoSuchMethodError\n<artifactId>spring-cloud-dependencies</artifactId> <type>pom</type> <scope>import</scope>'),
  qa('What to remember.', [['Stream', 'function + binding', 'With a group and DLQ.'], ['StreamBridge', 'no outbox', 'Gap stays.'], ['Contract', 'one file, two tests', 'Patterns.'], ['Vault', 'short lived', 'Know max_ttl.'], ['versions', 'the train', 'No single numbers.']], 'First ask: what does the platform already do?'),
];

export default {
  'api-gateway': lesson([Qn, 'Tasks', 'Route', 'Two variants', 'YAML and Java', 'Order of filters', 'Tokens', 'Forwarded headers', 'Failures', 'Rate limits', 'Case', 'Need it?', R], gateway),
  'discovery-config': lesson(['Two questions', 'Registry', 'Stale', 'Eureka', 'Kubernetes', 'Config Server', 'Import', 'Changed', 'RefreshScope', 'Rollout', 'ConfigMap', 'Failure', 'What do I take?', R], discovery),
  'client-load-balancing': lesson([Qn, 'Where?', '@LoadBalanced', 'Interface', 'Groups', 'Feign', 'Dead', 'Slow', 'Zones', 'Pool, time', 'Errors', 'Tests', 'gRPC, K8s', R], lb),
  'resilience4j': lesson([Qn, 'Which one?', 'Circuit breaker', 'Defaults', 'What counts?', 'Retry', 'Bulkhead', 'Rate, time', 'Order', 'With Spring', 'Fallback', 'Watching', 'Case', R], r4j),
  'spring-cloud-stream-contract': lesson([Qn, 'Function', 'Binding', 'Failure', 'StreamBridge', 'Stream or direct?', 'Contract: why?', 'Contract: how?', 'Pact?', 'Kubernetes', 'Vault', 'Lease', 'Versions', R], stream),
};
