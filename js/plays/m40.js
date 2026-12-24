import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'The rules';

const ioc = [
  sc(`o OrderService /v || c CardPayment /h || b <db> the real bank /b
      t test /d || p PayPal /d`, [
    ['OrderService builds its own payment. It works.', 'o>c new, L0'],
    ['Then the test runs …', 't:h, t>o'],
    ['… and books real money.', 'o>c, c>b! 50 €'],
    ['A customer wants PayPal? You have to cut into OrderService.', 'p:h, p>o!'],
    ['The problem is one word: new.', 'o:b, L0!'],
  ], 'private final CardPayment payment = new CardPayment("https://bank", "key-123");'),
  sc(`a your code /v || l library /h
      f framework /g || b your code /v`, [
    ['Two directions.', ''],
    ['Usually you call: a library waits until you need it.', 'a>l call'],
    ['A framework does it the other way round: it calls you.', 'f>b doGet(), f:g'],
    ['Tomcat calls doGet. JUnit calls your test. Spring creates your objects.', 'f>b new'],
    ['That is inversion of control: who holds the reins?', '^f'],
    ['“Don’t call us, we’ll call you.”', 'f>b'],
  ]),
  sc(`o %OrderService;payment=? /v
      c CardPayment /g || p PayPalPayment /h || f FakePayment /g`, [
    ['The cure is a constructor with a parameter. Nothing more.', 'L0'],
    ['OrderService only knows: something that can pay.', 'o.payment=interface'],
    ['In production somebody puts in the card.', 'c>o, o.payment=card:g'],
    ['Or PayPal. OrderService does not change.', 'p>o, o.payment=paypal:h'],
    ['In the test an imitation.', 'f>o, o.payment=fake:g'],
    ['No framework needed for this. That is dependency injection.', '^o'],
  ], 'OrderService(Payment payment) { this.payment = payment; }'),
  sc(`s Spring /v
      d @Service OrderService /h || e @Component CardPayment /h
      o OrderService object /g || p CardPayment object /g`, [
    ['You only describe what there is.', '-o,p'],
    ['At start-up Spring reads the descriptions.', 'd>s, e>s'],
    ['OrderService wants a Payment in its constructor. So that one first!', '^e, s>>p new'],
    ['Then OrderService, with the finished payment.', 's>>o new'],
    ['Put together.', 'p>o'],
    ['Such managed objects are called beans.', '^o,p'],
  ]),
  sc(`a constructor /g || b setter /h || c field /b
      o %object;payment=null /v || p payment /g`, [
    ['Three doors by which a dependency can come in.', ''],
    ['Constructor: the object is born with it.', 'a>o, p>o, o.payment=✓:g'],
    ['Setter: first the object, then the call.', 'o.payment=null:b, b>o, p>o, o.payment=✓:h'],
    ['Field: Spring pushes it in from the side, by reflection.', 'o.payment=null:b, c>o, p>o, o.payment=✓:b'],
    ['Field is shortest to write, and the worst choice.', 'c:b, L0'],
  ], '@Autowired private Payment payment;'),
  sc(`a final /g || b complete /g || c visible /g || d testable /g || e cycles show /g
      o %OrderService;payment=✓ /v`, [
    ['Why always the constructor? Five reasons.', '-a,b,c,d,e'],
    ['The field can be final: nobody exchanges it.', '+a, a>o'],
    ['The object never exists half finished.', '+b, b>o'],
    ['Eight parameters? You SEE that the class does too much.', '+c, c>o'],
    ['In a test: new, and done. Without Spring.', '+d, d>o'],
    ['A needs B needs A: comes out at start-up, not later.', '+e, e>o'],
  ], 'private final Payment payment;'),
  sc(`a 1 constructor runs /v || b 2 Spring sets the field /h
      o %OrderService;config=null;url=? /v`, [
    ['The field is annotated. Why null all the same?', ''],
    ['First the constructor. The field is still empty!', 'a>o, L0'],
    ['config.url() on null: crash.', 'o.url=✗ NPE:b, L0!'],
    ['Only now Spring would have filled it.', 'b>o!, b:d'],
    ['With a constructor parameter config is there from the first line.', 'o.config=✓:g, o.url=https:g, a:g, L1'],
  ], 'OrderService() { this.url = config.url(); }          // null!\nOrderService(Config config) { this.url = config.url(); }'),
  sc(`r registered: OrderService first /d
      c Config /g || m CardPayment /g || o OrderService /g
      p >creates:3:220`, [
    ['The classes are registered in the “wrong” order.', '-c,m,o'],
    ['Spring starts with OrderService … and sees: it needs a payment.', '^r'],
    ['And that one needs the configuration. So first of all:', '+c, p+=Config'],
    ['Then the payment.', 'c>>m, p+=CardPayment'],
    ['Then OrderService.', 'm>>o, p+=OrderService'],
    ['The constructors dictate the order. Not you.', '^c,m,o'],
  ], 'new AnnotationConfigApplicationContext(OrderService.class, CardPayment.class, …)'),
  sc(`g get(OrderService) /v || h get(CardPayment) /v || i get(Config) /v
      a Config /g || b CardPayment /g || c OrderService /g
      m # map: finished objects`, [
    ['A container of your own? Thirty lines.', '-h,i,a,b,c,m'],
    ['Look at the constructor: it wants a payment. Call yourself!', 'g>>h'],
    ['That one wants Config. Once more.', 'h>>i'],
    ['Config wants nothing: create, keep in the map.', '+m, i>>a'],
    ['Going back: payment …', 'h>>b, i:d'],
    ['… OrderService. Finished.', 'g>>c, h:d'],
    ['Next time it is simply there in the map.', 'g>c, ^c'],
  ], 'Object[] args = stream(ctor.getParameterTypes()).map(this::get).toArray();'),
  sc(`t test /v || s OrderService /g || f %FakePayment;charged=0 /h
      b <db> bank /d || d database /d`, [
    ['The reward: a test in under a millisecond.', '-b,d'],
    ['Build the imitation, put it in.', 'f>s, L0'],
    ['Call.', 't>s place(50), L1'],
    ['The fake only notes the amount.', 's>f 50, f.charged=50'],
    ['Compare. No bank, no database, always the same result.', 'f>t 50 = 50, t:g, +b,d, L2'],
  ], 'var service = new OrderService(payment);\nservice.place(50);\nassertEquals(50, payment.charged);'),
  sc(`a service /g || b repository /g || c client /g
      d Order /h || e Money /h || f DTO /h
      box s managed by Spring /g : a b c`, [
    ['Does everything become a bean? No.', ''],
    ['What DOES something and needs others: yes.', '^a,b,c'],
    ['What IS something: a value, a record, an entity. No.', '^d,e,f'],
    ['There are thousands of orders, not one.', 'd=1000 × Order'],
    ['There new is quite right.', 'd:g, L0'],
  ], 'Order order = new Order(customer, items);'),
  sc(`a coupling /v || b tests /v || c configuration /v || d proxies /g
      o OrderService /g || p OrderService$$SpringCGLIB$$0 /h || u caller /v`, [
    ['“And what is it good for?”', '-p,u'],
    ['Classes know only interfaces.', '^a'],
    ['Tests put in imitations.', '^b'],
    ['Which implementation is used stands in one place.', '^c'],
    ['And the one many forget: Spring can put something IN BETWEEN.', '^d, +p,u, p~o, u>p'],
    ['A transaction, a cache, a check. With new that would be impossible.', 'u>p, p>o, L0'],
  ], 'orderService → OrderService$$SpringCGLIB$$0'),
  qa('What to remember.', [['new in a service', 'constructor parameter', 'Let it be given.'], ['@Autowired on a field', 'constructor', 'final and testable.'], ['getBean in your code', 'constructor', 'Never ask yourself.'], ['Order, Money', 'new', 'Values are not beans.']], 'You declare. The container creates and connects.'),
];

