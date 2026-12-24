import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', TQ = 'Typical questions';

const concepts = [
  sc(`l log /h || t time /h || p permission /h || x transaction /h || a audit /h
      m place order: 3 lines /g
      n method 2 /v || o method 3 /v || q … method 80 /v
      s one place: aspect /g`, [
    ['Three lines of business. Placing an order.', '-l,t,p,x,a,n,o,q,s, ^m'],
    ['And around it five other things.', '+l,t,p,x,a, l>m, t>m, p>m, x>m, a>m'],
    ['Eighty methods. In each one again?', '+n,o,q, l>n!, t>o!, a>q!'],
    ['One gets forgotten. Nobody notices.', 'q:b'],
    ['Write it once, beside the business.', '+s, l,t,p,x,a:g'],
    ['And say where it applies.', 's>m, s>n, s>o, s>q, q:v'],
  ]),
  sc(`a aspect /g
      p pointcut: which? /h || d advice: what? /h
      j1 place() /v || j2 cancel() /v || j3 find() /v || j4 ping() /d
      w weaving: proxy /g`, [
    ['Five words. First: places where something could happen.', '-a,p,d,w, ^j1,j2,j3,j4'],
    ['Join points: each method call.', 'j1,j2,j3,j4:v'],
    ['Pointcut: picks some of them.', '+p, p>j1, p>j2, p>j3, j1,j2,j3:h, j4:d'],
    ['Advice: the code that then runs.', '+d, d>j1, d>j2'],
    ['Aspect: both together, a class.', '+a, a~p, a~d'],
    ['Weaving: bringing the two together. With Spring: a proxy.', '+w'],
  ]),
  sc(`c class LogAspect /v || a @Aspect /b || k @Component /g || s Spring /h || b bean wrapped /g`, [
    ['@Aspect is there. Nothing happens.', '-k,b, a>c, c>s!'],
    ['It is only a mark. Spring does not look for it.', '^a, L0'],
    ['It has to be a bean as well.', '+k, k>c, c:g'],
    ['Now it is found …', 'c>s'],
    ['… and the others get wrapped.', 's>>b, L1'],
    ['With Boot: add the starter, the rest is switched on.', '^s'],
  ], '@Aspect class LogAspect\n@Aspect @Component class LogAspect'),
  sc(`b @Before /h || m place() /g || r @AfterReturning /g || t @AfterThrowing /b || f @After /v
      o >order:3:260`, [
    ['Before.', '-r,t,f, b>m, o+=before'],
    ['The method.', '^m, o+=place'],
    ['Went well: with the result.', '+r, m>r Order, o+=after returning'],
    ['Exception: instead of it this one.', 'r:d, +t, m>t!'],
    ['And in any case at the end.', '+f, r>f, t>f'],
    ['They watch. They cannot swallow the exception.', '^b,r,t,f'],
  ]),
  sc(`c caller /v || a @Around /h || m place() /g
      t $time=–`, [
    ['Around: it holds the call in its hand.', 'c>a, L0'],
    ['Start the clock.', 't=0 ms, L1'],
    ['Only when it says proceed does it go on.', 'a>m, L2'],
    ['Back with the result.', 'm>a Order, t=12 ms:g, L3'],
    ['Pass it on!', 'a>c Order, L4'],
    ['Forgot proceed? Then the method simply never runs.', 'm:d, L2!'],
  ], 'Object time(ProceedingJoinPoint call) throws Throwable {\n  long t = nanoTime();\n  Object r = call.proceed();\n  log(nanoTime() - t);\n  return r; }'),
  sc(`m count(): 42 /g || a advice /h || p proxy: int expected /v || c caller /v`, [
    ['The method returns 42.', 'm>a 42'],
    ['The advice keeps it to itself: return null.', 'a:b, L0!'],
    ['null comes out.', 'a>p! null'],
    ['Make an int of it? Impossible.', 'p:b, p>c!, L1!'],
    ['The compiler could not see that.', '^a'],
    ['Always Object, always return.', 'a:g, p:g, m>a 42, a>p 42, p>c 42, L2'],
  ], 'call.proceed(); return null;\nAopInvocationException: Null return value from advice does not match primitive return type\nreturn call.proceed();'),
  sc(`a around ⟶ /h || b before /v || m method /g || r after returning /g || f after /v || z ⟵ around /h
      x aspect @Order(1) /h || y aspect @Order(2) /v`, [
    ['Within one aspect the order is fixed.', '-b,m,r,f,z,x,y, ^a'],
    ['Then before.', 'a>>b'],
    ['The method.', 'b>>m'],
    ['Result.', 'm>>r'],
    ['In any case.', 'r>>f'],
    ['And out through around.', 'f>>z'],
    ['Several aspects: smaller number further outside.', '+x,y, L0'],
  ], '@Order(1) @Aspect'),
  sc(`a execution( /d || r * /h || c shop..*Service /v || n .place* /g || p (..) /h || z ) /d
      x shop.OrderService.place(Order) /g || y shop.OrderService.find(long) /d`, [
    ['The pattern looks like a signature.', '-x,y, ^r,c,n,p'],
    ['Any return type.', '^r'],
    ['Two dots: this package and all below it.', '^c'],
    ['Name begins with place.', '^n'],
    ['Any parameters, any number.', '^p'],
    ['Fits. The other does not.', '+x,y, n>x, n>y!'],
  ], 'execution(* shop..*Service.place*(..))'),
  sc(`w within(shop.CardPayment) /v || a @annotation(Audited) /g || g args(Long) /h || b bean(*Service) /v
      x by class || y by mark || z by value at run time || q by bean name`, [
    ['More ways to choose.', '-x,y,z,q'],
    ['Where the class stands.', 'w>>x'],
    ['Who carries this mark. The clearest!', 'a>>y'],
    ['What is really handed over. Has to be looked at each time.', 'g>>z'],
    ['What the bean is called.', 'b>>q'],
    ['Combine with and, or, not.', 'L0'],
  ], '@Pointcut("within(shop..*) && @annotation(shop.Audited)")'),
  sc(`e execution(* *(..)) /b
      a your beans /v || l library beans /b || f final class /b
      s $start=2 s || g execution(* shop..*Service.*(..)) /g`, [
    ['“For everything”, for the log.', '-g, e>a'],
    ['Really everything. The libraries as well!', 'e>l!'],
    ['Each bean gets checked and wrapped.', 's=9 s:b'],
    ['Final classes cannot be: the start fails.', 'e>f!, L0!'],
    ['Say your package.', '-e, +g, g>a, l,f:d, s=2 s:g'],
    ['Better still: an annotation.', '^g'],
  ], 'Cannot subclass final class …'),
  sc(`i $index=0
      a 0 security /v || b 1 log /v || c 2 transaction /h || m target /g`, [
    ['Inside: a list and a number.', '^i'],
    ['proceed: number plus one, call the next.', 'i=1, a:g'],
    ['Again.', 'a>b, i=2, b:g'],
    ['And again.', 'b>c, i=3, c:g'],
    ['List finished: the real method.', 'c>m, m:g'],
    ['And back the same way, in reverse.', 'm>c, c>b, b>a, L0'],
    ['Like Russian dolls.', '^a,b,c,m'],
  ], 'Object proceed() { return i == advices.size() ? target.call() : advices.get(i++).invoke(this); }'),
  sc(`g log; time; transaction; permission /g || b discount for regulars /b
      r reader of the code /v || c place() /h`, [
    ['An aspect is invisible in the code.', 'r>c'],
    ['For these things: good. The business may forget them.', 'g>c, ^g'],
    ['A discount in there?', 'b>c'],
    ['The reader searches for an hour where the price changes.', 'r:b, r>c!'],
    ['Business rules belong where one can see them.', 'b=discount: in the method:g, r:v'],
  ]),
  sc(`f filter /v || d DispatcherServlet /d || i interceptor /h || c controller /v || p aspect /g || s service /g`, [
    ['Filter, interceptor or aspect?', '^f,i,p'],
    ['Filter: sees bytes and headers.', 'f>d'],
    ['Interceptor: knows the controller method.', 'd>i, i>c'],
    ['Aspect: any call of a bean, also without the web.', 'c>p, p>s'],
    ['It knows parameters and result as objects.', '^p'],
  ]),
  qa('Which advice?', [['check; stop', '@Before', 'By throwing.'], ['see the result', '@AfterReturning', 'Only look.'], ['see the error', '@AfterThrowing', 'Not swallow.'], ['clear up', '@After', 'Always.'], ['time; repeat; replace', '@Around', 'proceed and return.']], 'As small a pointcut as possible, best an annotation.'),
];

