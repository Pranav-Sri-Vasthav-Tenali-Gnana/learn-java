import { sc, qa, lesson } from './sc.js';
import second from './m42b.js';
const Qn = 'The question', R = 'The rules', TQ = 'Typical questions';

const dispatcher = [
  sc(`b browser /h || x text over TCP || d Spring /g || m one(7) /v`, [
    ['You write a method. In your code nobody calls it.', '-x,d, L0'],
    ['A browser sends a few lines of text.', '+x, b>x GET /orders/7'],
    ['Somebody turns that into a method call with the number 7.', '+d, x>d, d>m one(7)'],
    ['The object comes back …', 'm>d Order'],
    ['… and leaves as JSON.', 'd>x {"id":7}, x>b'],
    ['Who is that somebody? One single class.', '^d'],
  ], '@GetMapping("/orders/{id}") Order one(@PathVariable int id)'),
  sc(`a OrderServlet /b || b ItemServlet /b || c LoginServlet /b
      d DispatcherServlet /g
      x orders() /v || y items() /v || z login() /v`, [
    ['Formerly: one servlet per address.', '-d,x,y,z'],
    ['Each parses, checks, writes JSON. Three times, each a little differently.', '^a,b,c'],
    ['One reception for all.', '+d, a,b,c:d'],
    ['The general things once, here.', '^d'],
    ['Only the special things in the methods.', 'd>>x, d>>y, d>>z'],
  ], 'front controller'),
  sc(`f filters /v || m mapping /h || a adapter /h || r arguments /h
      c your method /g || j converter /h || o bytes /v`, [
    ['The path of a request. Always the same.', '-m,a,r,c,j,o'],
    ['Through the filters.', '^f'],
    ['Who is responsible?', 'f>>m'],
    ['Who can call it?', 'm>>a'],
    ['Collect the parameters.', 'a>>r'],
    ['Now, at last, your method.', 'r>>c'],
    ['Object to JSON.', 'c>>j'],
    ['And out.', 'j>>o'],
  ]),
  sc(`h condition|method /d
      a GET /orders|list() /v
      b GET /orders/{id}|one() /v
      c POST /orders|create() /v
      q GET /orders/7 /h`, [
    ['At the start Spring reads all controllers and fills a table.', '-q'],
    ['Request comes.', '+q'],
    ['First row: no.', 'q>a!, a:d'],
    ['Second: fits, id = 7.', 'q>b, b:g'],
    ['Third: other method.', 'c:d'],
    ['Two that fit equally well? It already fails at the start.', 'L0!'],
  ], 'Ambiguous mapping. Cannot map … method'),
  sc(`d DispatcherServlet /v
      x adapter for methods /h || y adapter for functions /h || z adapter for old classes /h
      a your method /g || b a lambda /g || c handleRequest() /g`, [
    ['What gets called may look quite different.', ''],
    ['The dispatcher does not want to know.', '^d'],
    ['It asks: can you deal with it?', 'd>x supports?, d>y supports?, d>z supports?'],
    ['This one can.', 'x:g, y,z:d'],
    ['Then the adapter calls.', 'x>a'],
    ['Like a travel plug: outside always the same.', '^x, L0'],
  ], 'if (adapter.supports(handler)) adapter.handle(request, response, handler);'),
  sc(`p {id} = "7" /v || q ?full=true /v || b body {…} /v
      x path resolver /h || y query resolver /h || z body resolver /h
      m one(int id || n boolean full || o NewOrder body) /g`, [
    ['Three parameters, three people responsible.', '-m,n,o'],
    ['From the path: text becomes a number.', 'p>x, x>>m 7'],
    ['From the query: true.', 'q>y, y>>n true'],
    ['The body: JSON becomes an object.', 'b>z, z>>o'],
    ['Now everything is there: call.', '^m,n,o'],
    ['“abc” instead of 7? 400, and your method never runs.', 'p={id} = "abc":b, p>x!, m:d, L0'],
  ], 'MethodArgumentTypeMismatchException → 400'),
  sc(`s return "orders" /v
      a @Controller /h || b @RestController /g
      x page orders.html /h || y text: orders /g`, [
    ['A String is returned. What is meant?', '-x,y'],
    ['@Controller: a page of that name.', 's>a, a>>x'],
    ['@RestController: the text itself.', 's>b, b>>y'],
    ['One annotation makes the difference.', '^a,b'],
    ['404 with “orders”? Then @ResponseBody is missing.', 'a:b, L0'],
  ], '@RestController = @Controller + @ResponseBody'),
  sc(`f filter /v
      d DispatcherServlet /h || i interceptor /h || c controller /g
      s static file || u unknown URL`, [
    ['Two places for “before and after”.', ''],
    ['Filter: at the front door. Sees everything.', 'f>d'],
    ['Files and unknown addresses too.', 'f>s, f>u'],
    ['But does not know which method is coming.', 'f:h'],
    ['Interceptor: inside. Knows the method.', 'd>i, i>c, i:g'],
    ['Can read its annotations. But cannot exchange the body.', '^i, L0'],
  ], 'boolean preHandle(request, response, Object handler)'),
  sc(`c client /h || i preHandle /v || m controller /g
      r %response;status=?;body=? /v`, [
    ['Token missing. preHandle returns false.', 'c>i'],
    ['The dispatcher stops at once.', 'i>m!, m:d, L0'],
    ['And the status? Nobody has set one: 200!', 'r.status=200:b, r.body=(empty):b'],
    ['The client believes everything went well.', 'r>c, c:b'],
    ['false means: I have answered MYSELF.', '^i'],
    ['So answer.', 'r.status=401:g, r.body=problem:g, r>c, L1'],
  ], 'return false;\nresponse.setStatus(401); … return false;'),
  sc(`e exception /b
      a @ExceptionHandler /g || b @ResponseStatus /h || c Spring’s own /v
      x 404 + body /g || y status only /h || z 400 or 405 /v || w 500 /b`, [
    ['Something was thrown. Who makes an answer of it?', '-x,y,z,w'],
    ['Is there a suitable method?', 'e>a, a>>x'],
    ['Otherwise: a status on the class?', 'a:d, e>b, b>>y'],
    ['Otherwise: one of Spring’s own?', 'b:d, e>c, c>>z'],
    ['Nobody: 500.', 'c:d, e>>w!, L0'],
  ], 'ExceptionHandler… → ResponseStatus… → DefaultHandler…'),
  sc(`m mapping /v || a arguments /v || c converter /v || y your code /v
      x 404 405 415 /h || z 400 /h || w 406 /h || v 500 /b`, [
    ['Which number comes from which station?', '-x,z,w,v'],
    ['Path unknown: 404. Wrong method: 405. Wrong format: 415.', 'm>>x'],
    ['Parameter not readable: 400.', 'a>>z'],
    ['Cannot write what the client wants: 406.', 'c>>w'],
    ['You have a bug: 500.', 'y>>v'],
    ['So the number tells you where to look.', '^x,z,w,v'],
  ]),
  sc(`t table: @Get → Method /v
      r GET /books/3 /h || p 1 compare /h || v 2 convert "3" /h || i 3 invoke /g || j 4 to JSON /g`, [
    ['Build one: sixty lines.', '-p,v,i,j,r'],
    ['At the start: collect the annotated methods.', '^t'],
    ['A request: which pattern fits?', '+r, r>>p, t>p'],
    ['Text becomes int.', 'p>>v'],
    ['Call by reflection.', 'v>>i, L0'],
    ['Write the result.', 'i>>j'],
    ['The real one can do more. But not differently.', '^p,v,i,j'],
  ], 'Object result = method.invoke(controller, args);'),
  sc(`a thread 1 /v || b thread 2 /h || t thread 200 /v
      c %OrderController (one);current=– /g`, [
    ['One controller. 200 threads. At the same time.', 'a>c, b>c, t>c'],
    ['A field for “current user”?', 'a>c Ann, c.current=Ann'],
    ['Overwritten.', 'b>c Ben, c.current=Ben:b, c>a! Ben'],
    ['No changeable fields. Everything as parameters.', 'c.current=–, c:g'],
    ['What is happening inside? Switch on the log.', 'L0'],
  ], 'logging.level.web=DEBUG'),
  qa('Who does what?', [['who is responsible?', 'HandlerMapping', 'The table.'], ['who calls it?', 'HandlerAdapter', 'The plug.'], ['fill a parameter', 'argument resolver', 'One for each kind.'], ['object to JSON', 'converter', 'And back.'], ['error to answer', 'exception resolver', 'Three in a row.']], 'getHandler → preHandle → handle → postHandle → afterCompletion.'),
];