const context = [
  sc(`r SpringApplication.run() /v || k three seconds~420 /h || s Started ShopApplication /g`, [
    ['You press Start. Then three seconds nothing but text.', '-s, r>k'],
    ['In between several hundred objects come into being.', '^k'],
    ['If something goes wrong there, you see “refresh” in the stack trace.', 'k:b, L0!'],
    ['Whoever knows the steps knows WHERE it got stuck.', 'k:h, L0'],
    ['Let’s look inside.', '+s, k>s'],
  ], 'at …AbstractApplicationContext.refresh(AbstractApplicationContext.java)'),
  sc(`b BeanFactory /v || c ApplicationContext /g
      d definitions /v || e create /v || g getBean /v
      m messages /g || r resources /g || v events /g || n environment /g`, [
    ['Two interfaces, one inside the other.', '-d,e,g,m,r,v,n'],
    ['The core: keep recipes, create, hand out.', 'b>>d, b>>e, b>>g'],
    ['The core is lazy: only when somebody asks.', '^b'],
    ['The context adds what an application needs.', 'b>c, c>>m, c>>r, c>>v, c>>n'],
    ['And it creates everything at the start.', '^c'],
    ['You practically always use the context.', 'L0'],
  ], 'interface ApplicationContext extends ListableBeanFactory, MessageSource, ResourcePatternResolver …'),
  sc(`a @Component /v || b @Bean /v || x XML /d
      d %BeanDefinition;class=CardPayment;scope=singleton;lazy=false;primary=false /h || o cardPayment /g`, [
    ['Before the cake there is the recipe.', '-o'],
    ['Wherever it comes from: annotation, method, XML …', 'a>d, b>d, x>d'],
    ['… it always becomes the same: a BeanDefinition.', '^d'],
    ['Class, scope, lazy, primary. No object yet!', '^d'],
    ['Until then the recipe can be changed.', 'd.lazy=true:h'],
    ['Only later does somebody bake.', 'd>>o'],
  ], 'context.getBeanDefinition("cardPayment").getScope()'),
  sc(`a 1 environment /v || b 2 bean factory /v || c 3 read recipes /h
      d 4 post-processors /h || e 5 all singletons /g || f 6 server and events /g`, [
    ['refresh(): twelve steps, six are worth knowing.', '-b,c,d,e,f'],
    ['The settings are ready.', '^a'],
    ['An empty factory.', 'a>>b'],
    ['Now read: @Configuration, scan, @Bean. Only recipes.', 'b>>c'],
    ['Create those who will work on all the others.', 'c>>d'],
    ['Then all objects. Here most things fail.', 'd>>e'],
    ['The web server starts, “ready” is reported.', 'e>>f'],
  ], 'AbstractApplicationContext.refresh()'),
  sc(`d definition of Shop /h || o Shop object /g
      p >log:6:330`, [
    ['Put a line of output into every phase and watch.', '-o'],
    ['Before refresh there is only the recipe.', '^d, p+=definitions: 1  objects: 0'],
    ['The factory post-processor sees the recipe.', 'p+=BFPP: sees the definition'],
    ['Now the object.', 'd>>o, p+=constructor Shop'],
    ['Before and after the initialisation somebody looks at it.', 'p+=before init, p+=after init'],
    ['And at last “ready”.', 'p+=ContextRefreshedEvent, ^o'],
  ]),
  sc(`a start /v || b error: wrong URL /b || c 3 a.m.: first invoice /h
      n $beans created=0`, [
    ['Why does Spring create everything at once?', '-b,c'],
    ['Eager: everything at the start.', 'n=300, ^a'],
    ['A wrong URL? You see it at deployment.', 'a>>b!'],
    ['Lazy would mean: the start is fast …', 'n=12:g, -b'],
    ['… and the error comes at night, with the first customer.', '+c,b, c>b!'],
    ['So lazy only for single, heavy, rarely used things.', 'L0'],
  ], '@Lazy @Component class PdfEngine { … }'),
  sc(`c context /g
      s scan: @Component /v || b @Bean method /v || h by hand: registerBean /h || i @Import /v`, [
    ['Four ways into the container.', ''],
    ['Your own classes: annotation, is found.', 's>c'],
    ['Foreign classes: a method that builds them.', 'b>c'],
    ['A number you only know at run time: by hand, in a loop.', 'h>c, h>c, h>c, L0'],
    ['Whole configurations: @Import. That is how Boot starters work.', 'i>c'],
  ], 'for (String t : tenants) registry.registerBean(t, Tenant.class, …);'),
  sc(`u you /v || c container /g
      a cardPayment /h || b payPalPayment /h
      x >answer:3:300`, [
    ['Ask by type. Exactly one: here it is.', '-b, u>c Payment?, c>a, x+=cardPayment'],
    ['Now there are two.', '+b, u>c Payment?, x+=✗ NoUniqueBeanDefinition'],
    ['With a name it is clear again.', 'u>c "cardPayment", c>a, x+=cardPayment'],
    ['A name that does not exist.', 'u>c! "cash", x+=✗ NoSuchBeanDefinition'],
    ['Right name, wrong type.', 'x+=✗ BeanNotOfRequiredType'],
    ['In your own code: don’t ask, let it be given.', '^c, L0'],
  ], 'getBeansOfType(Payment.class)  →  Map of name → bean'),
  sc(`c ApplicationContext /g
      m messages /v || r resources /v || e events /v || n environment /v
      a Order saved /g || b rates.csv /g || d OrderPlaced /g || f port 8080 /g`, [
    ['What the context can do on top.', '-a,b,d,f'],
    ['Texts in the user’s language.', 'c>m, m>>a'],
    ['Files, wherever they are: class path, disk, web.', 'c>r, r>>b, L0'],
    ['News from one bean to others.', 'c>e, e>>d'],
    ['Settings from many sources.', 'c>n, n>>f'],
    ['All of it can be injected too.', '^c'],
  ], 'loader.getResource("classpath:rates.csv")'),
  sc(`p parent: services /v
      a child: web /g || b child: admin /h
      q OrderService? /v`, [
    ['Contexts can have parents.', 'a~p, b~p'],
    ['The child looks for something: not at home.', 'q>a'],
    ['Then it asks the parent. Found.', 'a>p, p>a, a:g'],
    ['The other way round? The parent does not know its children.', 'p>a!, p:b'],
    ['Classic trap in old WARs: a transaction in the wrong context.', 'L0'],
    ['Boot uses a single context.', 'p:d'],
  ], 'child.setParent(root);'),
  sc(`e SIGTERM /b || c close() /v
      w web server /h || s OrderService /g || d DataSource /g`, [
    ['The end is as orderly as the beginning.', 'e>c'],
    ['First: no new requests.', 'c>w, w:d'],
    ['Then the users …', 'c>s, s:d'],
    ['… and only then what they used.', 'c>d, d:d'],
    ['Reverse order of creation.', '^c'],
    ['In a plain main: try-with-resources, otherwise nothing happens.', 'L0'],
  ], 'try (var context = new AnnotationConfigApplicationContext(App.class)) { … }'),
  sc(`a context 1 /g || b context 2 /b
      m Mailer /g || n Mailer /b
      p pool 10 /g || q pool 10 /b
      i invoice || c $mails sent=0`, [
    ['Every invoice goes out twice. Why?', '-b,n,q, a~m, m~p'],
    ['Somebody wrote “new …Context” in a helper class.', 'L0!'],
    ['That is a complete SECOND application.', '+b,n,q, b~n, n~q'],
    ['A second pool, a second scheduler.', '^q'],
    ['Both send.', 'm>i, n>i!, c=2:b'],
    ['One application, one context. The rest by injection.', '-b,n,q, c=1:g'],
  ], 'new AnnotationConfigApplicationContext(AppConfig.class).getBean(Mailer.class)'),
  qa('Where did it get stuck?', [['ClassNotFound', 'reading', 'Recipes.'], ['placeholder ${…}', 'adapting', 'A value is missing.'], ['No qualifying bean', 'creating', 'Something is missing.'], ['Port already in use', 'starting', 'Right at the end.'], ['ApplicationRunner', 'after it', 'Your own code.']], 'Definitions before instances.'),
];

const scanning = [
  sc(`m com.shop.ShopApplication /v || s com.mailing.MailService /h
      o OrderService /v`, [
    ['@Service is there. It compiles.', '^s'],
    ['Start: “MailService could not be found”.', 'o>s!, L0!'],
    ['Look at the package: com.mailing.', 's:b'],
    ['Spring only searches from com.shop downwards.', 'm>o'],
    ['Nobody looked in the other house.', 's:d'],
  ], 'Parameter 0 of constructor in OrderService required a bean of type MailService'),
  sc(`a class /g || b static nested /g || c inner class /b || d abstract /b || e interface /b
      s scan /v || o priceFormatter /g`, [
    ['@Component: “make one of me and look after it”.', '-o, L0'],
    ['A normal class: yes.', 's>a, a>>o'],
    ['Nested and static: works too.', 's>b'],
    ['Inner: it would need an outer object. No.', 's>c!'],
    ['Abstract or interface: nothing to create.', 's>d!, s>e!'],
    ['A bean, one single object.', '^o'],
  ], '@Component class PriceFormatter { … }'),
  sc(`c @Component /v
      s @Service /g || r @Repository /h || k @Controller /h
      x says: logic || y translates DB errors /h || z looks for URLs /h`, [
    ['Three annotations, one root.', '-x,y,z, s~c, r~c, k~c'],
    ['All three carry @Component. So the scan finds them all.', 'c>s, c>r, c>k'],
    ['@Service: technically nothing more. A signpost for readers.', 's>>x'],
    ['@Repository: database errors become Spring exceptions.', 'r>>y'],
    ['@Controller: its methods get URLs. With @Component: 404!', 'k>>z'],
  ], '@Component public @interface Service { … }'),
  sc(`a com.shop /g
      b com.shop.order /g || c com.shop.mail /g || d com.mailing /b
      m ShopApplication /v`, [
    ['Where does Spring look?', ''],
    ['In the package of the main class …', 'm>a'],
    ['… and in everything below.', 'a>b, a>c'],
    ['Beside it: no.', 'a>d!'],
    ['So the main class belongs right at the top.', '^m'],
    ['Or you name the other house explicitly.', 'd:g, m>d, L0'],
  ], '@SpringBootApplication(scanBasePackages = {"com.shop", "com.mailing"})'),
  sc(`m Main without package /b
      a your classes /g || b Spring /b || c Hibernate /b || d Jackson /b`, [
    ['The main class has no package line.', 'm:h'],
    ['Then the starting point is: nothing. That is, everything.', 'm:b'],
    ['Your classes …', 'm>a'],
    ['… and those of ALL libraries.', 'm>b!, m>c!, m>d!'],
    ['Strange beans, name clashes, a start that takes for ever.', 'L0!'],
    ['One line cures it: package com.shop;', 'm=com.shop.Main:g, b,c,d:d, L1'],
  ], 'ConflictingBeanDefinitionException: … conflicts with existing\npackage com.shop;'),
  sc(`f OrderService.class /v || r reader /h || d definition /g || j JVM /d
      g Helper.class /v`, [
    ['How does it know what is in a class?', '-d'],
    ['It reads the bytecode, like a text.', 'f>r'],
    ['@Service found: a recipe.', 'r>>d'],
    ['No annotation? Put it back.', 'g>r, g:d'],
    ['The JVM has not loaded anything yet!', '^j'],
    ['That is why thousands of files are no problem.', 'L0'],
  ], 'classpath*:com/shop/**/*.class'),
  sc(`h class|bean name /d
      a OrderService|orderService /g
      b URLRepo|URLRepo /h
      c @Service("mail")|mail /v`, [
    ['What is the bean called?', 'a1:d, b1:d, c1:d'],
    ['First letter small.', 'a1:g'],
    ['Two capitals at the start: stays as it is!', 'b1:h'],
    ['Or you say it yourself.', 'c1:v'],
    ['Two classes with the same name in different packages: error.', 'L0!'],
  ], 'ConflictingBeanDefinitionException'),
  sc(`p com.shop /v
      a OrderService /v || b AbstractRepo /v || c Payment (interface) /v
      d Outer.Nested /v || e Outer.Inner /v || f URLRepo /v
      n $found=0`, [
    ['Live: who is found?', ''],
    ['OrderService: yes.', 'p>a, a:g, n=1'],
    ['Abstract, interface: no.', 'p>b!, p>c!, b,c:d'],
    ['The static nested one: yes.', 'p>d, d:g, n=2'],
    ['The inner one: no.', 'p>e!, e:d'],
    ['URLRepo: yes, and it keeps its capitals.', 'p>f, f:g, n=3'],
  ]),
  sc(`s @Service /v || t @Transactional /v
      u @UseCase /g
      a ShipOrder /h || b CancelOrder /h || c PlaceOrder /h`, [
    ['The same two annotations on twenty classes?', '-u, s>a, t>a, s>b, t>b'],
    ['Put them together into one of your own.', '+u, s>u, t>u'],
    ['It speaks the language of your application.', 'u>a, u>b, u>c'],
    ['A new rule for all use cases? One place.', '^u'],
    ['And whoever reads the class knows at once what it is.', 'L0'],
  ], '@Target(TYPE) @Retention(RUNTIME) @Service @Transactional\npublic @interface UseCase {}'),
  sc(`a your class /g || b foreign class /b || c two of one kind /h
      x @Component /v || y @Bean method /g`, [
    ['When annotation, when method?', ''],
    ['Your own class: annotation, finished.', 'a>x'],
    ['ObjectMapper belongs to somebody else: you cannot annotate it.', 'b>x!'],
    ['A method builds it.', 'b>y, L0'],
    ['Two data sources, a condition, a builder: method too.', 'c>y'],
    ['Both in one application: normal.', '^x,y'],
  ], '@Bean ObjectMapper mapper() { … }'),
  sc(`c @Controller /h || s @Service /g || r @Repository /v || d database
      x discount rule /b || y SQL /b`, [
    ['The names describe an order.', '-x,y, c>s, s>r, r>d'],
    ['Speaks HTTP.', '^c'], ['Decides.', '^s'], ['Stores.', '^r'],
    ['A discount in the repository? SQL in the controller? Called right, built wrong.', '+x,y, x@r, y@c'],
    ['Spring does not notice. You have to.', '-x,y, L0'],
  ], 'controller → service → repository'),
  sc(`a annotation there? /v || b package below main? /v || c concrete class? /v
      d profile active? /v || e on the class path? /v || f test slice? /v
      b0 bean not found /b`, [
    ['“Could not be found”. Six questions, in this order.', ''],
    ['@Component on the class, not on the interface?', 'a:g'],
    ['Below the main class?', 'b:g'],
    ['Not abstract?', 'c:g'],
    ['Only for another profile?', 'd:h'],
    ['Is the module in the project at all?', 'e:g'],
    ['And @WebMvcTest only loads the web part!', 'f:h, L0'],
  ], 'logging.level.org.springframework.context.annotation=debug'),
  qa('Symptom and cause.', [['bean not found', 'other package', 'Next door.'], ['404 everywhere', '@Component on a controller', 'No URLs.'], ['name conflict', 'same name twice', 'Give one another name.'], ['strange start errors', 'no package line', 'Everything is scanned.']], 'Own package and everything below.'),
];

