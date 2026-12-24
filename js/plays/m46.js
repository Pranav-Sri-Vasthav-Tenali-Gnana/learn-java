import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', TQ = 'Typical questions';

const basics = [
  sc(`s 150 classes @SpringBootTest /v || a start 20 s~120 /b || b start 20 s~120 /b || c … × 40~160 /b
      t $duration=20 min || d developer /v`, [
    ['Every test class starts the whole application.', '-b,c, s>a'],
    ['Again.', '+b'],
    ['Forty times.', '+c, t=20 min:b'],
    ['Nobody runs them before pushing any more.', 'd:b, d>s!'],
    ['A test nobody runs protects nobody.', '^d'],
    ['How do you get to two minutes?', 't=2 min:g, a:g, b,c:d'],
  ]),
  sc(`t test /v || p new PriceService(rates 10) /g || r fake rates: 110 /h || s Spring /d
      m $time=2 ms`, [
    ['Constructor injection has a pleasant consequence.', '^p'],
    ['You can simply do new.', 't>p, r>p, L0'],
    ['Calculate, compare.', 'p>t 121, t:g'],
    ['Spring? Not needed.', '^s'],
    ['Milliseconds. Thousands of them are possible.', 'm=2 ms:g'],
    ['Most of your tests should look like this.', '^t,p'],
  ], 'var service = new PriceService(currency -> 110, 10);'),
  sc(`t test in shop.order /v || a @SpringBootApplication in shop /h || c whole context /g
      f @Autowired fields /g`, [
    ['Which application is it to start?', '-c,f, ^t'],
    ['It looks upwards, package by package.', 't>a'],
    ['Found: with all auto-configuration.', 'a>>c'],
    ['Then the fields of the test get filled.', 'c>>f'],
    ['Test in another package? “Unable to find …”.', 't:b, L0!'],
    ['Real port only if you ask for it.', 't:v, L1'],
  ], 'Unable to find a @SpringBootConfiguration\n@SpringBootTest(webEnvironment = RANDOM_PORT)'),
  sc(`a OrderTest /v || b PriceTest /v || c StockTest + mock /h
      k %cache;key 1=–;key 2=– /g || n $starts=0`, [
    ['First class: start and remember.', 'a>k, k.key 1=context, n=1'],
    ['Second: same configuration? Then the same context.', 'b>k, k>b, n=1:g'],
    ['No start. Zero seconds.', '^b'],
    ['Third has one mock of its own: another key.', 'c>k!, k.key 2=context, n=2:h'],
    ['The key: classes, profiles, properties, mocks.', '^k'],
    ['So: as few different ones as possible.', '^n'],
  ]),
  sc(`a own mocks /b || b own properties /b || c a profile here and there /b || d @DirtiesContext /b
      n $starts=1 || k cache /g`, [
    ['Four habits that make it slow.', '-a,b,c,d'],
    ['Each class its own set of mocks.', '+a, a>k!, n=12:h'],
    ['Just quickly a property.', '+b, b>k!, n=21:h'],
    ['A profile.', '+c, c>k!, n=28:h'],
    ['“Throw it away afterwards”.', '+d, d>k!, n=40:b, k:b'],
    ['Look it up: how many are there?', 'L0'],
  ], 'logging.level.org.springframework.test.context.cache=DEBUG'),
  sc(`b @IntegrationTest /g
      p profile test || c containers || m the few mocks || s @SpringBootTest
      x OrderIT /v || y PriceIT /v || z … 60 classes /v
      n $starts=1`, [
    ['Collect everything in one place.', '-x,y,z, p>b, c>b, m>b, s>b'],
    ['Everybody uses it, without extras.', '+x,y,z, b>x, b>y, b>z, L0'],
    ['Sixty classes, one start.', 'n=1:g'],
    ['Somebody wants a mock of their own? First discuss it.', '^m'],
    ['Two bases are all right. Twenty are not.', '^b'],
  ], '@IntegrationTest class OrderIT'),
  sc(`s PriceService /v || r HttpRateClient /b || m Mockito mock: 110 /g
      n foreign server /b`, [
    ['The real bean would call out into the world.', '-m, s>r, r>n!'],
    ['Replace just this one, in the context.', '-r,n, +m, s>m, L0'],
    ['Everybody who injects it gets the mock.', '^m'],
    ['Say what it answers.', 'm>s 110, L1'],
    ['After each test it is reset.', 'm:g'],
    ['Old name: @MockBean. No longer exists.', '^m'],
  ], '@MockitoBean RateClient rates;\nwhen(rates.rate("EUR")).thenReturn(110);'),
  sc(`c whole application: 15 s /b
      s OrderService /g || a mock /h || b mock /h || d mock /h || e mock /h || f mock /h
      u new OrderService(…): 2 ms /g`, [
    ['Start everything …', '-a,b,d,e,f,u, c>s'],
    ['… and then replace nearly everything.', '+a,b,d,e,f'],
    ['What is still being tested? One class. For 15 seconds.', '^s, c:b'],
    ['That is a unit test in a very expensive coat.', '^c'],
    ['Take the coat off.', '-c, +u, u>s, L0'],
  ], '@ExtendWith(MockitoExtension.class)'),
  sc(`m main: application.properties (30 lines) /v || t test: application.properties (2 lines) /b
      r replaces completely! /b || p application-test.properties /g || c @TestConfiguration /h`, [
    ['The same file name in the test folder.', '-r,p,c, ^m,t'],
    ['Added? No: REPLACED. 28 lines are missing.', 't>>r!'],
    ['Take another name and a profile.', '-r, t:d, +p, p>m, L0'],
    ['Now only what differs is overlaid.', 'm:g'],
    ['Extra beans for tests: in a class like this, and import it.', '+c, L1'],
  ], '@ActiveProfiles("test")\n@Import(TestConfig.class)'),
  sc(`t test @Transactional /h || d %database;books=0 /g || r ROLLBACK /g
      c COMMIT /d || l AFTER_COMMIT listener /d`, [
    ['The test stores a book.', '-r, t>d, d.books=1'],
    ['Check.', 'd>t 1'],
    ['At the end: everything back.', '+r, r>d, d.books=0'],
    ['Quick, clean, convenient.', '^r'],
    ['But: a commit never takes place.', 'c:b'],
    ['Some errors only show there. And these listeners never run.', 'l:b, L0'],
  ], '@Commit     // or: TestTransaction.end()'),
  sc(`a test A /v || b test B: expects empty /h || c %shared context;cache=– /g
      r reset in @BeforeEach /g`, [
    ['B alone: green.', 'b>c, b:g'],
    ['A fills the cache.', 'a>c, c.cache=EUR 110'],
    ['Now B: red.', 'b>c!, b:b'],
    ['The context is shared, so its state is too.', '^c'],
    ['Each one clears up BEFORE it begins.', '+r, r>c, c.cache=–, b>c, b:g'],
    ['Find it: random order.', 'L0'],
  ], 'junit.jupiter.testmethod.order.default=…MethodOrderer$Random'),
  sc(`m measure /v || b one base /g || d no @DirtiesContext /h || u unit tests /g || p only then parallel /v
      n $duration=20 min`, [
    ['“The suite takes 20 minutes. What do you do?”', '-b,d,u,p, ^n'],
    ['First measure: how many starts?', '^m'],
    ['One base.', 'm>>b, n=8 min:h'],
    ['Reset instead of throwing away.', 'b>>d, n=6 min:h'],
    ['Logic without Spring.', 'd>>u, n=3 min:g'],
    ['And at the very end in parallel.', 'u>>p, n=2 min:g'],
  ]),
  qa('How much Spring?', [['calculation', 'new', 'Milliseconds.'], ['one layer', 'slice', 'Seconds.'], ['the whole path', '@SpringBootTest', 'Few of them.'], ['foreign system', '@MockitoBean; WireMock', 'Never the real one.'], ['time', 'fixed Clock', 'As a bean.']], 'Few different contexts.'),
];

