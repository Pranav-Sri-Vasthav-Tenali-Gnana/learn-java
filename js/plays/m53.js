import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const logging = [
  sc(`c customer: paid /v || o order: missing /b || d debugger /d || m <server> machine: gone /d
      l >log:3:420`, [
    ['Paid, but no order.', '^c,o'],
    ['Debugger? It was yesterday.', 'd:b'],
    ['The machine no longer exists.', 'm:b'],
    ['All that is left: what somebody wrote down.', 'l+=02:14:07 payment accepted 4711'],
    ['And there it stands.', 'l+=02:14:09 WARN stock timeout order 4711'],
    ['If it stands there. You decide that when writing.', '^l'],
  ]),
  sc(`c your code /v || s SLF4J: interface /g || l Logback /h || k Log4j2 /h || x two at once /b`, [
    ['You only ever speak to the interface.', '-k,x, c>s, L0'],
    ['Which one really writes? What lies on the classpath.', 's>l'],
    ['Another one? Another jar. Not one line of code.', '+k, l:d, s>k'],
    ['Both at once: a warning, and chance decides.', '+x, l:h, s>x!, L1!'],
    ['Old libraries speak otherwise: a bridge leads them there too.', 'x:d, k:d, ^s'],
  ], 'private static final Logger log = LoggerFactory.getLogger(OrderService.class);\nSLF4J(W): Class path contains multiple SLF4J providers.'),
  sc(`e ERROR /b || w WARN /h || i INFO /g || d DEBUG /v || t TRACE /d
      e1 a person has to act || w1 strange; coped || i1 something of the business || d1 for searching
      g gate: INFO /h`, [
    ['A level is a promise.', '-e1,w1,i1,d1,g, ^e,w,i,d,t'],
    ['ERROR: somebody must do something.', 'e>>e1'],
    ['WARN: odd, but it went on. Second attempt worked.', 'w>>w1'],
    ['INFO: order placed.', 'i>>i1'],
    ['DEBUG: only when you are looking for something.', 'd>>d1'],
    ['Set to INFO: everything below stays outside.', '+g, d,t:b, d,t:d'],
    ['400 ERRORs a day that nobody reads? Then they are none.', '^e'],
  ]),
  sc(`r ROOT: INFO /g
      s shop /v
      o shop.order /v || p shop.payment /v
      c shop.order.OrderService /h`, [
    ['The names form a tree, by the dots.', 'r~s, s~o, s~p, o~c'],
    ['OrderService has no level of its own. Ask above.', 'c>o, o>s, s>r'],
    ['INFO. That applies.', 'r>s, s>o, o>c, c:g'],
    ['Now only shop.order to DEBUG.', 'o=shop.order: DEBUG:h, L0'],
    ['Everything below it gets louder. Payment does not.', 'o>c, c:h, p:g'],
    ['Even while it is running.', 'L1'],
  ], 'logging.level.shop.order=DEBUG\nPOST /actuator/loggers/shop.order  {"configuredLevel":"DEBUG"}'),
  sc(`a "basket " + basket /b || t text is built /b || l level: DEBUG off /d
      b "basket {}", basket /g || x basket.expensive() /h || s () -> supplier /g`, [
    ['With plus: the text is built …', '-b,x,s, a>t, L0'],
    ['… and thrown away. A million times.', 't>l!'],
    ['With {}: first the level is asked.', '+b, b>l, b:g, L1'],
    ['Off: no text at all.', 't:d'],
    ['But a method call in the brackets runs ALL THE SAME.', '+x, x:b, L2!'],
    ['Then as a lambda.', 'x:d, +s, s:g, L3'],
  ], 'log.debug("basket " + basket);\nlog.debug("basket {}", basket);\nlog.debug("basket {}", basket.expensiveSummary());\nlog.atDebug().addArgument(() -> basket.expensiveSummary()).log("basket {}");'),
  sc(`t Order 4711 of ana paid after 38 ms /b
      q all over 1 s? regex … /b
      j %event;message=order paid;orderId=4711;user=ana;ms=38 /g || s ms > 1000 /g`, [
    ['Nice to read.', '-q,j,s, ^t'],
    ['And how do you find all that took longer than a second?', '+q, t>q!'],
    ['Fields instead of prose.', '-q, +j, t>j, L0'],
    ['The text is always the same. So one can count it.', 'j.message=order paid:h'],
    ['Now a question to the field is enough.', '+s, s>j, j.ms=38:h'],
    ['In Boot one line.', 'L1'],
  ], 'log.atInfo().addKeyValue("orderId", 4711).addKeyValue("ms", 38).log("order paid");\nlogging.structured.format.console=ecs'),
  sc(`f filter /h || m %MDC (per thread);traceId= /g || c your code /v
      l >log:4:380 || p pool: next request /b`, [
    ['100 requests at once. Which lines belong together?', '-p, l+=order loaded, l+=stock checked, l+=order loaded'],
    ['At the entrance: put a number in.', 'f>m, m.traceId=8f3a'],
    ['Each line gets it, without you doing anything.', 'c>m, l+=[8f3a] payment accepted, L0'],
    ['At the end: clear up.', 'f>m, m.traceId=–, L1'],
    ['Forgotten? The next one on this thread gets the wrong number.', '+p, m.traceId=8f3a:b, p>m!'],
  ], '%d %-5level [%X{traceId}] %logger{20} - %msg%n\ntry { MDC.put("traceId", id); chain.doFilter(rq, rs); } finally { MDC.remove("traceId"); }'),
  sc(`r request /v || l log /h || a search index /v || b backup /v || d developer × 40 /v
      p password=s3cret /b || k card 4111 … /b || m id 4711 /g`, [
    ['A line goes on a journey.', '-p,k,m, r>l, l>a, l>b, a>d'],
    ['For months. Many read it.', '^a,b,d'],
    ['The whole request in it? Then this too.', '+p,k, r>p, p>l!, a,b,d:b'],
    ['Never: passwords, tokens, cards. And with persons there is the law.', 'p,k:d'],
    ['The number is enough.', '+m, m>l, a,b,d:g'],
    ['Records print everything in toString. Attention!', 'L0'],
  ], 'record Login(String user, String password) { @Override public String toString() { return user; } }'),
  sc(`r repository: log + throw /b || s service: log + throw /b || c controller: log /b
      l >log:4:340 || h handler: log ONCE /g`, [
    ['Something fails.', '-h, l+=ERROR connection refused'],
    ['Logged and thrown on.', 'r>s!, l+=ERROR connection refused'],
    ['Again.', 's>c!, l+=ERROR connection refused'],
    ['One failure, three stack traces. Alarm: three errors!', 'l:b'],
    ['Pass on, with more context.', 'r=repository: wrap; throw:v, s=service: throw:v, c=controller: throw:v'],
    ['And log where it is dealt with. Exception as the LAST argument.', '+h, c>h, l:g, L0'],
  ], 'log.error("order {} failed", id, e);'),
  sc(`t1 thread 1 /v || t2 thread 2 /v || t3 thread 3 /v || k lock /b || d stdout: slow /b
      q queue: 256 /g || w one writer /g || x full? wait or drop /h`, [
    ['Normally microseconds.', '-q,w,x, k:g, d:g, t1>k, k>d'],
    ['The target is slow: everybody queues up.', 'k:b, d:b, t1>k!, t2>k!, t3>k!'],
    ['Put a queue in between.', '-k, +q,w, t1>q, t2>q, t3>q, L0'],
    ['One writes.', 'q>w, w>d'],
    ['Queue full? Then you have to choose.', '+x, q>x'],
    ['By default INFO is thrown away from 80 percent on.', '^x, L1'],
  ], '<appender class="ch.qos.logback.classic.AsyncAppender">\n<neverBlock>true</neverBlock> <discardingThreshold>0</discardingThreshold>'),
  sc(`c container: stdout /v || f file in the container /b || a agent on the machine /h
      s store: Loki or Elasticsearch /g || q search /g`, [
    ['Into a file? With the container it is gone.', '-a,s,q, c>f, f:b'],
    ['Simply out.', 'f:d, ^c'],
    ['An agent collects.', 'c>>a'],
    ['Off to one place.', 'a>>s'],
    ['Search across all of them.', 's>>q'],
    ['Loki: only a few labels, otherwise it gets expensive. The number belongs in the line.', '^s, L0'],
  ], '{app="shop", level="error"} |= "4711"'),
  sc(`p <cpu> 200 threads: 180 BLOCKED /b || a OutputStreamAppender /b || d DEBUG on: 40 MB per s /b || o stdout: reader hangs /b
      q async; may drop /g || i back to INFO /g`, [
    ['Friday evening. Everything hangs. CPU: nothing to do.', '-a,d,o,q,i, ^p'],
    ['Thread dump: all stand at the same place.', '+a, p>a!'],
    ['Somebody had switched on DEBUG.', '+d, d>a!'],
    ['And the one who reads the output could not keep up.', '+o, a>o!'],
    ['The log brought down the shop.', '^p,a,d,o'],
    ['Level back. And a queue that would rather lose a line than a customer.', '+q,i, d:d, p=200 threads: free:g, a,o:g'],
  ]),
  qa('What to remember.', [['level', 'ERROR = somebody acts', 'Nothing else.'], ['text', 'constant + fields', 'Countable.'], ['belongs together', 'MDC: traceId', 'Clear up.'], ['exception', 'once; last', 'Where it is handled.'], ['where to', 'stdout', 'JSON.']], 'Event = time + level + logger + traceId + message + fields.'),
];