const jconfig = [
  sc(`c AppConfig /v
      o orders(): ds() /h || u users(): ds() /h
      a DataSource A /g || b DataSource B? /b`, [
    ['ds() is called twice, and inside it says new.', '-a,b, c~o, c~u'],
    ['First call: a pool.', 'o>>a'],
    ['Second call: Java would create a second one …', 'u>>b!'],
    ['… but you get the SAME one!', '-b, u>a'],
    ['Java does not do that. So who does?', '^c, L0'],
  ], 'new OrderRepo(ds())   …   new UserRepo(ds())'),
  sc(`m clock() /v || c container /h || b %bean;name=clock;type=Clock /g`, [
    ['A method as a recipe.', '-b, L0'],
    ['Spring calls it once.', 'c>m, m>c Clock'],
    ['Method name = bean name. Return type = type.', 'c>>b'],
    ['Inside you may do anything: if, loops, builders.', '^m'],
    ['What you return becomes the bean.', '^b'],
  ], '@Bean Clock clock() { return Clock.systemUTC(); }'),
  sc(`d dataSource() /v || o orders(ds) /h
      p <db> DataSource /g || r OrderRepo /g`, [
    ['The repo needs the data source. Simply as a parameter.', '-p,r, L0'],
    ['Spring sees the parameter and gets that one first.', '^o, d>>p'],
    ['Passes it in.', 'p>o'],
    ['And calls the method.', 'o>>r'],
    ['It does not matter in which class or file the other one stands.', '^d'],
    ['The clearest way. No self-call, no magic.', '^o'],
  ], '@Bean OrderRepo orders(DataSource ds) { return new OrderRepo(ds); }'),
  sc(`o orders() /v || x AppConfig$$SpringCGLIB$$0 /h || s real ds() /g
      m map: ds → pool /g`, [
    ['The secret: your class is not used at all, but a subclass.', '-m, x~s'],
    ['orders() calls ds(). It lands in the subclass.', 'o>x ds()'],
    ['“Is there one already?” No: call the real method.', 'x>s, s>>m'],
    ['The next call.', 'o>x ds()'],
    ['There is one. Give back the same.', 'x>m, m>x, x>o'],
    ['That is why the methods must not be private or final.', 'L0'],
  ], 'ds() { return creating("ds") ? super.ds() : beanFactory.getBean("ds"); }'),
  sc(`c Config (no subclass) /v
      s Spring calls ds() /g || o orders() calls ds() /b || u users() calls ds() /b
      a pool 1 /g || b pool 2 /b || d pool 3 /b`, [
    ['proxyBeanMethods = false: no subclass, faster start.', '-a,b,d, L0'],
    ['Spring calls ds(): the bean.', 's>>a'],
    ['Your own call is now quite ordinary Java: a second pool!', 'o>>b!'],
    ['And a third. Nobody closes them.', 'u>>d!'],
    ['So with lite: ALWAYS parameters.', 'o=orders(ds):g, u=users(ds):g, -b,d, a>o, a>u'],
  ], '@Configuration(proxyBeanMethods = false)'),
  sc(`f full /g || l lite /h
      a pool || b pool || c pool || d pool
      n $full=0 || m $lite=0`, [
    ['The same configuration twice. Count the constructor calls.', '-a,b,c,d'],
    ['Full: bean, and both repos share it.', 'f>>a, n=1:g'],
    ['Lite: the bean …', 'l>>b, m=1'],
    ['… plus one for each repo.', 'l>>c, l>>d, m=3:b'],
    ['1 against 3. And with 10 connections each that is 30.', '^n,m'],
  ]),
  sc(`a AppConfig /v
      p PaymentConfig /g || m MailConfig /g || w WebConfig /g
      e @EnableMail /h`, [
    ['800 lines in one class? Cut by topic.', '-p,m,w,e, a:b'],
    ['Three small ones, included with @Import.', 'a:v, a>>p, a>>m, a>>w'],
    ['And @Import can be hidden in an annotation of your own.', '+e, e>m, L0'],
    ['So @EnableScheduling and the like are no magic.', '^e'],
    ['They import a configuration. That is all.', 'L0'],
  ], '@Retention(RUNTIME) @Import(MailConfig.class) public @interface EnableMail {}'),
  sc(`b create /v || s start() /g || u in use /g || e stop() /h
      d shared DataSource /b`, [
    ['A foreign class that you cannot annotate, but which wants to be started.', '-s,u,e,d, L0'],
    ['Name the method: start.', 'b>>s'], ['Works.', 's>>u'], ['At the end: stop.', 'u>>e'],
    ['And if you say nothing? Spring GUESSES: close() or shutdown().', '^e'],
    ['Usually nice. If the object belongs to somebody else: switch it off.', '+d, e>d!, L1'],
  ], '@Bean(initMethod = "start", destroyMethod = "stop")\n@Bean(destroyMethod = "")'),
  sc(`p BeanPostProcessor /h || c AppConfig /v
      a bean a || b bean b || d bean d`, [
    ['A post-processor has to be there BEFORE all the others.', '^p'],
    ['It stands in AppConfig as a normal method. So first AppConfig …', 'p>c!'],
    ['… and everything that is injected there. Too early!', 'c>a!, c>b!, a,b:b'],
    ['a and b then miss the processing.', 'L0!'],
    ['static: the method needs no AppConfig object.', 'c:d, a,b:n, p:g, L1'],
    ['Now everybody passes through.', 'p>a, p>b, p>d, a,b,d:g'],
  ], 'Bean … is not eligible for getting processed by all BeanPostProcessors\n@Bean static BeanPostProcessor timing() { … }'),
  sc(`m MailClient? /v
      p @Profile("dev") /h || c @Conditional /h || b @ConditionalOnProperty /h
      y bean /g || n no bean /d`, [
    ['Some beans should only be there sometimes.', '-y,n'],
    ['Only in development.', '^p, m>p'],
    ['Behind it is something general: a class that answers yes or no.', '^c, m>c'],
    ['Yes: the recipe is registered.', 'c>>y'],
    ['No: as if it had never been written.', 'c>>n!'],
    ['Boot’s whole automatic configuration is made of this.', '^b, L0'],
  ], '@Bean @ConditionalOnProperty("shop.mail.enabled") MailClient mail() { … }'),
  sc(`a ConfigA: clock() /v || b ConfigB: clock() /h
      k %bean clock;from=? /g`, [
    ['Two configurations, the same name.', ''],
    ['A comes first.', 'a>k, k.from=ConfigA'],
    ['Then B.', 'b>k, k.from=ConfigB:h'],
    ['Plain Spring: the later one wins, without a word.', 'a:d'],
    ['Boot says no and does not start. Better.', 'k.from=✗:b, L0!'],
    ['Give them different names.', 'b=ConfigB: testClock():g, k.from=ConfigA:g, a:v'],
  ], 'The bean \'clock\' could not be registered. … overriding is disabled.'),
  sc(`a PaymentConfig /g || b MailConfig /g || c GodConfig: 800 lines /b
      x builds /g || y calculates /b || z test: ContextRunner /v`, [
    ['What does a good configuration look like?', '-x,y,z'],
    ['One class per topic. Not one per bean, not one for all.', '^a,b'],
    ['It builds.', 'a>>x'],
    ['It does not calculate: business logic does not belong here.', 'c>>y!'],
    ['And it can be tested, in milliseconds.', '+z, z>a, L0'],
  ], 'new ApplicationContextRunner().withUserConfiguration(PaymentConfig.class)'),
  qa('What you need when.', [['foreign class', '@Bean method', 'You cannot annotate it.'], ['dependency', 'method parameter', 'Works in both modes.'], ['another configuration', '@Import', 'By topic.'], ['post-processor', 'static @Bean', 'Early.'], ['do not close', 'destroyMethod = ""', 'It belongs to somebody else.']], 'With parameters you never have to think about full or lite.'),
];