const slices = [
  sc(`q GET /books/abc → 400? /h
      n new BookController() /b || f whole application: 15 s /b || s slice: 2 s /g`, [
    ['Does /books/abc give 400? A tiny question.', '-n,f,s, ^q'],
    ['With new: no path, no conversion, no answer.', '+n, q>n!'],
    ['With everything: yes, but database, mail, scheduler too …', '+f, q>f'],
    ['Only the web layer.', '+s, q>s, f:d'],
    ['One slice of the application.', '^s, L0'],
  ], '@WebMvcTest(BookController.class)'),
  sc(`w web: controller /g || a advice /g || c converters /g || f filters /g
      s services /d || r repositories /d || d database /d
      m @MockitoBean BookService /h`, [
    ['What is inside?', '-m, ^w,a,c,f'],
    ['Everything that belongs to the web.', 'w,a,c,f:g'],
    ['What is not: services, repositories.', '^s,r,d'],
    ['The controller needs one, though. Start fails.', 'w:b, w>s!'],
    ['So a mock.', '+m, w:g, w>m, L0'],
  ], '@MockitoBean BookService books;'),
  sc(`h GET /books/1: 200 /g
      a GET /books/99 /h || b GET /books/abc /h || c POST {} /h || d POST broken JSON /h
      w 404 /b || x 400 /b || y 400 + field /b || z 400 not 500 /b`, [
    ['The nice case: one test.', '-a,b,c,d,w,x,y,z, ^h'],
    ['Does not exist?', '+a, a>>w'],
    ['Text instead of a number?', '+b, b>>x'],
    ['Required field missing? And does it say which one?', '+c, c>>y'],
    ['Nonsense?', '+d, d>>z'],
    ['The unpleasant questions find the errors.', '^w,x,y,z'],
  ]),
  sc(`e entities /g || r repositories /g || h Hibernate /g || f Flyway /g
      s services /d || c controllers /d
      p PostgreSQL container /g || m H2 /b`, [
    ['The other side.', '-p,m, ^e,r,h,f'],
    ['Services are missing.', '^s,c'],
    ['Attention: your database gets replaced by H2.', '+m, h>m!'],
    ['It speaks another dialect. The test says nothing about production.', 'm:b'],
    ['Do not replace; take the real one.', '-m, +p, h>p, L0'],
    ['At the end of each test: rollback.', '^r'],
  ], '@DataJpaTest @AutoConfigureTestDatabase(replace = NONE)'),
  sc(`t test: save save /v || n %notebook;1=Dune;2=Dune (same isbn) /h || d %database;books=0 /g
      f flush() /g`, [
    ['Two books with the same number. isbn is unique!', '-f, t>n'],
    ['No error?', 't:g'],
    ['Hibernate has only noted them. The INSERT comes later …', 'd.books=0:h'],
    ['… and the test ends with a rollback before that.', 'n:d'],
    ['flush: now, please.', '+f, n:h, f>d!'],
    ['There is the error.', 'd:b, L0'],
  ], 'assertThatThrownBy(() -> { repo.save(b); repo.flush(); }).isInstanceOf(DataIntegrityViolationException.class)'),
  sc(`n %notebook;book 1=100 /h || d %database;book 1=100 /g || t test /v || c clear() /g`, [
    ['The bulk update sets all prices to 777.', '-c, d.book 1=777'],
    ['The test reads book 1.', 't>n'],
    ['100?! It gets the object from the notebook.', 'n>t 100, t:b, n:b'],
    ['The database was not asked at all.', '^d'],
    ['Empty it first.', '+c, c>n, n.book 1=–'],
    ['Now really read.', 't>d, d>t 777, t:g, L0'],
  ], 'write → flush → clear → read'),
  sc(`o %Invoice;id=7;totalAmount=19.90;due=2026-12-24 /v || j JsonMapper /h
      r {"id":7 "total_amount":19.90 "due":"2026-12-24"} /g`, [
    ['What does your answer really look like?', '-r, ^o'],
    ['Only the JSON part starts.', 'o>j, L0'],
    ['Look.', 'j>>r'],
    ['Names, dates, null: that is a promise.', '^r'],
    ['Somebody changes a setting: red.', 'r="due": 1798070400000:b'],
    ['Without this test the customers would notice first.', 'r:b'],
  ], '@JsonTest   →   assertThat(json.write(invoice)).extractingJsonPathValue("$.total_amount")'),
  sc(`c RateClient /v || b RestClient.Builder /h || m MockRestServiceServer /g || n network /d`, [
    ['Your own client. Does it ask properly?', '^c'],
    ['There is no network behind it.', 'c>b, b>m, n:d'],
    ['It compares: address, header.', 'm:h, L0'],
    ['Answers.', 'm>c {"cents":110}, L1'],
    ['Wrong address? It tells you what it got.', 'b>m!, m:b'],
    ['Finally: was everything asked for?', 'm:g, L2'],
  ], 'server.expect(requestTo("/rates/EUR"))\n      .andRespond(withSuccess("{\\"cents\\":110}", APPLICATION_JSON));\nserver.verify();'),
  sc(`c controller /v || m BookMapper: missing /b
      a @MockitoBean /h || i @Import(BookMapper.class) /g || w @SpringBootTest /d`, [
    ['The most frequent message.', '-a,i,w, c>m!, L0!'],
    ['The slice loads only ITS kinds of classes.', '^c'],
    ['Is it a border? Mock it.', '+a, a>m'],
    ['Is it small and belongs to it? Fetch the real one in.', '+i, i>m, m:g, c>m, L1'],
    ['Only if both are annoying: everything.', '+w'],
  ], 'No qualifying bean of type \'BookMapper\' available\n@WebMvcTest(BookController.class) @Import(BookMapper.class)'),
  sc(`a all auto-configurations /d || f filter 1 /h || x web; Jackson; validation /g
      b all your classes /d || g filter 2 /h || y @Controller @ControllerAdvice /g`, [
    ['How does a slice work? Two sieves.', '-x,y'],
    ['The first for Boot’s own part …', 'a>f'],
    ['… lets only a list through.', 'f>>x'],
    ['The second for your classes …', 'b>g'],
    ['… only certain annotations.', 'g>>y, L0'],
    ['@ComponentScan on the main class undermines the second!', 'g:b'],
  ], '@OverrideAutoConfiguration(enabled = false)  +  @AutoConfigureWebMvc  +  @TypeExcludeFilters'),
  sc(`a slice 2 s~70 /g || b slice 2 s~70 /g || c slice 2 s~70 /g || d … × 50~260 /b
      w whole 12 s~230 /h || n $time=0 s`, [
    ['A slice: two seconds. Quick!', '-b,c,d,w, n=2 s:g'],
    ['But each has its own mocks. So its own context.', '+b, +c, n=6 s'],
    ['Fifty of them.', '+d, n=100 s:b'],
    ['One whole context, shared: 12.', '+w, n=12 s:g'],
    ['So slices without a class name, with the same mocks.', '^w'],
  ]),
  sc(`w @WebMvcTest /g || d @DataJpaTest /g || s @SpringBootTest /h
      a URL; JSON; status || b SQL; mapping || c do they work together?`, [
    ['Which when?', '-a,b,c'],
    ['Does the web part answer properly?', 'w>>a'],
    ['Is the query right?', 'd>>b'],
    ['And everything together: few, but they must exist.', 's>>c, L0'],
    ['A mock always says yes. Somebody has to test the real seam.', '^s'],
  ], '@SpringBootTest @AutoConfigureMockMvc'),
  qa('Which slice?', [['status; error format', '@WebMvcTest', 'With a mock service.'], ['own query', '@DataJpaTest', 'Real database.'], ['field names', '@JsonTest', 'The promise.'], ['own client', '@RestClientTest', 'Without a network.']], 'Write → flush → clear → read.'),
];