const proxies = [
  sc(`c caller /v || p proxy /h || b buy() /g || s stock() /g
      l >log:3:220`, [
    ['stock() called from outside.', 'c>p stock, p>s, l+=[log] stock'],
    ['The log line is there.', '^p'],
    ['Now buy().', 'c>p buy, p>b, l+=[log] buy'],
    ['Which calls stock() itself.', 'b>s'],
    ['No line!', 's:b, l:b'],
    ['The same puzzle with @Transactional, @Async, @Cacheable.', '^p'],
  ]),
  sc(`i interface Payment /v || x $Proxy12 implements Payment /h || h handler.invoke(…) /v || t CardPayment /g
      c (CardPayment) bean /b`, [
    ['Java itself can create a class while running.', '-x,h,t,c, ^i'],
    ['It implements the interface.', 'i>>x, L0'],
    ['Every call goes to ONE method.', 'x>>h'],
    ['There the advice runs, then the real one.', 'h>>t'],
    ['Cast to the class?', '+c, c>x!'],
    ['It is only a sibling. ClassCastException.', 'c:b, L1!'],
  ], 'Proxy.newProxyInstance(loader, new Class[] { Payment.class }, handler)\n$Proxy12 cannot be cast to class CardPayment'),
  sc(`s class Shop /g || c Shop$$SpringCGLIB$$0 extends Shop /h
      a advice /v || f final buy() /b`, [
    ['No interface? Then a subclass.', '-c,a,f, ^s'],
    ['Generated at the start.', 's>>c, L0'],
    ['Each method overridden: first the advice …', '+a, c>a'],
    ['… then super or the target.', 'a>s'],
    ['Casting to Shop works: it IS one.', 'c:g'],
    ['final cannot be overridden. No advice.', '+f, c>f!'],
  ], 'class Shop$$SpringCGLIB$$0 extends Shop'),
  sc(`q interface there? /h || j JDK proxy /v || g CGLIB /g
      b Spring Boot /h || x inject CardPayment /b`, [
    ['Which one gets chosen?', '-b,x'],
    ['Plain Spring: interface there: JDK.', 'q>j, j:h'],
    ['Otherwise CGLIB.', 'q>g'],
    ['Then injecting by class fails.', '+x, x>j!'],
    ['Boot always takes CGLIB. That is why you hardly ever see it.', '+b, x,j:d, b>g, L0'],
  ], 'spring.aop.proxy-target-class=true'),
  sc(`c caller /v || p proxy /h || t %target;buy=;stock= /g
      l >log:2:200`, [
    ['The caller has the proxy in its hand.', 'c>p'],
    ['It writes …', 'l+=[log] buy'],
    ['… and passes on to the real object.', 'p>t, t.buy=running'],
    ['From here on “this” is the real object.', '^t'],
    ['this.stock(): stays inside.', 't.stock=running:b'],
    ['The proxy stands outside and knows nothing of it.', 'p:d, L0!'],
  ], 'void buy() { stock(); }     // = this.stock()'),
  sc(`r Report /v || p proxy of Pages /h || g Pages.page(4) /g
      o this.page(4) /b`, [
    ['The other method into a bean of its own.', '-p,g, r>o!, o:b'],
    ['Inject it: what you get is its proxy.', '-o, +p, r>p, L0'],
    ['Now the call goes through it.', 'p>>g'],
    ['Advice runs.', 'p:g'],
    ['A different transaction or thread mostly IS a different task.', '^r,g'],
  ], 'Report(Pages pages) { this.pages = pages; }'),
  sc(`r Report /v || s self: @Lazy proxy /h || a AopContext.currentProxy() /b || t page() /g`, [
    ['No new bean wanted? Two emergency exits.', '-s,a'],
    ['Have yourself injected. As a proxy.', '+s, r>s, s>t, L0'],
    ['@Lazy, because you do not exist yet yourself.', '^s'],
    ['Or ask for the proxy.', '+a, r>a, a>t, L1'],
    ['That ties your code to Spring. In a test it breaks.', 'a:b'],
    ['Both only until the next tidying up.', '^s,a'],
  ], 'Report(@Lazy Report self)\n((Report) AopContext.currentProxy()).page(4)'),
  sc(`c caller /v || p %proxy (subclass);repo=null /b || t %target;repo=JdbcRepo /g
      f final sealedOff() /h`, [
    ['The proxy is an object too. With the same fields.', '-f, ^p'],
    ['Nobody fills them: it passes everything on anyway.', 'p.repo=null:b'],
    ['Ordinary method: overridden, off to the target.', 'c>p, p>t, t.repo=JdbcRepo:g'],
    ['final: cannot be overridden.', '+f, c>f'],
    ['So it runs HERE, on the shell.', 'f>p!'],
    ['repo is null. Although it is certainly injected!', 'p:b, L0!'],
  ], 'NullPointerException: this.repo is null'),
  sc(`a public /g || b protected /g || c package-private /h || d private /b || e static /b || f final /b
      p proxy /h`, [
    ['What gets caught?', '^p'],
    ['Whatever can be overridden.', 'p>a, p>b'],
    ['In the same package this too.', 'p>c'],
    ['private and static: never.', 'p>d!, p>e!'],
    ['final: never.', 'p>f!'],
    ['No warning. With @Transactional on private: silence.', '^d,e,f'],
  ]),
  sc(`p ONE proxy /h
      a security /v || t transaction /v || c cache /v || l your log /g
      m target /g`, [
    ['Four annotations. Four proxies?', '-a,t,c,l, ^m'],
    ['No: one, with a list.', '+a,t,c,l, p>a, p>t, p>c, p>l'],
    ['In order.', 'a>t, t>c, c>l, l>m'],
    ['The order counts: is the time with or without the transaction?', '^l'],
    ['@Order says it. Smaller: further outside.', 'L0'],
  ], '@Order(Ordered.HIGHEST_PRECEDENCE)'),
  sc(`b bean /h || q AopUtils.isAopProxy /v || c getTargetClass /g || n getClass().getName() /v
      x true /g || y Shop /g || z Shop$$SpringCGLIB$$0 /h`, [
    ['What do I really have here?', '-x,y,z'],
    ['Is it one?', 'b>q, q>>x'],
    ['Look at the name.', 'b>n, n>>z'],
    ['And what is underneath?', 'b>c, c>>y'],
    ['Look for annotations there, not on the proxy.', '^c,y'],
  ]),
  sc(`s Shop.class /v || w AspectJ: ajc or agent /h || o Shop.class + advice inside /g
      p proxy /d`, [
    ['There is another way: change the class itself.', '-o, ^s'],
    ['At compile time or while loading.', 's>w, w>>o'],
    ['Only one object. No proxy.', 'p:b, p:d'],
    ['this.stock(), private, new: everything gets caught.', 'o:g'],
    ['But a more complicated build, and an agent.', 'w:b'],
    ['Nearly always the proxy is enough.', '^p, L0'],
  ], '@EnableTransactionManagement(mode = ASPECTJ)'),
  sc(`a A() no tx /v || b this.B() REQUIRES_NEW /b || p proxy /d
      n $transactions=0`, [
    ['The classic: A calls B in the same class.', 'a>b'],
    ['Through the proxy? No.', 'p:b'],
    ['B’s annotation has no effect.', 'n=0:b, L0!'],
    ['And if A has one too? Then ONE, not two.', 'n=1:h'],
    ['B into a bean of its own.', 'b=other.B():g, a>p, p>b, n=2:g'],
  ], '@Transactional A() { B(); }   @Transactional(REQUIRES_NEW) B()'),
  qa('No effect? Go through it.', [['called by this?', 'bean of its own', 'Most frequent.'], ['final; private; static?', 'cannot be caught', 'Make it public.'], ['made with new?', 'not a bean', 'No proxy.'], ['pointcut fits?', 'log at the start', 'Look at the proxy.']], 'Caller → proxy → advice → target.'),
];