const mappings = [
  sc(`u ?status=OPEN&from=2026-12-01&tag=a&tag=b /v
      s Spring /h
      a Status.OPEN /g || b LocalDate /g || c List [a b] /g`, [
    ['What arrives is only characters.', '-a,b,c'],
    ['Your method wants types.', 'u>s'],
    ['An enum.', 's>>a'], ['A date.', 's>>b'], ['A list, because tag comes twice.', 's>>c'],
    ['Declared in the signature. You parse nothing.', 'L0'],
  ], 'search(@RequestParam Status status, @RequestParam LocalDate from, @RequestParam List<String> tag)'),
  sc(`r /orders/7 /g
      g GET: read /v || p PUT: replace /v || d DELETE: delete /b
      x /getOrder?id=7 /b || y /orders/7/delete /b`, [
    ['The address names a THING.', '-x,y, ^r'],
    ['The method says what happens to it.', 'g>r, p>r, d>r'],
    ['A verb in the address?', '+x,y'],
    ['Then each thing has five addresses, and nobody can guess them.', 'x,y:b'],
    ['Nouns, plural.', '-x,y, ^r, L0'],
  ], '@RequestMapping("/orders")'),
  sc(`p /orders/7 /v || q ?page=2 /h || h Accept: json /v || b {"sku":"A1"} /g
      x which one? /v || y narrow it down /h || z about the request /v || w the content /g`, [
    ['Four places for information.', '-x,y,z,w'],
    ['Path: without it, it would be another thing.', 'p>>x'],
    ['Query: filter, sort, page. Usually optional.', 'q>>y'],
    ['Header: about the request itself.', 'h>>z'],
    ['Body: the content.', 'b>>w'],
    ['Passwords never into the address: it is in every log.', 'q:b, L0'],
  ], 'create(@RequestBody NewOrder order)'),
  sc(`r GET /orders /h
      a @RequestParam int page /v
      x 400 /b || y defaultValue 0 /g || z Optional empty /g`, [
    ['The parameter is missing.', '-x,y,z, r>a'],
    ['Without further ado: required. 400.', 'a>>x!'],
    ['With a default value: 0.', 'a>>y, L0'],
    ['Or an Optional.', 'a>>z'],
    ['A default value makes it optional automatically.', '^y'],
  ], '@RequestParam(defaultValue = "0") int page'),
  sc(`t test: ?page=0 /g || p first real request: no page /h
      m int page (required=false) /v
      x 200 /g || y 500 /b`, [
    ['required=false on an int. Compiles.', '-x,y, L0'],
    ['The test always sends page. Green.', 't>m, m>>x'],
    ['Then somebody leaves it out.', 'p>m'],
    ['null into an int? Impossible: 500.', 'm>>y!'],
    ['Integer, Optional or a default value.', 'm=@RequestParam(defaultValue="0") int:g, -y, p>m, m>x'],
  ], '@RequestParam(required = false) int page'),
  sc(`a "PAID" /v || b "2026-12-01" /v || c "a,b" /v || d "3f0c…" /v
      s ConversionService /h
      w enum /g || x LocalDate /g || y List /g || z UUID /g`, [
    ['One place for all conversions.', '-w,x,y,z'],
    ['Name of the enum constant.', 'a>s, s>>w'],
    ['Date in ISO form.', 'b>s, s>>x'],
    ['Commas become a list.', 'c>s, s>>y'],
    ['A UUID.', 'd>s, s>>z'],
    ['A type of your own? Register a converter once.', '^s'],
    ['“paid” in small letters? 400.', 'a="paid":b, a>s!, w:d, L0'],
  ], 'Converter<String, Isbn>'),
  sc(`m search(a || n b || o c || p d || q … ten) /b
      s %record Search;status=OPEN;from=2026-12-01;page=0 /g`, [
    ['Ten optional filters. Nobody can read this signature.', '-s'],
    ['Take a record.', '-m,n,o,p,q, +s, L0'],
    ['Spring fills each component by its name.', '^s'],
    ['What is missing stays null. Defaults in the constructor.', 's.page=0:h'],
    ['And the rules for checking stand right beside it.', 'L0'],
  ], 'List<Order> search(@Valid Search s)'),
  sc(`q /books/new /h
      a /books/new /v
      b /books/{id} /v
      c /books/* /v
      d /** /v`, [
    ['All four fit. Who gets it?', 'q>a, q>b, q>c, q>d'],
    ['The order in the class does not count!', '^a,b,c,d'],
    ['The most exact one: literal.', 'a:g, b,c,d:d'],
    ['/books/7: then the variable.', 'q=/books/7, a:d, b:g'],
    ['Star before double star.', 'c:h, d:d, L0'],
  ], 'literal > {var} > * > {*rest} > /**'),
  sc(`r GET /report  Accept: text/csv /h
      a produces json /v || b produces csv /v
      x 406 /b || y 415 /b`, [
    ['One address, two methods.', '-x,y'],
    ['The client says what it wants to have.', 'r>a!, r>b, b:g, a:d'],
    ['Wants a picture? Nobody can: 406.', 'r=GET /report  Accept: image/png, b:d, r>>x!'],
    ['Sends XML, but consumes says JSON: 415.', '-x, r=POST  Content-Type: text/xml, r>>y!, L1'],
    ['Accept: what I want. Content-Type: what I bring.', '^x,y'],
  ], '@GetMapping(produces = "text/csv")\n@PostMapping(consumes = "application/json")'),
  sc(`g @GetMapping /v || s Spring /h
      a HEAD: headers only /g || b OPTIONS: Allow: GET, POST /g`, [
    ['You wrote GET. Two others you get as a gift.', '-a,b'],
    ['HEAD: the same, without a body.', 'g>s, s>>a'],
    ['Load balancers like that.', '^a'],
    ['OPTIONS: what is possible here?', 's>>b'],
    ['Spring reads it from its table.', '^b'],
    ['Write nothing yourself.', '^s'],
  ]),
  sc(`c controller: 80 lines /b || s service /v || d database
      r web request /h || j nightly job /h`, [
    ['The controller calculates, checks, stores.', 'r>c, c>d'],
    ['The nightly job needs the same rule. Cannot get at it!', 'j>c!'],
    ['Move the rule down.', 'c=controller: 3 lines:g, s:g, r>c, c>s, s>d'],
    ['Now both can use it.', 'j>s'],
    ['The controller only translates: HTTP in, HTTP out.', '^c, L0'],
  ], 'return service.find(id).map(ResponseEntity::ok).orElse(notFound().build());'),
  sc(`a annotations /v || f RouterFunction /h
      r %routes;GET /books/{id}=service.one;POST /books=service.add /g`, [
    ['There is another way: routes as code.', '-f,r'],
    ['A bean that lists everything.', '+f, f>>r, L0'],
    ['Good: all in one place, can be tested, built in a loop.', '^r'],
    ['Less good: less tool support, more writing.', '^f'],
    ['Both together in one application: works.', '^a,f'],
  ], 'route().GET("/books/{id}", req -> ServerResponse.ok().body(service.one(…))).build()'),
  qa('Where does it belong?', [['which order?', 'path', '/orders/7.'], ['only the paid ones', 'query', '?status=PAID.'], ['a typing error: ?typo=1', 'is ignored', 'No error!'], ['client language', 'header', 'Accept-Language.']], 'Identify: path. Narrow down: query.'),
  qa('Which number?', [['parameter missing', '400', 'Required.'], ['wrong type', '400', 'abc instead of 7.'], ['optional + int', '500', 'Your bug.'], ['foreign format', '415', 'Content-Type.'], ['wrong method', '405', 'With Allow.']], 'literal > {var} > * > /**.'),
];

