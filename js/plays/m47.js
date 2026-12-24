import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', Q = 'Questions';

const streams = [
  sc(`d database: 50 000 per s /g || b in between: 0 /h || c report: 5 000 per s /v
      m memory /g`, [
    ['The database is ten times as fast as the report.', 'd>b, d>b, b>c'],
    ['What happens to the rest?', 'b=in between: 45 000:h'],
    ['It piles up.', 'd>b, d>b, b=in between: 450 000:b'],
    ['Memory full. End.', 'b>m!, m=OutOfMemory:b'],
    ['Somebody has to say: slower, please.', 'b=in between: 10:g, m=memory:g, c>d! only 10'],
    ['The one who is slower decides. That is backpressure.', '^c'],
  ]),
  sc(`i Iterator: pull /v || a next() /v || w thread waits /b
      o Observer: push /h || e event event event /h || f flood /b
      r Reactive Streams /g || n request(10) /g || g at most 10 /g`, [
    ['Fetch: “the next one, please”.', '-o,e,f,r,n,g, i>a'],
    ['Nothing there yet? The thread stands.', 'a>>w'],
    ['Get sent: it comes when it comes.', '+o,e, o>e'],
    ['Too much? Then you drown.', 'e>>f!'],
    ['Both: I order an amount …', '+r,n, r>n'],
    ['… and it is sent, when it is there. Nobody waits, nobody drowns.', 'n>>g'],
  ]),
  sc(`p Publisher /g || c Subscription /h || s Subscriber /v
      x Processor: both /d`, [
    ['Four interfaces. “I would like to subscribe.”', '-c,x, s>p subscribe'],
    ['Here is your contract.', 'p>>c, c>s onSubscribe'],
    ['With it you order.', 's>c request(2)'],
    ['Two come.', 'p>s onNext, p>s onNext'],
    ['That was all.', 'p>s onComplete, L0'],
    ['Or you cancel. And a Processor is both at once.', 's>c! cancel, +x'],
  ], 'Flow.Publisher  Flow.Subscriber  Flow.Subscription  Flow.Processor'),
  sc(`a onSubscribe /v || n onNext /g || m onNext /g || o … /g || c onComplete /g || e onError /b
      z onNext?? /b`, [
    ['Always the same order.', '-n,m,o,c,e,z, ^a'],
    ['Exactly once at the beginning.', 'a:g'],
    ['Then none, one or many.', '+n, +m, +o'],
    ['At the end ONE of these: finished …', '+c'],
    ['… or broken.', 'c:d, +e'],
    ['After it nothing more. Never.', '+z, z:d, L0'],
  ], 'onSubscribe onNext* (onError | onComplete)?'),
  sc(`s subscriber /v || p publisher /g || n $ordered=0 || r $received=0`, [
    ['Forgot to order?', 's>p subscribe'],
    ['Nothing comes. No error either.', 's:b, L0!'],
    ['The most frequent mistake with the first one.', '^n'],
    ['One.', 's:v, s>p request(1), n=1, p>s, r=1, L1'],
    ['Processed? The next one.', 's>p request(1), n=2, p>s, r=2, L2'],
    ['Or: everything, no brake.', 's>p request(MAX), n=∞:h'],
  ], 'onSubscribe(s) { this.s = s; }   // forgotten: request\nonSubscribe(s) { s.request(1); }\nonNext(x) { work(x); s.request(1); }'),
  sc(`p my publisher /v || l for loop: all at once /b || r request → onNext → request → … /b || s StackOverflow /b
      f Flux.generate /g`, [
    ['Write one yourself? Quickly done …', '-l,r,s,f, ^p'],
    ['Loop, send everything. Ignores the order!', 'p>>l!'],
    ['So send in request().', 'l:d, p>>r'],
    ['But onNext orders again. Inside the call. And again …', 'r:b'],
    ['Stack full.', 'r>>s!'],
    ['Take a ready-made one.', '+f, r,s:d, f:g, L0'],
  ], 'Flux.generate(() -> 0, (n, sink) -> { sink.next(n); return n + 1; })'),
  sc(`c cold: film from the start /v || a Ana: 1 2 3 /v || b Ben (later): 1 2 3 /v
      h hot: live /h || x Ana: 1 2 3 4 /h || y Ben (later): 3 4 /h`, [
    ['Two kinds of source.', '-a,b,x,y'],
    ['Cold: begins anew for everybody.', 'c>>a'],
    ['Ben comes later and sees everything all the same.', 'c>>b'],
    ['Two subscribers: two queries!', '^a,b'],
    ['Hot: runs, whether anybody is watching or not.', 'h>>x'],
    ['Ben missed the beginning.', 'h>>y'],
  ]),
  sc(`p SubmissionPublisher /g || b buffer Ana: 256 /v || c buffer Ben: 256 /h
      a Ana /v || d Ben: slow /h`, [
    ['The JDK brings one along.', 'L0, ^p'],
    ['submit: to everybody.', 'p>b, p>c'],
    ['Each has a buffer of their own.', 'b>a'],
    ['Ben is slow. His fills up.', 'c=buffer Ben: full:b'],
    ['submit waits. So Ana waits too!', 'p>c!, p:b'],
    ['Or offer: then something is dropped.', 'p:g, p>b, L1'],
  ], 'publisher.submit(x);     // blocks if somebody’s buffer is full\npublisher.offer(x, 10, MILLISECONDS, (sub, item) -> false);'),
  sc(`s sensor: 1000 per s /h || c consumer: 800 per s /v
      b buffer: grows /b || d drop: throw away new ones /h || l latest: only the newest /g || e error: stop /v`, [
    ['The sensor asks nobody.', '-b,d,l,e, s>c'],
    ['Buffer? Slower on average: no buffer is large enough.', '+b, s>b'],
    ['Throw new ones away.', '+d, s>d'],
    ['Only ever the newest: right for prices and positions.', '+l, s>l, l>c'],
    ['Or say honestly: this does not work.', '+e'],
    ['One of the four you have to choose.', '^b,d,l,e, L0'],
  ], 'flux.onBackpressureLatest()'),
  sc(`s source /g || f filter: even ones /h || m map: ×10 /v || u subscriber /g`, [
    ['Each stage is a subscriber above and a publisher below.', '^f,m'],
    ['An order goes up.', 'u>m 1, m>f 1, f>s 1'],
    ['1 comes. Odd: thrown away.', 's>f 1, f:b'],
    ['But below somebody is still waiting for one!', '^u'],
    ['So order another one itself.', 'f:h, f>s 1'],
    ['2 fits. 20.', 's>f 2, f>m 2, m>u 20'],
  ]),
  sc(`a request(0) /b || b onNext(null) /b || c two threads at once /b
      d waiting in onNext /b || e exception from onNext /b || f after cancel: more /b
      t TCK: test kit /g`, [
    ['What home-made ones get wrong.', '-b,c,d,e,f,t, ^a'],
    ['null is forbidden.', '+b'],
    ['Signals never at the same time.', '+c'],
    ['Never block, never throw.', '+d, +e'],
    ['And stop some time after the cancel.', '+f'],
    ['There is a test kit for it. Or do not build your own.', '+t, a,b,c,d,e,f:d'],
  ]),
  sc(`d database: 100 ms /h || r one request: 100 ms /v || t threads: 200 → 8 /g || o open: 200 → 10 000 /g`, [
    ['Reactive = faster?', '-t,o, ^r'],
    ['The database takes as long as before.', 'd>r'],
    ['One request: not one millisecond faster.', 'r:d'],
    ['But waiting costs no thread any more.', '+t'],
    ['So many more may wait at the same time.', '+o'],
    ['Few users? Then you gain nothing except more difficult code.', '^o'],
  ]),
  qa('Short and quick.', [['Stream or Publisher?', 'fetch · order', 'Later, with an amount.'], ['nothing comes?', 'request', 'Forgotten.'], ['slower for ever?', 'drop or stop', 'Buffer does not help.'], ['Flow or org.reactivestreams?', 'the same', 'FlowAdapters.']], 'The slower one sets the pace.'),
  qa('What do you take?', [['one value later', 'CompletableFuture', 'Or Mono.'], ['many, with an amount', 'Flux', 'Do not build it.'], ['live, to several', 'hot', 'Late means missed.'], ['sensor', 'latest', 'Only the newest.']], 'subscribe → onSubscribe → request(n) → at most n × onNext → end.'),
];