const wiring = [
  sc(`o OrderService /v || p Payment? /h
      c CardPayment /g || y PayPalPayment /h`, [
    ['For months: one payment, one parameter.', '-y, o~p, c>p, p:g'],
    ['Today you add a second class. Touch nothing else.', '+y'],
    ['Start: does not start any more!', 'c>p, y>p, p:b, L0!'],
    ['Two fit. Spring does not guess.', '^c,y'],
    ['How does it decide? This lesson.', 'p:h'],
  ], 'NoUniqueBeanDefinitionException: expected single matching bean but found 2'),
  sc(`a 1 type /v || b 2 @Qualifier /v || c 3 @Primary /v || d 4 @Fallback /v || e 5 name /v
      x card /g || y paypal /g || z invoice /g || w mail /d`, [
    ['A sieve with five layers.', ''],
    ['Type: who is a Payment at all?', '^a, w:d, a>x, a>y, a>z'],
    ['Does the place ask for a label? Then only those.', '^b, b>x, b>y, z:d'],
    ['One left: finished. Otherwise: who is the first choice?', '^c, c>x'],
    ['Then: leave out the emergency solutions.', '^d'],
    ['Last: is the parameter called like a bean?', '^e, e>x, y:d'],
    ['Still two? Exception.', 'L0'],
  ], 'javac -parameters   // otherwise the parameter is called arg0'),
  sc(`c @Primary CardPayment /g || y PayPalPayment /h
      a OrderService /v || b InvoiceService /v || d RefundService /v`, [
    ['“If nobody says anything, take me.”', '^c, L0'],
    ['All existing places go on working.', 'c>a, c>b'],
    ['Whoever wants the other one says so.', 'y>d'],
    ['The PROVIDER decides here, not the user.', '^c'],
    ['Two with @Primary: exception again.', 'y=@Primary PayPal:b, L1!'],
  ], '@Primary @Component class CardPayment implements Payment { … }\nmore than one \'primary\' bean found'),
  sc(`m InMemoryStore @Fallback /h || r RedisStore /g || s service /v`, [
    ['The opposite: “take me only if there is nobody else”.', '-r, L0'],
    ['Alone: it gets the job.', 'm>s, s:g'],
    ['The application brings something of its own …', '+r'],
    ['… and the emergency solution steps back by itself.', 'm:d, r>s'],
    ['Made for libraries. Since Spring 6.2.', '^m'],
  ], '@Fallback @Component class InMemoryStore implements Store { … }'),
  sc(`o OrderService /v
      c cardPayment /g || p payPalPayment /h || i @Qualifier("online") /v`, [
    ['The user chooses.', 'L0'],
    ['Exactly this one.', 'p>o, c,i:d'],
    ['The text is compared with the label of the bean.', 'c,i:n, i>o online'],
    ['No label? Then with its name.', 'c>o cardPayment'],
    ['A typing error only shows at the start.', 'o>p! paypalPayment, L0!'],
  ], 'OrderService(@Qualifier("payPalPayment") Payment payment)'),
  sc(`a "reportingDb" /b || b @Reporting /g
      s ReportService /v || d <db> reporting DB /g`, [
    ['A string can be mistyped. The compiler says nothing.', 's>a! "reportngDb"'],
    ['So make an annotation of your own.', 'b:g, L0'],
    ['On the bean …', 'b>d'],
    ['… and at the place where it is needed.', 'b>s'],
    ['They find each other. A typing error does not even compile.', 'd>s, a:d'],
    ['And in the IDE you see who uses it.', '^b'],
  ], '@Qualifier @Retention(RUNTIME) public @interface Reporting {}'),
  sc(`p Payment cardPayment /v
      c cardPayment /g || y payPalPayment /h`, [
    ['Two candidates, no annotation. And yet it starts?', 'L0'],
    ['The parameter happens to be called like a bean.', 'p>c, c:g'],
    ['Somebody tidies up: cardPayment becomes payment.', 'p=Payment payment:h, L1'],
    ['Start fails. Because of a renaming!', 'p>c!, p>y!, p:b, L1!'],
    ['Convenient, but by chance. Better say it.', 'c=@Primary cardPayment:g, c>p, p:g'],
  ], 'OrderService(Payment cardPayment)\nOrderService(Payment payment)'),
  sc(`a check 1: stock /g || b check 2: address /g || c check 3: limit /g || d check 4: fraud /h
      o List<Check> /v
      m Map: card → … | paypal → … /h`, [
    ['Not a choice at all, but: all of them.', '-d,m, L0'],
    ['A list gets every bean of the type, sorted by @Order.', 'a>o, b>o, c>o'],
    ['A new check? A new class, nothing else.', '+d, d>o'],
    ['And a map: name → bean.', '+m'],
    ['Then the data choose at run time: no if, no switch.', '^m, L1'],
  ], 'OrderService(List<Check> checks)\npayments.get(method).pay(amount);'),
  sc(`t Tracker? /h || s service /v
      a Optional /v || b @Nullable /v || c ObjectProvider /g
      n NoTracker /g`, [
    ['Perhaps there is one, perhaps not.', '-n, s>t!'],
    ['Optional: a box that may be empty.', '^a'],
    ['@Nullable: null.', '^b'],
    ['ObjectProvider: ask when you need it.', '^c, L0'],
    ['Nobody there? Then a substitute that does nothing.', 'c>>n, n>s'],
    ['Then the service needs no if.', 's:g'],
  ], 'Tracker t = provider.getIfAvailable(NoTracker::new);'),
  sc(`a OrderRepo: Repo<Order> /g || b UserRepo: Repo<User> /h
      s Service(Repo<Order>) /v`, [
    ['Two repositories, the same interface.', ''],
    ['For Java at run time both are only “Repo”.', '^a,b'],
    ['But Spring reads what stands in angle brackets.', 's>a, s>b'],
    ['Order fits. User does not.', 'b:d, a>s'],
    ['Without any qualifier.', 's:g, L0'],
  ], 'Service(Repo<Order> repo)'),
  sc(`m <db> main DB @Primary /g || r <db> reporting DB /h
      j JdbcTemplate /v || t transactions /v || f Flyway /v || s ReportService /h`, [
    ['A second database comes in.', '-r, m>j, m>t, m>f'],
    ['Now not only you are confused …', '+r, r>j!, r>t!'],
    ['… but everybody who silently expects ONE.', 'j,t,f:b'],
    ['The main one gets @Primary: peace again.', '^m, m>j, m>t, m>f, j,t,f:g'],
    ['The second one gets its own label, template and transactions.', 'r>s, L0'],
  ], 'ReportService(@Reporting JdbcTemplate jdbc)'),
  sc(`a @Autowired /g || b @Inject /v || c @Resource /h
      x by type /g || y by type /v || z by name first /h`, [
    ['Three annotations for the same thing?', '-x,y,z'],
    ['Spring’s own.', 'a>>x'],
    ['The standard. Practically the same, without required.', 'b>>y'],
    ['@Resource looks at the NAME first, only then at the type.', 'c>>z'],
    ['And with a single constructor you need none of them.', 'x,y,z:d, L1'],
  ], '@Resource(name = "payPalPayment") Payment payment;\nOrderService(Payment payment) { … }   // no annotation'),
  qa('Which one when?', [['a clear normal case', '@Primary', 'The provider says it.'], ['substitute in a library', '@Fallback', 'Steps back.'], ['user must choose', '@Qualifier', 'Or an annotation of your own.'], ['data choose', 'Map', 'At run time.'], ['all of them', 'List', 'With @Order.']], 'type → qualifier → primary → fallback → name.'),
];