const converters = [
  sc(`o %Order;id=7;due=2026-12-24;note=null /v || c converter /h || b bytes: {"id":7 …} /g || n client /v`, [
    ['You return an object. Over the line go bytes.', '-b'],
    ['Somebody writes it.', 'o>c, c>>b, b>n'],
    ['What does the date look like?', '^o, o.due=?:h'],
    ['What about null?', 'o.note=?:h'],
    ['What are the fields called?', 'o.id=?:h'],
    ['Whoever does not decide gets the defaults.', '^c'],
  ]),
  sc(`o Order /v
      a bytes converter /d || b String converter /d || c JSON converter /h || d XML converter /d
      j {"id":7} /g`, [
    ['Spring has a list of converters.', '-j'],
    ['Can you write that? No.', 'o>a!'],
    ['Can you? No.', 'o>b!'],
    ['You? Yes!', 'o>c, c:g'],
    ['Then do.', 'c>>j'],
    ['Reading works the same way, with canRead.', 'j>c, L0'],
  ], 'boolean canWrite(Class<?> type, MediaType mediaType)'),
  sc(`c client /v || a Accept: csv;q=0.5  json /h
      x JSON /g || y CSV /v || z 406 /b`, [
    ['The client says what it likes.', '-z, c>a'],
    ['q is the weight: JSON 1.0, CSV 0.5.', '^a'],
    ['Spring compares with what it can do.', 'a>x, a>y'],
    ['JSON wins.', 'x:g, y:d, x>c'],
    ['Only wants PDF? Nothing fits.', 'a=Accept: application/pdf:b, x:d, a>>z!, L0'],
  ], 'Accept: */*   → the first one that can'),
  sc(`m return "Ann" /v || s String converter /h || j JSON converter /d
      x Ann /b || y {"name":"Ann"} /g || c client: JSON.parse /v`, [
    ['Your method returns a text. The client expects JSON.', '-x,y'],
    ['The String converter comes first.', 'm>s, j:d'],
    ['It writes it as it is. Without quotation marks!', 's>>x'],
    ['JSON.parse("Ann"): broken.', 'x>c!, c:b, L0!'],
    ['Take a record.', 'm=return new Name("Ann"):g, m>j, j:g, j>>y, y>c, c:g, L1'],
  ], 'SyntaxError: Unexpected token A\nrecord Name(String name) { }'),
  sc(`a ObjectMapper: changeable /b || b JsonMapper: fixed /g
      t thread 1 /v || u thread 2 /v`, [
    ['The old mapper could be changed while running.', '-b, a:h'],
    ['One changes something …', 't>a enable(…)'],
    ['… and another one’s output is suddenly different.', 'a>u!, a:b'],
    ['Jackson 3: built once, then fixed.', '+b, a:d, t>b, u>b, L0'],
    ['A different one? rebuild() makes a new one.', '^b'],
    ['Other packages: tools.jackson. Only the annotations stayed.', 'L1'],
  ], 'JsonMapper json = JsonMapper.builder().enable(…).build();\nimport tools.jackson.databind.json.JsonMapper;'),
  sc(`o %Customer;name=Ann;password=s3cret;nick=null;born=1990-05-01 /v
      j >JSON:4:320`, [
    ['One object, four annotations.', 'o>j'],
    ['Another name outside.', 'o.name=Ann:h, j+={ "customer_name": "Ann"'],
    ['Only for reading in, never out.', 'o.password=s3cret:b'],
    ['Leave out null.', 'o.nick=null:h'],
    ['A form for the date.', 'o.born=1990-05-01:h, j+=  "born": "01.05.1990" }'],
    ['More you rarely need. Otherwise build a DTO.', '^j, L0'],
  ], '@JsonProperty("customer_name")  @JsonProperty(access = WRITE_ONLY)  @JsonInclude(NON_NULL)'),
  sc(`c Customer /v || o Order /h || k Customer /v || q Order /h || z … /b
      d %CustomerView;name=Ann;orders=2 /g`, [
    ['Return the entity directly?', '-o,k,q,z,d'],
    ['Customer has orders …', 'c>>o'],
    ['… each order has a customer …', 'o>>k'],
    ['… who has orders …', 'k>>q'],
    ['Until 500 deep. Then an exception, in the middle of the answer.', 'q>>z!, L0!'],
    ['A DTO has no way back. End.', '-o,k,q,z, c>>d'],
  ], 'StreamConstraintsException: nesting depth exceeds 500'),
  sc(`a { "qty": 2, /b || b "qty": "many" /b || c [ ] instead of { } /b || d no body /b
      r JSON converter /h
      e 400 /h`, [
    ['What can go wrong when reading?', '-e'],
    ['Broken JSON.', 'a>r!'], ['Text instead of a number.', 'b>r!'], ['A list instead of an object.', 'c>r!'], ['Nothing at all.', 'd>r!'],
    ['Always the same: 400. The client has to change something.', 'r>>e, L0'],
    ['Do not send the message out as it is: it names your classes.', '^e'],
  ], 'HttpMessageNotReadableException'),
  sc(`j {"sku" "qty" "color"} /v || t tolerant /g || s strict /h
      o %Item;sku=A1;qty=2 /g || e 400 /b`, [
    ['The client sends a field more than you know.', '-o,e'],
    ['Default: ignore it.', 'j>t, t>>o'],
    ['Good: the others can add things without breaking you.', '^t'],
    ['But “qtty” is swallowed as well. Nobody notices.', 'j={"sku" "qtty"}:b, o.qty=0:b'],
    ['Strict: 400 at once.', 'j>s, s>>e!, L0'],
    ['Between your own services: tolerant. Public: think about it.', '^t,s'],
  ], 'spring.jackson.deserialization.fail-on-unknown-properties=true'),
  sc(`j {"type":"card" "last4":"4242"} /v
      p sealed interface Payment /h
      a Card /g || b Cash /d`, [
    ['Writing is easy. Reading: which class is it?', '-a,b, j>p'],
    ['Without a hint Jackson cannot know.', 'p:b'],
    ['A field says it: type.', 'p:h, ^j, L0'],
    ['card: a Card.', 'p>>a'],
    ['Names, never class names! Otherwise a stranger decides what gets created.', '+b'],
    ['And in the switch the compiler helps: sealed.', '^a,b'],
  ], '@JsonTypeInfo(use = NAME, property = "type")  @JsonSubTypes(…)'),
  sc(`b Boot’s JsonMapper /g
      c controllers || r RestClient || t tests
      x new JsonMapper() /b || z customizer /h`, [
    ['One mapper for all.', '-x,z, b>c, b>r, b>t'],
    ['You want to change something and make a new one …', '+x, x>c'],
    ['… and all the other settings are gone.', 'x:b, c:b'],
    ['Better: change the existing one.', '-x, +z, z>b, b>c, c:g, L0'],
    ['Simple things: a line in the properties.', 'L1'],
  ], '@Bean JsonMapperBuilderCustomizer c() { return b -> b.…; }\nspring.jackson.property-naming-strategy=SNAKE_CASE'),
  sc(`m List<Book> books() /v
      j JSON converter /g || c CsvConverter /h
      x browser: json /v || y accounts: csv /v`, [
    ['Accounts want the same list as a table.', '-c, m>j, j>x'],
    ['A second controller? No.', 'y:h'],
    ['A converter of your own, for text/csv.', '+c, L0'],
    ['Whoever sends Accept: text/csv gets a table.', 'y>c Accept, m>c, c>y'],
    ['The controller has not changed by one character.', '^m'],
  ], 'class CsvConverter extends AbstractHttpMessageConverter<Books>'),
  sc(`a 9007199254740993 /v || j JavaScript /h || b 9007199254740992 /b || c "9007199254740993" /g`, [
    ['A large number leaves your house.', '-b,c'],
    ['JavaScript only calculates exactly up to 2⁵³.', 'a>j'],
    ['One wrong at the end. Another order!', 'j>>b!'],
    ['Send large ids as text.', '-b, j>>c, L0'],
    ['Dates always in ISO form, with a time zone.', '^c'],
  ], '@JsonFormat(shape = JsonFormat.Shape.STRING) long id'),
  qa('What to remember.', [['cannot read the format', '415', 'Content-Type.'], ['content broken', '400', 'Not readable.'], ['cannot write it', '406', 'Accept.'], ['other name', '@JsonProperty', 'One field.'], ['everything in snake_case', 'property', 'One line.']], 'A DTO out, never the entity.'),
];