const operators = [
  sc(`o order 100 ms~160 /v || c customer 100 ms~160 /h || r recommendations~200 /b
      p page /g || t $time=0`, [
    ['A page needs three things.', '-c,r,p, t=100 ms'],
    ['One after another?', '+c, t=200 ms:h'],
    ['And the third sometimes does not come at all.', '+r, t=???:b'],
    ['Better: two at once …', 'c@o, t=100 ms:g'],
    ['… the third with a time limit and a substitute.', 'r:d, L0'],
    ['Put together.', 'o>>p, c>p, L1'],
  ], 'recs.timeout(ofMillis(200)).onErrorReturn(List.of())\nMono.zip(order, customer, recs).map(t -> new Page(…))'),
  sc(`s source /d || m map /d || f filter /d || u nobody /b
      r result /g`, [
    ['You write a chain. What happens?', '-r, ^s,m,f'],
    ['Nothing. It is a recipe, not a meal.', 'u:b, L0'],
    ['subscribe: now somebody is hungry.', 'u=subscriber:g, L1'],
    ['The signal goes UP.', 'u>f, f>m, m>s, s,m,f:h'],
    ['The values come down.', 's>m, m>f, f>u, s,m,f:g, u>>r'],
    ['In Spring the framework subscribes. Never you.', '^u'],
  ], 'flux.map(f).filter(g);          // nothing happens\nflux.map(f).filter(g).subscribe();'),
  sc(`j Mono.just(load()) /b || c fromCallable(() -> load()) /g || d defer(() -> …) /g
      l load() /h || s subscriber 1 /v || t subscriber 2 /v`, [
    ['When is load() called?', '-s,t, ^l'],
    ['just: now at once, while building. Even if nobody subscribes.', 'j>l!'],
    ['And everybody gets the same old value.', '+s,t, j>s, j>t'],
    ['fromCallable: only on subscribing.', 'j:d, s>c, c>l'],
    ['For each one anew.', 't>c, c>l, L0'],
    ['defer: the same for whole chains.', '^d'],
  ], 'Mono.fromCallable(() -> load(id))'),
  sc(`m map /v || p price: 999 /v || q "9.99 €" /g
      f flatMap /h || i id 7 /v || r Mono<Customer> /h || c Customer /g`, [
    ['map: value in, value out. At once.', '-f,i,r,c,q, p>m, m>>q'],
    ['But what if the function only PROMISES something?', '+f,i, i>>r'],
    ['map would give a parcel in a parcel.', 'r=Mono<Mono<Customer>>:b, L0!'],
    ['flatMap unwraps it.', 'r=Mono<Customer>:h, r>>c, L1'],
    ['Rule: does the function return a Mono? flatMap.', '^m,f'],
  ], 'Mono<Mono<Customer>> x = id.map(this::load);\nMono<Customer> c = id.flatMap(this::load);'),
  sc(`i 1 2 3 /v
      a flatMap /h || a1 2 3 1 /h || a2 all at once; as they come
      b concatMap /g || b1 1 2 3 /g || b2 one after another
      c flatMapSequential /g || c1 1 2 3 /g || c2 at once; sorted again
      d switchMap /v || d1 only 3 /v || d2 a new one cancels the old`, [
    ['For each id a call. Four ways.', '-a1,a2,b1,b2,c1,c2,d1,d2, ^i'],
    ['All off at once. The order is lost.', 'a>>a1, a1>>a2'],
    ['One after another. Slow, but in order.', 'b>>b1, b1>>b2'],
    ['Both: at once, and sorted at the end.', 'c>>c1, c1>>c2'],
    ['Search field: only the last input counts.', 'd>>d1, d1>>d2'],
    ['flatMap starts up to 256. Say how many!', '^a, L0'],
  ], 'ids.flatMap(this::load, 8)'),
  sc(`a A: 1 …… 2 /v || b B: … x … /h
      z zip /g || z1 (1 x) /g
      m merge /h || m1 1 x 2 /h
      c concat /v || c1 1 2 x /v`, [
    ['Two sources, three ways.', '-z1,m1,c1, ^a,b'],
    ['zip: wait for both, one pair.', 'a>z, b>z, z>>z1'],
    ['merge: whoever comes first.', 'a>m, b>m, m>>m1'],
    ['concat: first all of A, then B.', 'a>c, b>c, c>>c1'],
    ['Trap: if one is empty, zip is empty too.', 'b=B: (empty):b, z1=(empty):b'],
    ['So give a substitute beforehand.', 'L0, z1=(1 –):g'],
  ], 'recs.defaultIfEmpty(List.of())'),
  sc(`f findById(7) /v || e (complete; no value) /b || m map /d || g flatMap /d || c controller /h
      x 200; empty body /b || y switchIfEmpty /g || z 404 /g`, [
    ['Nothing found.', '-x,y,z, f>e'],
    ['No null, no error. Simply finished.', '^e'],
    ['Everything below is skipped.', 'm,g:b'],
    ['The client gets: 200, empty.', 'c>>x!'],
    ['Say what then.', '-x, +y, e>y, y>>z, L0'],
    ['With defer, otherwise the substitute is always calculated.', 'L1'],
  ], '.switchIfEmpty(Mono.error(new NotFound(id)))\n.switchIfEmpty(Mono.defer(() -> create(id)))'),
  sc(`a 1 /g || b 2 /g || c 3: exception /b || d 4 /d || e … 10 /d
      r onErrorResume /g || x substitute stream /g`, [
    ['The third of ten fails.', '-r,x, ^a,b'],
    ['Error signal: the stream is OVER.', '^c'],
    ['Four to ten never come.', 'd,e:b, d,e:d'],
    ['You can only go on with ANOTHER stream.', '+r, c>r, r>>x, L0'],
    ['Should only number three be missing? Then catch inside flatMap.', 'c:d, d,e:g, L1'],
  ], 'flux.onErrorResume(e -> fallback())\nflux.flatMap(x -> load(x).onErrorResume(e -> Mono.empty()))'),
  sc(`s source: cold /v || u subscriber /g || n $subscribed=0
      b backoff 100 200 400 /h || t timeout /b`, [
    ['Repeat means: subscribe again.', '-b,t, u>s, n=1'],
    ['Error. So once more from the beginning.', 's>u!, u>s, n=2'],
    ['retry(3): up to four attempts altogether.', 's>u!, u>s, n=3'],
    ['Pause in between, growing.', '+b, L0'],
    ['Mono.just(result) repeats nothing: it is already calculated.', 's:b'],
    ['timeout BEFORE retry: per attempt. After it: for everything.', '+t, L1'],
  ], '.retryWhen(Retry.backoff(3, ofMillis(100)))\n.timeout(ofSeconds(1)).retryWhen(…)'),
  sc(`v value /v || d doOnNext: log /h || w value /g
      s doOnNext(x -> repo.save(x)) /b || n nobody subscribes /b
      f flatMap(repo::save) /g`, [
    ['Look without touching.', '-s,n,f, v>d, d>w'],
    ['Logs, counters: right for that.', '^d'],
    ['Save in there?', '+s, v>s'],
    ['save returns a Mono. Nobody subscribes to it. Nothing is saved!', 's>>n!, L0!'],
    ['Real work belongs in the chain.', '-s,n, +f, v>f, f>w, L1'],
    ['doFinally: at success, error AND cancel.', '^d'],
  ], '.doOnNext(x -> repo.save(x))   // nothing happens\n.flatMap(repo::save)'),
  sc(`f 1 2 3 4 5 6 /v
      c collectList: [1 2 3 4 5 6] /b || b buffer(2): [1 2] [3 4] [5 6] /g
      r reduce: 21 /g || s scan: 1 3 6 10 15 21 /h
      g groupBy: odd · even /v || w window /v`, [
    ['Many become one, or packets.', '-c,b,r,s,g,w, ^f'],
    ['Everything into a list. Then all of it is in memory!', '+c, f>c'],
    ['Packets: good for INSERTs.', '+b, f>b'],
    ['One result at the end.', '+r, f>r'],
    ['Every intermediate one.', '+s, f>s'],
    ['Groups. Not with a million different ones.', '+g,w, f>g'],
  ]),
  sc(`m Mono: HTTP call /v || a Ana /v || b Ben /h || n $calls=0
      c cache(5 min) /g`, [
    ['Two subscribers on a cold source.', '-c, a>m, n=1'],
    ['Two calls!', 'b>m, n=2:b'],
    ['Remember it.', '+c, n=0, a>c, c>m, n=1'],
    ['Ben gets the stored one.', 'b>c, c>b, n=1:g, L0'],
    ['Errors get remembered too! Give those a short life.', 'c:b, L1'],
  ], 'mono.cache(Duration.ofMinutes(5))\nmono.cache(v -> ofMinutes(5), e -> Duration.ZERO, () -> Duration.ZERO)'),
  qa('What is wrong here?', [['repo.save(x); return ok();', 'nobody subscribes', 'then().'], ['voidMono.flatMap(v -> b)', 'b never runs', 'then(b).'], ['switchIfEmpty(create())', 'always calculated', 'defer.'], ['map(this::load)', 'Mono in a Mono', 'flatMap.']], 'Always ask: who subscribes, and what if it is empty?'),
  qa('Which operator?', [['change a value', 'map', 'At once.'], ['a call for each', 'flatMap(f, 8)', 'With a limit.'], ['nothing there', 'switchIfEmpty', 'With defer.'], ['broken', 'onErrorResume', 'Another stream.'], ['two at once', 'zip', 'Neither empty.']], 'A chain is a recipe. Only subscribe cooks.'),
];