const scopes = [
  sc(`a Anna /v || b Ben /h
      s CartService: items [ ] /g`, [
    ['A basket in the service. Alone it works perfectly.', 'L0'],
    ['Anna puts in tea.', 'a>s tea, s=CartService: items [tea]'],
    ['Ben puts in a drill.', 'b>s drill, s=CartService: items [tea drill]:h'],
    ['Anna opens her basket: a drill?', 's>a! drill, a:b, s:b'],
    ['There is only ONE CartService for everybody.', '^s, L0!'],
  ], '@Service class CartService { private List<Item> items = new ArrayList<>(); }'),
  sc(`c container /v || o one object /g
      a bean 1 /h || b bean 2 /h || d bean 3 /h`, [
    ['Singleton is the default.', '-o'],
    ['Created at the start, once.', 'c>>o'],
    ['And everyone gets the same.', 'o>a, o>b, o>d'],
    ['One per container and NAME. Two names: two objects.', '^c'],
    ['Not the design pattern: a second context has its own.', 'L0'],
  ], 'c.getBean(X.class) == c.getBean(X.class)   // true'),
  sc(`a request A /v || b request B /h
      s %Controller object;current=–;counter=0 /g`, [
    ['One object, many threads. Spring does not protect anything.', 'L0'],
    ['A writes: Anna.', 'a>s Anna, s.current=Anna'],
    ['B writes: Ben. Over it.', 'b>s Ben, s.current=Ben:h'],
    ['A reads: Ben!', 's>a! Ben, a:b'],
    ['counter++ loses counts in the same way.', 's.counter=1 ≠ 2:b'],
    ['Only final fields. Everything else into parameters and local variables.', 's.current=–, s.counter=–, a:g, s:g'],
  ], 'private Customer current;   // shared!'),
  sc(`c container /v
      a ImportRun 1 /g || b ImportRun 2 /h || d ImportRun 3 /g
      e @PreDestroy /b`, [
    ['Prototype: each time a new one.', '-a,b,d,e, L0'],
    ['Ask.', 'c>>a'], ['Ask again: another one.', 'c>>b'], ['And again.', 'c>>d'],
    ['For helpers that carry state and need injected things.', '^a,b,d'],
    ['After handing over Spring forgets it: nobody calls @PreDestroy.', '+e, c>e!'],
  ], '@Component @Scope("prototype") class ImportRun { … }'),
  sc(`c container /v || i %Importer (singleton);run=? /h
      r ImportRun @1 /g || s ImportRun @2 /d
      n $runs=0`, [
    ['A singleton gets a prototype. How many runs in ten imports?', '-r,s'],
    ['The importer is created once. So ONE run is given to it.', 'c>>r, r>i, i.run=@1'],
    ['Import 1.', 'i>r, n=1'],
    ['Import 2: the same object!', 'i>r!, n=2:b, i.run=@1:b'],
    ['The constructor does not run again. The second one never comes.', '^i'],
    ['A long life freezes a short one.', 'L0!'],
  ], 'importer.start(); importer.start();   // same run @1'),
  sc(`i Importer /h || p ObjectProvider /v || c container /v
      a run @1 /g || b run @2 /g`, [
    ['Solution: not the object, but a counter where you can fetch it.', '-a,b, i~p, p~c'],
    ['When you need one, ask.', 'i>p getObject(), p>c, L0'],
    ['A fresh one.', 'c>>a, a>i'],
    ['Next import: ask again.', 'i>p getObject(), p>c'],
    ['Another one.', 'c>>b, b>i, a:d'],
    ['Clear: you see in the code when something new appears.', '^p'],
  ], 'ImportRun run = runs.getObject();'),
  sc(`i Importer$$CGLIB /h || m newRun() /v || c container /v
      a run @1 /g || b run @2 /g`, [
    ['The same without a provider in the code.', '-a,b, L0'],
    ['Your method is empty. Spring overrides it in a subclass.', '^m, i>m'],
    ['Inside: ask the container.', 'm>c, c>>a'],
    ['Each call a new one.', 'm>c, c>>b'],
    ['In a plain unit test, without Spring: null!', 'm:b, L0!'],
  ], '@Lookup ImportRun newRun() { return null; }   // is overridden'),
  sc(`a request /v || b session /h || c application /g
      x 80 ms~60 /v || y 30 minutes~260 /h || z as long as it runs~600 /g`, [
    ['In the web there are three more lifetimes.', '-x,y,z'],
    ['One per request.', 'a>>x'],
    ['One per user session, in this server’s memory.', 'b>>y'],
    ['One for the whole web application.', 'c>>z'],
    ['The basket: session.', '^b, L0'],
  ], '@Component @SessionScope class Cart { … }'),
  sc(`s CartController (one) /v || p Cart proxy /h
      a Anna’s cart /g || b Ben’s cart /g`, [
    ['One controller, but a basket for each user. How?', ''],
    ['It is given a stand-in that lives long.', 's>p, ^p'],
    ['Anna calls: the stand-in looks: whose session? Anna’s.', 's>p add, p>a, ^a'],
    ['Ben calls: other target.', 's>p add, p>b, ^b'],
    ['The controller always holds the same stand-in.', '^p'],
    ['Outside a request there is no session: exception.', 'p:b, L0!'],
  ], 'IllegalStateException: No thread-bound request found'),
  sc(`r run (proxy) /h
      a ImportRun: 1 /g || b ImportRun: 2 /g || c ImportRun: 0 /b`, [
    ['A proxy in front of a prototype. Looks clever.', '-a,b,c, L0'],
    ['add(1): the proxy gets a new one.', 'r>>a add(1)'],
    ['add(2): the proxy gets ANOTHER one.', 'r>>b add(2)'],
    ['total(): and yet another one. 0!', 'r>>c! total()'],
    ['Correct by the letter, useless in practice.', 'r:b'],
    ['For prototypes: ObjectProvider.', '^a, L0!'],
  ], '@Scope(value = "prototype", proxyMode = TARGET_CLASS)'),
  sc(`s Scope: get and remove /v
      a thread 1 /h || b thread 2 /h
      x object 1 /g || y object 2 /g`, [
    ['A scope is only an interface: where does the object lie?', '-x,y'],
    ['For example: one for each thread.', '^s, L0'],
    ['Thread 1 asks: create, keep.', 'a>s, s>>x'],
    ['Thread 1 again: the same.', 'a>s, s>x'],
    ['Thread 2: a different one.', 'b>s, s>>y'],
    ['Rarely needed. But now you know how session works.', '^s'],
  ], 'c.getBeanFactory().registerScope("thread", new SimpleThreadScope());'),
  sc(`h scope|one per|end /d
      a singleton|name + context|closing /g
      b prototype|request to container|never /b
      c request|HTTP request|its end /v
      d session|user session|timeout /h
      e application|web app|its end /g`, [
    ['The table that is asked for.', 'a:n, b:n, c:n, d:n, e:n'],
    ['Default.', 'a:g'], ['Nobody clears it away.', 'b:b'], ['Short.', 'c:v'], ['Costs memory for each user.', 'd:h'], ['Practically like singleton.', 'e:g'],
  ]),
  qa('Long must not freeze short.', [['singleton', 'final fields only', 'Shared by all threads.'], ['prototype inside it', 'ObjectProvider', 'Fetch each time.'], ['session inside it', 'proxy', 'Finds the right one.'], ['@PreDestroy at prototype', 'never', 'Do it yourself.']], 'Whoever lives longer needs a detour to those who live shorter.'),
];

