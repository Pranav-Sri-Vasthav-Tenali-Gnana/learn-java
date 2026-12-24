import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'The rules', F = 'Follow-ups', B = 'Rebuilt';

const basics = [
  sc(`y your 20 lines /v || b Spring Boot /h
      a <server> web server /g || j JSON /g || e clean 404 /g || l log /g || s orderly end /g`, [
    ['Twenty lines: a main, a record, a controller.', '-b,a,j,e,l,s, L0'],
    ['Who starts the web server?', '+b, y>b, b>>a'],
    ['Who turns the record into JSON?', 'b>>j'],
    ['Who answers unknown paths?', 'b>>e'],
    ['Who writes the log and shuts down properly?', 'b>>l, b>>s'],
    ['None of it is in your code. This module shows where it is.', '^y'],
  ], 'SpringApplication.run(ShopApplication.class, args);'),
  sc(`f Spring Framework /v
      a which server? || b which pool? || c which JSON?
      t Tomcat /g || h HikariCP /g || j Jackson /g
      o Spring Boot /h`, [
    ['The Framework can do everything, but decides nothing.', '-t,h,j,o, f>a, f>b, f>c'],
    ['Boot makes the usual choice.', '+o'],
    ['Tomcat.', 'o>>t'], ['HikariCP.', 'o>>h'], ['Jackson.', 'o>>j'],
    ['Boot is not a second framework. It is Spring with decisions made.', '^f, L0'],
  ], 'Boot 3.5 → Framework 6.2   ·   Boot 4.0 → Framework 7.0'),
  sc(`y you /v || s start.spring.io /h || z shop.zip /g
      a pom.xml /g || b ShopApplication.java /g || c application.properties /g || d a test /g`, [
    ['A new project: fill in a form.', '-z,a,b,c,d'],
    ['Maven or Gradle, Java version, what you need.', 'y>s web + jpa'],
    ['A zip comes back.', 's>>z, z>y'],
    ['Inside: the build file …', 'z>>a'], ['… a main class, settings, a first test.', 'z>>b, z>>c, z>>d'],
    ['It runs at once. The wrapper even brings its own Maven.', 'L0'],
  ], './mvnw spring-boot:run'),
  sc(`s starter-webmvc: 0 classes /h
      a starter /v || j starter-jackson /v || t starter-tomcat /v || m spring-webmvc /v
      x logging /g || y jackson-databind /g || z tomcat-embed /g`, [
    ['Open the starter’s jar: there is no class inside!', '-a,j,t,m,x,y,z'],
    ['It is only a list: “needs …”.', '^s, L0'],
    ['These four.', 's>>a, s>>j, s>>t, s>>m'],
    ['And they need others again.', 'a>>x, j>>y, t>>z'],
    ['One line in your build, thirty jars that fit together.', '^s'],
  ], '<artifactId>spring-boot-starter-webmvc</artifactId>'),
  sc(`h library|you|other lib /d
      a Jackson|2.9|2.6 /b
      p BOM: version table /g
      x Jackson ✓ /g || y Tomcat ✓ /g || z Hibernate ✓ /g`, [
    ['Formerly: Jackson 2.9 here, 2.6 there.', '-p,x,y,z, a:b'],
    ['Only one can win. At run time: NoSuchMethodError.', 'L0!'],
    ['Boot brings a table of versions that have been tested together.', '-h,a, +p'],
    ['Everybody looks there.', 'p>>x, p>>y, p>>z'],
    ['That is why there is no version number in your pom.', '^p'],
    ['Need another one? Change the property, not the dependency.', 'L1'],
  ], 'java.lang.NoSuchMethodError\n<tomcat.version>11.0.31</tomcat.version>'),
  sc(`s @SpringBootApplication /h
      a @SpringBootConfiguration /v || b @EnableAutoConfiguration /g || c @ComponentScan /v
      x main configuration || y beans from the class path || z your classes`, [
    ['One annotation …', '-a,b,c,x,y,z'],
    ['… that is three.', 's>>a, s>>b, s>>c'],
    ['“I am the main one”: tests look for it.', 'a>>x'],
    ['“Offer whatever fits the jars.”', 'b>>y'],
    ['“Look for my classes from here downwards.”', 'c>>z'],
    ['Switch single things off with exclude.', 'L0'],
  ], '@SpringBootApplication(exclude = DataSourceAutoConfiguration.class)'),
  sc(`m com.acme.shop.app.ShopApplication /v
      p com.acme.shop.web.PriceController /h
      u user /v || r $GET /prices/7=404`, [
    ['No error at the start. And yet: 404.', 'u>r, r:b'],
    ['The scan begins in shop.app …', '^m'],
    ['… the controller lies in shop.web. Beside it!', 'm>p!, p:b'],
    ['Move the main class one level up.', 'm=com.acme.shop.ShopApplication:g'],
    ['Now both are below it.', 'm>p, p:g'],
    ['200.', 'u>r, r=200:g'],
  ]),
  sc(`a java -jar … --server.port=0 /v || s <server> any free port: 51873 /g
      t Tomcat factory /h || d DispatcherServlet /h || j JsonMapper /h
      y PriceController /g`, [
    ['Start with port 0: “give me a free one”.', '-t,d,j,y,s'],
    ['Good for tests: never “already in use”.', 'a>>s'],
    ['Ask the container what there is.', '+y, ^y'],
    ['The other three nobody wrote.', '+t,d,j'],
    ['Boot supplied them. Because the jars were there.', '^t,d,j'],
  ]),
  sc(`t <server> installed Tomcat /d || w shop.war /d
      j shop.jar /v || i Tomcat inside /g || c java -jar /h`, [
    ['Formerly: server there, application put into it.', '-j,i,c, w>t'],
    ['Two versions, two people, two chances for error.', 't,w:b'],
    ['Now: the application has the server inside.', '-t,w, +j,i, j~i'],
    ['One command.', '+c, c>j, i:g, L0'],
    ['What you tested is exactly what runs.', '^j'],
  ], 'java -jar shop.jar'),
  sc(`o autoconfigure.jar: everything /b
      a boot-webmvc /g || b boot-data-jpa /g || c boot-flyway /g || d boot-kafka /g
      f flyway-core alone /h || n nothing happens /b`, [
    ['Up to 3.5: one jar with the rules for ALL technologies.', '-a,b,c,d,f,n'],
    ['Since 4.0: one small one for each.', 'o:d, o>>a, o>>b, o>>c, o>>d'],
    ['The trap: only the library, without the module …', '+f'],
    ['… and Boot does nothing. Without a word.', 'f>>n!'],
    ['So always take the starter.', '-f,n, ^c, L0'],
  ], 'spring-boot-starter-flyway      (not just flyway-core)'),
  sc(`s webmvc /h
      j jackson /v || t tomcat /v || l logging /v
      a databind || b core || c embed || d logback
      n $libraries=1`, [
    ['How does one line become seven libraries? Recursion.', '-j,t,l,a,b,c,d'],
    ['What does it need?', 's>>j, s>>t, s>>l, n=4'],
    ['And what do these need?', 'j>>a, a>>b, n=6'],
    ['And these.', 't>>c, l>>d, n=8'],
    ['Each version comes from the table. Never from chance.', '^a,b,c,d'],
    ['Change one version: exactly one row changes.', 'c:h'],
  ]),
  sc(`g 30+ jars /h || s start: seconds /h || b behaviour nobody wrote /b
      d --debug /g || p properties /g`, [
    ['What does the comfort cost?', '-g,s,b,d,p'],
    ['More jars than you use.', '+g'],
    ['A few seconds at the start.', '+s'],
    ['And things happen that are in no line of yours.', '+b'],
    ['You can always look: why is this bean there?', '+d, d>b, b:h'],
    ['And change nearly everything by a line.', '+p, p>b, b:g, L0'],
  ], 'server.tomcat.threads.max=200'),
  qa('What comes after it.', [['starter', 'only a list', 'No code.'], ['parent', 'BOM + plugins', 'More than versions.'], ['own parent', 'import the BOM', 'Works too.'], ['own bean', 'wins', 'Boot steps back.']], 'Boot = starters + versions + auto-configuration + server inside.'),
  qa('What to look for when …', [['404, controller is there', 'package', 'Not below main.'], ['NoSuchMethodError', 'own version', 'Next to the BOM.'], ['library there, nothing happens', 'module missing', 'Take the starter.'], ['where does it come from?', '--debug', 'The report.']], 'Main class in the root package.'),
];