const mockmvc = [
  sc(`a mvc.perform(…) /v || b MockMvcTester /g || c RestTestClient /g || d TestRestTemplate /d || e WebTestClient /h
      q one question: is there a port? /h`, [
    ['Four, five clients for the same thing.', '-q, ^a,b,c,d,e'],
    ['Each project has another.', '^a,d'],
    ['Do not learn all of them. Ask one question.', '+q, ^q'],
    ['Without a port: quick, same thread.', 'q>a, q>b, L0'],
    ['With a port: really through the network.', 'q>d, q>e, L1'],
    ['One of them can do both.', 'c:g, q>c'],
  ], 'DispatcherServlet called directly\nTomcat on a random port'),
  sc(`t test /v || m MockMvc /h || n socket /d || s Tomcat /d || d DispatcherServlet /g || c controller /g`, [
    ['What happens there?', '^t'],
    ['A made-up request, as an object.', 't>m'],
    ['Past network and Tomcat.', 'n,s:d'],
    ['Straight into the dispatcher.', 'm>d'],
    ['From here on EVERYTHING is real: paths, JSON, checks, advice.', 'd>c, c>d'],
    ['The same thread as the test.', 'd>t, L0'],
  ], 'MockHttpServletRequest → DispatcherServlet'),
  sc(`p perform(get("/books/1")) /v || a andExpect(status().isOk()) /g || b andExpect(jsonPath("$.title")…) /g || d andDo(print()) /h`, [
    ['The classic style: a chain.', '-a,b,d, ^p, L0'],
    ['Is the status right?', 'p>>a, L1'],
    ['Is this field right?', 'a>>b, L2'],
    ['Does not fit? Print everything.', 'b>>d, L3'],
    ['You will meet it in nearly every project.', '^p,a,b'],
  ], 'mvc.perform(get("/books/1"))\n   .andExpect(status().isOk())\n   .andExpect(jsonPath("$.title").value("Dune"))\n   .andDo(print());'),
  sc(`m MockMvc /v || t MockMvcTester /g || a assertThat(…) /g || e exception? also an object /h`, [
    ['The same machine, another steering wheel.', '-a,e, m~t'],
    ['With AssertJ: the IDE suggests what is possible.', 't>>a, L0'],
    ['One sentence.', '^a'],
    ['No “throws Exception” any more. An error is a result too.', 't>>e, L1'],
    ['For new tests: this one.', 't:g'],
  ], 'assertThat(tester.get().uri("/books/1")).hasStatusOk().bodyJson().extractingPath("$.title").isEqualTo("Dune")\nassertThat(…).hasFailed().failure().isInstanceOf(…)'),
  sc(`c RestTestClient /g
      a controller /v || b MockMvc /v || d whole context /v || s real server /h
      t one test /g`, [
    ['One client, four things to bind it to.', '-t, ^c'],
    ['Only a controller.', 'c>a'],
    ['With MVC.', 'c>b, c>d'],
    ['Or a real address.', 'c>s, L0'],
    ['The same test, once quick and once for real.', '+t, t>c'],
    ['Looks like RestClient: nothing new to learn.', '^c'],
  ], 'client.get().uri("/books/1").exchange().expectStatus().isOk().expectBody(Book.class).isEqualTo(dune)'),
  sc(`h |mock|real port /d
      a hello from|main|http-nio-1
      b unknown URL|404 empty|404 + JSON
      c exception|comes out in the test|500 + JSON
      e filters order|yes|yes`, [
    ['The same questions, two answers.', ''],
    ['Which thread answers?', 'a1:h, a2:g'],
    ['Error page: with the mock there is none.', 'b1:b, b2:g'],
    ['An exception flies right into your test.', 'c1:b, c2:g'],
    ['The rest is the same.', 'e1:g, e2:g'],
    ['So test the error page with a port.', '^b,c'],
  ]),
  sc(`t test thread: transaction /h || d %database;book=not committed /v || c controller /v || r ROLLBACK /g`, [
    ['With the mock: one thread.', '-r, t>d, c=controller: same thread:g'],
    ['The controller sees the data, although nothing is committed.', 'c>d, d>c'],
    ['At the end: back. Lovely.', '+r'],
    ['With a port: another thread, another connection.', '-r, c=controller: http-nio-1:b, c>d!'],
    ['It sees nothing. 404!', 'd>c!, L0!'],
    ['So really save, and clear up afterwards.', 'd.book=committed:g, c>d, c:g'],
  ], '@Transactional + RANDOM_PORT = no rollback of the server’s data'),
  sc(`j {"id":7 "price":{"cents":999} "tags":["sf"]} /v
      p path /g || l lenient /g || s strict /h || o as an object /b`, [
    ['Four ways to check JSON.', '-p,l,s,o, ^j'],
    ['One field.', '+p, p>j, L0'],
    ['What I name must be there. More is allowed.', '+l, l>j, L1'],
    ['Exactly this, nothing more. Notices every new field.', '+s, s>j, L2'],
    ['Read it back with your own class?', '+o, o>j'],
    ['Then nobody notices a renamed field!', 'o:b'],
  ], '$.price.cents\nJsonCompareMode.LENIENT\nJsonCompareMode.STRICT'),
  sc(`a nobody /b || b anna: USER /h || c anna: ADMIN /g || d foreign order /b
      w 401 /b || x 403 /b || y 204 /g || z 404 /b
      k csrf() /h`, [
    ['With a user, without, with the wrong one.', '-w,x,y,z,k'],
    ['Nobody.', 'a>>w'],
    ['Wrong role.', 'b>>x'],
    ['Right role. For POST do not forget the token.', '+k, c>>y, L0'],
    ['And somebody else’s order!', 'd>>z'],
    ['Three no, one yes. That is the right proportion.', '^w,x,z'],
  ], 'mvc.perform(delete("/books/1").with(user("anna").roles("ADMIN")).with(csrf()))'),
  sc(`t test /v || m first pass: empty /b || f future /h || n second pass: dispatch /g || r result /g`, [
    ['The controller returns a future.', '-n,r, t>m'],
    ['The first pass is over at once. Body: empty!', 'm:b'],
    ['Your assertion fails.', 'm>t!'],
    ['When the future is there …', '^f'],
    ['… a second pass.', '+n, f>n, L0'],
    ['There is the content.', 'n>>r'],
    ['MockMvcTester does this by itself.', '^t'],
  ], 'mvc.perform(asyncDispatch(result)).andExpect(content().string("done"))'),
  sc(`p TestClient(app) /h || f FastAPI /v || j MockMvc /g || s Spring /g
      d app.dependency_overrides /h || m @MockitoBean /g`, [
    ['You know that from Python.', '-d,m, p>f'],
    ['Without a port, straight into the application.', '^p'],
    ['Exactly the same idea.', 'j>s'],
    ['Replace something:', '+d'],
    ['is called this here.', 'd>>m'],
  ]),
  sc(`m many: mock /g || p a handful: port /h
      a no socket || b same thread; rollback || c no /error page`, [
    ['“MockMvc or a real server?”', '-a,b,c'],
    ['Quick, and transactions roll back.', 'm>>a, m>>b'],
    ['But no error page, no real client.', 'm>>c'],
    ['So both. Many of one, a handful of the other.', 'p>c, c:g'],
  ]),
  qa('With or without a port?', [['paths; checks; advice', 'mock', 'Quick.'], ['roles; foreign objects', 'mock + security-test', 'Three times no.'], ['error page; compression', 'port', 'Real.'], ['the same for both', 'RestTestClient', 'One test.']], 'And with a port no rollback.'),
];