const life = [
  sc(`k constructor /v || r PriceRepo /g
      o %PriceCache;repo=null;prices=? /h`, [
    ['The repository exists. The annotation is there.', 'L0'],
    ['And yet: NullPointerException in the constructor.', 'k>o, o.prices=✗ NPE:b, L1!'],
    ['Because at that moment the field is still empty.', '^o'],
    ['Spring fills it only afterwards.', 'r>o, o.repo=✓:g'],
    ['Too late. So what is the order?', 'L0'],
  ], '@Autowired PriceRepo repo;\nPriceCache() { prices = repo.loadAll(); }'),
  sc(`a constructor /v || b injection /v || c Aware /v || d @PostConstruct /h
      e proxy /h || f in use /g || g @PreDestroy /b`, [
    ['A bean’s life in seven stations.', '-b,c,d,e,f,g'],
    ['It is born.', '^a'], ['Its fields are filled.', 'a>>b'], ['It learns its name and its context.', 'b>>c'],
    ['Everything there: get ready.', 'c>>d'], ['Perhaps a stand-in is put in front.', 'd>>e'],
    ['The long part.', 'e>>f'], ['And clearing up.', 'f>>g'],
  ], 'new → @Autowired → setBeanName → @PostConstruct → proxy → … → @PreDestroy'),
  sc(`r PriceRepo /g || p %PriceCache;repo=✓;prices=(empty) /v`, [
    ['@PostConstruct: called once, when everything is in.', 'L0'],
    ['Now the repository is there.', '^r'],
    ['Load.', 'p>r, r>p 500 prices, p.prices=500:g'],
    ['Good for: checking settings, a small cache.', '^p'],
    ['If it throws, the application does not start. That is right.', 'p:b'],
    ['Needed less often than you think: the constructor can often do it.', 'p:g, L1'],
  ], '@PostConstruct void load() { prices = Map.copyOf(repo.loadAll()); }\nPriceCache(PriceRepo repo) { prices = Map.copyOf(repo.loadAll()); }'),
  sc(`m fill() /b || x proxy: transaction /d || w web server /d || o other beans /d`, [
    ['@PostConstruct with @Transactional. Looks good.', 'L0'],
    ['But the proxy does not exist yet!', 'm>x!, x:d'],
    ['So: no transaction. Without any message.', 'L0!'],
    ['Other beans may not be finished …', 'm>o!'],
    ['… and the server does not answer. Ten minutes of loading: Kubernetes shoots you.', 'm>w!'],
    ['Real work belongs after the start.', 'm:h'],
  ], '@PostConstruct @Transactional void fill() { … }   // no transaction'),
  sc(`a all singletons there /v || b context ready /v || c runner /g || d ready event /g
      p proxy: transaction /g`, [
    ['After the start there are several hooks.', '-b,c,d,p'],
    ['All objects are there.', '^a'],
    ['The context reports: refreshed.', 'a>>b'],
    ['ApplicationRunner: your work, with everything there.', 'b>>c, L0'],
    ['Now the proxy exists too: transactions work.', 'c>>p'],
    ['Only then: “I am ready for requests”.', 'c>>d'],
  ], '@Bean ApplicationRunner fill(PriceService s) { return args -> s.fill(); }'),
  sc(`c context /v
      a OrderService /g || r OrderRepo /g || d DataSource /g`, [
    ['Created: from right to left.', '-a,r,d'],
    ['First the data source …', 'c>>d'], ['… then who needs it.', 'd>>r, r>>a'],
    ['Closing: the other way round.', 'c>a, a:d'],
    ['When OrderService clears up, its repo still works.', 'c>r, r:d'],
    ['Last the data source.', 'c>d, d:d, L0'],
  ], '@PreDestroy void stop() { pool.shutdown(); }'),
  sc(`a SIGTERM /g || b close() /g || k kill -9 /b || o OutOfMemory /b || p prototype /b
      d @PreDestroy /h`, [
    ['Does it always come?', ''],
    ['Orderly shutdown: yes.', 'a>d, d:g'],
    ['Closed yourself: yes.', 'b>d'],
    ['kill -9: no farewell.', 'k>d!, d:b'],
    ['Crash: no.', 'o>d!'],
    ['Prototype: never.', 'p>d!'],
    ['So: never something there that MUST happen.', 'd:h, L0'],
  ], 'plain main: context.registerShutdownHook();'),
  sc(`o OrderService /v || p BeanPostProcessor /h || x OrderService proxy /g || u everyone else`, [
    ['What you get is not always what was created.', '-x'],
    ['The object is ready. A post-processor looks at it.', 'o>p'],
    ['@Transactional on it? Then a stand-in.', 'p>>x'],
    ['And only this one is known to the others.', 'x>u, ^x'],
    ['The original sits behind it.', 'x>o'],
    ['this inside the class is the original: a call past the proxy!', '^o, L0'],
  ], 'postProcessAfterInitialization(bean, name) → proxy'),
  sc(`m migration /h || r OrderRepo /g || d database`, [
    ['The table must be there before the repo reads.', ''],
    ['But in the code nobody sees that the two belong together.', 'r>d!, r:b'],
    ['Say it: @DependsOn.', 'r~m, L0'],
    ['Now the migration comes first.', 'm>d create table, m:g'],
    ['Then the repo.', 'r>d, r:g'],
    ['Better: a real parameter. Then you see it.', '^r'],
  ], '@Component @DependsOn("migration") class OrderRepo { … }'),
  sc(`d DataSource /v || s service /v || p poller /h || w web server /g
      q queue /h`, [
    ['The poller fetches messages. When may it begin?', ''],
    ['Only when everything it needs is there.', '^d,s'],
    ['start(): in phases, late.', 'p:g, q>p, L0'],
    ['Then the server.', '^w'],
    ['At the end the reverse: first stop fetching …', 'w:d, p:d'],
    ['… then remove the things it needed.', 's:d, d:d'],
  ], 'class Poller implements SmartLifecycle { start() … stop() … getPhase() }'),
  sc(`k Kubernetes /v || l load balancer /h
      a old pod /g || b new pod /h
      r running request /v`, [
    ['A new version is coming. Nobody is to notice.', '-b,r, l>a'],
    ['The new one is started; when it is ready it gets requests.', 'k>>b, l>b, b:g'],
    ['The old one: SIGTERM.', 'k>a! SIGTERM, a:h'],
    ['Running requests may finish.', '+r, r>a'],
    ['The balancer needs a few seconds to notice. So wait briefly!', 'l>a!'],
    ['Then it ends. Nobody lost anything.', '-r, a:d, L0'],
  ], 'spring.lifecycle.timeout-per-shutdown-phase=30s'),
  sc(`a create /v || b fill /v || c initialise /h || d wrap /h || e use /g || f clean up /b
      x final fields || y small cache || z transactions`, [
    ['The answer in two minutes: first the order …', '-x,y,z'],
    ['Create, fill, initialise, wrap, use, clean up.', 'a>b, b>c, c>d, d>e, e>f'],
    ['… then the consequences.', '^a'],
    ['In the constructor: dependencies.', 'a>>x'],
    ['In @PostConstruct: checks and small things.', 'c>>y'],
    ['Work with transactions: only after wrapping.', 'd>>z, L0'],
  ], '@PostConstruct → afterPropertiesSet → initMethod'),
  qa('Which hook for what?', [['check settings', 'constructor', 'Or @PostConstruct.'], ['work with transactions', 'ApplicationRunner', 'The proxy is there.'], ['ready for requests', 'ApplicationReadyEvent', 'At the very end.'], ['queue consumer', 'SmartLifecycle', 'Start and stop.'], ['close threads', '@PreDestroy', 'If it comes.']], 'create → fill → initialise → wrap → use → clean up.'),
];

const events = [
  sc(`o OrderService /b
      a repo /v || b mail /v || c stock /v || d statistics /v || e loyalty /v`, [
    ['placeOrder saves. And then …', '-b,c,d,e, o:g, o>a'],
    ['… sends a mail …', 'o>>b'], ['… reduces stock, counts …', 'o>>c, o>>d'], ['… gives points. Each team adds a line.', 'o>>e'],
    ['Seven parameters. And if the mail fails, the order fails.', 'o:b, b>o!, L0!'],
    ['OrderService knows everybody. It should not.', '^o'],
  ], 'OrderService(repo, mail, stock, stats, loyalty, …)'),
  sc(`d recipes /v || f BeanFactoryPostProcessor /h
      b bean /g || p BeanPostProcessor /h || x bean or proxy /g`, [
    ['Two points at which you can intervene.', '-b,p,x'],
    ['Before: change the recipes.', 'd>f, f>d, ^f'],
    ['Then the objects are made.', 'd>>b'],
    ['After: look at each one …', 'b>>p'],
    ['… and perhaps give back something else.', 'p>>x'],
    ['Recipe or dish. Mix them up and you are too late.', '^f,p'],
  ], 'definitions → BFPP → instances → BPP'),
  sc(`c ConfigurationClassPostProcessor /h
      a @Configuration /v || b @ComponentScan /v || d @Bean /v
      x recipe /g || y recipe /g || z recipe /g`, [
    ['Who actually reads your annotations?', '-x,y,z'],
    ['A BeanFactoryPostProcessor. This one.', '^c'],
    ['It reads …', 'a>c, b>c, d>c'],
    ['… and writes recipes.', 'c>>x, c>>y, c>>z'],
    ['A second one replaces ${…} by values.', '^x'],
    ['You can write one yourself. Rarely necessary.', 'y=recipe: lazy:h, L0'],
  ], 'factory.getBeanDefinition("cache").setLazyInit(true);'),
  sc(`o %object;repo=null;ready=no /v
      a @Autowired processor /h || p @PostConstruct processor /h || x proxy creator /h
      y proxy /g`, [
    ['And who fills the fields?', '-y'],
    ['Also a post-processor.', 'a>o, o.repo=✓:g'],
    ['Who calls @PostConstruct? Another one.', 'p>o, o.ready=yes:g'],
    ['Who puts the transaction round it? The next one.', 'o>x, x>>y'],
    ['A bare factory without them: @Autowired is ignored!', 'a:d, o.repo=null:b, L0!'],
    ['So nearly all of “Spring” is post-processors.', '^a,p,x'],
  ], 'DefaultListableBeanFactory alone: @Autowired is ignored'),
  sc(`b PriceService /v || p TimedPostProcessor /h || x proxy /g || u caller /v
      t >log:3:240`, [
    ['Measure everything that carries @Timed. Without touching it.', '-x'],
    ['Each bean comes past. “Does it have @Timed?”', 'b>p, L0'],
    ['Yes: put a proxy in front.', 'p>>x'],
    ['A call.', 'u>x price(), x>b'],
    ['Before and after: the clock.', 'b>x, x>u, t+=price() 12 ms'],
    ['One place, for all classes.', '^p'],
  ], 'return hasTimed(bean) ? proxy(bean) : bean;'),
  sc(`o OrderService /v || e %OrderPlaced;orderId=7;total=120 /h || p publisher /g`, [
    ['Do not give orders to everybody. Just say what happened.', '-e, L0'],
    ['An event: a small record. No base class.', '+e'],
    ['Off to the publisher.', 'o>e, e>p'],
    ['OrderService does not know who is listening. Or whether anybody is.', 'o:g'],
    ['The name in the past tense: it has already happened.', '^e'],
  ], 'events.publishEvent(new OrderPlaced(order.id(), order.total()));'),
  sc(`e OrderPlaced: total 120 /h
      a on(OrderPlaced) /g || b on(Object) /g || c on(UserCreated) /v || d total > 500 /v`, [
    ['Who hears it? The parameter type decides.', 'L0'],
    ['Exactly the type: yes.', 'e>a'],
    ['Object: hears everything.', 'e>b'],
    ['Another event: no.', 'e>c!, c:d'],
    ['A condition: only large orders.', 'e>d!, d:d, L1'],
    ['Any number of listeners. A new one: one class more.', '^a,b'],
  ], '@EventListener void on(OrderPlaced e) { … }\n@EventListener(condition = "#e.total > 500") void big(OrderPlaced e)'),
  sc(`p publishEvent /v || a stock 5 ms /g || b mail 2 s /h || c statistics /g
      t $thread=main || u customer /v`, [
    ['“Events run in the background.” No!', 't=main:h'],
    ['First listener, same thread.', 'p>a'],
    ['Second: the mail server is slow. Everybody waits.', 'a>b, b:b'],
    ['Third.', 'b>c'],
    ['Only then does publishEvent return.', 'c>p, p>u after 2 s'],
    ['And if one throws, your order throws.', 'b>p!, p:b, L0'],
  ], 'publishEvent(e) returns when all listeners have finished'),
  sc(`t transaction /v || c commit /g || r rollback /b
      m mail: “order placed” /h || w other thread /v`, [
    ['The mail goes out. Then the transaction fails. Embarrassing!', '-c,w, t>m, t>r!, m:b'],
    ['Better: wait for the commit.', '-r, m:h, L0'],
    ['Saved …', 't>>c'],
    ['… and only now the listener.', 'c>m, m:g'],
    ['With @Async on another thread: nobody waits.', '+w, c>w, w>m, L1'],
    ['Rollback? Then the event is simply dropped.', 'L0'],
  ], '@TransactionalEventListener\n@Async @TransactionalEventListener void on(OrderPlaced e) { … }'),
  sc(`c commit ✓ /g || x crash /b || m mail /d
      o outbox table /g || w worker /v`, [
    ['Saved. Then somebody pulls the plug.', '-o,w, c>x!, x>m!'],
    ['The event was only in memory. The mail never comes.', 'm:b'],
    ['Write it into a table, in the SAME transaction.', '+o, x:d, c>o, L0'],
    ['Both or neither.', '^c,o'],
    ['A worker fetches it and sends. Again, if necessary.', '+w, o>w, w>m, m:g'],
    ['Then it can happen twice. But never not at all.', '^m'],
  ], 'insert into outbox(event) …   -- in the same transaction'),
  sc(`a starting /v || b environment /v || c context refreshed /g || d started /g || e ready /g || f closed /b`, [
    ['The container itself talks as well.', '-b,c,d,e,f'],
    ['I am starting. Settings are there.', 'a>>b'], ['All beans exist.', 'b>>c'], ['Started. Now the runners.', 'c>>d'], ['Ready for requests.', 'd>>e, L0'], ['And at the end: closing.', 'e>>f'],
  ], '@EventListener(ApplicationReadyEvent.class) void ready() { … }'),
  sc(`a direct call /g || b event /h || c message (Kafka) /v
      x I need the result || y others may react || z must arrive; other service`, [
    ['Events everywhere now? No.', '-x,y,z'],
    ['You need the answer: call. You can follow it in the IDE.', 'a>>x'],
    ['Others are to react and you do not care who: event.', 'b>>y'],
    ['It has to arrive, even in another service: message.', 'c>>z'],
    ['Too many events: nobody knows any more what happens after what.', 'b:b'],
  ]),
  qa('What to remember.', [['change recipes', 'BeanFactoryPostProcessor', 'Before all objects.'], ['wrap objects', 'BeanPostProcessor', 'After creation.'], ['react', '@EventListener', 'Same thread!'], ['mail after saving', 'AFTER_COMMIT', 'Not before.'], ['must not get lost', 'outbox', 'A table.']], 'Extend without changing the original.'),
];