const uses = [
  sc(`s support /v || l >log:3:300 || t %audit;who=ben;when=Fri 14:02;what=ORDER_CANCELLED 17 /g`, [
    ['“Who cancelled order 17 on Friday?”', '-t, s>l'],
    ['Forty times the same line.', 'l+=cancel called, l+=cancel called, l+=cancel called'],
    ['No number, no name.', 'l:b'],
    ['You want this instead.', '+t, ^t'],
    ['In sixty methods by hand? No: an annotation and an aspect.', 's>t, L0'],
  ], '@Audited(action = "ORDER_CANCELLED", id = "#id")'),
  sc(`t @Target(METHOD) /v || r @Retention(RUNTIME) /g || a attributes: action; id /h
      c .class file /v || x running program /g`, [
    ['An annotation of your own. Three decisions.', '^t,r,a'],
    ['Where may it stand?', '^t, L0'],
    ['How long does it live? By default only as far as the file.', 'r=@Retention(CLASS):b, r>c, c>x!'],
    ['Then the aspect never sees it!', 'x:b'],
    ['RUNTIME.', 'r=@Retention(RUNTIME):g, r>c, c>x, x:g, L1'],
    ['And what may one write in it?', '^a, L2'],
  ], '@Target(ElementType.METHOD)\n@Retention(RetentionPolicy.RUNTIME)\n@interface Audited { String action(); String id() default ""; }'),
  sc(`p @annotation(audited) /h || v parameter: Audited audited /g
      m cancel() with action=ORDER_CANCELLED /v || a advice: audited.action() /g`, [
    ['In the pointcut stands a name in small letters.', '-a, ^p'],
    ['Spring looks for the parameter of that name.', 'p>v'],
    ['Its type says which annotation.', '^v'],
    ['And its content is handed to you.', 'm>v, v>>a'],
    ['No reflection by hand.', '^a, L0'],
    ['Must be compiled with -parameters. With Boot it is.', '^p'],
  ], '@Around("@annotation(audited)") Object audit(ProceedingJoinPoint call, Audited audited)'),
  sc(`t "#order.id" /h || c %context;order=Order 17;result=… /v || s SpEL /v || r 17 /g`, [
    ['An annotation may contain only constants. Where does 17 come from?', '-c,s,r, ^t'],
    ['Write an EXPRESSION, as text.', 't:h'],
    ['Put parameters and result into a context.', '+c, L0'],
    ['Evaluate.', '+s, t>s, c>s'],
    ['17.', 's>>r'],
    ['@Cacheable does it the same way.', '^t'],
  ], 'new MethodBasedEvaluationContext(target, method, args, names)'),
  sc(`c call /v || a aspect /h || m place() /g
      l >trail:3:420`, [
    ['Went well: write it down.', 'c>a, a>m, m>a, l+=ORDER_PLACED 17 by=ana'],
    ['Another.', 'c>a, l+=ORDER_CANCELLED 17 by=ben'],
    ['Failed? That too!', 'm:b, m>a!, l+=FAILED ORDER_PLACED IllegalArgument by=eve'],
    ['Twenty refused attempts are often the more interesting ones.', '^l'],
    ['And throw the exception on, otherwise it is swallowed.', 'a>c!, L0'],
  ], 'catch (Throwable e) { trail.add("FAILED …"); throw e; }'),
  sc(`x order transaction /v || e entry FAILED /h || d %database;order=–;trail=– /g
      n own transaction /g`, [
    ['The aspect writes into a table.', '-n, x>d, d.order=17'],
    ['Error! It writes FAILED …', 'x:b, e>d, d.trail=FAILED:h'],
    ['… and then everything is rolled back.', 'd.order=–, d.trail=– :b'],
    ['Exactly the entries about errors are missing.', '^d'],
    ['A transaction of its own.', '+n, e>n, n>d, d.trail=FAILED:g, L0'],
    ['Second connection: reckon with it in the pool.', '^n'],
  ], '@Transactional(propagation = REQUIRES_NEW) void write(Entry e)'),
  sc(`t @Timed("checkout") /h || a TimedAspect bean /b || m Micrometer /g || g chart /g`, [
    ['For times you need no aspect of your own.', '-g, ^t'],
    ['An annotation …', 't>a!'],
    ['… but without this bean nothing happens.', 'a:b, L0'],
    ['There: count and time.', 'a:g, t>a, a>m'],
    ['Off to the chart.', 'm>>g'],
    ['With percentiles, not only the average.', '^g'],
  ], '@Bean TimedAspect timed(MeterRegistry r) { return new TimedAspect(r); }'),
  sc(`o @Observed(name = "checkout") /h || s observation /v
      a timer /g || b trace span /g || c trace id in the log /g`, [
    ['One annotation, three uses.', '-a,b,c, o>s'],
    ['A measurement.', 's>>a'],
    ['A piece in the trace across services.', 's>>b'],
    ['And the number in the log lines.', 's>>c'],
    ['Do not put personal things into the names: each value is a series of its own.', '^o, L0'],
  ], 'low cardinality: state=OK        never: user=ana'),
  sc(`l aspect: log all parameters /b || p login(ana s3cret) /v || f log server: one year /b
      m masking /g || o login(ana ***) /g`, [
    ['The classic beginner’s aspect.', '-f,m,o, p>l'],
    ['Everything into the file.', 'l>>f!'],
    ['Passwords, tokens, card numbers. For a year.', 'f:b, L0!'],
    ['Mark what is secret …', '+m, L1'],
    ['… and replace it.', 'p>m, m>>o, l:d, f:d'],
    ['Better still: log only what you name.', '^o'],
  ], 'log.info("{} {}", method, args);\nvoid login(String user, @Secret String password)'),
  sc(`c customer: Pay Pay /v || a @Idempotent aspect /h || k %keys;r81=– /v || p pay() /g
      n $paid=0`, [
    ['Pressed twice.', 'c>a r81'],
    ['Not known: go on.', 'a>k, a>p, n=1'],
    ['Remember the result.', 'p>a, a>k, k.r81=receipt'],
    ['Second time: the number is there.', 'c>a r81, k>a receipt'],
    ['pay() is not even called.', 'p:d, a>c receipt, n=1:g'],
    ['On several servers the map has to be a table.', 'k:h'],
  ], '@Idempotent(keyIndex = 0) Receipt pay(String requestId, int cents)'),
  sc(`a logic: a normal class /v || b pointcut: does it hit? /h
      x new AuditAspect(list): milliseconds /g || y small Spring context /g`, [
    ['Two things can break. Test them separately.', '-x,y'],
    ['What does it write, does it pass the exception on?', 'a>>x'],
    ['Without Spring.', '^x, L0'],
    ['Does it catch the right methods?', 'b>>y'],
    ['For that a real proxy is needed.', '^y, L1'],
    ['Someone renames a package: this test notices.', 'b:g'],
  ], 'new AspectJProxyFactory(target).addAspect(aspect)\nassertThat(AopUtils.isAopProxy(service)).isTrue()'),
  sc(`p proxy: under 1 µs /g || d entry per call: 1 ms /h || l loop × 1 000 000 /b
      r reader /v`, [
    ['What does it cost?', '-d,l,r, ^p'],
    ['The proxy itself: nothing worth mentioning.', 'p:g'],
    ['What you do in it: that counts.', '+d'],
    ['In a loop: a million times.', '+l, l>d!'],
    ['And the reader does not see it.', '+r, r:b'],
    ['Few aspects, well known in the team.', '^p, L0'],
  ], 'review question: which aspects apply here?'),
  qa('What for what?', [['who did what', '@Audited + aspect', 'Only numbers.'], ['times', '@Timed; @Observed', 'Ready-made.'], ['cache; transaction; retry', 'Spring’s own', 'Not yourself.'], ['business rule', 'no aspect', 'Visible in the code.']], 'Declare, bind, evaluate, record, throw on.'),
];