const metrics = [
  sc(`s support: “the shop is slow” /v
      a since when? /h || b for whom? /h || c everything or only paying? /h
      l log: single ones || m metric: the crowd /g`, [
    ['Is that true?', '-a,b,c,l,m, ^s'],
    ['Since when?', '+a'],
    ['For one or for all?', '+b'],
    ['Everywhere?', '+c'],
    ['The log tells about single ones.', '+l'],
    ['For the crowd you need numbers over time.', '+m, m>a, m>b, m>c, a,b,c:g'],
  ]),
  sc(`c $counter: orders=0 || g $gauge: open connections=3 || t %timer;count=0;sum=0 ms;max=0 ms /g || s %summary;count=0;bytes=0 /v`, [
    ['A counter only goes up.', 'c=1, c=2, c=3'],
    ['What matters is how FAST it rises.', 'c=250:h, L0'],
    ['A gauge goes up and down. Is read when somebody asks.', 'g=8:h, g=2'],
    ['A timer: how often and how long.', 't.count=2, t.sum=90 ms, t.max=60 ms'],
    ['A summary: the same without time, for sizes.', 's.count=2, s.bytes=8192'],
    ['Can it go down? Then gauge. Otherwise counter.', '^c,g'],
  ], 'rate(orders_total[5m])'),
  sc(`c your code /v || m Micrometer /g || p Prometheus /h || d Datadog /h || o OTLP /h
      j JVM /g || h HTTP /g || q pool /g || k Kafka /g`, [
    ['Like SLF4J, only for numbers.', '-j,h,q,k, c>m, L0'],
    ['Where to? The jar decides.', 'm>p'],
    ['Another one: the same code.', 'm>d, m>o'],
    ['And very much is already there.', '+j,h,q,k, j>m, h>m, q>m, k>m'],
    ['Look first before you build something.', '^j,h,q,k'],
  ], 'Counter.builder("orders").tag("status", "paid").register(registry).increment();'),
  sc(`p Prometheus /h || a /actuator/prometheus /g
      t0 0 s: 100 /v || t1 15 s: 130 /v || t2 30 s: 160 /v || t3 45 s: 5 /b
      s spike at 20 s: invisible /d`, [
    ['Every 15 seconds: what is your state?', '-t1,t2,t3,s, p>a, a>p 100'],
    ['Written down with the time.', '+t1, p>a, a>p 130'],
    ['And again.', '+t2, p>a, a>p 160'],
    ['What happened in between nobody sees.', '+s, s:b'],
    ['Suddenly 5? Restart. rate() notices that.', '-s, +t3, L0'],
    ['And if nobody answers: up = 0. That is a message too.', 'a:b, p>a!, L1'],
  ], 'rate(orders_total[1m])\nup{job="shop"} == 0'),
  sc(`m methods 4 || p paths 30 || s statuses 5 || b buckets 12
      n $series=7 200 || u userId: 200 000 /b || x Prometheus /g`, [
    ['Every combination is a series of its own.', '-u, n=4'],
    ['Times.', 'n=120, n=600'],
    ['7,200. Fine.', 'n=7 200:g, n>x'],
    ['Then somebody adds the user.', '+u, u>x!'],
    ['1.4 billion.', 'n=1 440 000 000:b, x:b'],
    ['Only values of which there are FEW. The id belongs in the log.', 'u:d, n=7 200:g, x:g'],
  ], '4 × 30 × 5 × 12'),
  sc(`a 95 × 48 ms~560 /g || b 5 × 400 ms~60 /b
      m $average=65.6 ms || p $p50=48 ms || q $p99=400 ms`, [
    ['95 quick, five slow.', '-m,p,q'],
    ['Average: 65.6. NOBODY had that.', '+m, m=65.6 ms:b'],
    ['Half are below 48.', '+p, p=48 ms:g'],
    ['And the slowest: 400.', '+q, q=400 ms:b'],
    ['Two numbers, and you see both.', '^p,q'],
    ['Never look only at the average.', 'm:d'],
  ]),
  sc(`a %A: 9500 requests;under 100=9000;under 1000=500 /g || b %B: 100 requests;under 100=10;under 1000=90 /h
      x (50 + 750) ÷ 2 = 400 ms /b || s %added;under 100=9010;under 1000=590 /g || p $p50=60 ms`, [
    ['A is quick, B slow, but B has hardly any traffic.', '-x,s,p, ^a,b'],
    ['The mean of the two medians: 400?', '+x, a>x, b>x!'],
    ['Nonsense. Nearly everybody was quick.', 'x:b'],
    ['Buckets may be added.', '-x, +s, a>s, b>s'],
    ['From that the median: 60.', '+p, s>p, p=60 ms:g, L0'],
    ['That is why histogram, not finished percentiles.', '^s, L1'],
  ], 'histogram_quantile(0.5, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))\nmanagement.metrics.distribution.percentiles-histogram.http.server.requests=true'),
  sc(`t traffic /g || e errors /b || l latency /h || s saturation /v
      r RED: for services /g || u USE: for CPU; pools; disks /h`, [
    ['Four things on the first page.', '-e,l,s,r,u, ^t'],
    ['How many come? How many fail?', '+e'],
    ['How long does it take?', '+l'],
    ['How full is it?', '+s'],
    ['Services: rate, errors, duration.', '+r, r~t, r~e, r~l'],
    ['Things that can be full: utilisation, queue, errors.', '+u, u~s'],
  ]),
  sc(`c CPU ✓ /g || e errors: 0 ✓ /g || l latency ✓ /g || o $orders per minute=40
      b banner covers the button /b`, [
    ['Everything green.', '-b, ^c,e,l'],
    ['And nobody can buy.', '+b, o=0:b'],
    ['No error, no exception. The button is only covered.', '^b'],
    ['ONE curve shows it.', '^o'],
    ['Count what the company lives on.', 'b:d, o=40:g, L0'],
  ], 'orders.increment();'),
  sc(`r registry /h || g gauge: weak hold /b || q queue object /g || n NaN /b || f field: strong /g || t timer created in each call /h`, [
    ['The gauge asks the queue: how full?', '-n,f,t, r>g, g>q'],
    ['But it holds it only WEAKLY.', 'g:b, L0'],
    ['Nobody else holds it: the garbage collector takes it away.', 'q:d'],
    ['The chart shows: nothing.', 'g>>n!'],
    ['Keep it in a field.', '-n, +f, f>q, q:g, g:g'],
    ['And timers: create once, not in each call.', '+t, t:d'],
  ], 'registry.gauge("queue.size", new ArrayDeque<>(), Queue::size);'),
  sc(`h heap: 3 GB /b || t 2.1 million ImmutableTag /b || u uri=/partner/orders/8f3a… /b || n $series=2 100 000
      v uri=/partner/orders/{id} /g || m MeterFilter: at most 100 /g`, [
    ['Dies every four days. Heap dump.', '-t,u,n,v,m, ^h'],
    ['Two million labels?', '+t, h>t'],
    ['The whole address as a tag, with the number inside.', '+u, u>t!, L0!'],
    ['For each order a new series. For ever.', '+n, n=2 100 000:b'],
    ['The pattern instead of the address.', '-u,t, +v, n=12:g, h=heap: 400 MB:g, L1'],
    ['And a safety limit.', '+m'],
  ], 'restClient.get().uri("/partner/orders/" + id)\nrestClient.get().uri("/partner/orders/{id}", id)'),
  sc(`a application /v || p Prometheus fetches /h || c OTel Collector /g || x store /v || b short-lived job /b`, [
    ['Fetch: Prometheus comes and asks.', '-c,x,b, p>a, a>p'],
    ['Send: the application pushes.', '+c, p:d, a>c, L0'],
    ['The collector distributes: numbers, traces, logs.', '+x, c>x'],
    ['A job that lives for 3 seconds nobody can visit in time.', '+b, p:h, p>b!'],
    ['So it has to send.', 'b>c, b:g'],
  ], 'management.otlp.metrics.export.url=http://collector:4318/v1/metrics'),
  qa('What to remember.', [['can it go down?', 'gauge', 'Otherwise counter.'], ['tags', 'few known values', 'No ids.'], ['duration', 'histogram', 'p50 and p99.'], ['first page', 'RED', 'Per endpoint.'], ['and', 'orders per minute', 'The most important one.']], 'Buckets may be added. Percentiles may not.'),
];