const env = [
  sc(`c code: prod-db /b || p <db> production /g || t <db> test DB /v || d test /h`, [
    ['The address of the database stands in the code.', 'c>p, L0'],
    ['For tests: one line out, another one in.', 'c=code: test-db:h, c>t, L1'],
    ['One evening somebody forgets it.', 'c=code: prod-db:b, L0!'],
    ['The test clears all tables. The real ones.', 'd>c, c>p! delete, p:b'],
    ['Settings do not belong in the code.', '^c'],
  ], 'new HikariDataSource("jdbc:postgresql://prod-db/shop", "shop", "s3cret")\n// new HikariDataSource("jdbc:…test")   // remember!'),
  sc(`q db.url? /v
      a -Ddb.url=A /g || b DB_URL=B /h || c file: C /v
      r $answer=?`, [
    ['One question, several sources, one above the other.', ''],
    ['Ask from top to bottom. First hit wins.', 'q>a, r=A:g, b,c:d'],
    ['Without the first one:', '-a, b,c:n'],
    ['The environment variable.', 'q>b, r=B:h, c:d'],
    ['And without that the file.', '-b, c:v, q>c, r=C:v'],
    ['DB_URL and db.url are the same key.', 'L0'],
  ], 'DB_URL=B java -Ddb.url=A -jar shop.jar   → A'),
  sc(`k report.limit /v || e environment /h || v "50" /h || s %ReportService;limit=? /g`, [
    ['A value into the constructor.', '-v, L0'],
    ['Look up the key.', 'k>e'],
    ['Found: a text.', 'e>>v'],
    ['The parameter is int: turn it into a number.', 'v>s 50, s.limit=50:g'],
    ['Nothing found? Behind the colon stands the default: 100.', 'v=– :d, s.limit=100:h'],
    ['Many values that belong together: rather a class of their own.', 'L1'],
  ], 'ReportService(@Value("${report.limit:100}") int limit)\n@ConfigurationProperties("report") record ReportProps(int limit, …) {}'),
  sc(`v \${db.url} /v || e environment: nothing /d
      a plain Spring /h || b Spring Boot /g
      x "\${db.url}" /b || y start fails /g`, [
    ['Nobody has supplied db.url. What then?', '-x,y, v>e!'],
    ['Plain Spring: hands over the literal text.', 'a>>x!'],
    ['Much later: “invalid JDBC URL”. Searching for hours.', '^x'],
    ['Boot: refuses at once. With the name of the key.', 'b>>y, L0'],
    ['In plain Spring you switch that on yourself.', 'L1'],
  ], 'Could not resolve placeholder \'db.url\' in value "${db.url}"\n@Bean static PropertySourcesPlaceholderConfigurer pspc()'),
  sc(`a "8080" /v || b "true" /v || c "1,2,3" /v || d "5s" /v
      w int 8080 /g || x boolean /g || y List<Integer> /g || z Duration /g`, [
    ['In the sources everything is text.', '-w,x,y,z'],
    ['Numbers and yes/no: by itself.', 'a>>w, b>>x'],
    ['Lists and durations: only with Boot’s converter.', 'c>>y, d>>z'],
    ['“eighty”? Start fails, with a clear message.', 'a="eighty":b, a>w!, L0!'],
    ['Better at the start than at the first customer.', 'w:b'],
  ], 'TypeMismatchException: Failed to convert value of type String to int'),
  sc(`p profile = prod /v
      a SmtpMailer @Profile("prod") /g || b ConsoleMailer @Profile("!prod") /h`, [
    ['Two mailers. Which one exists?', ''],
    ['Profile prod: the real one.', 'p>a, a:g, b:d'],
    ['Without a profile: the one that only prints.', 'p=profile = dev:h, p>b, b:h, a:d'],
    ['Decided once, at the start.', '^p, L0'],
    ['The same jar. Only one variable differs.', 'L0'],
  ], 'SPRING_PROFILES_ACTIVE=prod,eu java -jar shop.jar'),
  sc(`a prod || b staging || c eu || d us || e legacy || f demo
      x 64 combinations /b || t tested: 1 /h`, [
    ['One profile. Harmless.', '-b,c,d,e,f,x,t'],
    ['And one more, and one more …', '+b,c,d,e,f'],
    ['Six switches: 64 possible applications.', '+x'],
    ['Tested was one. Not the one in production.', '+t, t>x!'],
    ['Few profiles, for technical things. The rest as values.', '-c,d,e,f, x=4 combinations:g, L0'],
  ], '@Profile("(prod | staging) & !eu & legacy")   // who understands this?'),
  sc(`a \${report.limit} /v || b #{2 * 60} /h
      x look up: 50 /g || y calculate: 120 /g
      l 1|2|3|4 /v
      m 30|40 /g`, [
    ['Two signs that look alike.', '-x,y,l,m'],
    ['Dollar: look up a key.', 'a>>x'],
    ['Hash: calculate an expression.', 'b>>y'],
    ['It can do a lot: filter a list …', '+l, l0:d, l1:d, L0'],
    ['… and convert it.', 'l2>>m0, l3>>m1'],
    ['But logic in a string is not checked by any compiler. Keep it small!', 'b:b'],
  ], '{1,2,3,4}.?[#this > 2].![#this * 10]   → [30, 40]'),
  sc(`p password /b || g Git: every clone /b || j shop.jar /b
      e environment variable /g || k Kubernetes secret /g || v Vault /g
      a application /v`, [
    ['A password in application.properties …', '-e,k,v, p>g, p>j'],
    ['… is in the history for ever. Deleting it does not help.', 'g:b'],
    ['Has it happened? Change the password. At once.', 'p=new password:g'],
    ['From outside instead.', '+e,k,v, g,j:d'],
    ['The application gets it only when starting.', 'e>a, k>a, v>a'],
    ['In the code there is only the key.', 'L0'],
  ], 'spring.datasource.password=${DB_PASSWORD}'),
  sc(`v limit = 50 /h || b %bean;limit=? /g || e getProperty() /v`, [
    ['When is the value read?', ''],
    ['When the bean is created. Once.', 'v>b, b.limit=50'],
    ['Somebody changes it to 80.', 'v=limit = 80:h'],
    ['The bean does not notice.', 'b.limit=50:b'],
    ['After a restart: 80.', 'v>b, b.limit=80:g'],
    ['Changing things while running: feature flags in a table are clearer.', '^e, L0'],
  ], '@RefreshScope   // Spring Cloud, if it really must be'),
  sc(`t test /v || s %ReportService;limit=? /g
      a new ReportService(5) /g || b @TestPropertySource /h || c @ActiveProfiles /h`, [
    ['The test needs limit = 5.', ''],
    ['With a constructor: simply pass it in.', 'a>s, s.limit=5:g, L0'],
    ['With a context: set the value on top of everything.', 'b>s, s.limit=5:h'],
    ['Or another profile.', 'c>s'],
    ['Each different set starts another context. That costs seconds.', 'b,c:b'],
  ], 'new ReportService(5)'),
  sc(`a --server.port=8082 /g
      b -Dserver.port /v
      c SERVER_PORT=8081 /h
      d application-prod.properties /v
      e application.properties: 8080 /d
      p $port=?`, [
    ['Who overrides whom?', '-a,b,c,d'],
    ['In the jar: 8080.', 'p=8080, ^e'],
    ['The file of the profile lies above.', '+d'],
    ['The environment: 8081.', '+c, p=8081:h'],
    ['-D above that.', '+b'],
    ['And the command line beats everything: 8082.', '+a, p=8082:g'],
  ]),
  qa('Read the signs.', [['${a.b}', 'must exist', 'In Boot.'], ['${a.b:x}', 'default x', 'Behind the colon.'], ['${a.b:}', 'empty text', 'As default.'], ['#{expr}', 'SpEL', 'Is calculated.']], 'Same jar, other environment. Secrets from outside.'),
];