const auto = [
  sc(`j redis.jar /h || c class path /v || b Boot /h
      t StringRedisTemplate /g || o your own /v`, [
    ['You add a jar.', '-t,o, j>c'],
    ['And a bean appears. Nobody wrote @Bean.', 'c>b, b>>t'],
    ['You write one yourself …', '+o'],
    ['… and Boot’s disappears.', '-t, ^o'],
    ['Magic? No: rules that you can read.', '^b, L0'],
  ], 'spring-boot-starter-data-redis → StringRedisTemplate'),
  sc(`a 95 projects the same~760 /g || b 5 different~130 /h
      p property /v || c customizer /v || o own bean /v || x switch off /b`, [
    ['If nearly everyone wants the same, nobody should have to write it.', '-p,c,o,x'],
    ['Only the deviation is written down.', '^b'],
    ['Change a value: a property.', '+p'],
    ['Change a detail: a customizer.', '+c, L0'],
    ['Replace it completely: a bean of your own.', '+o'],
    ['Or switch it off.', '+x'],
  ], '@Bean JsonMapperBuilderCustomizer c() { return b -> b.enable(…); }'),
  sc(`a jar 1: .imports /v || b jar 2: .imports /v || d jar 3: .imports /v
      s ImportSelector /h
      x 1 candidate /g || y 2 candidate /g || z 3 candidate /g`, [
    ['How does Boot know what could be offered?', '-x,y,z'],
    ['In each jar lies a text file with class names.', '^a,b,d, L0'],
    ['The selector reads them all.', 'a>s, b>s, d>s'],
    ['A list of candidates. No beans yet!', 's>>x, s>>y, s>>z'],
    ['Each must now pass its conditions.', 'y:d, z:d'],
  ], 'META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports'),
  sc(`k RedisAutoConfiguration /v
      a class there? /h || b bean missing? /h || c switched on? /h
      g bean /g || n nothing /d`, [
    ['A candidate stands in front of three doors.', '-g,n'],
    ['Is the class on the class path?', 'k>a, a:g'],
    ['Does the user not have one yet?', 'a>b, b:g'],
    ['Not switched off by a property?', 'b>c, c:g'],
    ['All three: the bean is created.', 'c>>g'],
    ['A single no: as if it had never been there.', 'a:b, a>>n!, g:d, L0'],
  ], '@ConditionalOnClass  @ConditionalOnMissingBean  @ConditionalOnProperty'),
  sc(`u your beans first /v || o your DataSource /g
      a Boot’s turn /h || h HikariDataSource /h`, [
    ['The order decides.', '-o,h'],
    ['First all YOUR beans are registered.', '^u, u>>o'],
    ['Only then Boot looks: is there one already?', 'a>o'],
    ['Yes. Then it does not offer.', 'a:d'],
    ['No? Then its own.', '-o, a:h, a>>h'],
    ['An offer, not a rule from above.', 'L0'],
  ], '@Bean @ConditionalOnMissingBean DataSource dataSource()'),
  sc(`a LogMailer @OnMissingBean /h || b SmtpMailer /g
      n $mailers=?`, [
    ['The same annotation in your own classes?', 'L0'],
    ['Scan order A: SmtpMailer first. LogMailer steps back.', '^b, a:d, n=1:g'],
    ['Order B: LogMailer first. “Nobody there” …', 'a:h, b:d, n=1'],
    ['… and then SmtpMailer comes as well.', 'b:g, n=2:b'],
    ['It depends on file names. A lottery.', 'L0!'],
    ['In an application: @Fallback, @Primary or a profile.', 'a=LogMailer @Fallback:h, n=1 wins:g, L1'],
  ], '@Service @ConditionalOnMissingBean(Mailer.class) class LogMailer …\n@Bean @Fallback Mailer logMailer() { … }'),
  sc(`l library: HttpSmsSender /v || p SmsProperties /v || k SmsAutoConfiguration /h
      f .imports /v
      r $sender=?`, [
    ['Your own starter in thirty lines: the library …', '-p,k,f, ^l'],
    ['… a record for the settings …', '+p'],
    ['… a configuration with conditions …', '+k, l>k, p>k'],
    ['… and one line in the text file.', '+f, f>k, L0'],
    ['Jar in: sender there.', 'k>r, r=HttpSmsSender:g'],
    ['Own bean? Yours. Property false? None.', 'r=yours:h'],
  ], 'com.acme.sms.SmsAutoConfiguration'),
  sc(`r ApplicationContextRunner /h
      a default /v || b own bean /v || c enabled=false /v || d without the class /v
      w 1 sender ✓ /g || x yours ✓ /g || y none ✓ /g || z none ✓ /g`, [
    ['Four cases to test. Four complete application starts?', '-w,x,y,z'],
    ['A tiny context for each, a few milliseconds.', '^r'],
    ['Without anything.', 'r>a, a>>w'], ['With a bean of the user’s.', 'r>b, b>>x'], ['Switched off.', 'r>c, c>>y'],
    ['It can even pretend the library was missing.', 'r>d, d>>z, L0'],
  ], 'runner.withClassLoader(new FilteredClassLoader(HttpSmsSender.class)).run(ctx -> …)'),
  sc(`d --debug /h
      p Positive matches /g || n Negative matches /b
      a JacksonAutoConfiguration /g || b RedisAutoConfiguration /b
      y class found /g || z class not found /b`, [
    ['Don’t guess. Have it told.', '-p,n,a,b,y,z'],
    ['Boot prints a report.', 'd>>p, d>>n'],
    ['Present …', 'p>>a'], ['… because the class was found.', 'a>>y'],
    ['Missing …', 'n>>b'], ['… and here stands exactly why.', 'b>>z, L0'],
  ], 'did not find required class \'…RedisOperations\''),
  sc(`e @EnableWebMvc /b
      w WebMvcAutoConfiguration /g
      a dates in JSON /g || b static files /g || c spring.mvc.* /g`, [
    ['Boot has set up the web part nicely.', '-e, w>a, w>b, w>c'],
    ['From an old tutorial: @EnableWebMvc.', '+e, L0!'],
    ['That IS a bean of the user’s. So Boot steps back completely.', 'e>w!, w:d'],
    ['Dates different, files 404, properties without effect.', 'a,b,c:b'],
    ['Delete the line. Implementing WebMvcConfigurer is enough.', '-e, w:g, a,b,c:g, L1'],
  ], '@Configuration @EnableWebMvc class WebConfig implements WebMvcConfigurer\n@Configuration class WebConfig implements WebMvcConfigurer'),
  sc(`u users’ beans /v || l list of offers /h
      a json: onClass ✓ /v || b redis: onClass ✗ /v || c pool: onMissing ✗ /v
      m map of beans /g`, [
    ['The same in forty lines without Spring.', ''],
    ['First the user’s.', 'u>m'],
    ['Then one offer after the other.', 'l>a'],
    ['Class there, bean missing: in.', 'a>m, a:g'],
    ['Class missing: skip.', 'l>b, b:d'],
    ['Already there: skip.', 'l>c, c:d'],
    ['Only a list, conditions and an order.', 'L0'],
  ], 'try { Class.forName(name); return true; } catch (ClassNotFoundException e) { return false; }'),
  sc(`t platform team /v || s acme-starter-web /h
      a service 1 /g || b service 2 /g || c service 30 /g
      l logs, traces, errors /v`, [
    ['Thirty services, everywhere the same settings copied.', '-s'],
    ['Once in one starter.', '+s, t>s, l>s'],
    ['Each service: one line.', 's>a, s>b, s>c'],
    ['Changed? New version, everyone gets it.', 's=acme-starter-web 2.0:g, s>a, s>b, s>c'],
    ['Everything overridable, otherwise it becomes a cage.', '^s, L0'],
  ], 'acme-spring-boot-starter → acme-spring-boot-autoconfigure'),
  sc(`a 1 read list /v || b 2 excludes out /v || c 3 class filter /h || d 4 after user beans /g || e 5 conditions /g
      n $candidates=150`, [
    ['How does it work inside? Five steps.', '-b,c,d,e'],
    ['All candidates from the .imports files.', '^a'],
    ['Whatever you excluded, out.', 'a>>b, n=149'],
    ['Class missing? Out quickly, without loading anything.', 'b>>c, n=30'],
    ['Wait until the user’s beans are known.', 'c>>d'],
    ['And check the rest one by one.', 'd>>e, n=20:g'],
    ['The import is “deferred”: that is the word they want to hear.', 'L0'],
  ], 'AutoConfigurationImportSelector implements DeferredImportSelector'),
  qa('How to change something.', [['a value', 'property', 'In the file.'], ['a detail', 'customizer bean', 'The rest stays.'], ['everything', 'own @Bean', 'Boot steps back.'], ['away with it', 'exclude', 'On the main class.'], ['why?', '--debug', 'Positive, negative.']], 'Class there + bean missing + not switched off = bean.'),
];