const status = [
  sc(`s API: always 200 /b
      c cache /v || l monitoring /v || r client /v
      b {"error": "not found"} /h`, [
    ['“200 OK”, and inside it says: error.', 's>b, L0'],
    ['The cache stores the error.', 'b>c, c:b'],
    ['Monitoring: all green.', 'b>l, l=monitoring: 0 errors:b'],
    ['The client believes it worked.', 'b>r, r:b'],
    ['The number is for those who do not read the body.', 's=404:g, c,l,r:g, L1'],
  ], 'HTTP/1.1 200 OK   {"success": false}\nHTTP/1.1 404 Not Found'),
  sc(`a 2xx /g || b 3xx /v || c 4xx /h || d 5xx /b
      w worked || x look elsewhere || y YOU change something || z I have a problem`, [
    ['The first digit says whose turn it is.', '-w,x,y,z'],
    ['Good.', 'a>>w'], ['There, or: you already have it.', 'b>>x'],
    ['Client: trying the same again is pointless.', 'c>>y'],
    ['Server: later it may work.', 'd>>z'],
    ['Confused? Then clients retry at the wrong time.', '^c,d'],
  ]),
  sc(`a return order /g || b void /g || c return null /b || e throw /b
      x 200 + JSON /g || y 200 empty /g || z 200 empty! /b || w 500 /b`, [
    ['What happens if you say nothing?', '-x,y,z,w'],
    ['An object: 200.', 'a>>x'], ['void: 200, empty.', 'b>>y'],
    ['null, because not found: also 200! Empty.', 'c>>z!'],
    ['An unknown exception: 500.', 'e>>w'],
    ['So unwrap “not found” yourself.', 'z=404:g, c=orElseThrow:g, L0'],
  ], 'return repository.findById(id).orElseThrow(() -> new OrderNotFound(id));'),
  sc(`r %ResponseEntity;status=200;ETag=;body= /g
      m method /v || c client /h`, [
    ['Three things in one object.', ''],
    ['The status.', 'r.status=201'],
    ['Headers.', 'r.ETag="v1"'],
    ['The body.', 'r.body={"id":7}'],
    ['Off.', 'm>r, r>c, L0'],
    ['Only necessary if something differs from 200.', '^r'],
  ], 'return ResponseEntity.created(uri).eTag("v1").body(order);'),
  sc(`a POST /tasks /h || b 201 + Location: /tasks/7 /g
      d big job /h || e 202 + where to ask /v
      g DELETE /h || h 204 no body /g`, [
    ['OK is correct. But there is something more exact.', '-b,e,h'],
    ['Created: and here it lies.', 'a>>b'],
    ['Accepted: I have it, it is not finished yet.', 'd>>e'],
    ['Done, nothing to say.', 'g>>h'],
    ['With 204 there must be no body.', '^h'],
    ['The address is best built from the request.', 'L0'],
  ], 'ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")'),
  sc(`a no token /b || b Ann: order of Ben /h || c order 99 /v
      x 401: who are you? /b || y 403: not you /h || z 404: does not exist /v`, [
    ['Three kinds of no.', '-x,y,z'],
    ['401: sign in, then again.', 'a>>x'],
    ['403: I know you. Signing in again does not help.', 'b>>y'],
    ['404: there is nothing.', 'c>>z'],
    ['But 403 gives away: order 7 EXISTS.', 'y:b'],
    ['For secret things rather 404 too.', 'y=404: nothing here:g, L0'],
  ], 'GET /orders/7   (belongs to somebody else)'),
  sc(`a {"qty": /b || b {"qty": 0} /h || c cancel: already sent /v
      x 400 unreadable /b || y 422 readable, nonsense /h || z 409 not in this state /v`, [
    ['And three kinds of “not like that”.', '-x,y,z'],
    ['I cannot even read it.', 'a>>x'],
    ['Readable, but zero pieces?', 'b>>y'],
    ['Quite correct, only too late.', 'c>>z'],
    ['400 or 422 for wrong values: both is common. Only stay consistent.', '^x,y'],
    ['409 means: look at the current state first.', '^z, L0'],
  ], 'ResponseEntity.unprocessableContent().body(problem)'),
  sc(`a request A /v || b request B /h
      d %users;ann=– /g
      r $A=? || s $B=?`, [
    ['First check, then insert.', 'L0'],
    ['A looks: free.', 'a>d exists?, d>a no'],
    ['B looks: also free!', 'b>d exists?, d>b no'],
    ['Both insert.', 'a>d insert, b>d insert, d.ann=2 ×:b'],
    ['Let the database decide: a unique index.', 'd.ann=1 ×:g, r=201:g, L1'],
    ['The second one gets an exception. Make 409 of it.', 'd>b!, s=409:h'],
  ], 'if (users.existsByEmail(mail)) return 409;   users.save(…);\ncatch (DataIntegrityViolationException e) → 409'),
  sc(`g proxy /v || s your server /g || n neighbour /h
      a 500 /b || b 502 /b || c 503 /h || d 504 /b`, [
    ['Four fives.', '-a,b,c,d, g>s, s>n'],
    ['500: a bug here. With a number for the log, never with a stack trace.', 's:b, s>>a'],
    ['502: the one behind talks nonsense.', 's:n, n:b, n>>b'],
    ['503: too much at the moment. Come back in 30 seconds.', 'n:n, s:h, s>>c, L0'],
    ['504: the one behind does not answer at all.', 's:n, n:b, n>>d'],
  ], '503 Service Unavailable   Retry-After: 30'),
  sc(`c client /v
      a 404 /b || b 503 + Retry-After /h || d 504 /h
      x give up /b || y wait 30 s then again /g || z only if repeatable /h`, [
    ['The client decides by your number.', '-x,y,z'],
    ['404: final.', 'a>>x'],
    ['503: was refused beforehand. Anything may be repeated.', 'b>>y'],
    ['504: nobody knows whether it was done.', 'd>>z'],
    ['GET again: yes. Payment again: only with a key.', '^z'],
    ['Whoever sends the wrong number causes double orders.', '^c'],
  ]),
  sc(`a 201 /g || b 429 503 /h || c 405 /b || d 200 /g
      w Location /g || x Retry-After /h || y Allow /v || z Cache-Control /v`, [
    ['The number alone is often not enough.', '-w,x,y,z'],
    ['Where is it?', 'a>>w'], ['When again?', 'b>>x'], ['What would work?', 'c>>y'],
    ['May this be stored? Say it. For personal things: no-store.', 'd>>z, L0'],
  ], 'Cache-Control: no-store'),
  sc(`s service /g || r %result;Placed=;SoldOut=;Blocked= /v || c controller /h
      x 201 /g || y 409 /h || z 403 /b`, [
    ['The service must not know any numbers.', '-x,y,z, ^s'],
    ['It says what happened, in the language of the business.', 's>r'],
    ['The controller translates.', 'r>c, c>>x, c>>y, c>>z'],
    ['sealed: a new case, and the compiler shows every gap.', 'r.Blocked=new:h, L0'],
    ['Or exceptions and one place that translates them.', '^c'],
  ], 'return switch (service.place(o)) { case Placed p -> …; case SoldOut s -> …; case Blocked b -> … };'),
  sc(`a GET /orders (none) /v || b GET /orders/9 /v || c DELETE ×2 /v
      x 200 [ ] /g || y 404 /h || z 204 and 204 /g`, [
    ['Three trick questions.', '-x,y,z'],
    ['Nothing in the list: the list exists. 200 with [ ].', 'a>>x'],
    ['A particular order is missing: 404.', 'b>>y'],
    ['Delete twice: 204 or 404 the second time, both are fine.', 'c>>z'],
    ['Idempotent means: the same STATE, not the same answer.', '^c,z'],
  ]),
  qa('Which number?', [['created', '201 + Location', 'Here it lies.'], ['still running', '202', 'And where to ask.'], ['deleted', '204', 'Without a body.'], ['unchanged', '304', 'You have it.'], ['state does not fit', '409', 'Look first.']], '4xx: you. 5xx: me.'),
];