const containers = [
  sc(`t tests with H2: green /g || c colleague: ON CONFLICT /h || h H2: does not know it /b
      w workaround: 2 statements /h || p PostgreSQL: production /b`, [
    ['Quick, nothing to install.', '-c,h,w,p, ^t'],
    ['Somebody writes a PostgreSQL statement.', '+c, c>>h!'],
    ['So it is rebuilt until H2 is satisfied.', 'h>>w'],
    ['Green.', 'w>t'],
    ['Production: both statements at the same time. Broken.', '+p, w>p!'],
    ['Tested was a database that nobody uses.', '^t, t:b'],
  ]),
  sc(`h statement|PostgreSQL|H2 /d
      a ON CONFLICT|✓|✗
      b partial index|✓|✗
      c RETURNING|✓|✗
      d JSONB|✓|only in mode
      e CTE|✓|✓`, [
    ['Six ordinary statements. PostgreSQL: all of them.', 'a1:g, b1:g, c1:g, d1:g, e1:g'],
    ['H2?', 'a2:b'],
    ['No.', 'b2:b, c2:b'],
    ['In “PostgreSQL mode” a bit more.', 'd2:h, e2:g'],
    ['And what it does accept may behave differently: locks, sorting, error codes.', '^e'],
    ['Then rather the real one.', 'L0'],
  ], 'jdbc:h2:mem:test;MODE=PostgreSQL'),
  sc(`n new PostgreSQLContainer("postgres:18-alpine") /v
      i image /h || c container /g || p random port 49817 /h || w ready? /h || t tests /g
      r Ryuk: clears up /v`, [
    ['new only describes.', '-i,c,p,w,t,r, ^n'],
    ['start(): fetch the image.', 'n>>i'],
    ['Start it.', 'i>>c'],
    ['A free port, random. So nothing collides.', 'c>>p, L0'],
    ['Wait until it really answers.', 'p>>w'],
    ['Tests.', 'w>>t'],
    ['And even after a crash somebody clears up.', '+r, r>c'],
  ], 'jdbc:postgresql://localhost:49817/test'),
  sc(`b @Bean PostgreSQLContainer /v || s @ServiceConnection /g || d JdbcConnectionDetails /h || a DataSource /g
      p spring.datasource.url … /d`, [
    ['Where does the application get the random port from?', '-s,d,a, ^b'],
    ['Formerly: write it into properties by hand.', '^p'],
    ['Today one annotation.', '+s, b~s, p:d, L0'],
    ['Boot recognises the kind, and takes address, user, password.', 's>>d'],
    ['Finished.', 'd>>a'],
    ['Your properties are overruled.', '^a'],
  ], '@Bean @ServiceConnection PostgreSQLContainer postgres() { return new PostgreSQLContainer("postgres:18-alpine"); }'),
  sc(`s static @Container /g || i instance field /b
      a once per class /g || b anew for EACH method /b
      d @DynamicPropertySource /h`, [
    ['Without Boot: the extension for JUnit.', '-a,b,d'],
    ['static: once for all methods.', 's>>a, L0'],
    ['Without static: every method gets a new one.', 'i>>b!'],
    ['Three seconds times fifty.', 'b:b'],
    ['Hand the address over yourself.', '+d, d>a, L1'],
  ], '@Testcontainers class OrderIT { @Container static PostgreSQLContainer pg = …\n@DynamicPropertySource static void db(DynamicPropertyRegistry r) { r.add("spring.datasource.url", pg::getJdbcUrl); }'),
  sc(`a class A ✓ /g || b class B ✗ /b || k context: port 49817 /h || p container /g
      n new container: 50233 /v`, [
    ['The first class starts it. Green.', '-n, a>k, k>p'],
    ['Class finished: JUnit STOPS the container.', 'p:d, a:d'],
    ['The context stays in the cache. It remembers 49817.', '^k'],
    ['Class B: a new container on another port.', '+n, b>k'],
    ['The context asks at the old one. Nobody there.', 'k>p!, L0!'],
    ['Let the context own the container: as a bean.', 'p:g, k>p, -n, b:g, L1'],
  ], 'Connection to localhost:49817 refused\n@Import(Containers.class)     // bean, not @Container'),
  sc(`c container: running /h || i creates files~200 /v || s starts~90 /v || x stops~60 /b || r starts again~120 /g
      t test /v`, [
    ['The container “runs”. Off we go?', '-i,s,x,r, t>c!'],
    ['PostgreSQL first creates its files.', '+i'],
    ['Starts … and stops again.', '+s, +x'],
    ['Whoever connects now gets thrown out.', 't:b'],
    ['Only after the second start is it ready.', '+r, t:g, t>c, c:g'],
    ['Never sleep(5000). Wait for a sign.', 'L0'],
  ], 'Wait.forLogMessage(".*ready to accept connections.*", 2)'),
  sc(`p PostgreSQL /g || k Kafka /h || r Redis /v || a Keycloak /h || l LocalStack /v
      g GenericContainer("whatever:1.2") /g`, [
    ['It works with everything that is in an image.', '-k,r,a,l,g, ^p'],
    ['Messages.', '+k'],
    ['Cache.', '+r'],
    ['Real tokens.', '+a'],
    ['Amazon’s services, on your computer.', '+l'],
    ['And anything else: say the port and what to wait for.', '+g, L0'],
  ], 'new GenericContainer<>("redis:8-alpine").withExposedPorts(6379)'),
  sc(`d %database;rows=? /g
      a rollback /g || b TRUNCATE /h || c own data for each test /v`, [
    ['One container, a hundred tests. Who clears up?', '-a,b,c, d.rows=left over:b'],
    ['Rollback: simple. But no commit.', '+a, a>d, d.rows=0:g'],
    ['Empty everything beforehand. Milliseconds.', '+b, b>d, L0'],
    ['Or: each creates its own customer and looks only at that one.', '+c, c>d'],
    ['Then they can even run in parallel.', '^c'],
  ], 'TRUNCATE orders, customers RESTART IDENTITY CASCADE'),
  sc(`a container per class~600 /b
      b one for all~40 /g || r reuse: stays running~10 /g
      n $extra time=–`, [
    ['For each class a new one: 60 × 3 seconds.', '-b,r, n=180 s:b'],
    ['One for the whole run.', 'a:d, +b, n=3 s:g'],
    ['While developing: let it go on running.', '+r, n=0 s:g, L0'],
    ['Small image, fixed version. Never latest.', '^b, L1'],
    ['Three seconds. That is no longer an argument for H2.', '^n'],
  ], 'testcontainers.reuse.enable=true\npostgres:18-alpine'),
  sc(`m TestShopApplication.main /v || a application /g || p PostgreSQL /g || k Kafka /h || n new colleague /v`, [
    ['The same containers for developing.', '-a,p,k,n, ^m, L0'],
    ['Start one main method.', 'm>>a'],
    ['Database and Kafka come along.', 'm>>p, m>>k, a~p, a~k'],
    ['The new colleague: clone, start, finished.', '+n, n>m'],
    ['No list of twelve installation steps.', 'n:g'],
  ], 'SpringApplication.from(ShopApplication::main).with(Containers.class).run(args)'),
  sc(`g GitHub Actions: Linux /g || d Docker: there /g || j build inside a container /h || s socket of the host /b || h host name differs /b`, [
    ['On the build server?', '-j,s,h, g>d'],
    ['Linux runners: Docker is there. Nothing to do.', '^d, L0'],
    ['If the build itself runs in a container:', '+j'],
    ['it needs a door to Docker.', '+s, j>s, s>d'],
    ['And “localhost” is then somewhere else.', '+h, L1'],
    ['Never write localhost: ask the container.', 'h:g'],
  ], './mvnw verify\npostgres.getHost()'),
  sc(`h H2 /b || p PostgreSQL in a container /g
      a same SQL /g || b same locks /g || c same errors /g || t $price=3 s per build`, [
    ['“Why not simply H2?”', '-p,a,b,c'],
    ['Because it is another database.', 'h:b'],
    ['The same SQL.', '+p, p>>a'],
    ['The same locks.', 'p>>b'],
    ['The same error codes.', 'p>>c'],
    ['For three seconds per build.', '^t, t=3 s per build:g'],
  ]),
  qa('How do you connect it?', [['Spring Boot', '@Bean + @ServiceConnection', 'One place.'], ['unknown product', 'GenericContainer', 'With a waiting rule.'], ['many classes', 'one configuration', 'Never @Container in a base class.'], ['version', 'fixed', 'As in production.']], 'The database in the test is the database in production.'),
];