const tracing = [
  sc(`g gateway /v || s shop /v || k stock /v || p payment /v || c card /v
      t $total=500 ms || x “not us” × 5 /b`, [
    ['One request through five hands.', '-x, g>s, s>k, s>p, p>c'],
    ['500 ms. Where?', 't=500 ms:b'],
    ['Each team looks at its own numbers.', '+x, ^g,s,k,p,c'],
    ['Nobody sees the whole.', 'x:b'],
    ['One needs a note that travels along.', '-x, g>s 8f3a, s>k 8f3a, s>p 8f3a, p>c 8f3a, g,s,k,p,c:g'],
  ]),
  sc(`a POST /orders 500 ms~700 /v
      b stock 80 ms~120 /g || c payment 350 ms~480 /h
      _~120 || d card 320 ms~440 /b`, [
    ['A span: one piece of work, with beginning and end.', '-b,c,d, ^a'],
    ['A child of it.', '+b, a>b'],
    ['Another one.', '+c, a>c'],
    ['And its child.', '+d, c>d'],
    ['All together: a trace. A tree.', '^a,b,c,d'],
    ['Each knows its number and its parent.', 'L0'],
  ], 'trace 4bf92f…  span 00f067…  parent a3ce92…'),
  sc(`a POST /orders 500~700 /v
      b1 SELECT~70 /b || b2 SELECT~70 /b || b3 SELECT~70 /b || b4 SELECT~70 /b || c payment~300 /h
      s own time: 60 ms /g || p both could run at once /g`, [
    ['What did 500 do itself?', '-b1,b2,b3,b4,c,s,p, ^a'],
    ['A staircase of small equal ones: N+1.', '+b1, +b2, +b3, +b4, ^b1,b2,b3,b4'],
    ['Then a long one.', '+c'],
    ['What the children do not explain: own time.', '+s, a>s'],
    ['Does payment need the SELECTs? No? Then side by side.', '+p, c:g'],
    ['With one look you know where it is worth it.', '^b1,c'],
  ]),
  sc(`a shop: span a3ce /v || h 00-4bf92f…-a3ce…-01 /h || b payment: span 77c1 /g
      r new RestClient() by hand /b || n new trace /b`, [
    ['How does payment know what it belongs to?', '-h,r,n, ^b'],
    ['The caller puts a line in the header.', '+h, a>h, L0'],
    ['Version, trace, your span, recorded yes or no.', '^h'],
    ['Payment reads it: ah, my parent is a3ce.', 'h>b, a~b'],
    ['Client built by hand? Then the line is missing.', '+r, r>b!'],
    ['A new tree begins. Take the builder from Spring.', '+n, b>n!, a/b, L1'],
  ], 'traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-a3ce929d0e0e4736-01\nRestClient client(RestClient.Builder builder) { return builder.build(); }'),
  sc(`c your code /v || o OpenTelemetry /g || l Collector /h
      j Jaeger /v || t Tempo /v || z something paid /v
      a agent: without changing code /h`, [
    ['One standard for everybody.', '-a, c>o'],
    ['By OTLP to the collector.', 'o>l'],
    ['And from there to wherever you want.', 'l>j, l>t, l>z'],
    ['Change the provider? The code stays.', 'j:d, t:d, ^c'],
    ['With Boot: a starter. Or an agent that hooks itself in.', '+a, a>c, L0'],
    ['Not both, otherwise everything appears twice.', 'a:h'],
  ], 'spring-boot-starter-opentelemetry      -javaagent:opentelemetry-javaagent.jar'),
  sc(`o Observation: price /g || t timer /g || s span /g || l log /v
      a @Observed /v || k low: region /g || h high: orderId /h`, [
    ['Timer AND span at each place? Tiresome.', '-t,s,l,a,k,h, ^o'],
    ['Describe the event once.', 'o>>t, L0'],
    ['A number and a piece in the tree.', 'o>>s'],
    ['Few values: go into both.', '+k, k>t, k>s'],
    ['Many values: only into the trace.', '+h, h>s, h>t!'],
    ['Or as an annotation.', '+a, a>o, L1'],
  ], 'Observation.createNotStarted("price", registry).lowCardinalityKeyValue("region", "eu").observe(() -> calculate());\n@Observed(name = "price")'),
  sc(`a http-1: span a3ce /g || b task-1: – /b || n new trace /b
      w wrap: take along /g || k Kafka: headers /h`, [
    ['The current span hangs on the thread.', '-n,w,k, ^a'],
    ['Work goes to another one.', 'a>b'],
    ['It knows nothing.', 'b>>n!'],
    ['Pack up the context as well.', '-n, +w, a>w, w>b, b=task-1: span a3ce:g, L0'],
    ['With messages it travels in the headers.', '+k, L1'],
  ], 'new ContextPropagatingTaskDecorator()\nspring.kafka.template.observation-enabled=true   spring.kafka.listener.observation-enabled=true'),
  sc(`t1 ✓ 40 ms /v || t2 ✓ 38 ms /v || t3 ✗ error /b || t4 ✓ 45 ms /v || t5 4 s /b || t6 ✓ 41 ms /v
      h head: 10 % by chance /h || l tail: collector waits; then decides /g || k kept /g`, [
    ['Keeping everything: billions of spans a day.', '-h,l,k, ^t1,t2,t3,t4,t5,t6'],
    ['Decide at the beginning, by chance.', '+h, +k, t2>k, t1,t3,t4,t5,t6:d, L0'],
    ['The interesting one is probably missing.', '^t3, t3:b'],
    ['Decide at the END: everything is known then.', '-h, +l, t3>l, t5>l, l>k, t5:b, t2:d'],
    ['Errors, slow ones, and a few normal ones.', 't4>l, k=kept 3 + 4 + 5:g'],
    ['The collector needs memory for it.', '^l'],
  ], 'management.tracing.sampling.probability=0.1'),
  sc(`m metric: p99 rises /h || x exemplar: 8f3a /g || t trace 8f3a /g || l log lines [8f3a] /g || c cause /b`, [
    ['The curve goes up.', '-x,t,l,c, ^m'],
    ['On the curve hangs an example.', 'm>>x'],
    ['Click: this request.', 'x>>t'],
    ['Where did it take long? Click: its lines.', 't>>l'],
    ['There it says why.', 'l>>c'],
    ['From “it is slow” to the cause in a minute.', '^m,x,t,l,c'],
  ]),
  sc(`f HTTP · SQL · Kafka: come by themselves /g
      a calculate price /g || b check fraud /g || x every getter /b
      n name: price.calculate /g || y price 4711 /b || q attribute: order.id /h`, [
    ['The edges are already there.', '-a,b,x,n,y,q, ^f'],
    ['Steps of the business that take time.', '+a,b'],
    ['Every small method? Then you see nothing any more.', '+x, x:b'],
    ['Name without the number …', 'x:d, +n, +y, y:b'],
    ['… the number as an attribute.', 'y:d, +q, L0'],
    ['And mark it when it failed.', 'L1'],
  ], 'span.setAttribute("order.id", id);\nspan.recordException(e); span.setStatus(ERROR);'),
  sc(`a POST /orders 1100 ms~640 /v
      b client: to payment 950 ms~560 /b
      _~420 || c server: payment 150 ms~100 /g
      g gap: 800 ms /b || p connection pool: 5; 60 waiting /b`, [
    ['A slow order.', '-b,c,g,p, ^a'],
    ['The shop says: payment took 950.', '+b'],
    ['Payment says: 150. Its dashboard is green.', '+c'],
    ['Both are right. In between lie 800 ms.', '+g, g:b'],
    ['The request was still standing in the shop: no free connection!', '+p, p>g'],
    ['Pool larger, gap gone.', 'p=connection pool: 50:g, g=gap: 3 ms:g, b=client: to payment 155 ms:g'],
  ]),
  sc(`s span: 1 µs /g || l SQL in a loop × 5000 /b || c collector down /b
      m metric: how many? /h || o log: what exactly? /h || t trace: where? /g`, [
    ['One span costs hardly anything.', '-l,c,m,o,t, ^s'],
    ['5,000 in one request: that adds up.', '+l, l>s!'],
    ['Collector gone? Spans are thrown away, the shop goes on.', '+c, c:d'],
    ['It does not replace the others.', '+m,o,t'],
    ['How many, where, what exactly: three questions, three tools.', '^m,t,o'],
  ]),
  qa('What to remember.', [['between services', 'traceparent', 'Builders from Spring.'], ['between threads', 'take the context along', 'Decorator.'], ['messages', 'headers', 'Switch it on.'], ['keep', 'errors + slow ones', 'Tail.'], ['own spans', 'few; business', 'Number as an attribute.']], 'Put in → header → take out → child.'),
];