const config = [
  sc(`j shop.jar /g
      a laptop: local DB /v || b test: test data /h || c <server> production: real bank /b || d colleague: port 9000 /v`, [
    ['The same jar everywhere.', ''],
    ['On your laptop.', 'j>a'], ['In the test.', 'j>b'], ['In production.', 'j>c'], ['At a colleague’s.', 'j>d'],
    ['Four times different settings. Build four jars? No!', '^j'],
    ['The jar stays, the settings come from outside.', 'L0'],
  ], 'java -jar shop.jar --spring.profiles.active=prod'),
  sc(`p application.properties /v || y application.yaml /h
      a server.port=9000 /v || b server: port: 9000 /h
      s %settings;server.port=9000 /g`, [
    ['Two notations for the same thing.', ''],
    ['One line, the whole path.', 'p>a'],
    ['Or nested, without repeating.', 'y>b'],
    ['Inside they become the same key.', 'a>s, b>s'],
    ['Lists are nicer in YAML. In exchange it counts spaces.', 'b:b'],
    ['Never both in one project: properties wins.', '^p'],
  ], 'server:\n  port: 9000'),
  sc(`a NO /v || b 1.10 /v || c 0123 /v
      x false /b || y 1.1 /b || z 83 /b`, [
    ['YAML thinks along. Too much.', '-x,y,z'],
    ['Country NO, Norway?', 'a>>x!'],
    ['Version 1.10?', 'b>>y!'],
    ['Code 0123? Read as an octal number.', 'c>>z!'],
    ['Quotation marks: then it stays what you wrote.', 'a="NO", b="1.10", c="0123", x=NO:g, y=1.10:g, z=0123:g, L1'],
  ], 'country: NO        # false!\ncountry: "NO"      # Norway'),
  sc(`e --shop.name=C /g
      d -Dshop.name=B /h
      c SHOP_NAME=A /h
      b application.yaml /v
      a default in the code /d
      v $shop.name=?`, [
    ['A pile. Whoever lies higher covers what is below.', '-b,c,d,e'],
    ['At the bottom the defaults in the code.', '^a, v=default'],
    ['The file.', '+b, v=file:v'],
    ['The environment variable.', '+c, v=A:h'],
    ['-D.', '+d, v=B:h'],
    ['And the command line beats them all.', '+e, v=C:g'],
    ['The nearer to the start command, the stronger.', 'L0'],
  ], 'SHOP_NAME=A java -Dshop.name=B -jar shop.jar --shop.name=C   → C'),
  sc(`h key|defaults|file|profile|-D|args /d
      a motto|x|–|–|–|– /v
      b name|x|x|–|–|x /v
      c color|x|x|x|–|– /v
      d size|x|x|–|x|– /v`, [
    ['Four keys, five sources. Who wins?', ''],
    ['motto is only in the defaults.', 'a1:g'],
    ['name is in the file, but the argument is stronger.', 'b2:d, b5:g'],
    ['color: the profile file covers the general one.', 'c2:d, c3:g'],
    ['size: -D covers the file.', 'd2:d, d4:g'],
    ['In each row the one furthest to the right wins.', '^a1,b5,c3,d4'],
  ]),
  sc(`k shop.max-size /g
      a SHOP_MAX_SIZE /h || b SHOP_MAXSIZE /h
      x shop.max.size /b || y shop.maxsize ✓ /g`, [
    ['An environment variable may not contain a dot or a hyphen.', '-a,b,x,y'],
    ['Obvious guess: hyphen becomes _.', '+a'],
    ['But _ stands for a DOT. So: another key!', 'a>>x!'],
    ['The hyphen is simply dropped.', '+b, a:d, x:d'],
    ['Fits.', 'b>>y, y>k'],
    ['Dot → _, hyphen → nothing, all capitals.', 'L0'],
  ], 'SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE=20'),
  sc(`a application.yaml /v || p application-prod.yaml /h
      r %result;port=8080;db=local;log=info /g
      s active = prod /h`, [
    ['The general file is always read.', '-p,s, a>r'],
    ['Profile prod: one file more, laid on top.', '+s,p, s>p'],
    ['It only covers what it contains.', 'p>r, r.db=prod-db:h'],
    ['The rest stays.', '^r'],
    ['Several profiles: the last one wins.', 's=active = prod;eu'],
    ['Or everything in one file, in sections.', 'L0'],
  ], 'spring.config.activate.on-profile: prod'),
  sc(`a payment.url=https://bank /v || b payment.timeout=750ms /v || c payment.retries=3 /v
      r %PaymentProperties;url=?;timeout=?;retries=? /g`, [
    ['Ten times @Value? Rather one record.', 'L0'],
    ['All that begins with payment.', 'a>r, r.url=URI'],
    ['750ms becomes a real Duration.', 'b>r, r.timeout=Duration 750ms'],
    ['3 a number.', 'c>r, r.retries=int 3'],
    ['Immutable, typed, all in one place.', '^r'],
    ['In a test: new PaymentProperties(…).', '^r'],
  ], '@ConfigurationProperties("payment") record PaymentProperties(URI url, Duration timeout, int retries)'),
  sc(`v payment.retries=-1 /b || r PaymentProperties @Min(0) /h || a application /d
      o >output:4:430`, [
    ['Somebody types -1.', '-o'],
    ['Without a check: the error comes at the first payment.', 'v>r, r>a!, a:b'],
    ['@Validated: no start at all.', 'r>a!, a=does not start:h, L0'],
    ['With everything you need to know.', '+o, o+=Property: payment.retries, o+=Value: -1'],
    ['Even the file and the line.', 'o+=Origin: application.yaml:7, o+=Reason: must be at least 0'],
    ['A failed deployment is cheap. A wrong payment is not.', 'a:g'],
  ], '@Validated @ConfigurationProperties("payment") record …'),
  sc(`y application-prod.yaml /b || g Git: for ever /b || i every image /b
      f /run/secrets/password /g || a application /v`, [
    ['The password in the file …', '-f, y>g!, y>i!'],
    ['… is published. Deleting does not help, the history knows.', 'g:b'],
    ['Outside instead: Kubernetes puts in a file.', '+f, y,g,i:d'],
    ['Read it at the start.', 'f>a, L0'],
    ['Already happened? Change the password first, then clean up.', '^f'],
  ], 'spring.config.import=configtree:/run/secrets/'),
  sc(`v SHOP_MAX_SIZE=5 /h || b @Value field /v || n new Shop() /b
      l hosts: a b /v || m profile hosts: c /h || r c (not a b c) /b`, [
    ['The value does not arrive. The usual suspects.', '-n,l,m,r'],
    ['Wrong name: the hyphen has to go.', 'v>b!, v:b'],
    ['Made with new: nobody fills it.', '+n, n>b!, b=null:b'],
    ['Lists are not merged …', '+l,m'],
    ['… but replaced completely.', 'm>>r, l:d'],
    ['When in doubt: /actuator/env shows who won.', 'L0'],
  ], 'GET /actuator/env/shop.max-size'),
  sc(`q get("shop.maxSize") /v || u uniform: shop.maxsize /h
      a args /v || b environment /v || c file: shop.maxsize=5 /g`, [
    ['Rebuild it: a pile of maps.', ''],
    ['First make the name uniform.', 'q>u, L0'],
    ['Ask from top to bottom.', 'u>a, a:d'],
    ['Next.', 'a>b, b:d'],
    ['Found: 5.', 'b>c, ^c'],
    ['Nothing anywhere: exception or default.', '^q'],
  ], 'key.replace("-", "").toLowerCase()'),
  qa('What is asked.', [['one single value', '@Value', 'Quick.'], ['a group', '@ConfigurationProperties', 'Typed, checked.'], ['many machines', 'config server', 'Or Kubernetes.'], ['change while running', 'usually restart', 'Safer.']], 'Outer beats inner.'),
  qa('What to look for when …', [['variable ignored', 'hyphen dropped?', 'SHOP_MAXSIZE.'], ['wrong value wins', '/actuator/env', 'Shows the source.'], ['Norway is false', 'quotation marks', 'YAML.'], ['error too late', '@Validated', 'At the start.']], 'file < profile < ENV < -D < --args.'),
];