const dto = [
  sc(`c %Customer;id=7;name=Ann;email=a@x.de /v || v %CustomerView;id=7;name=Ann;email=a@x.de /g`, [
    ['Twice the same fields. Isn’t that copied?', ''],
    ['On the first day, yes.', '^c,v'],
    ['Then the table gets a new column.', 'c.email=a@x.de + pwHash:b'],
    ['Without a view the whole world would see it.', 'c:b'],
    ['The view stays as it was.', 'v:g'],
    ['One is for storing. The other is a promise to others.', '^c,v'],
  ]),
  sc(`e %Customer (table);name=Ann;pwHash=x9f… /v || w wall: CustomerView /g || c client /h
      a leak /b || b rename /b || l lazy load /b || r recursion /b`, [
    ['What does the wall hold back?', '-a,b,l,r, e>w, w>c'],
    ['New columns do not get out.', '+a, a>w!'],
    ['Renaming a column? Nobody outside notices.', '+b, b>w!'],
    ['No loading while JSON is being written.', '+l, l>w!'],
    ['No circles.', '+r, r>w!'],
    ['Ten lines for four worries less.', '^w, L0'],
  ], 'record CustomerView(long id, String name) { }'),
  sc(`r %record CustomerRow;id=7;name=Ann;invoices=3 /g
      j Jackson /v || e equals /v || i immutable /v`, [
    ['Records are made for this.', '-j,e,i, L0'],
    ['Nobody changes it on the way.', '+i, i>r!'],
    ['Comparable: practical in a test.', '+e, e>r'],
    ['Jackson can read and write it without help.', '+j, j>r'],
    ['The entity itself cannot be a record: JPA needs to change it.', '^r'],
  ], 'record CustomerRow(long id, String name, int invoices) { }'),
  sc(`a %CreateCustomer;name=;password= /v || b %CustomerView;id=;name= /g || d %CustomerRow;id=;name= /h
      p POST || g GET /7 || l GET list`, [
    ['One for everything? Then half is always null.', ''],
    ['Creating: a password, but no id.', 'p>a'],
    ['Showing: an id, but no password.', 'b>g'],
    ['In the list: only what is shown there.', 'd>l'],
    ['Three small ones, each always complete.', '^a,b,d'],
  ]),
  sc(`e {"name":"Eve" "role":"ADMIN"} /b
      c %Customer;name=;role=USER /v || d %CreateCustomer;name= /g || t database /v`, [
    ['The entity as input. Convenient!', '-d, L0'],
    ['Eve sends one field more.', 'e>c, c.name=Eve'],
    ['Jackson sets everything that is called the same.', 'c.role=ADMIN:b'],
    ['Saved. Eve is an admin.', 'c>t!, t:b'],
    ['With a DTO there is no such field.', '-c, t:v, +d, e>d, d.name=Eve, L1'],
    ['Ignored. Nobody has to think of it.', 'd>t, t:g'],
  ], 'void register(@RequestBody Customer customer) { repo.save(customer); }\nvoid register(@Valid @RequestBody CreateCustomer c)'),
  sc(`c %Customer;id=7;first=Ann;last=Rao /v || f from() /h || v %CustomerView;id=?;name=? /g`, [
    ['A mapper? A static method.', 'L0'],
    ['Take over.', 'c>f, f>v 7, v.id=7'],
    ['Put together.', 'f>v Ann Rao, v.name=Ann Rao'],
    ['A new component? The compiler complains here.', 'f:b'],
    ['No library, no magic, quick to read.', 'f:g, ^f'],
  ], 'static CustomerView from(Customer c) { return new CustomerView(c.id, c.first + " " + c.last); }'),
  sc(`i interface OrderMapper /v || p processor /h || g OrderMapperImpl.java /g
      o Order /v || d OrderDto /g`, [
    ['Many similar types? Have it written.', '-g,o,d'],
    ['You only declare.', '^i, L0'],
    ['When compiling, a class comes out of it.', 'i>p, p>>g'],
    ['Ordinary Java, you can read it.', '^g'],
    ['Without reflection, as fast as by hand.', 'o>g, g>>d'],
  ], '@Mapping(target = "city", source = "address.city") OrderDto toDto(Order order);'),
  sc(`c %Customer;last=Rao /v || m MapStruct /h || d %CustomerDto;lastName=? /g
      w warning: unmapped target /d || a app: “Hello null” /b`, [
    ['The entity says last, the DTO lastName.', '-w,a'],
    ['No source found.', 'c>m, m>d!, d.lastName=null:b'],
    ['Only a warning. Between 200 others.', 'm>>w'],
    ['The customer finds it.', 'd>>a!'],
    ['Make an error of it.', '-a, w=build fails:g, L0'],
    ['Then name the source.', 'm>d Rao, d.lastName=Rao:g, L1'],
  ], '@Mapper(unmappedTargetPolicy = ReportingPolicy.ERROR)\n@Mapping(target = "lastName", source = "last")'),
  sc(`a by hand /g || b MapStruct /g || c by name at run time /b
      x up to a few dozen || y many and similar || z typing error = silent null`, [
    ['Which one?', '-x,y,z'],
    ['By hand: clear, enough for most.', 'a>>x'],
    ['Generated: many fields, many types.', 'b>>y'],
    ['By reflection: errors only show while running.', 'c>>z!'],
    ['And renaming in the IDE does not find the places.', '^c, L0'],
  ], 'BeanUtils.copyProperties(source, target);   // never mind the names?'),
  sc(`a {"name":"Anna"} /v || b {"phone":null} /h
      p %record Patch;name=null;phone=null /b
      q %OrderPatch;name=absent;phone=absent /g`, [
    ['Change only the name. Leave the phone alone.', '-q, a>p, p.name=Anna'],
    ['Delete the phone.', 'b>p, p.name=null, p.phone=null'],
    ['In both cases phone is null. Which one was meant?', 'p.phone=null ???:b'],
    ['Three states are needed: absent, null, value.', '-p, +q'],
    ['Absent: leave alone. null: delete.', 'b>q, q.phone=null → delete:h, L0'],
  ], 'JsonNullable<String> phone     // or a JsonNode / Map'),
  sc(`c controller /h || s service /g || d database
      t transaction || l lazy items /b
      box b transaction /v : s`, [
    ['Where do you convert?', '-t,l, c>s, s>d'],
    ['In the controller: the transaction is over.', 's>c Order, +l, c>l!, L0!'],
    ['Items can no longer be loaded.', 'l:b'],
    ['In the service: still everything there.', '-l, ^s, s:g'],
    ['Out goes a finished record.', 's>c OrderView, c:g'],
    ['And no entity ever reaches the web.', 'L1'],
  ], 'LazyInitializationException: no session\nspring.jpa.open-in-view=false'),
  sc(`d database /v
      e entities: 40 fields /b || m mapping /d || r CustomerRow: 3 fields /g`, [
    ['A list. Three columns are shown.', 'd>e, e>m, m>r'],
    ['Loading forty for that, watching them, converting them?', 'e:b'],
    ['Ask for just these three.', '-e,m, d>r, L0'],
    ['The database gives records directly.', '^r'],
    ['The fastest mapping is none.', 'r:g'],
  ], 'select new shop.CustomerRow(c.id, c.name, size(c.invoices)) from Customer c'),
  sc(`e %Customer #7;name=Ann /v || m 19.90 EUR /h || d CustomerView /g
      x identity: number || y identity: value || z only transport`, [
    ['Three words that get mixed up.', '-x,y,z'],
    ['Entity: stays the same even if the name changes.', 'e>>x, e.name=Anna'],
    ['Value: two times 19.90 are equal. Nobody asks which one.', 'm>>y'],
    ['DTO: only a parcel for the journey.', 'd>>z'],
    ['The first two have rules. The parcel has none.', '^e,m'],
  ]),
  qa('Which form?', [['create', 'CreateX', 'Without an id.'], ['show', 'XView', 'Details.'], ['list', 'XRow', 'Straight from the query.'], ['change partly', 'XPatch', 'Three states.'], ['many equal fields', 'MapStruct', 'With ERROR.']], 'entity → service converts → record → JSON.'),
];