const slos = [
  sc(`a 300 alarms /b || p on call /v || m muted /d || c checkout broken for 2 h /b`, [
    ['CPU 80 percent. Ring.', '-m,c, a>p!'],
    ['A single 500. Ring. Heap at 90. Ring.', 'a>p!, a>p!, p:b'],
    ['Nearly always: nothing.', '^a'],
    ['So it gets muted.', '+m, p>m'],
    ['And then the checkout breaks. Nobody hears it.', '+c, c>m!'],
    ['How good must it be, so that ringing makes sense?', 'c:d, a=? alarms:h, m:d, p:v'],
  ]),
  sc(`i %SLI: measured;good=99 940;all=100 000;=99.94 % /g || o SLO: 99.9 % in 30 days /h || a SLA: 99.5 %; otherwise money back /b`, [
    ['The measurement: good ones by all.', '-o,a, ^i'],
    ['The goal, for yourselves.', '+o, i>o'],
    ['The contract with the customer.', '+a, o>a'],
    ['The goal is stricter than the contract.', '^o,a'],
    ['So you notice before it costs money.', 'o:g'],
  ]),
  sc(`u user /v || b buy /g || s search /g || c CPU 95 % /d
      x availability: not 5xx /g || y speed: under 300 ms /g || f 404; wrong input: do not count /d`, [
    ['No user notices the CPU.', '-x,y,f, ^c, c:d'],
    ['They notice this.', 'u>b, u>s'],
    ['Does it work?', '+x, b>x'],
    ['Is it quick enough?', '+y, b>y, L0'],
    ['Their own mistakes do not count.', '+f'],
    ['Measure as close to the user as possible: at the entrance.', '^u'],
  ], 'good = requests with status < 500 and duration < 300 ms'),
  sc(`a 99 %~640 /b || a1 432 min
      b 99.9 %~64 /h || b1 43 min
      c 99.99 %~20 /g || c1 4.3 min
      p five services in a row: 99.5 % /b`, [
    ['How much failure in 30 days? 99 percent: seven hours.', '-b,b1,c,c1,p, ^a,a1'],
    ['One nine more: 43 minutes.', '+b,b1'],
    ['One more: 4.3. Nobody has opened the laptop by then.', '+c,c1'],
    ['Each nine costs about ten times as much.', '^c'],
    ['And in a row they multiply.', '+p, L0'],
  ], '0.999⁵ = 0.995'),
  sc(`t $requests=12 million || b $budget=12 000 || u used: 7 200~360 /h || r left: 4 800~240 /g
      a release; experiments /g || s stop: only stability /b`, [
    ['99.9 percent: 0.1 percent MAY fail.', '-u,r,a,s, ^t'],
    ['12,000 errors. A budget.', '^b'],
    ['60 percent used up.', '+u,r'],
    ['Something left: be bold, deliver.', '+a, r>a'],
    ['Nothing left? First make it stable.', 'u=used: 12 000:b, u*600, -r, +s, a:d, u>s'],
    ['No argument any more between “new” and “safe”: the number decides.', '^b'],
  ]),
  sc(`e $error rate=0.1 % || b $burn rate=1 || l budget lasts~600 /g || d $days=30`, [
    ['Exactly as much as allowed: 1. Lasts for 30 days.', '^b'],
    ['0.6 percent: six times as fast.', 'e=0.6 %, b=6:h, l*100, l:h, d=5:h, L0'],
    ['1.44 percent: 14.4.', 'e=1.44 %, b=14.4:b, l*42, l:b, d=2:b'],
    ['Then two percent of the month is gone in one hour.', '^b'],
    ['That is a reason to wake somebody.', '^d'],
  ], 'burn rate = error rate ÷ (1 − SLO)'),
  sc(`t1 ok~120 /g || t2 error 20 min~160 /b || t3 ok again~320 /g
      l long window 1 h: still red~420 /b || s short window 5 min: red~180 /b
      a alarm = both /h`, [
    ['Twenty minutes of errors, then good again.', '-l,s,a, ^t1,t2,t3'],
    ['The long window: sure that it matters. But stays red for an hour.', '+l'],
    ['The short one: notices at once that it is over.', '+s'],
    ['Both together.', '+a, l>a, s>a, L0'],
    ['Over: the short one turns green, the alarm goes out.', 's:g, a:g'],
    ['Quick and severe: call. Slow: a ticket.', 'L1'],
  ], 'burn 1h > 14.4 and burn 5m > 14.4 → page\nburn 6h > 6 and burn 30m > 6      burn 3d > 1 → ticket'),
  sc(`e expression true? /h || i inactive /d || p pending /h || f firing /b
      n no data at all /b || a absent() /g`, [
    ['The rule is looked at every 30 seconds.', '-n,a, e>i, i:g'],
    ['True! But first only waiting.', 'e>p, i:d, L0'],
    ['Gone for a moment: from the front.', 'p:d, i:g, e>i'],
    ['True for five minutes without a break: ring.', 'i:d, p:h, p>f, f:b'],
    ['And if there are no numbers any more?', '+n, f:d, n>e!'],
    ['Then it is NOT true. Silence! That needs a rule of its own.', '+a, a>n, L1'],
  ], 'for: 5m\nabsent(up{job="shop"})'),
  sc(`c CPU 90 % /h || p pool full /h || o orders fail /b
      q1 does a user notice it? /v || q2 can somebody do something NOW? /v || w wake /b || t ticket or chart /g`, [
    ['For each alarm two questions.', '-w,t, ^q1,q2'],
    ['CPU 90 percent? Perhaps simply well used.', 'c>q1!, c>>t'],
    ['Orders fail: yes. And yes.', 'o>q1, o>q2, q2>>w'],
    ['Pool full: a cause. Goes on the dashboard.', 'p>t'],
    ['A symptom covers a hundred causes. Also those nobody thought of.', '^o'],
    ['And each alarm has a page: what do I do?', '^w, L0'],
  ], 'annotations: { runbook_url: https://wiki/runbooks/checkout }'),
  sc(`d database: down /b
      a shop /b || b stock /b || c payment /b || e … 60 /b
      m Alertmanager /h || p ONE message /g || s silence: maintenance until 14:00 /v`, [
    ['The database falls over.', '-m,p,s, ^d'],
    ['60 services complain.', 'd>a!, d>b!, d>c!, d>e!'],
    ['Put together what belongs together.', '+m, a>m, b>m, c>m, e>m'],
    ['The database is reported? Then the others are silent.', 'a,b,c,e:d, m>>p, L0'],
    ['Planned work: muted, with an END.', '+s, s>m'],
  ], 'group_by: [cluster]   inhibit_rules: database down → mute latency'),
  sc(`a $alarms per week=312 || o acted on: 32 /g || n nothing done: 280 /b || p 3 people want to leave /b
      q print out; ask for each one /h || s 3 SLOs /g`, [
    ['312 calls in a week.', '-o,n,p,q,s, ^a'],
    ['280 times: closed without anything.', '+n, +o'],
    ['Three people do not want to any more.', '+p'],
    ['When did this one last lead to something?', '+q, q>n'],
    ['Two thirds: deleted. Causes: onto the dashboard.', 'n:d, a=90:h'],
    ['Three SLOs with two windows.', '+s, a=9:g, p:g'],
  ]),
  sc(`o 50 orders a day /h || e 1 error = 2 % /b || l longer period /g || s artificial requests /g || t several together /g
      f batch: finished by 6:00? /v`, [
    ['50 orders a day. One goes wrong.', '-l,s,t,f, o>e, L0'],
    ['Budget gone for months. Because of one.', 'e:b'],
    ['Look over a longer time. Or ask artificially every minute.', '+l,s'],
    ['Or look at several small ones together.', '+t'],
    ['Batch jobs need another question: finished in time?', '+f'],
  ], '99.9 % of 1500 orders a month = 1.5 errors'),
  qa('What to remember.', [['SLI', 'good ÷ all', 'Close to the user.'], ['SLO', 'three per service', 'Stricter than the contract.'], ['99.9 %', '43 min a month', 'A budget.'], ['wake', 'burn 14.4', 'Two windows.'], ['causes', 'dashboard', 'Not by phone.']], 'Measure → goal → budget → burn rate → ring.'),
];

export default {
  'logging': lesson([Qn, 'Façade', 'Levels', 'Hierarchy', 'Placeholders', 'Structured', 'MDC', 'Secrets', 'Exceptions', 'Asynchronous', 'Where to', 'Case', R], logging),
  'metrics-micrometer': lesson([Qn, 'Types', 'Micrometer', 'Pull', 'Cardinality', 'Average', 'Histogram', 'Golden signals', 'Business', 'Gauge trap', 'Case', 'Prometheus or OTLP', R], metrics),
  'tracing-otel': lesson([Qn, 'Trace, span', 'Waterfall', 'traceparent', 'OpenTelemetry', 'Observation', 'Lost context', 'Sampling', 'Connecting', 'Good spans', 'Case', 'Cost', R], tracing),
  'slos-alerting': lesson([Qn, 'SLI, SLO, SLA', 'What to measure', 'Nines', 'Error budget', 'Burn rate', 'Two windows', 'Alert rules', 'Symptom', 'Alertmanager', 'Case', 'Limits', R], slos),
};