const schedulers = [
  sc(`t main /v || a source /v || m map /v || s subscribe /v
      w delayElement /h || x map: parallel-1 /h`, [
    ['Which thread runs my map?', '-w,x, ^m'],
    ['Reactor starts none itself.', 't>s'],
    ['So whoever subscribes does everything.', 's>a, a>m'],
    ['Until an operator changes it.', '+w, a>w'],
    ['After the pause: another thread!', 'w>>x'],
    ['Print it when you are not sure.', 'L0'],
  ], '.doOnNext(x -> log.info("{}", Thread.currentThread().getName()))'),
  sc(`p <cpu> parallel: as many as cores /g || b boundedElastic: 10 × cores /h
      s single /d || i immediate /d
      c calculate /g || w wait: JDBC /h || x everything stands still /b`, [
    ['Four pools. Two matter.', '-c,w,x, ^p,b'],
    ['parallel: calculating, and timers.', '+c, c>p'],
    ['boundedElastic: may wait.', '+w, w>b'],
    ['Waiting on parallel? 8 threads: 8 waits.', 'w>p!, p:b, p>>x!'],
    ['All timers stand still too.', '^x'],
    ['Limited is boundedElastic as well: a queue behind it.', 'p:g, x:d, ^b, L0'],
  ], 'spring.threads.virtual → -Dreactor.schedulers.defaultBoundedElasticOnVirtualThreads=true'),
  sc(`s source: load() /v || m map /v || o subscribeOn(elastic) /h || u subscriber /v`, [
    ['The subscription travels UP.', 'u>o'],
    ['Here it changes the thread.', '^o, o:g'],
    ['So the source is started over there.', 'o>m, m>s, s:g'],
    ['And everything coming down stays there.', 's>m, m:g, m>u, u:g'],
    ['Where it stands in the chain does not matter.', '^o'],
    ['Two of them? The one closest to the source wins.', 'L0'],
  ], 'Mono.fromCallable(() -> jdbc.load(id)).subscribeOn(Schedulers.boundedElastic())'),
  sc(`s source /v || m map 1 /v || p publishOn(parallel) /h || n map 2 /g || u subscriber /g`, [
    ['The values travel DOWN.', 's>m'],
    ['Up to here the old thread.', '^s,m'],
    ['Here they change.', 'm>p, p:g'],
    ['From here on the new one.', 'p>n, n>u'],
    ['Here the place matters.', '^p'],
    ['Several: change several times.', 'L0'],
  ], '.map(…).publishOn(Schedulers.parallel()).map(…)'),
  sc(`i 1 … 8 /v || w one worker /b
      a worker 1 /g || b worker 2 /g || c … /g || d worker 8 /g
      t $time=8 s`, [
    ['Eight blocking calls, one second each.', '-a,b,c,d, i>w'],
    ['publishOn(parallel): ONE worker, in order. 8 seconds.', 't=8 s:b'],
    ['Each needs a start of its own.', 'w:d, +a,b,c,d'],
    ['Then really at the same time.', 'i>a, i>b, i>c, i>d, t=1 s:g, L0'],
    ['For pure calculating: parallel().runOn.', 'L1'],
  ], 'ids.flatMap(id -> Mono.fromCallable(() -> load(id)).subscribeOn(boundedElastic()), 8)\nflux.parallel().runOn(Schedulers.parallel()).map(…)'),
  sc(`a event loop 1 /g || b event loop 2 /g || c event loop 3 /g || d event loop 4 /g
      s Thread.sleep somewhere /b
      r 10 000 users /v || h BlockHound /g`, [
    ['Four threads carry everything.', '-s,h, r>a, r>b, r>c, r>d'],
    ['Somewhere in a library somebody waits.', '+s'],
    ['Four requests are enough.', 's>a!, s>b!, s>c!, s>d!, a,b,c,d:b'],
    ['Nobody gets through any more. CPU: 0 percent.', 'r:b'],
    ['BlockHound finds it: exception with the exact place.', '-s, +h, a,b,c,d:g, r:v, L0'],
    ['Switch it on in the tests.', '^h'],
  ], 'BlockingOperationError: Blocking call! java.lang.Thread.sleep'),
  sc(`t %ThreadLocal;user=ana /b || a thread 1 /v || b thread 2 /v
      x %Context;user=ana /g || s source /v || u subscriber /v`, [
    ['The user hangs on the thread …', '-x,s,u, a~t'],
    ['… and in the middle the thread changes.', 'b>t!, t.user=???:b'],
    ['Or shows somebody else’s!', '^t'],
    ['Reactor hangs it on the SUBSCRIPTION.', '-t,a,b, +x,s,u, u>x'],
    ['It travels up with it. Every stage can read it.', 'x>s, L0'],
    ['So write it BELOW, read it above.', '^x, L1'],
  ], 'Mono.deferContextual(ctx -> load(ctx.get("user")))\n.contextWrite(ctx -> ctx.put("user", "ana"))'),
  sc(`l logger: MDC (ThreadLocal) /v || c %Context;trace=8f3a /g || b context-propagation /h || o >log:2:300`, [
    ['The logger only knows ThreadLocal.', '-b, l>c!'],
    ['No trace number in the line.', 'o+=[ ] order loaded'],
    ['A bridge.', '+b, c>b, b>l, L0'],
    ['Before each stage put it in, afterwards take it out.', '^b'],
    ['There it is.', 'o+=[8f3a] order loaded, l:g'],
  ], 'Hooks.enableAutomaticContextPropagation();   // Boot: spring.reactor.context-propagation=auto'),
  sc(`f Flux a b /v || s StepVerifier /g
      x expectNext a /g || y expectNext b /g || z verifyComplete /g`, [
    ['How do you test something that comes later?', '-x,y,z, f>s'],
    ['Signal by signal.', 's>>x'], ['The next one.', 'x>>y'], ['And the end.', 'y>>z, L0'],
    ['Forgot verify? Nothing is subscribed. Always green!', 'z:b, L1!'],
    ['Errors can be expected as well.', 'z:g, L2'],
  ], 'StepVerifier.create(flux).expectNext("a", "b").verifyComplete();\nStepVerifier.create(flux).expectNext("a", "b");     // tests nothing\n.expectErrorMessage("…").verify()'),
  sc(`c clock: 00:00 /h || a attempt 1 ✗ /b || p 1 min~80 /v || b attempt 2 ✗ /b || q 2 min~150 /v || d attempt 3 ✓ /g
      t $test duration=0 ms`, [
    ['A retry with pauses of minutes. Wait in the test?', '-p,b,q,d, ^a'],
    ['Exchange the clock. You move the hands.', '^c, L0'],
    ['Forward by one minute.', '+p, +b, c=clock: 01:00'],
    ['Two more.', '+q, +d, c=clock: 03:00'],
    ['Three minutes tested.', 't=8 ms:g'],
    ['The source must be created INSIDE the lambda, otherwise it has the real clock.', '^c'],
  ], 'StepVerifier.withVirtualTime(() -> service.call()).thenAwait(ofMinutes(3)).expectNext(…).verifyComplete()'),
  sc(`e NullPointerException /b || r reactor.core.… × 40 /d || y your line? /b
      c checkpoint("load order") /g || l .log() /h || d ReactorDebugAgent /g`, [
    ['Built here, run there.', '-c,l,d, e>r'],
    ['The stack trace shows only Reactor. Not your line.', 'r>y!'],
    ['Set a mark.', '+c, c>y, y=OrderService:42:g, L0'],
    ['Watch the signals go by.', '+l, L1'],
    ['Or an agent: marks everywhere, hardly costs anything.', '+d'],
  ], '|_ checkpoint ⇢ load order\nonSubscribe  request(unbounded)  onNext(7)  onComplete()'),
  sc(`m mono.subscribe(this::use) /b || e exception /b || l log: onErrorDropped /d || c caller /v
      r return mono /g || f framework /g`, [
    ['Subscribed yourself, without a place for errors.', '-l,r,f, m>e'],
    ['A line in the log at most.', 'e>>l!'],
    ['The caller believes all is well.', 'c:b'],
    ['No context, no transaction, no cancel either.', '^m, L0'],
    ['Return it. The framework subscribes.', '-m,e,l, +r, r>f, c:g'],
    ['Then the error becomes a 500, and not a riddle.', 'f>c'],
  ], 'ErrorCallbackNotImplemented'),
  qa('On which thread?', [['two subscribeOn', 'closest to the source', 'The others: no effect.'], ['publishOn(parallel())', 'one worker', 'Not parallel.'], ['after delayElement', 'parallel-n', 'It changes.'], ['who is logged in?', 'Context', 'Not ThreadLocal.']], 'subscribe goes up, values go down.'),
  qa('What do you write?', [['something that waits', 'subscribeOn(boundedElastic())', 'At the source.'], ['other thread from here', 'publishOn', 'Place matters.'], ['test', 'StepVerifier', 'verify!'], ['minutes', 'virtual time', 'Milliseconds.'], ['where is it?', 'checkpoint', 'Your name.']], 'Never wait on the event loop.'),
];