const validation = [
  sc(`j %Booking;from=07-05;to=07-01;beds=-3;guests=[ ] /h
      p parser ✓ /g || s service /v`, [
    ['Flawless JSON.', 'j>p, p:g'],
    ['The types are right as well.', 'p>s'],
    ['Leave before you arrive?', 'j.to=07-01:b'],
    ['Minus three beds?', 'j.beds=-3:b'],
    ['Nobody is coming?', 'j.guests=[ ]:b'],
    ['Readable is not the same as sensible.', 's:b, L0'],
  ], 'record Booking(LocalDate from, LocalDate to, int beds, List<Guest> guests)'),
  sc(`b {"name":""} /b || g @Valid /h || c book() /g || n @NotBlank /v`, [
    ['The rule stands on the record. Finished?', '-g, L0'],
    ['No: it is only a note. Nobody reads it.', 'b>c!, c:b'],
    ['Only @Valid sends somebody to check.', '+g, c:g, L1'],
    ['Now it gets stuck here.', 'b>g!, ^n'],
    ['And the library must be there too: starter-validation.', '^g'],
  ], 'record Booking(@NotBlank String name)\nString book(@Valid @RequestBody Booking b)'),
  sc(`h value|@NotNull|@NotEmpty|@NotBlank /d
      a null|✗|✗|✗
      b ""|✓|✗|✗
      c "   "|✓|✓|✗
      d "Ann"|✓|✓|✓`, [
    ['Three annotations that sound alike.', ''],
    ['null: all of them refuse.', 'a:b'],
    ['Empty text: NotNull lets it pass!', 'b1:h, b2:b, b3:b'],
    ['Only spaces: only NotBlank notices.', 'c1:h, c2:h, c3:b'],
    ['For names: @NotBlank.', 'd:g, ^h3'],
    ['All others let null pass. @Email null is valid.', 'L0'],
  ], '@Email String mail       // null is fine'),
  sc(`b %Booking;guests=2 /v
      g %Guest 0;name=Ann /g || k %Guest 1;name= /b`, [
    ['The guests have rules of their own.', ''],
    ['Without anything the check stays outside.', '^b, L0'],
    ['Guest 1 has no name. Nobody notices.', 'k.name=“”:b'],
    ['@Valid on the element: now it goes in.', 'b>g, b>k, g:g, L1'],
    ['And the message even says where.', 'k:b, L2'],
  ], 'List<Guest> guests\nList<@Valid Guest> guests\nguests[1].name: must not be blank'),
  sc(`a @Iban /h || v IbanValidator /v || t "DE89 3704 …" /v
      y true /g || n false /b`, [
    ['A rule that is not ready-made.', '-y,n'],
    ['An annotation as a name …', '^a, L0'],
    ['… and a class that calculates.', 'a>v'],
    ['Check digit right.', 't>v, v>>y'],
    ['One digit wrong.', 't="DE88 3704 …":b, t>v, v>>n!'],
    ['null: true! For that there is @NotNull.', 't=null, t>v, v>y'],
  ], 'boolean isValid(String iban, ConstraintValidatorContext ctx)'),
  sc(`b %Booking;from=07-05;to=07-01 /v
      f rule on “from” /b || t rule on the whole record /g || e to: must be after from /h`, [
    ['Departure after arrival. Where does the rule go?', '-e'],
    ['On a field? It only sees itself.', 'f>b!'],
    ['On the whole type: it sees both.', 'f:d, t>b, b.from=07-05:h, b.to=07-01:b'],
    ['And attaches the error to the right field.', 't>>e, L0'],
    ['Short form: a method with @AssertTrue.', 'L1'],
  ], '@DateOrder record Booking(LocalDate from, LocalDate to)\n@AssertTrue boolean isOrdered() { return to.isAfter(from); }'),
  sc(`c create /v || u update /h
      a id must be null /v || b id must be there /h
      r CustomerDto /g`, [
    ['The same class, two sets of rules.', ''],
    ['When creating: no id.', 'c>a, a>r, a:g, b:d, L0'],
    ['When changing: with id.', 'u>b, b>r, b:g, a:d, L1'],
    ['@Validated can name groups. @Valid cannot.', '^r'],
    ['Often simpler: two records.', '^c,u'],
  ], '@Null(groups = OnCreate.class) Long id\n@NotNull(groups = OnUpdate.class) Long id'),
  sc(`r GET /articles?page=-1 /b || m list(@Min(0) int page) /v || e 400 /h`, [
    ['Rules directly on a parameter.', '-e'],
    ['Since 6.1 that works in controllers just like that.', 'r>m!, L0'],
    ['400, with the name of the parameter.', 'm>>e'],
    ['Other exception than for the body! Handle both.', '^e, L1'],
    ['page=0: passes.', 'r=GET /articles?page=0:g, r>m, m:g, -e'],
  ], 'list(@RequestParam @Min(0) int page)\nHandlerMethodValidationException  ≠  MethodArgumentNotValidException'),
  sc(`j nightly job /v || p proxy /h || s discounted() /g || e exception /b`, [
    ['Not only the web calls a service.', '-e, j>p, p>s'],
    ['@Validated on the class: a proxy checks.', '^p, L0'],
    ['95 percent discount?', 'j>p 95, p>>e!'],
    ['It never got to your method.', 's:d'],
    ['The return value is checked as well.', 's:g, s>p'],
    ['Called through this: not checked.', 'p:d'],
  ], '@Positive int discounted(@NotNull String sku, @Max(90) int percent)'),
  sc(`k {booking.beds.max} /v
      d de: höchstens 4 /g || e en: at most 4 /g || h hi: अधिकतम 4 /g
      a Accept-Language /h`, [
    ['Texts for people do not belong in the code.', ''],
    ['A key.', '^k, L0'],
    ['The browser says which language.', 'a>e, e:h'],
    ['Another one: another file.', 'a>d, d:h, e:g'],
    ['Never output what was typed in as a template: ${…} would be executed.', 'k:b, L1!'],
  ], '@Max(value = 4, message = "{booking.beds.max}")\nctx.buildConstraintViolationWithTemplate(userInput)   // danger'),
  sc(`d DTO /v || s domain /g
      a present? /v || b length? /v || c is the room free? /g || e may Ann buy on account? /g`, [
    ['What gets checked where?', '-a,b,c,e'],
    ['What you see from the request alone: in the DTO.', 'd>>a, d>>b'],
    ['What needs the database: deeper down.', 's>>c, s>>e'],
    ['And what must ALWAYS hold: in the constructor.', '^s, L0'],
    ['Then nobody can get past it. Not even the nightly job.', 's:g'],
  ], 'new Money(amount, currency)   // throws if negative'),
  sc(`o %Booking;beds=0;guests=[Ann –] /v
      r 1 read annotations /h || g 2 get value /h || c 3 check /h || l list of errors /b`, [
    ['A validator in thirty lines.', '-g,c,l'],
    ['Go through the components.', 'o>r'],
    ['Fetch the value.', 'r>>g'],
    ['Check: beds.', 'g>>c, o.beds=0:b, c>>l beds'],
    ['And down into the list, with the path.', 'o>r, r>g, g>c, o.guests=[Ann –]:b, c>l guests[1]'],
    ['Do not throw at the first one: collect all.', '^l'],
  ]),
  qa('Not checked? Go through it.', [['at the parameter?', '@Valid', 'Without it: nothing.'], ['library there?', 'starter-validation', 'Otherwise silent.'], ['nested?', '@Valid again', 'On the element.'], ['which import?', 'jakarta', 'Not javax.']], 'With BindingResult behind it you handle the errors yourself.'),
  qa('Which one?', [['text compulsory', '@NotBlank', 'Not only NotNull.'], ['optional but right', '@Email', 'null is fine.'], ['elements', 'List<@Valid X>', 'Into the depth.'], ['two fields', 'rule on the type', 'Sees both.']], '400, with all errors at once.'),
];