const wiremock = [
  sc(`s your shop /v || r exchange rates /h
      m mock in the test: always 110 /g
      a 503 /b || b 6 seconds /b || c HTML instead of JSON /b`, [
    ['In the unit test the foreign service is always kind.', '-r,a,b,c, s>m, m>s 110'],
    ['Production has more ideas.', '-m, +r, s>r'],
    ['Just being redeployed.', '+a, a>s!'],
    ['Slow.', '+b, b>s!'],
    ['A login page instead of data.', '+c, c>s!, s:b'],
    ['What does your code do then? Try it out!', '^s'],
  ]),
  sc(`t test /v || c your client /g || w WireMock: real HTTP /h || p %prepared;/rates/EUR={"cents":110} /v`, [
    ['A real server, on your computer.', '^w, L0'],
    ['You tell it what to answer.', 't>p, L1'],
    ['Your client really asks, over a socket.', 'c>w'],
    ['Answer.', 'p>w, w>c 110'],
    ['And afterwards: what exactly was asked?', 't>w, L2'],
    ['Timeouts, headers, broken connections: all real.', '^c'],
  ], 'new WireMockServer(options().dynamicPort())\nserver.stubFor(get("/rates/EUR").willReturn(okJson("{\\"cents\\":110}")));\nserver.verify(1, getRequestedFor(urlEqualTo("/rates/EUR")));'),
  sc(`p rates.url=https://rates.example /v || t test: rates.url=http://localhost:50111 /h || a application /g || w WireMock /g`, [
    ['The address stands in the configuration. Not in the code!', '-t,w, p>a'],
    ['In the test: another one.', '+t, p:d, t>a, L0'],
    ['Now the whole application asks WireMock.', '+w, a>w'],
    ['Not one line of code changed.', '^a'],
    ['Reset before each test.', 'w:h'],
  ], '@EnableWireMock(@ConfigureWireMock(baseUrlProperties = "rates.url"))'),
  sc(`c client with retry /v || w %scenario;state=STARTED;answer=503 /h || n $asked=0`, [
    ['Does repeating really work?', '^c'],
    ['A small machine with states. First 503.', 'c>w, w>c! 503, n=1'],
    ['And it switches over.', 'w.state=up, w.answer=200, L0'],
    ['The client tries again.', 'c>w, n=2'],
    ['200.', 'w>c 200, c:g'],
    ['Check: asked exactly twice.', 'n=2:g, L1'],
  ], 'inScenario("deploy").whenScenarioStateIs(STARTED).willReturn(status(503)).willSetStateTo("up")\nverify(2, getRequestedFor(…))'),
  sc(`c client: limit 2 s /v || w WireMock: 6 s delay /b || t $waited=0 s || f fallback: last rate /g`, [
    ['The worst answer is the one that comes late.', '-f, ^w, L0'],
    ['Ask.', 'c>w, t=1 s'],
    ['Two seconds: enough.', 't=2 s:h, c:b'],
    ['Exception. Take the last known rate.', 'c>>f, c:g'],
    ['Does your test hang for 6 seconds here?', 't=6 s:b, c:b'],
    ['Then you have just found a missing time limit.', '^t'],
  ], 'aResponse().withFixedDelay(6_000)'),
  sc(`a {"cents":11 /b || b <html>Login</html> /b || d {"cents":null} /b || e {} /b
      c client /h || x your own exception /g`, [
    ['200 OK. And then this.', '-b,d,e,x, a>c'],
    ['Broken off in the middle.', 'a>c!'],
    ['A login page.', '+b, b>c!'],
    ['Empty values.', '+d,e, d>c!, e>c!'],
    ['A price of 0 because null became 0? Expensive!', 'c:b'],
    ['Check it at the border and say it clearly.', 'c:g, c>>x'],
  ]),
  sc(`s your stub: {"cents":110} /v || t your tests ✓ /g
      r real service: {"minorUnits":110} /h || u their tests ✓ /g
      p production /b`, [
    ['Your stub is a photograph.', '-r,u,p, s>t'],
    ['In spring the others rename the field.', '+r, r>>u'],
    ['Your tests: green. Theirs: green.', '^t,u'],
    ['Together: broken.', '+p, t>p!, u>p!'],
    ['Nobody told the photograph.', 's:b'],
    ['Somebody has to compare the two.', '^s,r'],
  ]),
  sc(`k %contract;ask=GET /orders/7;status=200;id=number;total=number /g
      c user: invoice /v || p provider: orders /h
      x stub /v || y test /h`, [
    ['An example, written down.', '-x,y, ^k'],
    ['The user gets a stub from it.', 'k>x, x>c, +x'],
    ['The provider gets a test from it.', '+y, k>y, y>p'],
    ['Both sides against the same example.', 'c,p:g'],
    ['The provider renames total?', 'p:b, y>p!'],
    ['THEIR build turns red. Before it goes out.', 'y:b'],
  ]),
  sc(`y contract.yml in the provider’s project /h || g build plugin /v
      t JUnit test /g || s stubs.jar /g || c user: @AutoConfigureStubRunner /v`, [
    ['Spring’s way: it lies with the provider.', '-g,t,s,c, ^y'],
    ['The build makes two things of it.', 'y>>g'],
    ['A test against the real controller.', 'g>>t'],
    ['And only if it is green: a jar with stubs.', 't>>s'],
    ['The user fetches that.', 's>>c, L0'],
    ['The stub cannot lie any more.', '^s'],
  ], '@AutoConfigureStubRunner(ids = "shop:orders:+:stubs")'),
  sc(`c user writes a test /v || p pact.json /h || b Pact Broker /h || o provider checks /g || d can-i-deploy? /g`, [
    ['Pact goes the other way round: the USER begins.', '-p,b,o,d, ^c'],
    ['Its test writes down what it needs.', 'c>>p'],
    ['Off to a common place.', 'p>>b'],
    ['The provider checks it against itself.', 'b>>o'],
    ['Before each deployment one question.', 'o>>d, L0'],
    ['Good when different languages are involved.', '^b'],
  ], 'pact-broker can-i-deploy --pacticipant invoice --version 1.4 --to-environment production'),
  sc(`a address exists /g || b total: number /g || c 5 % discount for 7 pieces /b || d all 40 fields /b
      k contract /h`, [
    ['What belongs in it?', '^k'],
    ['This address exists.', 'a>k'],
    ['These fields, of this kind.', 'b>k'],
    ['The discount? That is a test of THEIR logic.', 'c>k!, c:d'],
    ['Fields you never read? Then they can no longer change anything.', 'd>k!, d:d'],
    ['As little as possible.', 'k:g'],
  ]),
  sc(`a each service with WireMock /g || b contracts /g || c a few through everything /h
      r total → amount: add; move; remove /v`, [
    ['“How do you test ten services without starting them all?”', '-b,c,r'],
    ['Each on its own.', '^a'],
    ['The seams by contract.', 'a>>b'],
    ['And very few through everything.', 'b>>c'],
    ['And how does one rename a field? In three steps.', '+r, L0'],
  ], 'add amount → everybody moves → remove total'),
  qa('What catches what?', [['does my mapping work?', '@RestClientTest', 'Quick.'], ['503; slow; broken', 'WireMock', 'Real HTTP.'], ['do we still understand each other?', 'contract', 'Both sides.'], ['the real service', 'once a day', 'Not in the build.']], 'A stub shows what they said. A contract, what you agreed.'),
];