const scheduling = [
  sc(`c 03:00 /h || a server 1 /g || b server 2 /b || m report /v || u customers /v`, [
    ['Every night at three. Works for a year.', '-b, c>a, a>m, m>u'],
    ['A second server is added, for safety.', '+b'],
    ['Three o’clock: BOTH look at the clock.', 'c>a, c>b'],
    ['Both send.', 'a>m, b>m!, m>u, m>u'],
    ['Every customer gets it twice.', 'u:b, L0'],
    ['A clock per server. Nobody talks to anybody.', '^a,b'],
  ], '@Scheduled(cron = "0 0 3 * * *")'),
  sc(`e @EnableScheduling /b || s @Scheduled void run() /v || p post-processor /h || t scheduler /g`, [
    ['The annotation alone does nothing.', '-p,t, s:b'],
    ['Switch it on.', 'e:g, L0'],
    ['At the start somebody goes through all the beans …', 'e>>p, p>s'],
    ['… and hands them to the scheduler.', 'p>>t, s:g'],
    ['No parameters, no result.', '^s'],
    ['Its transaction? Only if it goes through the proxy. It does.', 't>s'],
  ], '@Configuration @EnableScheduling'),
  sc(`r fixedRate 10: /d || r1 0~60 /g || r2 10~60 /g || r3 20~60 /g || r4 30~60 /g
      d fixedDelay 10: /d || d1 0~60 /h || dg _~20 || d2 12~60 /h || dh _~20 || d3 24~60 /h`, [
    ['Each run takes 2.', '-r1,r2,r3,r4,d1,d2,d3,dg,dh'],
    ['fixedRate counts from start to start.', '+r1, +r2'],
    ['0, 10, 20, 30.', '+r3, +r4'],
    ['fixedDelay counts from the END.', '+d1'],
    ['0 to 2, wait ten: 12.', '+d2'],
    ['24. Always a pause between.', '+d3, L0'],
  ], '@Scheduled(fixedRate = 10)      @Scheduled(fixedDelay = 10)'),
  sc(`p 0 || a slow: 0 to 35~400 /b || x 10 20 30: missed~180 /d
      b 35~60 /h || c 37~60 /h || d 39~60 /h || e 41~60 /g`, [
    ['Every 10. But one run takes 35.', '-x,b,c,d,e, ^a'],
    ['Not in parallel: the others wait.', '+x'],
    ['Afterwards fixedRate catches up.', '+b'],
    ['Directly one after another.', '+c,d'],
    ['Then back in rhythm.', '+e'],
    ['With fixedDelay: simply a pause and on. Nothing piles up.', '^e'],
  ]),
  sc(`s 0 sec /h || m 0 min /v || h 3 hour /g || d * day /v || o * month /v || w MON-FRI weekday /g
      u */5 * * * * (Unix) /b`, [
    ['Six fields.', '-u, ^s,m,h,d,o,w'],
    ['The seconds come FIRST.', '^s'],
    ['Three o’clock.', '^m,h'],
    ['Any day, any month, but only weekdays.', '^d,o,w, L0'],
    ['Five fields from Unix? The start fails.', '+u, u:b'],
    ['Star in front? Then every second!', 's=* sec:b, L1!'],
  ], '0 0 3 * * MON-FRI\n* 0 3 * * *   → 3600 times between 3 and 4'),
  sc(`j cron 0 0 3 /v || u server in UTC: 3:00 /h || b Berlin: 4:00 or 5:00 /b
      z zone = Europe/Berlin /g || t 26 March 02:30: does not exist /b`, [
    ['Three o’clock. Where?', '-u,b,z,t, ^j'],
    ['In the container the clock is nearly always UTC.', 'j>>u'],
    ['For the customer it is four. In summer five.', 'u>>b'],
    ['Say which zone.', '+z, b=Berlin: 3:00:g, L0'],
    ['And when the clocks change, 2:30 is missing. Or comes twice.', '+t'],
    ['So keep away from 2 to 3 o’clock.', 't:d'],
  ], '@Scheduled(cron = "0 0 3 * * *", zone = "Europe/Berlin")'),
  sc(`t <cpu> scheduling-1 /h
      i import: 40 minutes~400 /b
      h heartbeat every 10 s /v || m monitoring: “dead?” /b
      n scheduling-2 … 4 /g`, [
    ['All jobs share ONE thread.', '-i,n,m, h>t'],
    ['The import takes forty minutes.', '+i, t:b'],
    ['So long the heartbeat stands still.', 'h:d, h>t!'],
    ['Monitoring rings the alarm.', '+m'],
    ['Say how many.', '+n, L0, h:g, h>n, m:d'],
  ], 'spring.task.scheduling.pool.size=4'),
  sc(`a run 1: exception /b || b run 2 ✓ /g || c run 3 ✓ /g
      l log: ERROR /h || x ScheduledExecutorService: never again /b`, [
    ['The first run fails.', '-b,c,l,x'],
    ['Spring writes it into the log …', 'a>>l'],
    ['… and the next one takes place all the same.', '+b'],
    ['And on.', '+c'],
    ['The bare executor of the JDK stops for ever. Without a word.', '+x'],
    ['Nobody reads the log at night: count the errors, set an alarm.', '^l'],
  ]),
  sc(`a server 1 /v || b server 2 /h || t %shedlock;name=report;until=– /g || r report /v`, [
    ['Three o’clock. Both want to.', 'a>t, b>t'],
    ['A row in the database. Server 1 is quicker.', 't.until=3:30, a:g'],
    ['Server 2: taken. Go away again.', 't>b!, b:d'],
    ['Only one sends.', 'a>r, r:g, L0'],
    ['Finished: release.', 'a>t, t.until=3:01'],
    ['Nothing gets caught up: whoever comes too late simply skips.', '^b'],
  ], '@SchedulerLock(name = "report", lockAtMostFor = "30m", lockAtLeastFor = "1m")'),
  sc(`a server A: dies /b || l lock: at most 30 min~420 /h || b server B: waits~420 /d
      s job: 0.2 s~50 /g || k lock: at least 1 min~200 /h || c server C: clock 5 s late /v`, [
    ['A takes the lock and dies.', '-b,s,k,c, a:b'],
    ['Nobody releases it. After 30 minutes it expires by itself.', '^l, +b'],
    ['So: longer than the job can ever take.', 'b:g'],
    ['The other case: the job is finished in a flash.', '+s'],
    ['C’s clock is a little late. Lock free: runs again!', '+c, c:b'],
    ['So hold it for a minute at least.', '+k, c:d, k:g'],
  ]),
  sc(`j JobDetail: what /v || t Trigger: when /h || u another trigger /h
      d <db> tables QRTZ_* /g || a server 1 /v || b server 2 /v`, [
    ['Quartz: jobs as data.', '-u,d,a,b'],
    ['What, and when, separately.', 't>j'],
    ['Several times for one job.', '+u, u>j'],
    ['All in the database.', '+d, j>d, t>d'],
    ['Any server can fetch one. Restart? Still there.', '+a,b, d>a, d>b'],
    ['If users create their own appointments: good. For one nightly report: too much.', '^d, L0'],
  ], 'spring.quartz.job-store-type=jdbc'),
  sc(`j job: 40 000 of 80 000 /h || d deployment 3:10 /b || w wait: 60 s /g || p position noted /g || n new version /v`, [
    ['Half finished, then comes a new version.', '-w,p,n, d>j!'],
    ['By default: abort in the middle.', 'j:b'],
    ['Let it finish, up to a limit.', '+w, j:h, L0'],
    ['Forty minutes nobody waits. So in portions, noting how far.', '+p, j>p'],
    ['The new one goes on from there.', '+n, p>n, n:g'],
  ], 'spring.task.scheduling.shutdown.await-termination=true'),
  sc(`w the work /v || c the cron expression /h || l the lock /v
      x service.run() /g || y next three dates /g || z two contexts at once /g`, [
    ['Do not wait for three o’clock.', '-x,y,z'],
    ['The work: simply call it.', 'w>>x'],
    ['The time: let it calculate.', 'c>>y, L0'],
    ['Look at a Friday evening too.', '^y'],
    ['The lock: with a real database.', 'l>>z'],
  ], 'CronExpression.parse("0 0 3 * * MON-FRI").next(friday)   → Monday 03:00'),
  qa('Which one?', [['pause between runs', 'fixedDelay', 'Never piles up.'], ['steady beat', 'fixedRate', 'Catches up.'], ['time of day', 'cron + zone', 'Six fields.'], ['several servers', 'ShedLock', 'One does it.'], ['users’ appointments', 'Quartz', 'In the database.']], 'And always so that twice does no harm.'),
];