const errors = [
  sc(`a {"error":"not found"} /b || b {"message":"…" "code":17} /b
      d HTML page /b || e stack trace /b
      c client /h`, [
    ['One API, four ways to say no.', ''],
    ['The client learns one …', 'a>c'], ['… and another …', 'b>c'], ['… and HTML …', 'd>c!'], ['… and table names.', 'e>c!, c:b'],
    ['In every method the same try and catch.', 'L0!'],
    ['One place. One format.', 'a,b,d,e:d, c:g'],
  ], 'try { … } catch (Exception e) { return …; }     // × 60'),
  sc(`p %problem+json;type=…/order-not-found;title=Order not found;status=404;detail=No order 7;instance=/orders/7 /g`, [
    ['There is a standard for it: RFC 9457.', ''],
    ['type: the kind. For programs. Never changes.', 'p.type=…/order-not-found:h'],
    ['title: the same for people.', 'p.title=Order not found:h'],
    ['detail: this one case.', 'p.detail=No order 7:h'],
    ['Fields of your own? Simply add.', 'p.instance=/orders/7 + errorId:h'],
    ['In Spring it is called ProblemDetail.', 'L0'],
  ], 'Content-Type: application/problem+json'),
  sc(`s service /v || x OrderNotFound(7) /b || a @RestControllerAdvice /h || p 404 problem /g || c client /v`, [
    ['The service knows only its own subject.', '-x,a,p'],
    ['Order missing: it throws.', 's>>x'],
    ['One place catches for all controllers.', 'x>>a, L0'],
    ['And translates.', 'a>>p'],
    ['Out.', 'p>c'],
    ['No controller has a try any more.', '^a'],
  ], '@ExceptionHandler ProblemDetail notFound(OrderNotFound e)'),
  sc(`a broken JSON /h || b wrong type /h || d wrong method /h
      s ResponseEntityExceptionHandler /v
      p problem+json + errors[] /g`, [
    ['Spring throws some twenty exceptions of its own.', '-s,p'],
    ['Inherit from this class …', '+s, L0'],
    ['… and all of them come in your format.', 'a>s, b>s, d>s, s>>p'],
    ['For wrong values: add the list of fields.', '^p'],
    ['Or by property, without a class.', 'L1'],
  ], 'class ApiErrors extends ResponseEntityExceptionHandler\nspring.mvc.problemdetails.enabled=true'),
  sc(`e exception: password=geheim /b || r response /v || l <file> log /v || c everyone /h
      i errorId 8f3a /g`, [
    ['“Just send e.getMessage() along.”', '-i, L0!'],
    ['Host names, SQL, passwords. For everyone.', 'e>r!, r>c! password=geheim, c:b'],
    ['The details belong in the log.', 'e>l, l:g, L1'],
    ['Out goes only a number.', '+i, r=Unexpected error 8f3a:g, r>c'],
    ['With this you find the entry.', 'i>l'],
  ], 'return ResponseEntity.status(500).body(e.getMessage());\nlog.error("{} unexpected", errorId, e);'),
  sc(`x MissingOrder /b
      a handler in the controller /g || b advice @Order(1) /v || d advice @Order(2) /v
      n NotFoundException /h || e Exception /d`, [
    ['Several could. Who may?', '-n,e'],
    ['First the controller itself.', 'x>a, a:g'],
    ['Then the advices, in their order.', 'a:d, x>b, b:g, d:d'],
    ['Within a class: the closest type.', '+n,e, b>n, n:g'],
    ['Exception only if nothing closer fits.', 'e:d'],
    ['Trap: an early advice with Exception swallows everything!', 'b=@Order(1): Exception:b, L0'],
  ], '@Order(LOWEST_PRECEDENCE) for the one that catches everything'),
  sc(`f filter /b || s security /b
      d DispatcherServlet /v || a advice /g || c controller /h
      t @Async thread /b`, [
    ['The advice stands INSIDE.', 'c>a!, a:g'],
    ['An error in a filter: it never sees it.', 'f>a!, f:b'],
    ['401 and 403 from Security: neither.', 's>a!'],
    ['Another thread: neither.', 't>a!'],
    ['For Security you configure two places of its own.', 's:g, L0'],
    ['Test it: with a wrong token.', '^s'],
  ], 'http.exceptionHandling(e -> e.authenticationEntryPoint(…).accessDeniedHandler(…))'),
  sc(`a 404: mistyped /v || b 500: NullPointer /b
      i INFO, one line /v || e ERROR + stack trace /b || p you, 3 a.m. /h`, [
    ['What should wake you up?', '-i,e'],
    ['A customer mistypes: everyday life.', 'a>>i'],
    ['No stack trace for that.', 'i:d'],
    ['Your own mistake: ERROR, with everything.', 'b>>e'],
    ['The alarm hangs on that.', 'e>p!'],
    ['If both are ERROR, soon nobody looks any more.', 'a>e!, L0'],
  ], 'log.error("{} {} {}", errorId, method, path, e);'),
  sc(`a @ResponseStatus /h || b ResponseStatusException /h || c advice /g || d ErrorResponseException /v
      w no body || x quick || y everything in one place || z with its own body`, [
    ['Four ways to a number.', '-w,x,y,z'],
    ['On the class: short, but then the domain knows HTTP.', 'a>>w'],
    ['Throw it with a number: all right in small things.', 'b>>x'],
    ['The advice: recommended.', 'c>>y'],
    ['An exception that brings its answer along.', 'd>>z'],
    ['Domain exceptions plus advice. Decide on it once.', '^c'],
  ]),
  sc(`d database: DataIntegrityViolation /b
      u e-mail twice /h || n NOT NULL forgotten /b
      x 409 /g || y 500 /b`, [
    ['The same exception, two meanings.', '-u,n,x,y'],
    ['E-mail already there: the user can do something.', 'd>>u, u>>x'],
    ['Forgotten to set a field: your mistake.', 'd>>n, n>>y'],
    ['The advice cannot tell them apart.', '^d'],
    ['So translate where you still know what was meant.', '^u, L0'],
  ], 'catch (DataIntegrityViolationException e) { throw new EmailTaken(mail); }'),
  sc(`x PaymentTimeout /b
      a PaymentTimeout? /v || b PaymentException? /v || c RuntimeException? /v
      h handler: 503 /g`, [
    ['How is the closest one found?', '-h'],
    ['The class itself: in the map? No.', 'x>a!, a:d'],
    ['Its parent: yes!', 'a>b, b:g'],
    ['Finished.', 'b>>h, c:d'],
    ['Nothing at all? Then the cause gets its turn.', '^x, L0'],
  ], 'for (Class<?> c = e.getClass(); c != null; c = c.getSuperclass()) …'),
  sc(`t type and codes /g || o openapi.yaml /v || c client: if (type == …) /h
      s test /g`, [
    ['Clients branch on your type.', '-s, t>c'],
    ['So it is part of the contract, like a field.', '^t'],
    ['Write it down, with an example.', 't>o'],
    ['Change it: the client breaks.', 't:b, t>c!'],
    ['A test that watches over it.', '+s, s>t, t:g, L0'],
  ], 'mvc.perform(get("/orders/13")).andExpect(jsonPath("$.type").value("…/order-not-found"))'),
  sc(`a domain exceptions /v || b advice /h || c ProblemDetail /g || d errorId /g || e tests /v`, [
    ['“How do you do it globally?” Five building blocks.', '-b,c,d,e'],
    ['The domain throws its own.', '^a'],
    ['One place translates.', 'a>>b'],
    ['In the standard format.', 'b>>c'],
    ['Unexpected things only with a number.', 'c>>d'],
    ['And tests for the important ones.', 'd>>e, L0'],
  ], '@RestControllerAdvice(basePackages = "shop.api")'),
  qa('What becomes what?', [['invalid input', '400 + errors[]', 'With the fields.'], ['does not exist', '404 + type', 'Own exception.'], ['state does not fit', '409', 'Already paid.'], ['all the rest', '500 + errorId', 'Details in the log.']], 'Out: what helps. In the log: everything.'),
];