const perf = [
  sc(`a 1 user: 50 ms /g || b 200 per second /h || s server /g || t $answer time=50 ms`, [
    ['All tests green.', '-b, a>s, t=50 ms:g'],
    ['The day of the campaign.', '+b, b>s'],
    ['It gets slower …', 't=1 s:h, s:h'],
    ['… and slower.', 'b>s, t=8 s:b, s:b'],
    ['The first server falls. The others get its share.', 's=server: down:b'],
    ['One could have known that beforehand.', '^b'],
  ]),
  sc(`f “it must be fast” /b
      w which: POST /orders /g || l load: 50 per s; 10 min /g || p percentile: p95 /g || g limit: 300 ms /g`, [
    ['Can one test this?', '-w,l,p,g, ^f'],
    ['No. Four details are missing.', 'f:b'],
    ['Which operation?', '+w, f:d'],
    ['Under what load, for how long?', '+l'],
    ['For how many of a hundred?', '+p'],
    ['Below what? Now it can be green or red.', '+g'],
  ]),
  sc(`a 97 × 20 ms~600 /g || b 1.5 s~30 /h || c 2 s~30 /h || d 4 s~40 /b
      m $average=94 ms || p $p50=20 ms || q $p99=2 s`, [
    ['A hundred requests. 97 quick, three slow.', '-m,p,q'],
    ['Average: 94 ms. Nobody at all experienced that!', '+m, m=94 ms:b'],
    ['Half: under 20.', '+p, p=20 ms:g'],
    ['One in a hundred: over 2 seconds.', '+q, q=2 s:b'],
    ['A page makes 20 calls: every fifth or sixth visitor hits it.', '^b,c,d, L0'],
  ], '1 - 0.99²⁰ = 18 %'),
  sc(`c closed: 10 users /h || o open: 50 per second /g || s server: slow /b
      x waits … then asks again /h || y keeps coming /g`, [
    ['Two ways of making load.', '-x,y'],
    ['Closed: each waits for its answer before asking again.', 'c>s, s>c, c>>x'],
    ['The server slow? Then they ask less. It gets off lightly!', 's:h, ^x'],
    ['Open: new ones come, whether you are ready or not.', 'o>>y, o>s, o>s'],
    ['That is what real customers do.', 's:b'],
    ['Use the open one, otherwise you measure too beautifully.', '^o, L0'],
  ], 'constantUsersPerSec(50).during(600)'),
  sc(`r $per second=200 || d $time=0.25 s || n $at once=50
      p pool: 10 /b || t threads: 200 /g`, [
    ['How many are in the house at the same time?', 'n=?'],
    ['Arrivals times time spent.', '^r,d'],
    ['200 × 0.25 = 50.', 'n=50:g, L0'],
    ['Threads: enough.', 't:g'],
    ['Each needs 0.1 s of a connection: 20 at once. Pool: 10!', 'p:b, L1!'],
    ['The answer becomes slower: 2 s. Then 400 are in the house.', 'd=2 s:b, n=400:b, t:b'],
  ], 'L = λ · W\n200 × 0.1 s = 20 connections'),
  sc(`a 50 %~100 /g || a1 20 ms~20 /g
      b 80 %~160 /h || b1 50 ms~50 /h
      c 90 %~180 /h || c1 100 ms~100 /h
      d 99 %~198 /b || d1 1000 ms~500 /b`, [
    ['One worker, 10 ms per request. So 100 per second.', '-a,a1,b,b1,c,c1,d,d1'],
    ['Half busy: 20 ms.', '+a,a1'],
    ['80 percent: 50.', '+b,b1'],
    ['90: 100.', '+c,c1'],
    ['99: a whole second!', '+d,d1'],
    ['Nothing is broken. They only stand in front of one another. So leave air.', '^d1'],
  ]),
  sc(`a 1 user~38 /v || a2 100 /s || g1 _
      b 8~245 /v || b2 646 /s || g2 _
      c 32~500 /g || c2 1319 /s || g3 _
      d 64~495 /h || d2 1305 /s || g4 _
      e 128~375 /b || e2 989 /s || g5 _`, [
    ['More and more users.', '-b,b2,c,c2,d,d2,e,e2'],
    ['8: more gets done.', '+b,b2'],
    ['32: the peak.', '+c,c2'],
    ['64: no more, only slower.', '+d,d2'],
    ['128: LESS! They get in each other’s way.', '+e,e2'],
    ['So limit how many are let in.', '^c'],
  ]),
  sc(`s scenario /v || a look at a product /h || p pause 1–3 s /d || o order /h
      f feed: skus.csv /v || i inject: 50 per s /g || r report: red or green /g`, [
    ['Gatling: a load test in Java.', '-a,p,o,f,i,r, ^s'],
    ['What does a visitor do?', 's>>a'],
    ['Think.', 'a>>p'],
    ['Order.', 'p>>o'],
    ['Different data each time, otherwise you measure the cache.', '+f, f>a'],
    ['How many arrive.', '+i, i>s'],
    ['And the goal: otherwise the build is red.', '+r, o>r, L0'],
  ], 'assertions(global().responseTime().percentile(95).lt(300), global().failedRequests().percent().lt(0.1))'),
  sc(`g Gatling: Java /g || k k6: JavaScript /h || j JMeter: click together /v
      a open model /g || t goals /g || p percentiles /g`, [
    ['Three tools.', '-a,t,p, ^g,k,j'],
    ['Arrivals, whether ready or not.', '+a, g>a, k>a, j>a'],
    ['Goals that turn red.', '+t, g>t, k>t, j>t'],
    ['Percentiles.', '+p, g>p, k>p, j>p'],
    ['The words are the same. Take the one your team knows.', '^a,t,p, L0'],
  ], "k6: thresholds: { http_req_duration: ['p(95)<300'] }"),
  sc(`l load~180 /g || la is the goal reached?
      s stress~380 /h || sa what breaks first?
      p spike~60 /b || pa 10 → 500 within seconds
      o soak~680 /v || oa 12 hours: does memory grow?`, [
    ['Four kinds.', '-l,la,s,sa,p,pa,o,oa'],
    ['The expected peak.', '+l,la'],
    ['On and on, until something gives way. Does it recover by itself?', '+s,sa'],
    ['Suddenly.', '+p,pa'],
    ['For a long time: leaks show only then.', '+o,oa'],
  ]),
  sc(`a load and server on one computer /b || b table with 100 rows /b || c always the same id /b || d first minute counts too /b
      e closed model /b || f only the average /b
      r number: worthless /b || g like production /g`, [
    ['How to measure nonsense.', '-b,c,d,e,f,r,g, ^a'],
    ['Needs no index with 100 rows.', '+b'],
    ['Comes from the cache.', '+c'],
    ['The JVM is still warming up.', '+d'],
    ['And the two from before.', '+e,f'],
    ['A nice number that says nothing.', '+r'],
    ['Data and machines as in real life.', '-r, +g'],
  ]),
  sc(`s slow under load /b
      c CPU 100 %? /h || t threads waiting? /h || p pool empty? /h || d database? /h
      x profile: JFR /v || y thread dump /v || z hikaricp pending /v || w slow query + index /g`, [
    ['Where do you look? From outside to inside.', '-x,y,z,w, s>c'],
    ['CPU full: what is calculating there?', 'c>>x'],
    ['CPU idle, but slow? Then they are waiting.', 'c:d, s>t, t>>y'],
    ['For a connection?', 's>p, p>>z'],
    ['And why does it take so long to come back?', 's>d, d>>w, L0'],
    ['Change ONE thing, then measure again.', '^w'],
  ], 'hikaricp.connections.pending > 0'),
  sc(`g goal /v || o open model /h || s in steps /h || m look at metrics /v || c change one thing /g
      b $before=60 per s || a $after=–`, [
    ['“How do you load-test a service?”', '-o,s,m,c'],
    ['First a goal.', '^g'], ['Real arrivals.', 'g>>o'], ['Raise slowly until it bends.', 'o>>s'], ['Look where.', 's>>m'], ['One change. Again.', 'm>>c, a=210 per s:g'],
  ]),
  qa('What do you want to know?', [['goal reached?', 'load test', 'With p95.'], ['how much can it take?', 'raise in steps', 'Until the bend.'], ['how large a pool?', 'Little’s law', 'Rate × time.'], ['leaks?', 'soak', 'For hours.']], 'p95, open, in steps, one change.'),
];