const asyncL = [
  sc(`u customer /v || o save order: 20 ms~60 /g || m send mail: 2 s~560 /b
      t $waiting=0 ms || p other thread /h`, [
    ['The order is saved quickly.', '-m,p, u>o, t=20 ms:g'],
    ['Then the mail. Two seconds.', '+m, t=2020 ms:b'],
    ['The customer looks at a turning wheel. For nothing.', 'u:b'],
    ['The mail may come later. Give it away.', 'm:d, +p, L0'],
    ['Answer after 20 ms.', 't=20 ms:g, u:g'],
    ['And who tells you if it fails? That is the price.', '^p'],
  ], '@Async void sendConfirmation(long id)'),
  sc(`c http-1 /v || p proxy /h || q executor /h || w task-1 /g || m send() /g`, [
    ['The caller calls as always.', '-q,w,m, c>p'],
    ['The proxy packs the call in a parcel …', 'p>>q'],
    ['… and returns at once.', 'p>c, c:g'],
    ['Another thread fetches it.', 'q>>w'],
    ['Only now does your method run.', 'w>>m'],
    ['this.send()? Past the proxy: everything on the old thread.', 'p:b, L0'],
  ], '@EnableAsync'),
  sc(`v void /h || f CompletableFuture /g || s String /b
      x nobody learns how it ended /b || y wait; combine; handle errors /g || z always null! /b`, [
    ['What may come back?', '-x,y,z'],
    ['Nothing: off and forgotten.', 'v>>x'],
    ['A receipt that is redeemed later.', 'f>>y, L0'],
    ['A String? The value does not exist yet.', 's>>z!'],
    ['Today that is an error. It used to be a silent null.', '^s, L1!'],
  ], 'return CompletableFuture.completedFuture(result);\nInvalid return type for async method (only Future and void supported)'),
  sc(`w task-1: throws /b || f future /h || c caller /v || h AsyncUncaughtExceptionHandler /v || l log /g`, [
    ['It throws. On another thread.', '-f,h,l, ^w'],
    ['With a receipt: the exception lies inside.', '+f, w>f!'],
    ['At get() it appears, wrapped.', 'f>c!, L0'],
    ['Nobody calls get()? Nobody learns of it.', 'f:b'],
    ['With void: this handler gets it.', 'f:d, +h, w>h!'],
    ['By default it only writes a line. Count them!', 'h>>l, L1'],
  ], 'ExecutionException: …\nvoid handleUncaughtException(Throwable e, Method m, Object… args)'),
  sc(`q which executor? /h
      a AsyncConfigurer /v || b the only TaskExecutor /v || c bean “taskExecutor” /v || d a new thread each time /b
      m @Async("mail") /g`, [
    ['Which thread does it run on?', '-m, ^q'],
    ['Did somebody say so?', 'q>a'],
    ['Is there only one?', 'q>b'],
    ['Or one with this name?', 'q>c'],
    ['Nothing: a new thread each time. Unlimited!', 'q>d!'],
    ['Boot sets one up. Or name one yourself.', 'd:d, +m, m>q, L0'],
  ], 'spring.task.execution.pool.core-size=8'),
  sc(`c core 2 /g || c2 core /g
      q1 queue /h || q2 queue /h || q3 queue /h
      m max +1 /b
      r refused /b`, [
    ['Core 2, queue 3, max 3. Tasks arrive.', '-c,c2,q1,q2,q3,m,r, L0'],
    ['1 and 2: new threads.', '+c,c2'],
    ['Number 3: a new thread? NO, into the queue.', '+q1'],
    ['4 and 5 too.', '+q2,q3'],
    ['Only when the queue is full: one more thread.', '+m'],
    ['Number 7: refused.', '+r'],
    ['Queue unlimited (the default!): max is never reached.', 'm:d, r:d, L1!'],
  ], 'core → queue → max → rejected\nqueue-capacity = 2147483647'),
  sc(`m mail server: hangs /b || q queue: 100 /h || h heap /v
      c CallerRunsPolicy /g || k caller works itself /g`, [
    ['The mail server hangs. Tasks pile up.', '-c,k, q>m!, q=queue: 10 000:h'],
    ['No limit: a million.', 'q=queue: 1 000 000:b, q>h!'],
    ['Memory full. All mails gone.', 'h=OutOfMemory:b'],
    ['Set a limit. And say what then.', 'q=queue: 100 max:g, h=heap:g'],
    ['“Then do it yourself”: the caller becomes slower.', '+c, q>c, c>>k, L0'],
    ['The brake reaches back to the source. That is good.', '^k'],
  ], 'executor.setRejectedExecutionHandler(new CallerRunsPolicy());'),
  sc(`a %http-1;user=ana;trace=8f3a;tx=open /g || b %task-1;user=–;trace=–;tx=– /b || d TaskDecorator /h`, [
    ['A lot hangs on the thread.', '-d, ^a'],
    ['On the other one: nothing.', '^b'],
    ['Who is logged in? null. Trace number? Empty.', 'b.user=null:b, b.trace=null:b'],
    ['Somebody carries it over …', '+d, a>d, d>b, b.user=ana:g, b.trace=8f3a:g, L0'],
    ['… and clears up afterwards.', 'b.user=– :n, b.trace=– :n'],
    ['The transaction cannot be carried over.', 'b.tx=never:b'],
  ], 'new ContextPropagatingTaskDecorator()'),
  sc(`o placeOrder: transaction /h || d %orders;17=not committed /v || m mail thread /v
      a AFTER_COMMIT /g`, [
    ['Save, then @Async mail. Still in the transaction.', '-a, o>d'],
    ['The mail thread is quick. It reads order 17 …', 'o>m, m>d'],
    ['… does not exist! Not committed yet.', 'd>m!, m:b, L0!'],
    ['Sometimes it works, sometimes not. The worst kind.', '^m'],
    ['Only after the commit.', '+a, d.17=committed:g, o>a, a>m, m:g, m>d, L1'],
    ['Pass the number, not the entity.', '^m'],
  ], 'EmptyResultDataAccessException\n@Async @TransactionalEventListener void on(OrderPlaced e)'),
  sc(`p pool: 8 threads /h || v virtual: one per task /g
      a 5000 tasks: waiting /v || d <db> 10 connections /b || l concurrency limit /g`, [
    ['5,000 tasks, all only waiting.', '-v,d,l, a>p, p:b'],
    ['Virtual threads: one each. Costs nearly nothing.', '-p, +v, a>v, L0'],
    ['No queue any more!', '^v'],
    ['Then all 5,000 rush to the database at once.', '+d, v>d!'],
    ['So limit there.', '+l, v>l, l>d, d:g, L1'],
  ], 'spring.threads.virtual.enabled=true\n@ConcurrencyLimit(10)'),
  sc(`a price~200 /v || b stock~200 /h || c reviews~200 /g
      t $time=0`, [
    ['Three services, 200 ms each.', '-b,c, t=200'],
    ['One after another.', '+b, t=400:h'],
    ['600.', '+c, t=600:b'],
    ['All at the same time: move them below one another.', 'b@a, c@b, t=200:g, L0'],
    ['As slow as the slowest.', '^a,b,c'],
    ['One hangs? Set a time limit and take a substitute.', 'c:b, L1'],
  ], 'CompletableFuture.allOf(price, stock, reviews).join();\nreviews.completeOnTimeout(List.of(), 300, MILLISECONDS)'),
  sc(`h heap: 40 mails waiting /h || r deployment /b || q queue on disk: Kafka or table /g || w worker /g`, [
    ['The waiting ones live in the memory.', '-r,q,w, ^h'],
    ['A new version is deployed.', '+r, r>h!'],
    ['Gone. All forty. Without a trace.', 'h=heap: empty:b'],
    ['Wait a while helps, but not in a crash.', 'L0'],
    ['Must not get lost? Then onto the disk.', '-h,r, +q, L1'],
    ['Whoever comes next goes on.', '+w, q>w'],
  ], 'spring.task.execution.shutdown.await-termination=true\n@Async: may get lost     ·     outbox or queue: must not'),
  sc(`n $tasks=100 || c core 5 /g || q queue 25 /h || m max 10 /h || r refused /b
      s $accepted=0`, [
    ['Core 5, max 10, queue 25. A hundred at once.', '-c,q,m,r'],
    ['Five start.', '+c, s=5'],
    ['25 into the queue.', '+q, s=30'],
    ['Only now up to ten threads: five more.', '+m, s=35:g'],
    ['The other 65: refused.', '+r, r=refused: 65'],
  ]),
  qa('What for what?', [['may get lost', '@Async', 'With a limited queue.'], ['three at once', 'allOf', 'With a time limit.'], ['after saving', 'AFTER_COMMIT', 'Only then.'], ['must arrive', 'outbox', 'On the disk.']], 'Which pool? How full? Who sees the error? What happens at a restart?'),
];