const webflux = [
  sc(`c 10 000 connections /v || g gateway /h || b other service: 1 s /v
      t Tomcat: 200 threads /b || e Netty: 8 threads /g
      w 9 800 waiting /b`, [
    ['A gateway hardly calculates. It waits.', '-t,e,w, c>g, g>b'],
    ['One thread per request: 200.', '+t, g~t'],
    ['The others stand in front of the door.', 't>>w!'],
    ['200 threads that do nothing.', 't:d'],
    ['Eight, which never wait.', '-w, +e, e:g, g>b, b>g'],
    ['All 10,000 inside.', 'c:g'],
  ]),
  sc(`l event loop /g
      a connection 1: data /v || b connection 2: – /d || d connection 3: data /v || e connection 4: – /d
      s Selector /h`, [
    ['Which of you has something for me?', 'l>s, s>a, s>d'],
    ['1: a small piece of work.', 'l>a, a:g'],
    ['3: likewise.', 'l>d, d:g'],
    ['Round again.', 'a:d, d:d, b=connection 2: data:v, l>s, s>b'],
    ['Like a waiter with forty tables.', 'l>b, b:g'],
    ['If he sits down at one table, the other 39 wait.', 'l:b, L0'],
  ], 'never block here'),
  sc(`a @RestController /v || g @GetMapping("/orders/{id}") /v
      m Mono<Order> /g || f Flux<Order> /g || e Mono<ResponseEntity<Order>> /g
      s framework subscribes /h`, [
    ['Looks like before.', '-m,f,e,s, ^a,g'],
    ['Only the return type is different. One …', 'g>>m, L0'],
    ['… many …', 'g>>f'],
    ['… or with your own status.', 'g>>e'],
    ['You return the recipe. It cooks.', 'm>>s'],
    ['The body too can be a Mono.', 'L1'],
  ], 'Mono<Order> one(@PathVariable long id) { return orders.findById(id); }\nMono<Order> create(@RequestBody Mono<NewOrder> body)'),
  sc(`r GET /orders/7 /h || f RouterFunction /v || h handler::one /v || s ServerResponse /g`, [
    ['The second style: routes as values.', '-h,s, L0'],
    ['Which one fits?', 'r>f'],
    ['A method: request in, answer out.', 'f>>h, L1'],
    ['Done.', 'h>>s'],
    ['Everything in one place. For few routes, for libraries.', '^f'],
  ], 'route().GET("/orders/{id}", handler::one).POST("/orders", handler::create).build()\nMono<ServerResponse> one(ServerRequest request)'),
  sc(`f Flux: a b c /v
      j application/json: [a b c] /h || n ndjson: a ⏎ b ⏎ c /g || s event-stream /g
      c client /v`, [
    ['What becomes of a Flux? It depends on the format.', '-j,n,s, ^f'],
    ['JSON: wait until all are there, then ONE array.', '+j, f>j, j>c'],
    ['NDJSON: one line each, at once.', '+n, f>n a, n>c a, f>n b, n>c b'],
    ['The browser can do that too: events.', '+s, f>s, s>c, L0'],
    ['The client is slow? Then the database is asked more slowly.', 'c:h, c>f!'],
  ], '@GetMapping(produces = TEXT_EVENT_STREAM_VALUE) Flux<Price> prices()'),
  sc(`w WebClient /g || p partner /h || t thread: free meanwhile /g
      m Mono<Customer> /v`, [
    ['Call without waiting.', '-m,t, L0'],
    ['Only describes. Nothing sent yet!', 'w>>m'],
    ['Subscribe: off.', 'w>p'],
    ['Nobody stands and waits.', '+t'],
    ['Answer: go on.', 'p>w, w>m'],
    ['Subscribed twice? Called twice.', 'w>p, L1'],
  ], 'client.get().uri("/customers/{id}", id).retrieve().bodyToMono(Customer.class)\n"/customers/" + id   → a separate metric for each id'),
  sc(`c connecting: 30 s /h || r answer: no limit /b || p pool: 500 /h || m memory: 256 KB /b
      x DataBufferLimitException /b`, [
    ['Defaults you have to know.', '-x, ^c,r,p,m'],
    ['Waiting for the answer: for ever!', '^r'],
    ['Set a limit.', 'r=answer: 2 s:g, L0'],
    ['An answer of 300 KB?', 'm>>x!'],
    ['Raise it on purpose. Or read it piece by piece.', 'm=memory: 2 MB:g, x:d, L1'],
  ], 'HttpClient.create().responseTimeout(ofSeconds(2))\nspring.codec.max-in-memory-size=2MB'),
  sc(`e error signal /b || h @ExceptionHandler /g || p 404 problem /g || w WebExceptionHandler /h || x 500 /b
      s streaming: 200 already sent /b`, [
    ['An error becomes an answer.', '-p,x,s, e>h'],
    ['Exactly as in MVC.', 'h>>p, L0'],
    ['Nobody responsible?', 'e>w'],
    ['500.', 'w>>x'],
    ['And in the middle of a stream? The 200 is long gone.', '+s'],
    ['Then the connection only breaks off. Send an error event yourself.', 's:h'],
  ], '@ExceptionHandler ProblemDetail on(OrderNotFound e)'),
  sc(`r request /v || f WebFilter /h || c chain.filter(exchange) /g || a after: attach /v || x context: user /g`, [
    ['Before: here you see the request.', '-a,x, r>f'],
    ['Further.', 'f>c'],
    ['“After” cannot simply stand below it: it has not run yet!', '^c, L0!'],
    ['Attach it.', '+a, c>a, L1'],
    ['Security puts the user into the context.', '+x, f>x'],
    ['Not into the SecurityContextHolder.', 'L2'],
  ], 'chain.filter(exchange); log.info("done");   // too early\nchain.filter(exchange).doFinally(s -> log.info("done"))\nReactiveSecurityContextHolder.getContext()'),
  sc(`h handler on the event loop /g || j JDBC: waits /b || e boundedElastic /h
      a all others: stand /b`, [
    ['The library waits. JDBC, for instance.', '-e,a, h>j!'],
    ['On the event loop: everybody stands.', 'h:b, +a'],
    ['Over to the other threads.', '+e, h:g, h>e, e>j, a:d, L0'],
    ['Handlers that return no Mono can be moved as a whole.', 'L1'],
    ['Everything is JDBC? Then MVC with virtual threads.', '^j'],
  ], 'Mono.fromCallable(() -> jdbc.load(id)).subscribeOn(boundedElastic())\nspring.webflux … BlockingExecutionConfigurer'),
  sc(`t WebTestClient /g
      a controller /v || b context /v || c real server /h
      s StepVerifier /g || e endless stream /h`, [
    ['One client, three bindings.', '-s,e, ^t'],
    ['Only the controller: milliseconds.', 't>a, L0'],
    ['With everything.', 't>b'],
    ['Over the network.', 't>c'],
    ['A stream without end?', '+e, t>e'],
    ['Take three, then cancel.', '+s, s>e, L1'],
  ], 'WebTestClient.bindToController(new Orders(service)).build()\n.returnResult(Price.class).getResponseBody().take(3)'),
  sc(`n Netty /v || a HttpHandlerAdapter /v || f WebFilter /h || d DispatcherHandler /h
      m HandlerMapping /v || h your method /g || r result handler /h || w socket /v`, [
    ['From the socket to you.', '-a,f,d,m,h,r,w, ^n'],
    ['Bytes become a request.', 'n>>a'],
    ['Filters.', 'a>>f'],
    ['The counterpart of the DispatcherServlet.', 'f>>d'],
    ['Who is responsible?', 'd>>m'],
    ['You: return a Mono.', 'm>>h'],
    ['Only when writing does it get subscribed to.', 'h>>r, r>>w'],
  ]),
  qa('Asked again and again.', [['MVC and WebFlux both there', 'MVC starts', 'Remove one.'], ['slow for everybody', 'something waits', 'BlockHound.'], ['empty Mono', '200, not 404', 'switchIfEmpty.'], ['JPA?', 'waits', 'Then rather MVC.']], 'For gateways and streams: right. For CRUD with JPA: no.'),
  qa('What do you take?', [['endpoint', '@RestController + Mono', 'As before.'], ['live data', 'text/event-stream', 'Or NDJSON.'], ['call', 'WebClient', 'With a time limit.'], ['blocking', 'boundedElastic', 'Never on the loop.']], 'Eight threads, and none of them ever waits.'),
];