const startup = [
  sc(`m main /v || k 3.2 seconds~460 /h || s Started /g
      a settings || b 300 beans || c Tomcat || d your runners`, [
    ['One line. 3.2 seconds.', '-a,b,c,d,s, L0'],
    ['Reading settings, setting up the log …', 'm>k, k>>a'],
    ['… creating 300 objects …', 'k>>b'],
    ['… starting Tomcat …', 'k>>c'],
    ['… running your code …', 'k>>d'],
    ['… ready. In which order? And where do you hook in?', 'k>>s'],
  ], 'SpringApplication.run(ShopApplication.class, args)'),
  sc(`a web or not? /v || b environment /v || c logging /v || d refresh /h
      e started /g || f runners /g || g ready /g`, [
    ['What run() does.', '-b,c,d,e,f,g'],
    ['Tomcat on the class path? Then a web application.', '^a'],
    ['Read all settings. No bean yet!', 'a>>b'],
    ['Log, banner.', 'b>>c'],
    ['The big block: all beans, then the server.', 'c>>d'],
    ['Reported as started, your runners …', 'd>>e, e>>f'],
    ['… and only now: ready.', 'f>>g, L0'],
  ], 'ContextRefreshedEvent → ApplicationStartedEvent → runners → ApplicationReadyEvent'),
  sc(`b all beans /g || r1a 1 schema /h || r2a 2 import /h || y ready /g
      n # @Order(1), @Order(2)`, [
    ['Your code at the start, but with everything there.', '-r1a,r2a,y,n'],
    ['After all beans. Transactions work.', 'b>>r1a, L0'],
    ['Several? In order.', '+n, r1a>>r2a'],
    ['Only then “ready”.', 'r2a>>y'],
    ['If one throws, the application ends.', 'r2a:b, y:d'],
    ['And as long as it runs, no traffic comes.', 'r2a:h'],
  ], '@Bean @Order(1) ApplicationRunner importer(Repo repo) { return args -> … }'),
  sc(`a constructor /v || b @PostConstruct /v || c ApplicationRunner /g || d ReadyEvent /g
      w check own state || x small cache || y load data before traffic || z warm up afterwards`, [
    ['Four places. Which for what?', '-w,x,y,z'],
    ['Is my setting valid?', 'a>>w'],
    ['Something small of my own.', 'b>>x'],
    ['Data that must be there before the first request.', 'c>>y'],
    ['Whatever may come later, in the background.', 'd>>z'],
    ['Database work in @PostConstruct: no transaction!', 'b:b, L0!'],
  ], '@PostConstruct @Transactional   // without effect'),
  sc(`p >events:7:360 || l listener /v
      n # beans exist only from here || b beans /g`, [
    ['Listen to every event.', '-b,n'],
    ['The first ones come before there is any bean.', 'p+=Starting, p+=EnvironmentPrepared, p+=ContextInitialized, p+=Prepared'],
    ['So an @EventListener in a bean would hear NOTHING of it.', 'l:b'],
    ['Beans.', '+n,b, p+=Started'],
    ['Runner, ready.', 'p+=runner, p+=Ready'],
    ['For the early ones: register it on the application.', 'l:g, L0'],
  ], 'app.addListeners(event -> …);'),
  sc(`c your code: log.debug() /v || s SLF4J /h || b Logback /h || o <file> console /g
      r root = info /d || p com.acme = debug /g`, [
    ['You write to SLF4J …', '-p, c>s'],
    ['… behind it Logback does the work.', 's>b'],
    ['debug? Default is info: swallowed.', 'b>o!, r:b'],
    ['Turn it up only for your package.', '+p, L0'],
    ['Now it comes through.', 'c>s, s>b, b>o'],
    ['Exception as the last argument: then with stack trace.', 'L1'],
  ], 'logging.level.com.acme=debug\nlog.error("order {} failed", id, exception);'),
  sc(`t text line /b || j {"level":"ERROR" "orderId":7} /g
      m MDC: orderId=7 /h || s log search /v`, [
    ['Nobody reads logs with the eye any more.', '-j,m, t>s!'],
    ['A search engine wants fields. JSON.', '+j, t:d, L0'],
    ['Find all errors of this service: one query.', 'j>s'],
    ['Put the order number into the MDC once …', '+m, L1'],
    ['… and it stands in EVERY line of this request.', 'm>j'],
    ['Clear it at the end: the thread is used again!', 'm:b'],
  ], 'logging.structured.format.console=ecs\nMDC.put("orderId", "7");'),
  sc(`e PortInUseException /b || a FailureAnalyzer /h
      d Description: port 8080 in use /g || c Action: stop the process /g`, [
    ['Doesn’t start. Normally: 200 lines.', '-d,c, ^e'],
    ['Boot has somebody who understands the exception.', 'e>a'],
    ['What is it?', 'a>>d'],
    ['What can you do?', 'a>>c'],
    ['Two sentences instead of 200 lines. READ them.', '^d,c'],
    ['For your own starter you can write one yourself.', '^a'],
  ]),
  sc(`c scheduler /v || j batch job /h
      z exit 0 /g || o exit 3 /b
      r run again /h`, [
    ['No web server: when the runners are done, the program ends.', '-z,o,r, c>j'],
    ['Who tells the scheduler how it went?', '^c'],
    ['A number. 0: good.', 'j>>z, z>c'],
    ['Something else: failed.', 'j>>o!, o>c'],
    ['Then it can repeat or raise the alarm.', 'c>>r'],
    ['Caught the exception and only logged it? Then 0. Fatal!', 'j:b, L0'],
  ], 'System.exit(SpringApplication.exit(SpringApplication.run(Job.class, args)));'),
  sc(`y you save /v || k compile /v || w DevTools /h
      l jars: loader 1 /g || o your classes: loader 2 /h`, [
    ['You change a line. Restart takes 5 seconds?', ''],
    ['DevTools watches the class path.', 'y>k, k>w'],
    ['Libraries never change: they stay loaded.', '^l'],
    ['Only your classes are thrown away and loaded again.', 'w>o, o=your classes: new loader:g'],
    ['One second.', '^o'],
    ['Only in development: it is not in the finished jar.', 'L0'],
  ], '<artifactId>spring-boot-devtools</artifactId> <optional>true</optional>'),
  sc(`a 40 s~800 /b
      m migration 22 s~440 /b || r remote call 10 s~200 /h || s rest 8 s~160 /g`, [
    ['40 seconds. Where?', '-m,r,s'],
    ['Don’t guess: measure.', 'L0'],
    ['A migration.', '+m'], ['A call to another service, while creating a bean.', '+r'], ['And the actual start.', '+s'],
    ['Move the first two out. Lazy beans would only have hidden it.', 'm,r:d, a*160, a=8 s:g'],
  ], 'app.setApplicationStartup(new BufferingApplicationStartup(4096));   → /actuator/startup'),
  sc(`a event: starting /v || b create beans /h || c runners /h || d event: ready /g
      f event: failed /b`, [
    ['run() in thirty lines.', '-b,c,d,f'],
    ['Report.', '^a'],
    ['One bean after the other.', 'a>>b'],
    ['Then the runners.', 'b>>c'],
    ['Report ready.', 'c>>d'],
    ['Exception on the way? “failed”, and clear up what exists.', 'c>>f!, d:d, L0'],
  ], 'try { … } catch (Exception e) { publish("failed"); closeAll(); throw e; }'),
  sc(`k SIGTERM /b || w web server /h || r1x request /v || b beans /g`, [
    ['The other end: how does it stop?', ''],
    ['A polite request.', 'k>w'],
    ['Accept nothing new.', 'w:d'],
    ['What is running may finish.', '^r1x, r1x:g'],
    ['Then close the beans.', 'w>b, b:d'],
    ['At most 30 seconds. After that it is ended.', 'L0'],
  ], 'spring.lifecycle.timeout-per-shutdown-phase=30s'),
  qa('Which hook?', [['check settings', 'constructor', 'Fail early.'], ['data before traffic', 'ApplicationRunner', 'Before ready.'], ['warm up', 'ReadyEvent', 'Afterwards.'], ['how did it go?', 'exit code', 'For the scheduler.']], 'prepare → refresh → started → runners → ready.'),
];