const events = [
  sc(`o OrderService /h
      a stock /v || b invoice /v || c mail /v || d points /v || e statistics /v || f newsletter /b
      v OrderPlaced /g`, [
    ['At the beginning: save. Then stock comes along.', '-b,c,d,e,f,v, o>a'],
    ['Then the invoice, the mail …', '+b,c, o>b, o>c'],
    ['… points, statistics. Seven parameters.', '+d,e, o>d, o>e, o:b'],
    ['Why does the order know the newsletter?', '+f, o>f!'],
    ['Turn it round: say only what HAPPENED.', '+v, o:g, f:v, o>v'],
    ['Whoever is interested listens.', 'v>a, v>b, v>c, v>d, v>e, v>f'],
  ]),
  sc(`s service /v || p publishEvent /h || r record OrderPlaced(17 ana 4200) /g || l @EventListener /g || m mail /v`, [
    ['An ordinary record. In the past tense: it has happened.', '-p,l,m, ^r, L0'],
    ['Send it off.', '+p, s>p, p>r, L1'],
    ['Whoever has this type as a parameter is called.', '+l, r>l, L2'],
    ['Does its work.', 'l>>m'],
    ['The sender does not know who listens.', '^s'],
  ], 'record OrderPlaced(long id, String buyer, int cents) { }\nevents.publishEvent(new OrderPlaced(…));\n@EventListener void on(OrderPlaced e)'),
  sc(`t main /h || p place() /v || a listener 1: main /g || b listener 2: main /g || e place() returns /v`, [
    ['Sounds like “in the background”. Is it?', '-a,b,e, t~p'],
    ['First listener. The same thread!', 'p>>a'],
    ['Second. The same.', 'a>>b'],
    ['Only then does place() go on.', 'b>>e'],
    ['So: a perfectly normal call, only indirect.', '^t'],
    ['A slow listener makes the order slow.', 'b:b, e:b'],
  ]),
  sc(`p place() /v || a audit: throws /b || b mail /d || c points /d || x order: rolled back /b`, [
    ['One of the listeners fails.', '-x, p>a'],
    ['The ones behind it do not run at all.', 'b,c:d'],
    ['The exception comes out in the sender.', 'a>p!, p:b'],
    ['And takes the order along.', 'p>>x!'],
    ['Sometimes exactly right. For a newsletter? No.', '^a'],
    ['Then catch it, or AFTER_COMMIT.', 'x=order: stays:g, L0'],
  ], '@TransactionalEventListener'),
  sc(`e OrderPlaced 4 200 /v || f OrderPlaced 90 000 /h
      l condition: cents > 10000 /h || b boss gets a mail /g
      o @Order(1) /v || r return new Invoice(…) /g`, [
    ['Not every listener wants everything.', '-b,o,r, e>l!'],
    ['Only large orders.', 'f>l, l>>b, L0'],
    ['The sequence can be laid down.', '+o'],
    ['Whoever needs one: is it perhaps one operation after all?', 'o:b'],
    ['And what a listener returns becomes the next event.', '+r, L1'],
  ], '@EventListener(condition = "#e.cents > 10000")\n@EventListener InvoiceCreated on(OrderPlaced e) { … return new InvoiceCreated(…); }'),
  sc(`t transaction /h || o %database;order=17 /v || m mail: “confirmed” /g || p payment /v || c customer /v`, [
    ['Save, report the event.', 't>o'],
    ['The listener sends at once.', 't>m, m>c'],
    ['Then the payment is refused.', 'p:b, t>p!'],
    ['Everything back.', 'o.order=– :b, t:b'],
    ['The customer has a confirmation for an order that does not exist.', 'c:b, m:b'],
    ['An e-mail cannot be rolled back.', '^m'],
  ]),
  sc(`t transaction /h || l listener: noted /v || c COMMIT /g || r ROLLBACK /b || m mail /g`, [
    ['One word more in the annotation.', '-l,c,r,m, L0'],
    ['The event is only NOTED.', 't>>l'],
    ['Everything saved: commit.', 't>>c'],
    ['Now it runs.', 'c>l, l>>m'],
    ['And if it goes wrong?', '-m, c:d, t>>r!'],
    ['Then it never runs. Nobody gets mail.', 'l:d'],
  ], '@TransactionalEventListener(phase = AFTER_COMMIT)'),
  sc(`s service WITHOUT a transaction /b || e event /v || l AFTER_COMMIT listener /d || g @Transactional /g`, [
    ['The same event, but without a transaction.', '-g, s>e'],
    ['The listener waits for a commit …', 'e>l'],
    ['… that never comes.', 'l:b'],
    ['Nothing happens. No error, hardly a line in the log.', 'L0'],
    ['Put a transaction round it.', '+g, g>s, s:g, l:g, e>l'],
    ['Or on purpose: fallbackExecution = true.', 'L1'],
  ], 'DEBUG No transaction is active - skipping …\n@TransactionalEventListener(fallbackExecution = true)'),
  sc(`t transaction: over /d || c connection /h || l listener: points + 42 /v || d %database;points=0 /g || n REQUIRES_NEW /g`, [
    ['After the commit the listener wants to write.', '-n, t~c, l>c'],
    ['The old connection still hangs on the thread. But its transaction is over.', 'c:b'],
    ['It writes, and nobody commits.', 'c>d!, d.points=0:b, L0!'],
    ['A new transaction.', '+n, l>n, n>d, d.points=42:g, L1'],
    ['With @ApplicationModuleListener it is already inside.', '^n'],
  ], 'silently lost\n@Transactional(propagation = REQUIRES_NEW)'),
  sc(`c COMMIT ✓ /g || x power failure /b || l listener /d || m mail /d
      t %outbox;17=mail pending /g || w worker /h`, [
    ['Order committed.', '-x,t,w'],
    ['And exactly now the power fails.', '+x, c>x!'],
    ['The event was only in memory. Nobody knows about it any more.', 'l,m:b'],
    ['Write it down: in the SAME transaction as the order.', '-x, +t, c>t, L0'],
    ['Later somebody fetches it.', '+w, t>w, w>m, m:g'],
    ['Perhaps twice. So so that it does no harm.', '^w'],
  ], 'insert into orders …;  insert into outbox …;  commit'),
  sc(`e OrderPlaced /v || t %EVENT_PUBLICATION;mail=open;points=open /h || a mail listener /g || b points listener /b || r restart: once more /g`, [
    ['Spring Modulith has built that in.', '-r, e>t'],
    ['A row for each listener.', '^t'],
    ['Mail worked: tick it off.', 't>a, a>t, t.mail=done:g'],
    ['Points failed: stays open.', 't>b!, t.points=open:b'],
    ['At the next start, or when you say so, again.', '+r, r>b, b:g, t.points=done:g, L0'],
  ], 'spring.modulith.events.republish-outstanding-events-on-restart=true'),
  sc(`a orders /g || b stock /v || c invoice /h
      i orders.internal /b || t test: verify() /g`, [
    ['Each package directly below the application is a module.', '-i,t, ^a,b,c'],
    ['What lies deeper is internal.', '+i, a~i'],
    ['Stock reaches in there?', 'b>i!'],
    ['The test turns red.', '+t, t>i!, L0'],
    ['Only through the front door, or by event.', 'b>a, a>c'],
    ['One program, but with walls.', '^a,b,c'],
  ], 'ApplicationModules.of(App.class).verify();'),
  sc(`p place() /h || s ? /d || t ? /d || u ? /d
      m payment.charge() /g`, [
    ['With a call you see what comes next.', '-s,t,u, p>m'],
    ['With an event you have to search.', '-m, +s,t,u, p>s, p>t, p>u'],
    ['Does the result matter to the sender? Then call.', '-s,t,u, +m, p>m, m>p, L0'],
    ['Must it happen before the answer? Call.', '^m'],
    ['Does it not care who listens? Event.', '-m, +s,t,u, s,t,u:g'],
  ], 'Receipt r = payment.charge(order);'),
  qa('Which listener?', [['part of the operation', '@EventListener', 'Same transaction.'], ['mail; cache', 'AFTER_COMMIT', 'Only when saved.'], ['must not get lost', 'register or outbox', 'On the disk.'], ['result needed', 'a call', 'No event.']], 'An event says what has happened, not what is to be done.'),
];