const r2 = [
  sc(`c controller: Mono /g || w WebClient /g || j jdbcTemplate.query /b || d database /v
      r R2DBC /g`, [
    ['The whole chain never waits …', '-r, c>w'],
    ['… except here.', 'w>j, j>d'],
    ['executeQuery only returns when the answer is there.', 'j:b, L0!'],
    ['The thread stands. The whole gain is gone.', 'c:b'],
    ['Another driver: answers come as signals.', '-j, +r, w>r, r>d, d>r, c:g, L1'],
  ], 'ResultSet rs = statement.executeQuery();\nPublisher<Result> result = statement.execute();'),
  sc(`f ConnectionFactory /v || c Connection /v || s Statement /h || r Result /h || w Row /g
      d DatabaseClient; Spring Data /g`, [
    ['Small interfaces, like JDBC.', '-c,s,r,w,d, ^f'],
    ['A connection. Later.', 'f>>c'],
    ['SQL with values.', 'c>>s, L0'],
    ['Result: a stream.', 's>>r'],
    ['Row by row, as many as ordered.', 'r>>w'],
    ['Nobody writes this by hand.', '+d, d>f'],
  ], 'connection.createStatement("SELECT … WHERE id = $1").bind("$1", 7).execute()'),
  sc(`q SELECT … WHERE id = :id /v || b bind id 7 /h || m map row → Product /h
      o one() /b || f first() /g || a all() /g || u rowsUpdated() /g`, [
    ['SQL, names instead of question marks.', '-o,f,a,u, ^q'],
    ['Value.', 'b>q'],
    ['Make an object of the row.', 'q>m, L0'],
    ['At most one. Two? Error.', '+o, m>o'],
    ['The first. All.', '+f,a, m>f, m>a'],
    ['Or only the number of changed ones.', '+u, m>u'],
  ], 'client.sql("…").bind("id", 7).map((row, meta) -> new Product(row.get("name", String.class), …)).one()'),
  sc(`i interface Products /v || p proxy /h || d database /g
      l no lazy loading /b || c no cache /b || s no automatic saving /b`, [
    ['Looks as usual.', '-l,c,s, i>p, L0'],
    ['Queries from names, @Query: all there.', 'p>d'],
    ['But it is no JPA!', '^p'],
    ['Nothing gets loaded afterwards.', '+l'],
    ['No notebook.', '+c'],
    ['Changed something? Say save.', '+s'],
  ], 'interface Products extends ReactiveCrudRepository<Product, Long> { Flux<Product> findByStockLessThan(int n); }'),
  sc(`e %Product;id=my UUID;name=Pen /v || s save: id there? /h || u UPDATE /b || z 0 rows /b
      i template.insert /g || d database /g`, [
    ['You give the id yourself.', '-u,z,i, ^e'],
    ['save asks: is there an id? Then it exists already.', 'e>s'],
    ['UPDATE of a row that does not exist.', 's>>u, u>d!'],
    ['Zero rows. Error, or nothing saved.', 'u>>z!, L0!'],
    ['Say it: insert.', '-u,z, +i, s:d, e>i, i>d, d:g, L1'],
    ['Or Persistable, or a @Version field.', '^i'],
  ], 'TransientDataAccessResourceException: Row with Id … does not exist\nr2dbcEntityTemplate.insert(product)'),
  sc(`t %Context;connection=c1 (tx) /g || a save order /v || b save items /v || d %database;order=–;items=– /g
      s subscriber /h`, [
    ['With JDBC the connection hangs on the thread. Here?', '^t'],
    ['On the subscription, in the context.', 's>t, L0'],
    ['First step: finds c1.', 't>a, a>d, d.order=17:h'],
    ['Second step, perhaps another thread: c1 as well.', 't>b, b>d, d.items=3:h'],
    ['End without an error: commit.', 'd.order=17:g, d.items=3:g'],
    ['Error signal: back. Swallowed with onErrorResume: commit!', '^t'],
  ], '@Transactional Mono<Order> place(NewOrder o) { return orders.save(…).flatMap(…); }'),
  sc(`c chain with tx /g || x repo.save(log).subscribe() /b || o own connection; own commit /b
      f .flatMap(repo::save) /g || r ROLLBACK /b`, [
    ['In the middle somebody subscribes themselves.', '-o,f,r, c>x'],
    ['New subscription, EMPTY context.', 'x:b'],
    ['Another connection, its own commit.', 'x>>o!'],
    ['The chain fails: everything back.', 'c>>r!'],
    ['Except for this one. It stays.', '^o, L0!'],
    ['Everything in ONE chain.', '-x,o, +f, c>f, L1'],
  ], 'repo.save(x).subscribe();\nreturn orders.save(o).flatMap(s -> repo.save(x).thenReturn(s));'),
  sc(`r 10 000 requests /v || p pool: 10 /h || d <db> database /g || q waiting /b
      l long HTTP call inside the transaction /b`, [
    ['Not waiting does not mean the database can do more.', '-q,l, r>p, p>d'],
    ['Ten at once. The rest queue up.', 'r>>q'],
    ['And for how long? Without a limit: for ever.', 'q:b'],
    ['Set one: fail quickly.', 'q:h, L0'],
    ['A foreign call within the transaction holds a connection.', '+l, l>p!, p:b'],
    ['Outside!', 'l:d, p:h'],
  ], 'spring.r2dbc.pool.max-size=10\nspring.r2dbc.pool.max-acquire-time=2s'),
  sc(`o orders: 20 /v || i1 items of 1 /b || i2 items of 2 /b || i3 … of 20 /b
      j items WHERE order_id IN (…) /g || n $queries=0 || g group together /g`, [
    ['Orders with their items.', '-i1,i2,i3,j,g, n=1'],
    ['For each a query. 1 + 20.', 'o>>i1!, o>>i2!, o>>i3!, n=21:b'],
    ['Only this time quicker, all at once. No better!', '^n'],
    ['Two queries.', '-i1,i2,i3, o>>j, n=2:g, L0'],
    ['Put together in Java.', 'j>>g'],
    ['Or one join and bufferUntilChanged.', '^g'],
  ], 'items.findByOrderIdIn(ids).collectMultimap(Item::orderId)'),
  sc(`a Ana /v || b Ben /h || s $stock=1
      c read; check; write /b || u UPDATE … AND stock > 0 /g`, [
    ['The last cup.', '-u, ^s'],
    ['Both read 1.', 's>a 1, s>b 1'],
    ['Both write. Sold twice.', 'a>c, b>c, c>s!, s=-1:b'],
    ['Check and write in ONE statement.', '-c, s=1:n, +u, a>u, u>s, s=0:g, L0'],
    ['Ben: 0 rows. Sold out.', 'b>u!, b:b'],
    ['Or @Version, as with JPA.', 'L1'],
  ], 'UPDATE product SET stock = stock - 1 WHERE id = :id AND stock > 0\n@Version Long version;'),
  sc(`f Flyway: JDBC /h || a application: R2DBC /g || d <db> PostgreSQL /g
      t @DataR2dbcTest /v || b inserts in packets /v || n LISTEN … NOTIFY /g`, [
    ['Flyway only speaks JDBC.', '-t,b,n, f>d'],
    ['So both drivers. Only for the start. That is normal.', 'a>d, L0'],
    ['Tests with a real database.', '+t, t>d'],
    ['Many rows in packets.', '+b, b>d'],
    ['And PostgreSQL can call you when something changes.', '+n, d>n, n>a'],
  ], 'spring.flyway.url=jdbc:postgresql://…      spring.r2dbc.url=r2dbc:postgresql://…'),
  sc(`r already reactive /g || s large results as a stream /g || c many open connections /g
      j CRUD with relationships /b || q faster queries? /b
      x R2DBC /g || y JPA + virtual threads /h`, [
    ['When is it worth it?', '-x,y, ^r,s,c'],
    ['In these cases.', 'r>>x, s>x, c>x'],
    ['Ordinary business application?', '^j'],
    ['Then JPA, with virtual threads.', 'j>>y'],
    ['A query does not get one bit faster.', 'q:d'],
  ]),
  qa('Asked with pleasure.', [['save stores nothing', 'own id', 'insert.'], ['transaction without a thread?', 'Context', 'Hangs on the subscription.'], ['log entry stays after rollback', 'own subscribe()', 'One chain.'], ['lazy loading?', 'no', 'Two queries.']], 'One chain, one transaction.'),
  qa('What do you take?', [['own SQL', 'DatabaseClient', 'With names.'], ['simple things', 'ReactiveCrudRepository', 'No JPA.'], ['own id', 'template.insert', 'Not save.'], ['counter', 'UPDATE with a condition', 'One statement.']], 'The pool stays small. Waiting costs, only not a thread.'),
];