const pack = [
  sc(`m ./mvnw package /v || j shop.jar: 60 MB /g || r java -jar /h
      a big transfers? /b || b slow start? /b || c as an image? /b`, [
    ['A command, a file.', '-a,b,c,r, m>j'],
    ['A command, it runs.', '+r, j>r'],
    ['Then the questions come. Why does each change send 60 MB?', '+a'],
    ['Why does each start take seconds?', '+b'],
    ['And how does it get into a container?', '+c'],
  ]),
  sc(`j shop.jar /v
      l JarLauncher /h || c BOOT-INF/classes /g || b BOOT-INF/lib: 40 jars /g || m MANIFEST /v`, [
    ['Look inside.', '-l,c,b,m'],
    ['Your classes.', 'j>>c'],
    ['All libraries, as whole jars. A jar full of jars.', 'j>>b'],
    ['A small starter.', 'j>>l'],
    ['And the note: who starts, and which class is yours.', 'j>>m, L0'],
  ], 'Main-Class: …JarLauncher     Start-Class: com.acme.ShopApplication'),
  sc(`v JVM /v || b jar inside a jar /b || l JarLauncher /h || c own class loader /h || s ShopApplication.main /g`, [
    ['Java cannot read a jar inside a jar.', '-l,c,s, v>b!'],
    ['So something else is started first.', '+l, v>l'],
    ['It builds a class loader that can.', 'l>>c, c>b, b:g'],
    ['And calls your main.', 'c>>s'],
    ['Do others want your classes as a library? Then keep the normal jar.', 'L0'],
  ], '<classifier>exec</classifier>'),
  sc(`o one layer: 60 MB~760 /b
      c your change: 3 KB~60 /h
      r registry /v || p <server> server /v`, [
    ['The obvious Dockerfile: copy the jar in.', '-c, L0'],
    ['You change a word. 3 KB.', '+c'],
    ['The jar is a different one. The whole layer is new.', 'c>o!'],
    ['60 MB up …', 'o>r! 60 MB'],
    ['… and down on every server.', 'r>p! 60 MB'],
    ['Twenty times a day.', 'o:b'],
  ], 'COPY target/shop.jar app.jar'),
  sc(`d dependencies: 58 MB~620 /g
      l loader~120 /g
      s snapshots~120 /g
      a application: 300 KB~120 /h
      r registry /v`, [
    ['Boot knows how often each part changes.', 'L0'],
    ['Libraries: rarely. A layer of their own.', '^d'],
    ['Loader, snapshots.', '^l,s'],
    ['Your code: all the time. On top.', '^a'],
    ['Now only the uppermost one is sent.', 'a>r 300 KB, d,l,s:d'],
  ], 'java -Djarmode=tools -jar shop.jar extract --layers'),
  sc(`a stage 1: JDK + jar /v || x four folders /h || b stage 2: only a JRE /g || u USER app /g`, [
    ['Two stages.', '-x,b,u'],
    ['In the first: unpack.', 'a>>x, L0'],
    ['The second starts empty and takes only the folders.', 'x>>b, L1'],
    ['No JDK, no source code, nothing to attack.', 'a:d'],
    ['Not as root.', '+u, L2'],
    ['ENTRYPOINT with brackets: then Java hears the SIGTERM.', 'L3'],
  ], 'RUN java -Djarmode=tools -jar shop.jar extract --layers\nCOPY --from=build /app/dependencies/ ./     # … ×4\nUSER app\nENTRYPOINT ["java", "-jar", "shop.jar"]'),
  sc(`y ./mvnw build-image /v || b buildpack /h
      j JRE /g || l layers /g || m memory settings /g || i image /g`, [
    ['No Dockerfile at all.', '-j,l,m,i, L0'],
    ['The buildpack sees: a Boot application.', 'y>b'],
    ['Adds a JRE, cuts layers, calculates memory.', 'b>>j, b>>l, b>>m'],
    ['Image finished.', 'l>>i'],
    ['A hole in the JRE? Exchange only that layer, without building again.', 'j:b, j=JRE (new):g'],
  ], './mvnw spring-boot:build-image'),
  sc(`b build server without Docker /v || j Jib /h || r registry /g || d Docker daemon /b`, [
    ['The build server is not allowed to run Docker.', '-j, b>d!'],
    ['Jib does not need it.', '+j, d:d'],
    ['It works out the layers in Java itself …', 'b>j, ^j'],
    ['… and sends them straight to the registry.', 'j>r, L0'],
    ['Only what has changed. Seconds.', '^r'],
  ], './mvnw jib:build -Dimage=registry.acme.com/shop:1.0'),
  sc(`c thousands of classes /v || l read, check, link /h || s start /g
      a app.aot /g
      t $start=3.2 s`, [
    ['Each start: the same classes, the same work.', '-a, c>l, l>s'],
    ['Do it once as practice …', 'L0'],
    ['… and write the result down.', 'l>>a'],
    ['Next start: just take it.', 'a>s, l:d'],
    ['About half the time. Without changing any code.', 't=1.6 s:g, L1'],
    ['It must be the same JVM and the same jar.', '^a'],
  ], 'java -XX:AOTCacheOutput=app.aot -jar shop.jar\njava -XX:AOTCache=app.aot -jar shop.jar'),
  sc(`s scan /v || c check conditions /v || p read annotations /v
      g generated Java code /g || r start /h`, [
    ['Spring too does the same at each start.', '-g, s>r, c>r, p>r'],
    ['But the result is always the same!', '^s,c,p'],
    ['So do it when building: code comes out of it.', 's>>g, c>>g, p>>g, L0'],
    ['At the start only: run it.', 's,c,p:d, g>r, r:g'],
    ['The price: profiles are fixed when building.', 'g:h'],
  ], 'target/spring-aot/main/sources/…__BeanDefinitions.java'),
  sc(`j JVM: 2 s, 300 MB /v || n native: 0.1 s, 80 MB /g
      b build: 5 minutes /b || r reflection must be registered /b || p no JIT /h`, [
    ['Without a JVM: a machine program.', '-b,r,p,n'],
    ['Starts in a tenth of a second.', 'j>>n, L0'],
    ['The price: building takes minutes.', '+b'],
    ['What is only found at run time is missing. It has to be declared.', '+r'],
    ['And for long loads the JIT is often faster.', '+p'],
    ['Good for: functions, command line, many small starts.', '^n'],
  ], './mvnw -Pnative native:compile'),
  sc(`c container: one process /g
      e settings from outside /v || l log to stdout /v || h health /v || s SIGTERM /v || d nothing on disk /v`, [
    ['What does the platform expect from you?', '-e,l,h,s,d'],
    ['No settings inside.', 'e>>c'], ['Write to the console, others collect it.', 'c>>l'], ['Say how you are.', 'c>>h'],
    ['End politely.', 's>>c'], ['And keep nothing: tomorrow you are another container.', 'c>>d'],
    ['Boot can nearly all of it, if you leave it alone.', '^c'],
  ]),
  qa('How does java -jar work with Boot?', [['Main-Class', 'JarLauncher', 'Not yours.'], ['jar inside a jar', 'own class loader', 'Java cannot.'], ['Start-Class', 'your main', 'Is called.'], ['layers.idx', 'four layers', 'By frequency.']], 'And docker history shows how large each layer is.'),
  qa('What do you choose?', [['simple', 'executable jar', 'java -jar.'], ['small transfers', 'layers', '300 KB instead of 60 MB.'], ['little care', 'buildpacks', 'No Dockerfile.'], ['no daemon', 'Jib', 'On the build server.'], ['faster start', 'AOT cache', 'Half.']], 'Native only if a tenth of a second is really needed.'),
];