const retry = [
  sc(`c shop /v || r exchange rates /b || n $attempts=0`, [
    ['Timeout. A server was just being exchanged.', 'c>r!, n=1'],
    ['Half a second later: works.', 'r:g, c>r, r>c, n=2'],
    ['So always try twice?', '^n'],
    ['But if the service is overloaded …', 'r=overloaded:b, n=1'],
    ['… everybody doubles the load.', 'c>r!, c>r!, n=2:b'],
    ['Repeating is a medicine. The dose matters.', '^c'],
  ]),
  sc(`a timeout /g || b 503 /g || c 429 /g || d deadlock /g
      e 400 /b || f 401 /b || g 404 /b
      p pay again? /h`, [
    ['What goes away by itself?', '-e,f,g,p'],
    ['These. Try again.', '^a,b,c,d'],
    ['And what stays?', '+e,f,g'],
    ['Wrong today is wrong in a second too.', 'e,f,g:d'],
    ['And: is twice harmless?', '+p, a>p!'],
    ['After a timeout nobody knows whether it was paid. Only with a key!', 'p:b, L0'],
  ], 'Idempotency-Key: r81'),
  sc(`e @EnableResilientMethods /b || p proxy /h || m rate() /b || r result /g
      n $attempts=0`, [
    ['Since Spring 7 it is built in.', '-r, L0'],
    ['But do not forget to switch it on.', 'e:g, L1'],
    ['Call. Exception.', 'p>m!, n=1'],
    ['The proxy tries again.', 'p>m!, n=2'],
    ['And again.', 'm:g, p>m, n=3'],
    ['Works. The caller notices nothing of it.', 'm>>r'],
  ], '@Retryable(includes = ResourceAccessException.class, maxRetries = 3)\n@Configuration @EnableResilientMethods'),
  sc(`x ✗ || a 100~50 /v || y ✗ || b 200~90 /v || z ✗ || c 400~170 /h || w ✗ || d 800~320 /b
      s service: restart takes 1.5 s~700 /h`, [
    ['The service needs a moment.', '-a,y,b,z,c,w,d'],
    ['Wait briefly.', '+a, +y'],
    ['Twice as long.', '+b, +z'],
    ['And again.', '+c, +w'],
    ['Long enough: it is back.', '+d, s:g'],
    ['With an upper limit, otherwise you wait minutes.', '^d, L0'],
  ], 'delay = 100, multiplier = 2, maxDelay = 1000'),
  sc(`a client 1 /v || b client 2 /v || c client 3 /v || d … 100 /v
      s service /b || j jitter: a pinch of chance /g`, [
    ['Fails for a second. All 100 notice at the same moment.', '-j, a>s!, b>s!, c>s!, d>s!'],
    ['All wait exactly one second.', 's:h'],
    ['All come back AT ONCE. It falls over again.', 'a>s!, b>s!, c>s!, d>s!, s:b'],
    ['Mix in chance.', '+j, L0'],
    ['Now they come one by one.', 's:g, a>s'],
    ['And each one gets its answer.', 'c>s, b>s'],
  ], 'delay = 1000, jitter = 500'),
  sc(`c caller /v || p proxy /h || s shortcut(): this.rate() /b || r rate() /g
      o retry OUTSIDE /g || t transaction inside /h`, [
    ['Again a proxy. So again the old trap.', '-o,t, c>p, p>s'],
    ['this.rate(): no repetition.', 's>r!, L0!'],
    ['And with a transaction: who is further outside?', '-s, +o,t'],
    ['After a deadlock the transaction is dead. Repeating INSIDE is pointless.', 't:b'],
    ['Each attempt needs a new one: retry outside.', 'o>t, t:g'],
    ['Safest: two beans.', '^o,t, L1'],
  ], 'this.rate()\nRetryingOrders (@Retryable)  →  Orders (@Transactional)'),
  sc(`m method: 20 lines /v || l only this one line /h || t RetryTemplate /g || s service /b`, [
    ['Repeat the whole method? Only one line is critical.', '-t, l>s!'],
    ['Wrap just that line.', '+t, l>t, L0'],
    ['It repeats a lambda.', 't>s!, t>s!, s:g, t>s'],
    ['No proxy, so no trouble with this.', '^t'],
    ['And in a test you make one with a pause of 0.', 'L1'],
  ], 'template.execute(() -> client.load(id))\nnew RetryTemplate(RetryPolicy.builder().maxRetries(3).delay(Duration.ZERO).build())'),
  sc(`a thread /v || b thread /v || c thread /v || d … 20 000 /v
      l @ConcurrencyLimit(2) /h || p printer /b`, [
    ['With virtual threads 20,000 run at the same time.', '-l'],
    ['The printer can stand two.', 'a>p!, b>p!, c>p!, d>p!'],
    ['A gate: at most two inside.', '+l, a>l, b>l, l>p, p:g, L0'],
    ['The others wait in front of it.', 'c,d:d'],
    ['One out, one in.', 'c:v, c>l'],
    ['That used to be done by the small pool, by chance.', '^l'],
  ], '@ConcurrencyLimit(2) void print(Document d)'),
  sc(`b browser ×4 /h || g gateway ×4 /h || o orders ×4 /h || c client ×4 /h || p payment: down /b
      n $calls=1`, [
    ['The browser tries 4 times.', 'b>g, n=4'],
    ['For each of them the gateway 4 times.', 'g>o, n=16:h'],
    ['Orders 4 times each.', 'o>c, n=64:h'],
    ['And the client as well.', 'c>p!, n=256:b'],
    ['ONE click, 256 calls. To a service that is already lying on the floor.', 'p:b'],
    ['Repeat in one place only.', 'g,o,c:d, n=4:g'],
  ]),
  sc(`y you /v || b breaker: closed /g || s service /v
      f fallback /h || n $errors=0 of 20`, [
    ['For minutes repeating does not help. The opposite does.', '-f, y>b, b>s'],
    ['It counts.', 's:b, b>s!, n=10 of 20:b'],
    ['Half of them wrong: open. Nobody asks any more.', 'b=breaker: open:b, y>b!'],
    ['A substitute at once, and the service gets a rest.', 'b>>f, f>y, s:d'],
    ['After 30 seconds one is allowed to try.', 'b=breaker: half open:h, s:v, b>s'],
    ['Works: closed again.', 'b=breaker: closed:g, n=0 of 20:g, -f, L0'],
  ], '@CircuitBreaker(name = "rates", fallbackMethod = "lastKnown")    // Resilience4j'),
  sc(`m load(): returns at once /v || f CompletableFuture /h || e error: later /b || p proxy /h`, [
    ['The method returns a future. At once, without an error.', 'm>f, f>p'],
    ['For the proxy: all is well?', 'p:g'],
    ['The error only comes later, IN the future.', '-e, +e, e>f!'],
    ['Spring 7 looks there: and calls the method again.', 'p:h, p>m, L0'],
    ['Older libraries do not. Try it out in a test.', '^p'],
  ], 'handled for reactive return types and CompletableFuture'),
  sc(`t timeout /v || r retry + jitter /h || b breaker /h || l limit /v || f fallback /g`, [
    ['“How do you protect a call to a foreign service?”', '-r,b,l,f'],
    ['Never wait without end.', '^t'],
    ['Repeat what is temporary.', 't>>r'],
    ['Stop when it stays broken.', 'r>>b'],
    ['Never too many at once.', 'b>>l'],
    ['And something instead: the last known rate.', 'l>>f'],
  ]),
  qa('Repeat it?', [['timeout; 503', 'yes', 'If twice is harmless.'], ['400; 404', 'no', 'Stays wrong.'], ['deadlock', 'yes', 'New transaction.'], ['down for minutes', 'breaker', 'Stop asking.']], 'Temporary? Harmless? Within the time? Only here?'),
];