const versus = [
  sc(`c 2 ms~20 /g || w 100 ms waiting~560 /d
      t thread per request /b || p 200 threads: full /b
      e event loop /g || v virtual thread /g`, [
    ['A typical request. Two milliseconds of work.', '-w,t,p,e,v, ^c'],
    ['And then waiting. Database, two services.', '+w'],
    ['All that time it occupies a thread.', '+t, t>w'],
    ['200 of them, and that was it.', 't>>p!'],
    ['Answer 1: give the thread back by hand. Reactive.', '+e, p:d'],
    ['Answer 2: the JVM gives it back.', '+v'],
  ]),
  sc(`r $per second=2000 || w $seconds each=0.1 || l $open=?
      p 200 threads /h || b backend slow /b`, [
    ['How many are open at the same time?', '^l'],
    ['2000 × 0.1.', 'l=200:g, L0'],
    ['200 threads: just enough.', 'p:g'],
    ['Now the backend takes one second.', '+b, w=1.0:b'],
    ['2,000 open.', 'l=2000:b'],
    ['Only 200 fit. The queue grows and grows.', 'p:b'],
  ], 'L = λ × W'),
  sc(`a before the call /v || m return Mono /h || b after the call /v
      t thread 1 /g || o other requests /g`, [
    ['You cut the task in pieces.', '^a,b'],
    ['First piece.', 't>a'],
    ['Then hand over a recipe and go.', 'a>m, a:d'],
    ['The thread does something else.', 't>o'],
    ['Answer there: some thread does the second piece.', 'm>b, t>b, b:g'],
    ['The price: your code consists of pieces.', '^a,m,b, L0'],
  ], 'load(id).flatMap(o -> customer(o)).map(…)'),
  sc(`c <cpu> carrier 1 /g || v1 virtual 1 /v || v2 virtual 2 /h || h heap: stack of 1 /d
      s socket.read() /b`, [
    ['Few real threads, any number of virtual ones.', '-h, v1>c'],
    ['It reads from the network, so it waits.', 'v1>s'],
    ['The JVM takes it down. Its stack goes to the heap.', 'v1:d, +h, v1>h'],
    ['The carrier takes the next one.', 'v2>c, v2:g'],
    ['Answer there: put it back on.', 'h>v1, v1:g, v1>c, v2:d'],
    ['Your code? Quite ordinary, from top to bottom.', '^v1, L0'],
  ], 'Order o = load(id); Customer c = customer(o);'),
  sc(`r1 flatMap /h || r2 Mono.zip /h || r3 timeout /h || r4 onErrorResume /h
      v1 method call /g || v2 two Futures /g || v3 get(200 ms) /g || v4 try … catch /g`, [
    ['The same task in both styles.', '-r2,r3,r4,v2,v3,v4, ^r1,v1'],
    ['One after another.', '^r1, L0'],
    ['Two at once.', '+r2,v2'],
    ['A time limit.', '+r3,v3'],
    ['If it goes wrong.', '+r4,v4, L1'],
    ['Same speed. But read the second one aloud once.', '^v1,v2,v3,v4'],
  ], 'load(id).flatMap(o -> Mono.zip(customer(o), prices(o)))\ntry (var ex = newVirtualThreadPerTaskExecutor()) { var c = ex.submit(() -> customer(o)); … }'),
  sc(`r 10 000 requests /v || t pool: 200 threads /g || b backend: stands 50 /h || s Semaphore(50) /g`, [
    ['The pool was a brake as well. Nobody noticed.', '-s, r>t, t>b'],
    ['Never more than 200 at once.', '^t'],
    ['Virtual: the brake is gone.', 't:d, r>b!'],
    ['10,000 at once at the backend.', 'b:b'],
    ['Set a limit yourself. Exactly where it belongs.', '+s, r>s, s>b, b:g, L0'],
    ['For the database the connection pool does it.', '^s'],
  ], 'limit.acquire(); try { return client.call(); } finally { limit.release(); }'),
  sc(`a ThreadLocal as a cache: 1 MB /b || b × 10 000 = 10 GB /b
      p synchronized + waiting (before JDK 24) /b || q carrier nailed down /b
      c calculating for 10 s /b || d nothing gained /h`, [
    ['Three traps.', '-b,q,d'],
    ['One buffer per thread. With 200 fine.', '^a'],
    ['With 10,000?', 'a>>b!'],
    ['Waiting in synchronized held the carrier. Solved since JDK 24.', 'p>>q, q:d, L0'],
    ['And calculating stays calculating.', 'c>>d'],
    ['Virtual threads help when WAITING.', '^d'],
  ], '-Djdk.tracePinnedThreads → JFR event jdk.VirtualThreadPinned'),
  sc(`a million rows → slow client /g || b live prices → 20 000 browsers /g || c Kafka → enrich → socket /g
      r Flux: built in /g || v virtual: by hand /h`, [
    ['What can reactive still do better?', '-r,v, ^a,b,c'],
    ['When data FLOW, for a long time.', '^a'],
    ['Backpressure, cancel, windows, joining together.', 'a>>r, b>r, c>r'],
    ['With threads: queues that you build yourself.', '+v, a>v'],
    ['Request and answer? There is nothing to flow.', '^v'],
  ]),
  sc(`h open requests|platform|virtual|reactive /d
      a 100|the same|the same|the same
      b 2 000|queue|good|good
      c 10 000|breaks down|good|good`, [
    ['What do measurements show?', ''],
    ['Few open ones: no difference.', 'a1:g, a2:g, a3:g'],
    ['Backend slower, more open ones.', 'b1:h, b2:g, b3:g'],
    ['Now it breaks down.', 'c1:b, c2:g, c3:g'],
    ['Virtual and reactive: practically the same.', '^c2,c3'],
    ['So the readability of the code decides.', '^b2,c2'],
  ]),
  sc(`m MVC + virtual threads /g || w WebClient /h || f Flux as a return value /h
      e event loop /b || b block() /b`, [
    ['Mixing? This way round: yes.', '-e,b, ^m'],
    ['WebClient in an MVC application.', 'm>w'],
    ['Return a Flux: MVC can do that.', 'm>f'],
    ['block() on a virtual thread: cheap.', '+b, m>b, b:g'],
    ['The other way: block() on the event loop.', '+e, e>b!, b:b, L0!'],
    ['Never.', 'e:b'],
  ], 'IllegalStateException: block()/blockFirst()/blockLast() are blocking'),
  sc(`p platform threads /v || v virtual /g || l find hidden limits /h || s Semaphore /g
      w WebFlux /h || x endpoint by endpoint /v`, [
    ['Over to virtual: one line.', '-v,l,s,x,w, p>>v, L0'],
    ['Then the real work: which backend was protected by the pool?', '+l, v>l'],
    ['Give each its limit.', 'l>>s'],
    ['Back from WebFlux? Only if it hurts.', '+w'],
    ['Then piece by piece, not everything at once.', 'w>>x, x>v'],
  ], 'spring.threads.virtual.enabled=true'),
  sc(`a much waiting? /h || b does data flow for long? /h || c drivers that block? /h || d what can the team do? /h || e JDK 21+? /h
      x platform threads /v || y reactive /v || z virtual threads /g`, [
    ['Five questions.', '-b,c,d,e,x,y,z, ^a'],
    ['Hardly any waiting: ordinary threads.', 'a>>x'],
    ['Long streams with backpressure: reactive.', '+b, b>>y'],
    ['JDBC, JPA: virtual.', '+c, c>>z'],
    ['Who maintains it at three in the morning?', '+d'],
    ['Current JDK? Then virtual is the normal case.', '+e, e>z, ^z'],
  ]),
  qa('“Is reactive dead?”', [['request and answer', 'virtual', 'Simpler.'], ['streams', 'reactive', 'Stays.'], ['pool of virtual ones?', 'never', 'One per task.'], ['faster?', 'neither', 'Only more at once.']], 'No, but it is no longer the only answer to waiting.'),
  qa('What fits?', [['calculate', 'platform threads', 'As many as cores.'], ['wait', 'virtual threads', 'With limits.'], ['flow', 'reactive', 'With backpressure.']], 'Wait, flow, calculate. Three words, three answers.'),
];