const actuator = [
  sc(`p process: is there /g || d <db> database: gone /b || m memory: 1/3 rubbish /b
      a actuator /h || y you /v`, [
    ['The process is there. So everything is fine?', '-d,m,a, y>p'],
    ['The database has been gone for five minutes.', '+d'],
    ['Or the memory is slowly filling up.', '+m'],
    ['From outside you see nothing of it.', 'y>p!'],
    ['Actuator lets the application answer itself.', '+a, y>a health?, a>p, a>d, a>m, a>y'],
  ], 'GET /actuator/health → {"status":"UP"}'),
  sc(`e /actuator/env /v
      a exists? /g || b accessible? /g || c exposed? /b
      u user /h`, [
    ['404. But the endpoint exists?', 'u>e!'],
    ['Three doors. Is the bean there?', '^a'],
    ['Is access permitted?', '^b'],
    ['Is it exposed over HTTP? By default only health.', '^c'],
    ['Open it by name.', 'c:g, u>e, e:g, L0'],
    ['Never: include=*', 'L1!'],
  ], 'management.endpoints.web.exposure.include=health,info,prometheus\nmanagement.endpoints.web.exposure.include=*'),
  sc(`a disk: UP /g || b <db> database: UP /g || c redis: UP /g || d mail: UP /g
      h health: UP /g || l load balancer /v`, [
    ['Many small checkers.', 'a>h, b>h, c>h, d>h, h>l 200'],
    ['One reports DOWN.', 'c=redis: DOWN:b, c>h!'],
    ['The worst one counts.', 'h=health: DOWN:b'],
    ['503 for everybody outside.', 'h>l! 503'],
    ['But is everything really broken without Redis? Think about it!', '^c, L0'],
  ], 'management.endpoint.health.show-details=when-authorized'),
  sc(`k Kubernetes /v
      l liveness: alive? /h || r readiness: ready? /h
      x restart /b || y no traffic /h
      p <box> pod /g`, [
    ['Two questions. Do not mix them up.', '-x,y'],
    ['“Are you beyond help?”', 'k>l, l>p'],
    ['No answer: kill, new.', 'l>>x!, p:b'],
    ['“Can you take requests right now?”', 'p:h, k>r, r>p'],
    ['No: spare it for a while. It lives.', 'r>>y'],
    ['Better again: traffic comes back by itself.', 'p:g, r:g, L0'],
  ], '/actuator/health/liveness     /actuator/health/readiness'),
  sc(`d <db> database /g
      a <box> pod 1 /g || b <box> pod 2 /g || c <box> pod 3 /g
      k Kubernetes /v`, [
    ['Liveness points to /health. With the database in it.', 'a~d, b~d, c~d, L0!'],
    ['The database is away for 30 seconds.', 'd:b'],
    ['All pods: “DOWN”.', 'a:h, b:h, c:h'],
    ['Kubernetes kills them all.', 'k>a!, k>b!, k>c!, a,b,c:b'],
    ['The database is back. And all of them start at once. The next collapse.', 'd:h, a>d, b>d, c>d'],
    ['Liveness never asks about others.', 'a,b,c,d:g, L1'],
  ], 'livenessProbe → /actuator/health\nlivenessProbe → /actuator/health/liveness'),
  sc(`h BankHealth /h || b <db> bank /v
      r readiness group /g || l liveness group /v`, [
    ['Your own checker.', 'L0'],
    ['Ask: are you there?', 'h>b ping, b>h 12 ms, h:g'],
    ['Into which group? Readiness.', 'h>r, L1'],
    ['Bank gone: no traffic, but no restart.', 'b:b, h>r! DOWN, r:b, l:g'],
    ['With a time limit! Otherwise the check itself hangs.', 'h:h'],
  ], 'return Health.up().withDetail("ms", 12).build();\nmanagement.endpoint.health.group.readiness.include=readinessState,bank'),
  sc(`c your code /v || m Micrometer /h
      p Prometheus /g || d Datadog /g || w CloudWatch /g
      n $shop.orders=0`, [
    ['Like SLF4J, only for numbers.', '-p,d,w'],
    ['You count.', 'c>m, n=1, L0'],
    ['And again.', 'c>m, n=2'],
    ['Where it goes is decided by a jar.', 'm>>p, m>>d, m>>w'],
    ['Without your doing anything: each request, the memory, the pool.', '^m'],
  ], 'registry.counter("shop.orders", "payment", "card").increment();'),
  sc(`a payment: 5 /g || b country: 20 /g || c status: 3 /g || u userId: 1 million /b
      n $time series=1`, [
    ['Labels make numbers useful.', '-u, n=5, ^a'],
    ['But they multiply.', 'n=100, ^b'],
    ['300. Fine.', 'n=300:g, ^c'],
    ['And now the user id …', '+u'],
    ['300 million. The monitoring dies.', 'n=300 000 000:b, L0!'],
    ['Only labels with few values. Single cases belong in the log.', '-u, n=300:g'],
  ], 'registry.counter("orders", "user", userId)'),
  sc(`a 99 × 10 ms~700 /g || b 1 × 5 s~60 /b
      m $average=? || p $p50=? || q $p99.5=?`, [
    ['99 fast ones, one that waits five seconds.', ''],
    ['Average: 60 ms. “All good.”', 'm=60 ms:g'],
    ['Nobody waited 60 ms!', 'm:b'],
    ['The one in the middle: 10 ms.', 'p=10 ms:g, ^a'],
    ['The slow edge: 5 seconds.', 'q=5 s:b, ^b'],
    ['Percentiles of several servers cannot be averaged. So histograms.', 'L0'],
  ], 'histogram_quantile(0.95, sum by (le) (rate(http_server_requests_seconds_bucket[5m])))'),
  sc(`y you /v || a <server> instance 3 /h || l com.acme.payment = INFO /v
      o >log:3:360`, [
    ['The error only comes here, only in production.', ''],
    ['A POST, without a restart.', 'y>a DEBUG, l=com.acme.payment = DEBUG:h, L0'],
    ['Now it talks.', 'a>y, o+=DEBUG card declined code=51, o+=DEBUG retry 1'],
    ['Found. Set it back.', 'y>a null, l=com.acme.payment = INFO:g'],
    ['Threads and heap are available in the same way.', '^a'],
  ], 'POST /actuator/loggers/com.acme.payment  {"configuredLevel":"DEBUG"}'),
  sc(`i internet /b || h /heapdump /b || t passwords and sessions /b
      p port 9090: inside only /g || m monitoring /v`, [
    ['include=* and reachable from outside.', '-p,m, i>h'],
    ['A heap dump is the WHOLE memory.', 'h>t!'],
    ['With every password in it. This really happened.', 't:b'],
    ['A port of its own, only in the internal network.', '+p, i>p!, h,t:d, L0'],
    ['And only what is needed.', '+m, m>p'],
  ], 'management.server.port=9090'),
  sc(`a db: UP /g || b mail: DOWN /b || c bank: UP /g
      g readiness = db + bank /v || h health = all /v
      x 200 /g || y 503 /b`, [
    ['Rebuilt: checkers and groups.', '-x,y'],
    ['Mail is broken.', '^b'],
    ['The total: the worst one. 503.', 'a>h, b>h!, c>h, h>>y!'],
    ['Readiness does not ask the mail at all.', 'a>g, c>g, g>>x'],
    ['So orders go on. The mail waits.', '^x, L0'],
  ], 'enum Status { UP, UNKNOWN, OUT_OF_SERVICE, DOWN }   // max() is the worst'),
  sc(`u p99 too high /b || a pool waiting: 12 /h || t trace: 3 s in SQL /h || l log: this query /g`, [
    ['“It is slow.” How do you search?', '-a,t,l, ^u'],
    ['Metrics: WHAT is wrong? Many are waiting for a connection.', 'u>>a, L0'],
    ['Trace: WHERE? In this query.', 'a>>t'],
    ['Log: WHY? With this parameter.', 't>>l'],
    ['From the large to the small.', '^u,a,t,l'],
  ], 'hikaricp.connections.pending > 0'),
  qa('Who knows the answer?', [['restart?', '/health/liveness', 'Only yourself.'], ['traffic?', '/health/readiness', 'With what you need.'], ['which value wins?', '/env/<key>', 'And its source.'], ['why no bean?', '/conditions', 'The report.'], ['how fast?', '/metrics', 'Percentiles.']], 'Few endpoints, on a port of their own.'),
];