export default {
  'aop-concepts': lesson([Qn, 'Five terms', 'Switch it on', 'Before, after', 'Around', 'A lost int', 'Order', 'execution', 'More designators', 'Too wide', 'The chain', 'When not', TQ, R], concepts),
  'aop-proxies': lesson([Qn, 'JDK proxy', 'CGLIB proxy', 'Which one?', 'Self-invocation', 'Own bean', 'Self, context', 'Final and null', 'Which methods', 'Several aspects', 'Look inside', 'AspectJ', TQ, R], proxies),
  'aop-real-uses': lesson([Qn, 'The annotation', 'Binding', 'SpEL for data', 'Audit', 'Which transaction', 'Metrics', '@Observed', 'Masking', 'Idempotent', 'Testing', 'Limits', R], uses),
  'scheduling': lesson([Qn, 'Switch it on', 'Rate or delay', 'Slow run', 'Cron', 'Time zone', 'One thread', 'Exceptions', 'ShedLock', 'Two durations', 'Quartz', 'Shutdown', 'Testing', R], scheduling),
  'async': lesson([Qn, 'What happens', 'Return types', 'Exceptions', 'Which executor', 'Core, queue, max', 'Overload', 'Lost context', 'Transaction', 'Virtual threads', 'Combining', 'Or a queue?', TQ, R], asyncL),
  'events': lesson([Qn, 'Publish, listen', 'Synchronous', 'An exception', 'Fine control', 'Mail too early', 'After commit', 'No transaction', 'Write after commit', 'Crash', 'Modulith', 'Modules', 'When not', R], events),
  'retry-resilience-spring': lesson([Qn, 'Which errors', '@Retryable', 'Backoff', 'Jitter', 'Proxy again', 'RetryTemplate', 'Limit', 'Layers', 'Circuit breaker', 'Futures', TQ, R], retry),
};