export default {
  'reactive-streams': lesson([Qn, 'Pull and push', 'Four interfaces', 'The protocol', 'A subscriber', 'A publisher', 'Cold and hot', 'SubmissionPublisher', 'Strategies', 'Operators', 'Broken rules', 'What it is not', Q, R], streams),
  'reactor-operators': lesson([Qn, 'A plan, not a result', 'Create', 'map or flatMap', 'Four flatMaps', 'Combine', 'Empty', 'Errors', 'Retry, timeout', 'Side effects', 'Collect', 'Share', Q, R], operators),
  'schedulers-context': lesson([Qn, 'Schedulers', 'subscribeOn', 'publishOn', 'In parallel', 'Hidden blocking', 'Context', 'A bridge', 'StepVerifier', 'Virtual time', 'Debugging', 'Lost errors', Q, R], schedulers),
  'webflux': lesson([Qn, 'Event loop', 'Annotated controllers', 'Functional endpoints', 'Streaming', 'WebClient', 'Limits', 'Errors', 'Filters, security', 'Blocking code', 'Testing', 'Under the surface', Q, R], webflux),
  'r2dbc': lesson([Qn, 'The SPI', 'DatabaseClient', 'Repositories', 'save()', 'Transactions', 'Outside', 'Pool', 'Relationships', 'Concurrent changes', 'Around it', 'When to use it', Q, R], r2),
  'reactive-vs-virtual-threads': lesson([Qn, 'Little’s law', 'Event loop', 'Virtual thread', 'Side by side', 'No limit', 'Traps of virtual threads', 'What reactive keeps', 'Measured', 'Mixed forms', 'Migration', 'Decision', Q, R], versus),
};