const migration = [
  sc(`o Boot 2.7 + Java 11 /b || s no more security updates /b || n Boot 4 /g
      a 3.5 /h`, [
    ['The service from 2021. It runs.', '-s,n,a'],
    ['Free support ended in 2023. Holes remain open.', '+s, o>s!'],
    ['So up to 4!', '+n, o>n!'],
    ['In one jump? A thousand errors at once.', 'n:b'],
    ['In stages.', '+a, o>a, a>n, n:g, L0'],
  ], '2.7 → 3.5 → 4.x, never in one'),
  sc(`a 2.7: until 2023~300 /b
      b 3.0 … 3.4: 13 months each~400 /d
      c 3.5: the last of 3~520 /h
      d 4.0 and later~700 /g`, [
    ['A new version every six months. Each supported for about 13 months.', '-b,c,d'],
    ['2.7: over.', '^a'],
    ['The small ones: gone quickly.', '+b'],
    ['The last of a line lives longer. A good resting place.', '+c'],
    ['And on it goes.', '+d'],
    ['So: every six months a small step instead of a big one every four years.', '^d'],
  ]),
  sc(`a 2.7 + Java 17 /v || b 3.0: jakarta /b || c 3.5 /h || d Java 21/25 /h || e 4.x /g`, [
    ['Five stops. At each one you could deploy.', '-b,c,d,e'],
    ['First Java and the deprecated calls. Still on 2.7.', '^a'],
    ['Then the big leap: jakarta.', 'a>>b'],
    ['Through to 3.5. Clear all warnings here.', 'b>>c'],
    ['Then the Java version.', 'c>>d'],
    ['And 4.', 'd>>e'],
    ['Each stop goes into production before you go on.', 'b,c,d,e:g'],
  ]),
  sc(`a javax.persistence /b || b javax.servlet /b || c javax.sql /g
      x jakarta.persistence /g || y jakarta.servlet /g || z stays /h
      l old library with javax /b`, [
    ['Change the packages.', '-x,y,z,l'],
    ['These two.', 'a>>x, b>>y'],
    ['But javax.sql belongs to the JDK: stays.', 'c>>z'],
    ['An old library still asks for javax.servlet …', '+l, l>b!'],
    ['… and only crashes at the start.', 'L0!'],
    ['So check all libraries first.', 'l=library (new version):g, l>y'],
  ], 'NoClassDefFoundError: javax/servlet/Filter'),
  sc(`a /orders/ → 404 /b || b other SQL, other sequence /b || c ?name → 400 /b
      t tests at the edges /g`, [
    ['It compiles. Finished? No.', '-a,b,c,t'],
    ['Slash at the end no longer counts.', '+a'],
    ['Hibernate 6 asks other questions.', '+b'],
    ['Parameter names missing without -parameters.', '+c'],
    ['No compiler reports that. Only tests over HTTP and the database.', '+t, t>a, t>b, t>c, a,b,c:h'],
    ['Renamed settings: a helper prints them.', 'L0'],
  ], '<artifactId>spring-boot-properties-migrator</artifactId>'),
  sc(`a starter-web /d || b starter-aop /d || f flyway-core /b
      x starter-webmvc /g || y starter-aspectj /g || z starter-flyway /g
      n $migrations run=0`, [
    ['Boot 4: new names.', '-x,y,z, a>>x, b>>y'],
    ['The old ones still work, with a warning.', '^a,b'],
    ['Dangerous is this one: only the library, as before.', '^f'],
    ['The rules for it lie in a module of their own now.', 'f:b, n=0:b'],
    ['No error. The migrations simply do not run!', '^n'],
    ['With the starter they run.', 'f>>z, n=12:g'],
  ]),
  sc(`a com.fasterxml.jackson.databind /b || b tools.jackson.databind /g
      n com.fasterxml.jackson.annotation /g
      m ObjectMapper /b || j JsonMapper (fixed) /g`, [
    ['Jackson 3 has moved.', '-b,j, a>>b'],
    ['Only the annotations stayed. So your records do not change.', '^n'],
    ['ObjectMapper could be changed at any time. While running!', '^m'],
    ['Now: build once, then fixed.', 'm>>j, L0'],
    ['And exceptions are unchecked now.', '^j'],
  ], 'JsonMapper.builder().enable(…).build()'),
  sc(`v %version 2;fields=as declared;enum=name();time=number /d
      w %version 3;fields=a to z;enum=toString();time=text /h
      c client /v`, [
    ['The same object, two versions.', '-w'],
    ['Now with the new defaults.', '+w'],
    ['Fields in another order.', 'w.fields=a to z:h'],
    ['Enums by toString.', 'w.enum=toString():b'],
    ['Times as text instead of a number.', 'w.time=text:b'],
    ['Your client does not know about it!', 'w>c!, c:b'],
    ['Compare old and new JSON in a test. Before.', 'c:g, L0'],
  ], 'spring.jackson.use-jackson2-defaults=true   # for the transition'),
  sc(`m String name /v || n @Nullable String nick /h
      c nick.length() /b || i IDE and NullAway /g`, [
    ['May this be null? So far nobody knew.', ''],
    ['@NullMarked: nothing here is null …', 'm:g, L0'],
    ['… except where it says so.', '^n'],
    ['Then this is a mistake …', 'n>c!'],
    ['… and is found while writing, not at three in the morning.', 'i>c, c:h'],
  ], '@NullMarked package com.acme.shop;'),
  sc(`a @MockBean /b || b @MockitoBean /g
      s @SpringBootTest /v || m MockMvc /h`, [
    ['Tests no longer compile.', '-b,m'],
    ['@MockBean is gone. The successor exists since 6.2.', 'a>>b'],
    ['So change it BEFORE the leap.', 'a:d, ^b'],
    ['And MockMvc no longer comes by itself.', '+m, s>m!'],
    ['Order it.', 's>m, m:g, L0'],
  ], '@SpringBootTest @AutoConfigureMockMvc'),
  sc(`r OpenRewrite /h
      a imports /b || b pom.xml /b || c yaml /b || d tests /b
      y you: read the diff /v`, [
    ['4,000 places to change by hand?', '-y'],
    ['A machine reads the code as a tree, not as text.', '^r'],
    ['Imports, versions, settings, test annotations.', 'r>a, r>b, r>c, r>d, a,b,c,d:g'],
    ['An hour instead of a week.', 'L0'],
    ['Then you read the difference. And do what needs thinking.', '+y, y>r'],
  ], './mvnw org.openrewrite.maven:rewrite-maven-plugin:run'),
  sc(`y you press Start /v || b Boot /h || c compose.yaml /v
      p Postgres container /g || a application /g`, [
    ['A benefit on the way. “First start the database …”', '-p,a'],
    ['Boot finds the file.', 'y>b, b>c'],
    ['Starts the containers.', 'c>>p'],
    ['Takes over address and password. You write no URL.', 'p>>a, L0'],
    ['Stop: containers off as well.', 'p,a:d'],
    ['In tests the same with Testcontainers.', 'L1'],
  ], '<artifactId>spring-boot-docker-compose</artifactId>\n@Bean @ServiceConnection PostgreSQLContainer postgres()'),
  sc(`l load balancer /v
      o <server> old: 2.7 /d || n <server> new: 3.5 /h
      s Redis: sessions /g || d database /g`, [
    ['Both run side by side for a while.', 'l>o, l>n, o~s, n~s, o~d, n~d'],
    ['The new one writes a session. Can the old one read it?', 'n>s, s>o!'],
    ['Often not: another version of the class. Users fly out.', 's:b'],
    ['So: a new place for the new version.', 's=Redis: sessions2:g'],
    ['Five percent of the traffic first. Watch.', 'l>n 5 %'],
    ['Good? Then the rest. And a way back until the end.', 'l>n 100 %, n:g, o:d'],
  ]),
  qa('What breaks how?', [['javax', 'does not compile', 'Loud, therefore good.'], ['renamed properties', 'silently ignored', 'Migrator.'], ['module missing', 'nothing happens', 'Take the starter.'], ['Jackson 3', 'other JSON', 'Compare in a test.'], ['by hand?', 'OpenRewrite', 'Then read.']], 'deprecations → recipe → diff → tests at the edges → a little traffic.'),
];