const debug = [
  sc(`a orderController /b || b orderService /b || c payment /b || d ? /h
      n $lines of red=140`, [
    ['After a merge: 140 lines of red.', ''],
    ['At the top: orderController could not be created.', '^a, L0!'],
    ['Most people start searching there.', 'a:h'],
    ['But it only stumbled over the next one …', 'a>b!'],
    ['… and that one over the next.', 'b>c!, c>d!'],
    ['The cause is right at the bottom.', '^d'],
  ], 'Error creating bean … nested … nested …'),
  sc(`e >stack trace:4:520
      v orderController: victim /h || c DataSource: culprit /b`, [
    ['Each bean wraps the error of the next.', '-v,c, e+=Error creating orderController'],
    ['And another layer.', 'e+=Caused by: … orderService'],
    ['Go down to the LAST “Caused by”.', 'e+=Caused by: NoSuchBeanDefinition: DataSource'],
    ['The outermost is the victim …', '+v'],
    ['… the innermost the culprit.', '+c, v>c!'],
    ['Search in the log for “Caused by”, backwards.', '^c'],
  ]),
  sc(`h exception|means /d
      a NoSuchBeanDefinition|none there /b
      b NoUniqueBeanDefinition|several /h
      c BeanCurrentlyInCreation|a cycle /v
      d placeholder|value missing /b
      e BeanInstantiation|constructor threw /h`, [
    ['Nearly always it is one of five.', 'a:n, b:n, c:n, d:n, e:n'],
    ['None there.', 'a:b'], ['Too many.', 'b:h'], ['Going round in circles.', 'c:v'], ['A setting is missing.', 'd:b'], ['Your own constructor has thrown.', 'e:h'],
    ['Whoever knows these five finds it in a minute.', '^h1'],
  ]),
  sc(`a annotation /v || b package /v || c profile /v || d condition /v
      m bean /b`, [
    ['“No qualifying bean”. Go through it in order.', ''],
    ['On the class, not on the interface?', 'a:g'],
    ['Below the main class?', 'b:b, b>m!, L0'],
    ['Active in this profile?', 'c:g'],
    ['Did Boot perhaps leave it out?', 'd:g'],
    ['Here it was the package.', 'b=package ✓:g, b>m, m:g'],
  ], 'com.shop.ShopApplication scans com.shop.** — not com.mailing'),
  sc(`o OrderService /v || c CustomerService /h`, [
    ['Two classes, each wants the other in its constructor.', 'L0'],
    ['Create OrderService. It needs CustomerService.', 'o>c'],
    ['Create that one. It needs OrderService.', 'c>o'],
    ['That one is not finished …', 'o>c!, c>o!'],
    ['In pure Java you could not write it at all: which new first?', 'o,c:b'],
    ['Boot draws the circle for you.', 'L0!'],
  ], 'orderService  ↔  customerService   (The dependencies … form a cycle)'),
  sc(`a %A;b=null /v || e early shelf: A unfinished /h || b %B;a=null /v`, [
    ['With fields it used to work. A trick:', '-e,b'],
    ['Create A. Empty, but it exists.', '^a'],
    ['Put it unfinished on a shelf.', 'a>>e'],
    ['Create B. B wants A: from the shelf!', '+b, e>b, b.a=A (unfinished):h'],
    ['B is finished, goes to A.', 'b>a, a.b=B:g'],
    ['Boot has forbidden it since 2.6: it hides the knot.', 'e:b, L0!'],
  ], '@Autowired field: object first, fields later'),
  sc(`o OrderService /v || l @Lazy stand-in /h || c CustomerService /v`, [
    ['An emergency exit.', '-l, L0'],
    ['Instead of the real one, a stand-in.', '+l, l>o, o:g'],
    ['OrderService is finished. Then the other one.', 'o>c, c:g'],
    ['At the first call the stand-in fetches the real one.', 'o>l, l>c'],
    ['It starts. But the knot is still there.', 'o,c:h'],
    ['Allowing it by a property: only until next week.', 'L1!'],
  ], 'OrderService(@Lazy CustomerService customers)\nspring.main.allow-circular-references=true'),
  sc(`o OrderService /v || c CustomerService /h
      x OrderStatistics /g || e event /g`, [
    ['Really undo it. What does the customer want from the order?', '-x,e, o>c, c>o!'],
    ['Only the number of orders!', '^c'],
    ['Extract that. Both arrows now point one way.', '+x, o>x, c>x, o,c:g'],
    ['Or: say what happened instead of calling.', '+e, o>e, e>c, L1'],
    ['Or: put the two together, if they are really one.', '^o,c'],
    ['A circle is always a hint about the design.', 'L0'],
  ], 'OrderService → OrderStatistics ← CustomerService\nOrderService → event → CustomerService'),
  sc(`c container /v
      n getBeanDefinitionNames() /h || t getBeansOfType() /h || a /actuator/beans /g || d --debug /g
      o >report:2:470`, [
    ['Don’t guess what is there. Look.', ''],
    ['All names.', 'c>n'],
    ['All of one type.', 'c>t'],
    ['In a running application by URL.', 'c>a'],
    ['And why something is NOT there: --debug.', 'c>d, o+=DataSourceAutoConfiguration:, o+=  did not match'],
    ['There it stands, with the reason.', '^o'],
  ]),
  sc(`a new instead of bean /b || b this.call() /b || c private method /b || d @Enable… missing /b
      m @Async /h || s silence /d`, [
    ['Worse than an error: it runs, but nothing happens.', '-a,b,c,d, m>s'],
    ['Did you create the object yourself?', '+a'],
    ['Does the call go through this, past the proxy?', '+b'],
    ['Is the method private or final?', '+c'],
    ['Is the switch missing: @EnableAsync?', '+d'],
    ['One of the four it is nearly always.', '^a,b,c,d, L0'],
  ], 'System.out.println(service.getClass());   // …$$SpringCGLIB$$0 ?'),
  sc(`a 400 beans~800 /b`, [
    ['You cannot see it by looking? Halve it.', ''],
    ['Leave out half. Does the error remain?', 'a=200~:b, a*400'],
    ['Again.', 'a=50:h, a*200'],
    ['Again.', 'a=12:h, a*110'],
    ['Two classes and one line left.', 'a=2:g, a*60'],
    ['A small context with only these two: now you see it.', 'L0'],
  ], 'new AnnotationConfigApplicationContext(A.class, B.class)'),
  sc(`a 1 finished objects /g || b 2 early references /h || c 3 factories /v
      o object A /v || p proxy? /h`, [
    ['The favourite question: the three caches.', '-o,p'],
    ['1: here lie the finished ones.', '^a'],
    ['3: for A, just created, a small factory lies here.', '+o, o>c'],
    ['B asks for A: the factory answers …', 'c>b'],
    ['… and if A needs a proxy, it makes it NOW.', '+p, c>p, p>b'],
    ['That is why three and not two.', '^a,b,c'],
    ['With constructors or prototypes no shelf helps.', 'L0!'],
  ], 'prototype + cycle: always an exception'),
  qa('What to do.', [['140 lines', 'last “Caused by”', 'Read from below.'], ['none', 'package or profile', 'Or annotation.'], ['several', '@Primary, @Qualifier', 'Say which one.'], ['cycle', 'extract', '@Lazy only for now.'], ['silence', 'new or this', 'Past the proxy.']], 'read → assign → check → reduce.'),
];

export default {
  'ioc-di': lesson([Qn, 'Inversion', 'From outside', 'The container', 'Three kinds', 'Why constructors', 'Field injection', 'Spring at work', 'Built by hand', 'Testing', 'Too much of it', 'Follow-ups', R], ioc),
  'application-context': lesson([Qn, 'Two interfaces', 'Bean definition', 'refresh()', 'Watching it', 'Eager or lazy', 'Registering', 'getBean', 'The additions', 'Parent and child', 'The end', 'Two contexts', R], context),
  'stereotypes-scanning': lesson([Qn, '@Component', 'Stereotypes', 'Where it looks', 'Default package', 'How it reads', 'Names', 'The scan live', 'Own stereotypes', 'Annotation or @Bean', 'Layers', 'Bean not found', R], scanning),
  'java-config': lesson([Qn, '@Bean', 'Parameters', 'Full mode', 'Lite mode', 'Both modes', '@Import', 'Beginning and end', 'static @Bean', 'Conditions', 'Overwriting', 'How to cut', R], jconfig),
  'autowiring-qualifiers': lesson([Qn, 'The algorithm', '@Primary', '@Fallback', '@Qualifier', 'Own qualifiers', 'By name', 'All of them', 'Optional', 'Generics', 'Two databases', 'Comparison', R], wiring),
  'bean-scopes': lesson(['The mix-up', 'Singleton', 'State', 'Prototype', 'The trap', 'Solution 1', 'Solution 2', 'Web scopes', 'Scoped proxy', 'Prototype + proxy', 'Own scopes', 'Comparison', R], scopes),
  'bean-lifecycle': lesson(['null in the constructor', 'The whole course', '@PostConstruct', 'Too early', 'After the start', '@PreDestroy', 'Never called', 'Proxies', 'Dependencies', 'SmartLifecycle', 'In Kubernetes', 'The answer', R], life),
  'post-processors-events': lesson(['One place for everything', 'Two kinds', 'Definitions', 'Objects', 'Write one', 'Publishing events', 'Listening', 'Synchronous', 'After the commit', 'Lost events', 'Built-in events', 'Or rather not?', R], events),
  'environment-profiles': lesson(['The wrong database', 'Environment', '@Value', 'Missing key', 'Conversion', '@Profile', 'Too many profiles', 'SpEL', 'Secrets', 'When resolved?', 'In tests', 'Order', R], env),
  'circular-deps-debugging': lesson(['140 lines of red', 'Read from below', 'The big five', 'Bean missing', 'The cycle', 'Field cycles', 'Emergency exits', 'Break it', 'What exists?', 'Silent errors', 'Proceed', 'Circular', R], debug),
};