export default {
  'spring-test-basics': lesson([Qn, 'Without Spring', '@SpringBootTest', 'The cache', 'Cache killers', 'One base', '@MockitoBean', 'Too many mocks', 'Configuration', 'Rollback', 'Order', TQ, R], basics),
  'test-slices': lesson([Qn, '@WebMvcTest', 'What to check', '@DataJpaTest', 'Flush', 'First-level cache', '@JsonTest', '@RestClientTest', 'Missing bean', 'How it works', 'Speed', TQ, R], slices),
  'mockmvc-clients': lesson([Qn, 'MockMvc', 'Classic style', 'MockMvcTester', 'RestTestClient', 'Mock against real', 'Transactions', 'JSON', 'Security', 'Async and streams', 'From Python', TQ, R], mockmvc),
  'testcontainers': lesson([Qn, 'H2 lies', 'What happens', 'Service connection', 'By hand', 'Stopped too early', 'Waiting', 'More than a database', 'Clean data', 'Speed', 'Development', 'CI', TQ, R], containers),
  'wiremock-contracts': lesson([Qn, 'WireMock', 'With Spring', 'Errors', 'Slow', 'Nonsense', 'Outdated stubs', 'Contract', 'Spring Cloud Contract', 'Pact', 'What belongs in it', TQ, R], wiremock),
  'performance-tests': lesson([Qn, 'The goal', 'Percentiles', 'Open or closed', 'Little’s law', 'The bend', 'More is less', 'Gatling', 'k6 and JMeter', 'Kinds', 'False measurements', 'Bottleneck', TQ, R], perf),
};