export default {
  'boot-basics': lesson([Qn, 'Spring and Boot', 'Initializr', 'Starters', 'Versions', 'One annotation', 'Wrong package', 'It runs', 'The server inside', 'Boot 4 modules', 'How starters work', 'What it costs', F, R], basics),
  'auto-configuration': lesson([Qn, 'Convention', 'The list', 'Conditions', 'You win', 'In the application', 'A starter', 'Testing it', 'The report', 'Too much taken over', B, 'Own starters', 'Answer in a minute', R], auto),
  'externalized-config': lesson([Qn, 'The file', 'YAML traps', 'The order', 'Seeing the order', 'Relaxed names', 'Profiles', 'Typed settings', 'Validate', 'Secrets', 'Small traps', B, F, R], config),
  'boot-startup': lesson([Qn, 'The phases', 'Runners', 'Where does it go?', 'In the output', 'Logging', 'For machines', 'It does not start', 'Exit codes', 'DevTools', 'Slow start', B, F, R], startup),
  'packaging-deploy': lesson([Qn, 'Inside the jar', 'The loader', 'One big layer', 'Layers', 'The Dockerfile', 'Buildpacks', 'Jib', 'AOT cache', 'Spring AOT', 'Native image', 'Deployment', F, R], pack),
  'actuator': lesson([Qn, 'Endpoints', 'Health', 'Two probes', 'The chain reaction', 'Your own indicator', 'Metrics', 'Tags', 'Averages', 'At run time', 'Securing', B, F, R], actuator),
  'boot-migration': lesson([Qn, 'Versions', 'The route', 'jakarta', 'Boot 3, silent', 'Boot 4: build', 'Jackson 3', 'Jackson, silent', 'Null-safety', 'Tests', 'OpenRewrite', 'Dev services', 'Going live', R], migration),
};