export default {
  'dispatcher-servlet': lesson([Qn, 'Front controller', 'The whole path', 'HandlerMapping', 'HandlerAdapter', 'Arguments', 'Return value', 'Before & after', 'preHandle says no', 'When it fails', '404 and friends', 'Build your own', 'Threads & tools', R], dispatcher),
  'controllers-mappings': lesson([Qn, 'Resources', 'Four places', '@RequestParam', 'int cannot be null', 'Conversion', 'Parameter object', 'Which one wins?', 'Conditions', 'HEAD, OPTIONS', 'Thin controllers', 'Functional style', TQ, R], mappings),
  'message-converters': lesson([Qn, 'The interface', 'Negotiation', 'String trap', 'Jackson 3', 'Annotations', 'Entities', 'Reading', 'Unknown fields', 'Polymorphism', 'Configuring', 'Own format', 'Finer points', R], converters),
  'responses-status': lesson([Qn, 'Five classes', 'Default', 'ResponseEntity', '201, 202, 204', 'Who are you?', '400, 409, 422', 'Race', '5xx', 'Retry', 'Headers', 'Who translates?', TQ, R], status),
  'dtos-mapping': lesson([Qn, 'Four gains', 'Records', 'One per purpose', 'Mass assignment', 'By hand', 'MapStruct', 'Silent gap', 'Which one?', 'PATCH', 'Which layer?', 'Projections', TQ, R], dto),
  'validation': lesson([Qn, 'Switching on', 'The basic stock', 'Into the depth', 'Own rule', 'Two fields', '@Validated', 'Parameters', 'Services', 'Messages', 'Where is the limit?', 'Build your own', TQ, R], validation),
  'error-handling': lesson([Qn, 'problem+json', 'The advice', 'Spring’s own', 'Talkative errors', 'Who wins?', 'Not seen', 'Log level', 'Ways to a status', 'From the database', 'Build your own', 'As a contract', TQ, R], errors),
  ...second,
};
