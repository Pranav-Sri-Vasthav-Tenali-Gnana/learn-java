// second half of the scenes of module 42 (imported by m42.js)
import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'The rules', IV = 'In the interview';

const paging = [
  sc(`d <db> products: 12~170 /g || h heap~120 /g || c browser /v`, [
    ['findAll(). On your machine: twelve products.', 'd>h, h>c'],
    ['A year later two million.', 'd=products: 2 000 000:h, d*300'],
    ['All of them into the memory …', 'd>h, h*300, h:h'],
    ['… all of them as JSON …', 'h>c!'],
    ['… and the server is dead. Because of one user.', 'h=OutOfMemory:b, c:b, L0!'],
    ['A list without a limit is a bug.', '^h'],
  ], 'List<Product> all() { return repository.findAll(); }'),
  sc(`u ?page=1&size=20&sort=cents,desc /v || r resolver /h || p %Pageable;page=1;size=20;sort=cents desc /g
      s SQL: LIMIT 20 OFFSET 20 /g`, [
    ['Three parameters …', '-p,s'],
    ['… one object.', 'u>r, r>>p'],
    ['Counting starts at 0: this is the second page!', 'p.page=1 (the second):h'],
    ['Pass it to the repository. Finished.', 'p>>s, L0'],
    ['Defaults you can set.', '^p'],
  ], 'PagedModel<ProductView> list(Pageable pageable)'),
  sc(`a size=1000000 /b || b sort=supplierNote /b || c page=-1 /h
      r resolver /v
      x size=2000 /h || y order by supplier_note /b || z page=0 /g`, [
    ['Everybody can write what they like in there.', '-x,y,z'],
    ['-1 becomes 0. Friendly.', 'c>r, r>>z'],
    ['A million: cut to 2000. Still a lot.', 'a>r, r>>x'],
    ['Sorting by a hidden column?', 'b>r, r>>y!'],
    ['No index: slow. And the order gives away secrets.', 'y:b'],
    ['Lower the limit, allow only certain fields.', 'x=size=100:g, y=400:g, L0'],
  ], 'spring.data.web.pageable.max-page-size=100\nif (!SORTABLE.contains(order.getProperty())) throw …'),
  sc(`h page 1|page 2 /d
      a A 999|C 999 /v
      b B 999|D 999 /v
      n order by cents /h`, [
    ['500 products cost 999. Sorted by price.', '^n'],
    ['First page: A and B.', 'a0:g, b0:g'],
    ['Second query. The database may put equal ones in a different order!', 'n:b'],
    ['B again, and C you never see.', 'a1=B 999:b, b1=D 999, L0!'],
    ['One more key at the end, one that is unique.', 'n=order by cents and id:g, L1'],
    ['Now the order is fixed.', 'a1=C 999:g, b1:g'],
  ], 'ORDER BY cents\nORDER BY cents, id'),
  sc(`q select … limit 20 /g || c select count(*) /b
      p Page /h || s Slice /g
      x 1 of 100 000 /h || y more? yes /g`, [
    ['Page knows how many there are altogether.', '-s,x,y'],
    ['For that a second query, over EVERYTHING.', 'q>p, c>p, p>>x'],
    ['On a large table it is the expensive one.', 'c:b'],
    ['Slice only asks: is there more?', '+s, q>s, p:d, c:d, s>>y'],
    ['The trick: fetch 21 and show 20.', 'q=select … limit 21:h, L0'],
    ['“Load more” needs no total.', '^s'],
  ], 'Slice<Product> findByShop(long shop, Pageable p);'),
  sc(`p PageImpl /b || j %JSON;content=[…];pageable={…};sort={…};first=true;last=false /b
      m PagedModel /g || k %JSON;content=[…];page=size number total /g`, [
    ['Return the Page directly?', '-m,k, p>j'],
    ['Out comes the inside of a Spring class.', 'j.pageable={…}:b, j.sort={…}:b'],
    ['It changes with the next version. And your clients break.', 'p:b, L0!'],
    ['PagedModel: fixed form, only what is needed.', '+m,k, m>k'],
    ['Convert the entities beforehand.', '^k, L1'],
  ], 'Serializing PageImpl instances as-is is not supported\nreturn new PagedModel<>(page.map(ProductView::from));'),
  sc(`i 90 000 read and thrown away~800 /b || k 20~50 /g
      t $time=1 ms`, [
    ['OFFSET sounds like a jump.', '-i, ^k'],
    ['Page 1: read 20. Quick.', 't=1 ms:g'],
    ['Page 4,500: first count off 90,000 entries …', '+i, t=?:h'],
    ['… and throw them away.', 'i:d'],
    ['Then 20.', '^k, t=60 ms:b, L0'],
    ['An index knows the order, but not “the 90,000th”.', '^i'],
  ], 'ORDER BY id LIMIT 20 OFFSET 90000'),
  sc(`n 10 /h || a 9 /v || b 8 /v || c 7 /v || d 6 /v || e 5 /v || f 4 /v
      x page 1: 9 8 7 /g || y page 2: ? /h`, [
    ['Asha reads the first page.', '-n, a,b,c:g'],
    ['Meanwhile a new post.', '+n, a,b,c:v'],
    ['Page 2: “skip three”. Those are now 10, 9, 8.', 'n:d, a:d, b:d, L0'],
    ['Then 7, 6, 5.', 'c:b, d:g, e:g, y=page 2: 7 6 5:b'],
    ['7 again! And with deletions one is missing.', 'c>x!, ^c'],
    ['The position is the wrong bookmark.', 'y:b'],
  ], 'LIMIT 3 OFFSET 3'),
  sc(`n 10 /h || a 9 /v || b 8 /v || c 7 /v || d 6 /v || e 5 /v || f 4 /v
      m bookmark: 7 /g || t $read=3`, [
    ['Remember not the number, but the last one you saw.', '-n, c:h, c>m'],
    ['A new one comes in at the front. No matter.', '+n'],
    ['“The three after 7.”', 'm>d, L0'],
    ['6, 5, 4. Nothing twice.', 'd,e,f:g, t=3'],
    ['The index goes straight there. Page 5,000 as fast as page 1.', '^m, t=3:g'],
    ['Same date twice? So compare date AND id.', 'L0'],
  ], 'WHERE (created, id) < (?, ?) ORDER BY created DESC, id DESC LIMIT 3'),
  sc(`s server /v || k NDo3 /h || c client /g || p 4:7 /v`, [
    ['The client gets the bookmark as a strange text.', '-p, s>k, k>c'],
    ['It does not need to understand it. Only bring it back.', 'c>k, k>s'],
    ['Inside: 4:7. Only wrapped, not encrypted.', '+p, k>p'],
    ['Why? So that tomorrow you may change it.', 'k:g'],
    ['Check it all the same: anybody can send one.', 'k=xxx:b, k>s! 400, L0'],
  ], 'GET /posts?limit=3&after=NDo3'),
  sc(`r repository /v || w %Window;content=20 rows;hasNext=true /g || p ScrollPosition /h`, [
    ['Spring Data can do that itself.', '-w,p, L0'],
    ['First call: from the beginning.', 'r>>w'],
    ['The window knows the position of its last row.', 'w>>p'],
    ['With this on to the next one.', 'p>r, r>w'],
    ['The condition with the comparison is written for you.', '^r, L1'],
  ], 'Window<Post> findFirst20ByAuthor(String author, ScrollPosition position, Sort sort)\nposition = window.positionAt(window.size() - 1);'),
  sc(`o order 1|tea
      p order 1|cup
      q order 1|pot
      s order 2|pen
      l limit 2 /h || h heap: everything /b || i step 1: ids /g || j step 2: with items /g`, [
    ['Orders with items, in one query.', '-h,i,j'],
    ['Each item is a row.', 'o:v, p:v, q:v, s:h'],
    ['“2 orders”? LIMIT would cut after two ITEMS.', 'o:g, p:g, q:d, s:d, l:b'],
    ['So Hibernate loads EVERYTHING and cuts in memory.', '+h, L0!'],
    ['Two steps: first only the ids …', '-h, +i, L1'],
    ['… then these with their items.', 'i>>j, L2'],
  ], 'HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory\nselect o.id from Order o …        -- paged\nselect o from Order o join fetch o.items where o.id in (:ids)'),
  sc(`a admin table /v || b load more /v || c feed, export, public /v
      x Page /h || y Slice /g || z keyset /g`, [
    ['Keyset is not always better.', '-x,y,z'],
    ['It cannot jump to page 17.', 'z:h, +z'],
    ['Small table with page numbers: Page.', 'a>>x'],
    ['Only onwards: Slice.', 'b>>y'],
    ['Large or constantly growing: keyset.', 'c>z, z:g'],
  ]),
  sc(`a limit /v || b total order /v || c keyset /g || d cursor /g || e index /h`, [
    ['“How do you page through a large table?”', '-b,c,d,e'],
    ['Never without an upper limit.', '^a'],
    ['A unique last key.', 'a>>b'],
    ['After the last one seen, not by position.', 'b>>c'],
    ['Opaque outside.', 'c>>d'],
    ['And an index in exactly this order. Without it all is in vain.', 'd>>e, L0'],
  ], 'CREATE INDEX … ON post (created DESC, id DESC)'),
  qa('What do you take?', [['page numbers', 'Pageable + Page', 'Small.'], ['load more', 'Slice', 'No count.'], ['feed, export', 'keyset', 'Stays fast.'], ['with a list inside', 'two queries', 'First the ids.']], 'Limit, unique order, index.'),
];

const versioning = [
  sc(`a app in the store: reads name /v || s server /g || w new web page /h
      j %answer;name=Asha Rao /g`, [
    ['The app reads “name”.', 's>j, j>a'],
    ['The web page wants first and last name separately.', 'j>w'],
    ['So change it?', 'j.name=(gone):b'],
    ['All phones that do not update: broken.', 'j>a!, a:b'],
    ['You cannot recall an app. Both must work at the same time.', 'j.name=Asha Rao:g, a:g'],
  ], '{"name":"Asha Rao"}   →   {"firstName":"Asha","lastName":"Rao"}'),
  sc(`j %answer;name=Asha Rao;firstName=;lastName= /g
      a old app /v || b new page /h`, [
    ['The best version is the one you do not need.', ''],
    ['Simply add the new fields.', 'j.firstName=Asha, j.lastName=Rao'],
    ['The old one reads the old.', 'j>a, a:g'],
    ['The new one the new.', 'j>b, b:g'],
    ['Adding breaks nobody. Removing, renaming, making compulsory: does.', '^j, L0'],
  ], '{"name":"Asha Rao","firstName":"Asha","lastName":"Rao"}'),
  sc(`r GET /price  API-Version: 1.0 /h
      a v10() version 1.0 /v || b v11() version 1.1 /v`, [
    ['The same path twice. Allowed.', 'L0'],
    ['The version decides.', 'r>a, a:g, b:d'],
    ['Another one: the other method.', 'r=GET /price  API-Version: 1.1, r>b, b:g, a:d'],
    ['Like produces and consumes: one more condition in the table.', '^a,b'],
    ['Built in since Spring 7.', 'L0'],
  ], '@GetMapping(path = "/price", version = "1.1")'),
  sc(`a 1.0 /v || b 1.1+ /h || c 1.3 /d
      r asks for 1.2 /h`, [
    ['1.2 only changed something elsewhere. Copy this method too?', '-c'],
    ['No: the plus means “from here on”.', '^b, L0'],
    ['1.2 takes the highest one that is not too new.', 'r>b, b:g, a:d'],
    ['Later 1.3 comes.', '+c, c:v'],
    ['1.2 still lands at 1.1+.', 'r>b'],
    ['1.3 at the new one.', 'r=asks for 1.3, r>c, c:g, b:d'],
  ], '@GetMapping(path = "/price", version = "1.1+")'),
  sc(`c %versioning;from=header API-Version;default=1.0;supported=1.0 1.1 1.2 /g
      a request without a version /h || m v10() /v`, [
    ['One place for the rules.', ''],
    ['Where does the version stand?', 'c.from=header API-Version:h'],
    ['And if there is none? The oldest, so that old clients live on.', 'c.default=1.0:h, a>c, c>m 1.0'],
    ['Which ones exist at all?', 'c.supported=1.0 1.1 1.2:h'],
    ['By class or by properties.', 'L0'],
  ], 'configurer.useRequestHeader("API-Version").setDefaultVersion("1.0")'),
  sc(`a "1.10" /v || b "1.9" /v
      t as text /b || n as numbers /g
      x 1.10 < 1.9 /b || y 1.10 > 1.9 /g`, [
    ['Which is newer?', '-x,y'],
    ['As text: 1 comes before 9. So 1.10 is “older”.', 'a>t, b>t, t>>x!'],
    ['Wrong!', '^x'],
    ['Cut into numbers: 10 is more than 9.', 'a>n, b>n, n>>y'],
    ['Missing parts are 0: 1 is 1.0.', '^n, L0'],
  ], '"1.10".compareTo("1.9") < 0   // the trap'),
  sc(`a 1.3 /b || b 2.0 /b || c abc /b || d (none) /h
      s supported: 1.0 1.1 1.2 /v
      x 400 /b || y default 1.0 /g`, [
    ['What about versions that do not exist?', '-x,y'],
    ['Not published.', 'a>s!, s>>x'],
    ['Far too new. Nonsense.', 'b>s!, c>s!'],
    ['400, not 404: the thing exists, the request is wrong.', '^x'],
    ['None at all: the default.', 'd>s, s>>y'],
    ['Without a default: compulsory, and then also 400.', 'L0'],
  ], 'InvalidApiVersionException → 400'),
  sc(`a /v1/price /v || b API-Version: 1 /v || c ?v=1 /v || d Accept: …;v=1 /v
      w visible /g || x clean address /g || y quick to try /h || z strict; awkward /h`, [
    ['Four places. All four are used.', '-w,x,y,z'],
    ['In the path: everybody sees it, every cache understands it.', 'a>>w'],
    ['In the header: the address stays the same.', 'b>>x'],
    ['As a parameter.', 'c>>y'],
    ['In the media type: by the book, but awkward.', 'd>>z'],
    ['Path or header. And then everywhere the same.', '^a,b'],
  ]),
  sc(`p usePathSegment(0) /h
      a /v1/price /g || b /actuator/health /b || c /swagger-ui.html /b`, [
    ['“The first piece of the path is the version.”', 'L0'],
    ['Fits here.', 'p>a, a:g'],
    ['But EVERY path has a first piece.', 'p>b!'],
    ['“actuator” is not a version: 400.', 'b:b, c:b'],
    ['Restrict it to your own paths.', 'b,c:g, L1'],
  ], 'c.usePathSegment(0)\nc.usePathSegment(0, path -> path.value().startsWith("/v"))'),
  sc(`s server /v || h %headers;Deprecation=–;Sunset=–;Link=– /h || c client /g
      m $calls to 1.0=900`, [
    ['The old version is to go. An e-mail? Nobody reads it.', ''],
    ['Say it in every answer: out of date since …', 'h.Deprecation=since 1 Sep'],
    ['… gone on …', 'h.Sunset=1 Mar'],
    ['… here is how to change.', 'h.Link=/migrate, s>h, h>c'],
    ['And count who still calls.', 'm=40:h'],
    ['Only at zero switch it off.', 'm=0:g, L0'],
  ], 'Deprecation: @1788220800'),
  sc(`a your service /v || r RestClient /h || h API-Version: 1.0 /g || p partner /v`, [
    ['And when you are the client?', '-h'],
    ['Say once how the version travels.', '^r, L0'],
    ['From then on it goes along everywhere.', 'a>r, r>>h, h>p'],
    ['One call may be different.', 'h=API-Version: 1.2:h, h>p, L1'],
    ['So you can change over endpoint by endpoint.', '^h'],
  ], '.apiVersionInserter(ApiVersionInserter.useHeader("API-Version")).defaultApiVersion("1.0")\nclient.get().uri("/price").apiVersion("1.2")'),
  sc(`a v1: name /v || b v2: first + last /h
      s ONE service /g || e ONE entity /g || t ONE table /g`, [
    ['Worst: copy everything, down to the table.', '-s,e,t'],
    ['Then you repair every bug twice.', 'a,b:b'],
    ['Only the FORM is versioned.', 'a:v, b:h, +s,e,t'],
    ['Two small converters at the edge.', 'a>s, b>s'],
    ['Inside there is only one truth.', 's>e, s>t'],
  ], 'CustomerV1.from(c)     CustomerV2.from(c)'),
  sc(`a avoid /v || b publish /g || c deprecate /h || d measure /h || e remove /b`, [
    ['The answer: a course of life.', '-b,c,d,e'],
    ['First try without: only add.', '^a'],
    ['If it must be: publish, both side by side.', 'a>>b'],
    ['Announce the end of the old one.', 'b>>c'],
    ['See who still uses it.', 'c>>d'],
    ['Then away with it.', 'd>>e, L0'],
  ], 'before Spring 7:  @GetMapping(path = "/price", headers = "API-Version=1")'),
  qa('Which method?', [['asks 1.0, there is 1.0', 'exactly that', 'Direct.'], ['asks 1.2, there is 1.1+', '1.1+', 'The highest below it.'], ['asks 1.3, unpublished', '400', 'Not 404.'], ['asks nothing', 'default', 'The oldest.']], 'A new field is not a new version.'),
];

const filtersi = [
  sc(`t time /h || l log /h || i id /h || k token /h
      a method 1 /v || b method 2 /v || c … method 60 /v
      g one place in front /g`, [
    ['Four things that every method needs.', '-g'],
    ['Into each one?', 't>a, l>a, i>a, k>a'],
    ['Sixty times?', 'k>b, k>c'],
    ['And forgotten once: a hole.', 'c:b'],
    ['In front of all of them.', '+g, t:g, l:g, i:g, k:g, g>a, g>b, g>c, c:v'],
    ['But there are several “in front”s. Which one?', '^g'],
  ]),
  sc(`f filter /v || a A.preHandle /h || b B.preHandle /h || c controller /g
      p >order:6:260`, [
    ['Like an onion.', ''],
    ['In.', 'f>a, p+=filter in, p+=A.pre'],
    ['Deeper.', 'a>b, b>c, p+=B.pre, p+=controller'],
    ['Out, in reverse: B before A.', 'c>b, b>a, p+=B.post  A.post'],
    ['And at the very end the filter.', 'a>f, p+=filter out'],
    ['First in, last out.', '^f'],
  ]),
  sc(`f filter /v
      a controller /g || b static file /g || c unknown URL /g || d Actuator /g
      n ? which method /h`, [
    ['The outermost layer sees everything.', '-n, f>a, f>b, f>c, f>d'],
    ['Files, 404s, Actuator. Security is a filter too.', '^f'],
    ['But the method? It does not know that yet.', '+n, f>n!'],
    ['Good for: request number, time, logging in.', 'f:g'],
    ['finally: also if something is thrown.', 'L0'],
  ], 'try { chain.doFilter(req, res); } finally { log(…); }'),
  sc(`r request /h || i interceptor /v || h %HandlerMethod;method=refund();annotation=@Audited /g || c controller /g`, [
    ['Further inside. It knows who is coming.', 'r>i, i>h'],
    ['It can read the annotations …', 'h.annotation=@Audited:h'],
    ['… and decide by them.', 'i>c, L0'],
    ['Static files have a different handler: ask first!', 'h.method=(a file):b, L0'],
    ['It cannot exchange request and response.', '^i'],
  ], 'if (handler instanceof HandlerMethod m && m.hasMethodAnnotation(Audited.class))'),
  sc(`c controller /g || w converter writes JSON /h || p postHandle /v || o client /g
      h X-Time: 12 /h`, [
    ['Setting a header in postHandle. In every tutorial.', '-h'],
    ['With @ResponseBody the JSON is written BEFORE it.', 'c>w, w>p'],
    ['Small answer: still in the buffer. The header gets through.', '+h, p>h, h>o, h:g'],
    ['Large answer: already on its way.', 'w>o'],
    ['Header lost. Without an error!', 'h>o!, h:b, L0!'],
    ['So: in preHandle or in a body advice.', 'h:g, ^h'],
  ], 'response.setHeader(…)   // after commit: ignored'),
  sc(`a A: true /g || b B: false /b || d C || c controller
      x A.after /g || y B.after /d || z C.after /d`, [
    ['A says yes.', '-x,y,z, ^a'],
    ['B says no.', 'a>b, b:b'],
    ['C and the controller are never reached.', 'b>d!, d,c:d'],
    ['Who clears up? Only those who said yes.', 'a>>x'],
    ['B not. Whatever B opened, B must close itself.', '+y,z, ^b'],
    ['Like at a buffet: only those who took a plate return it.', '^x'],
  ]),
  sc(`t token /h || r CurrentUserResolver /v || u %User;name=Ann /g || m me(@CurrentUser User u) /g`, [
    ['Sixty methods need the current user.', '-u, ^m'],
    ['Teach Spring a new kind of parameter.', '^r'],
    ['“Are you responsible?” @CurrentUser and User: yes.', 'm>r supports?, r>m yes'],
    ['Then get it.', 't>r, r>>u'],
    ['And hand it in.', 'u>m, L0'],
    ['In the test you simply pass a User.', '^m'],
  ], 'String me(@CurrentUser User user)'),
  sc(`c controller: Order /g || a ResponseBodyAdvice /h || j converter /v || o client /v`, [
    ['Between method and JSON there is one more place.', 'c>a'],
    ['Here it is still an object.', '^a'],
    ['Add something: a link, a header.', 'a=ResponseBodyAdvice + header:g'],
    ['Only then does it become text.', 'a>j, j>o'],
    ['This is where the header from before works.', '^a, L0'],
    ['Wrapping everything in {"data":…}? Surprises everybody. Rather not.', 'a:b'],
  ], 'Object beforeBodyWrite(Object body, MethodParameter m, …)'),
  sc(`w web /v || s scheduler /v || q message /v
      a aspect /h || b refund(order) /g`, [
    ['Not everything comes from the web.', 'w>a, s>a, q>a'],
    ['An aspect stands around the method itself.', 'a>b'],
    ['It knows arguments and result as objects.', '^b'],
    ['It knows nothing about status or headers.', '^a'],
    ['For business: audit, transactions. For HTTP: filter or interceptor.', 'a:g, L0'],
  ], '@Around("@annotation(audited)") Object audit(ProceedingJoinPoint p, Audited audited)'),
  sc(`f filter: throws /b || d DispatcherServlet /v || a @ExceptionHandler /g
      e /error: other format /h || p 401 problem+json /g`, [
    ['The advice lives inside.', '-e,p, d~a'],
    ['The filter throws outside.', 'f>a!'],
    ['Nobody in MVC notices. The container makes a 500.', 'f>>e!'],
    ['Better: write the answer in the filter yourself.', '-e, f:g, f>>p, L0'],
    ['Or hand the exception in on purpose.', 'f>a, L1'],
  ], 'response.setStatus(401); mapper.writeValue(response.getOutputStream(), problem); return;\nresolver.resolveException(request, response, null, e);'),
  sc(`b body /h || f logging filter /v || c @RequestBody /g
      w copy /g`, [
    ['Let’s just log the body in a filter …', '-w'],
    ['Read. The stream is empty.', 'b>f, b=(empty):d'],
    ['Nothing left for the controller.', 'b>c!, c:b, L0!'],
    ['Put a cover round it that keeps a copy.', 'b=body:h, +w, b>w, L1'],
    ['Now both can.', 'w>f, w>c, c:g'],
    ['And think: passwords in the log?', 'f:b'],
  ], 'Required request body is missing\nnew ContentCachingRequestWrapper(request, limit)'),
  sc(`t TokenFilter bean /h
      s security chain /v || b Boot: every request /b
      n $runs=0`, [
    ['You add your filter to the security chain.', 't>s, n=1'],
    ['Boot registers every filter bean by itself, too.', 't>b!, n=2:b'],
    ['Twice. Sometimes hidden by OncePerRequest.', '^n'],
    ['Switch off the automatic one.', 'b:d, n=1:g, L0'],
    ['Also: wrong order, or the context read before it exists.', '^s'],
  ], 'var reg = new FilterRegistrationBean<>(filter); reg.setEnabled(false);'),
  sc(`a filter /v || b interceptor /h || c resolver /h || d advice /h || e aspect /g
      x container || y knows the method || z a parameter || w the body || v the bean`, [
    ['Five places, one sentence each.', '-x,y,z,w,v'],
    ['Sees every request.', 'a>>x'], ['Knows the method.', 'b>>y'], ['Supplies a parameter.', 'c>>z'], ['Changes the body.', 'd>>w'], ['Works without the web too.', 'e>>v, L0'],
  ], 'security chain = filter   ·   @PreAuthorize = aspect'),
  qa('Which one?', [['request number in the log', 'filter', 'Very early.'], ['read an annotation', 'interceptor', 'Knows the method.'], ['current user', 'argument resolver', 'As a parameter.'], ['header by content', 'body advice', 'Before writing.'], ['audit, also at night', 'aspect', 'Around the bean.']], 'As far inside as possible, as far outside as necessary.'),
];

const cors = [
  sc(`f shop.example: script /v || a api.shop.example /g
      x blocked by CORS /b || y 50 MB file /h || z price every second /h`, [
    ['Endpoints finished. Then three requests come.', '-x,y,z'],
    ['The web page may not read the answer.', 'f>a, a>f!, f>>x'],
    ['Customers want to upload pictures.', '+y, y>a'],
    ['And prices should change by themselves.', '+z, a>f'],
    ['Three topics: CORS, files, long connections.', '^x,y,z'],
  ]),
  sc(`e evil.example /b || b browser with your cookies /h || k your bank /g || s shop.example /v`, [
    ['A foreign page asks your bank. With your cookies!', '-s, e>b, b>k'],
    ['The bank answers. But the script does not get it.', 'k>b, b>e!'],
    ['The BROWSER holds it back. That protects you.', '^b'],
    ['CORS is the permission: “this one may”.', '+s, k>b allow: shop, b>s, s:g, L0'],
    ['curl does not care. It is no protection for the server!', 'k:h'],
  ], 'Access-Control-Allow-Origin: https://shop.example'),
  sc(`b browser /h || a API /g || p %answer;origin=?;methods=? /v`, [
    ['A DELETE could do damage. So the browser asks first.', ''],
    ['OPTIONS: “May shop.example use DELETE?”', 'b>a OPTIONS'],
    ['“Yes.”', 'a>p, p.origin=shop.example, p.methods=DELETE, p>b'],
    ['Only then the real one.', 'b>a DELETE, a>b 204'],
    ['Remember the answer, otherwise each one costs two trips.', '^p, L0'],
    ['401 for OPTIONS? Security stands in front: it has no token.', 'b>a! OPTIONS, L1!'],
  ], 'Access-Control-Max-Age: 3600\nOPTIONS … 401'),
  sc(`a @CrossOrigin here and there /b || c one CorsConfigurationSource /g || s Security /v || m MVC /v
      x https://shop.example /g || y * with cookies /b`, [
    ['Three ways to set it up.', '-c,x,y'],
    ['Scattered over the controllers: nobody has an overview.', '^a'],
    ['One bean. Security AND MVC use it.', '+c, a:d, c>s, c>m, L0'],
    ['Name origins exactly.', '+x, x>c'],
    ['Never: accept everything and allow cookies.', '+y, y>c!'],
  ], 'http.cors(withDefaults())'),
  sc(`b browser /h || p %multipart;meta={…};file=cat.jpg 5 MB /v || t temporary file /h || s storage /g`, [
    ['A form with several parts.', '-t, b>p'],
    ['A JSON part becomes an object.', 'p.meta={…}:g, L0'],
    ['The file does not go into memory but onto the disk.', 'p>>t'],
    ['You get a reference to it.', '^t'],
    ['Pass it on as a stream. After the request it is gone.', 't>s, t:d'],
    ['Default 1 MB per file. More: 413.', 'p.file=cat.jpg 5 MB:b, L1'],
  ], '@RequestPart("meta") Meta meta, @RequestPart("file") MultipartFile file\nspring.servlet.multipart.max-file-size=10MB'),
  sc(`n name: ../../a.png /b || t type: image/png /b || c content: <script> /b
      x your own name: UUID /g || y look at the first bytes /g || z serve as attachment /g`, [
    ['Three details, three lies.', '-x,y,z'],
    ['The name leads out of the folder.', '^n, L0!'],
    ['Never use it. Your own name.', 'n>>x'],
    ['The type is only what the client claims.', 't>>y'],
    ['And if it is HTML after all, it must not run here.', 'c>>z, L1'],
    ['Large ones: straight to the storage, with a signed address.', '^x'],
  ], 'Path.of(dir, file.getOriginalFilename())   // never\nContent-Disposition: attachment\nX-Content-Type-Options: nosniff'),
  sc(`r Resource /g || s Spring /h || c client /v
      f 0123456789~400 /v || p 0123~160 /g`, [
    ['Return a Resource, and it goes in small blocks.', '-p, r>s, s>c'],
    ['Never the whole file in memory.', '^s'],
    ['The video player only wants a piece.', 'c>s bytes=0-3'],
    ['206: exactly this piece. As a gift.', 'f>>p, s>c 206'],
    ['Aborted downloads can be continued.', '^p'],
    ['File names with special characters: let the builder do it.', 'L0'],
  ], 'ContentDisposition.attachment().filename("Bücher.pdf", UTF_8).build()'),
  sc(`a 200 waiting users /h || t 200 threads: all standing /b || n user 201 /b || v async: threads free /g`, [
    ['Waiting ten seconds for an event.', '-n,v, a>t'],
    ['200 threads, all standing. The CPU is asleep.', '^t'],
    ['Number 201 does not get in.', '+n, n>t!'],
    ['Async: the request waits, the thread goes.', '-t, +v, a>v, L0'],
    ['Then 201 is no problem.', 'n>v, n:g'],
    ['Or virtual threads: then waiting costs nothing anyway.', 'L1'],
  ], 'return deferredResult;\nspring.threads.virtual.enabled=true'),
  sc(`c Callable /v || w other thread /h
      d DeferredResult /g || e event, any time /h
      o client /g`, [
    ['Two ways to answer later.', '-d,e'],
    ['Callable: “calculate it over there”.', 'c>w, w>o, L0'],
    ['DeferredResult: “somebody will bring the answer”.', '+d,e, L1'],
    ['A message, another request, a timer.', 'e>d, d>o'],
    ['Nobody comes? Set a time limit, otherwise it hangs.', 'e:d, d:b, L2'],
  ], 'Callable<Report> report() { return () -> build(); }\nvar result = new DeferredResult<Order>(10_000L);\nresult.onTimeout(() -> result.setErrorResult(…));'),
  sc(`s server /g || b browser /h
      o >stream:3:340`, [
    ['A normal answer that does not end.', 's~b'],
    ['An event.', 's>b, o+=id:1 price 2010'],
    ['And another.', 's>b, o+=id:2 price 2015'],
    ['The line breaks.', 's/b, b:b'],
    ['The browser comes back BY ITSELF: “I had 2”.', 'b:h, b>s Last-Event-ID: 2'],
    ['And on it goes.', 's>b, o+=id:3 price 1990, L0'],
    ['Only in one direction. Both ways: WebSocket.', '^o'],
  ], 'new EventSource("/prices")'),
  sc(`s server /g || n nginx /b || b browser /h || l list of listeners /v`, [
    ['Works on your machine. In production: silence.', 's>n, n>b!'],
    ['The proxy collects until it is worthwhile.', '^n'],
    ['Tell it: do not.', 'n:g, s>n, n>b, L0'],
    ['Quiet for 60 seconds? It hangs up. So a sign of life.', 's>n ping, n>b ping, L1'],
    ['Gone browsers: take them off the list.', 'b:d, l:b, L2'],
    ['Two servers? Then an event has to reach both.', 'l:g'],
  ], 'X-Accel-Buffering: no\n:ping\nemitter.onCompletion(() -> emitters.remove(emitter));'),
  sc(`d <db> 2 GB of rows /v || h heap /g || c client /h`, [
    ['“Export everything.” As a list first?', 'd>h!, h=heap 2 GB:b'],
    ['Over.', 'L0!'],
    ['Better a pipe: row in, row out.', 'h=heap 20 MB:g, d>h row, h>c row, L1'],
    ['And the next one.', 'd>h row, h>c row'],
    ['The memory stays small, however large it is.', '^h'],
    ['Error in the middle? Status 200 has long gone. So write an end mark.', 'c:b'],
  ], 'List<Order> all = repo.findAll();\nStreamingResponseBody body = out -> repo.stream().forEach(o -> write(out, o));'),
  sc(`a curl works, browser not /h || b 2 GB upload /h || c live prices /h || d deployment with open lines /h
      w CORS /g || x signed address /g || y SSE /g || z end them; they come back /g`, [
    ['Four questions that always come.', '-w,x,y,z'],
    ['Only the browser asks for permission.', 'a>>w'],
    ['Do not send it through your server.', 'b>>x'],
    ['One direction: SSE is enough.', 'c>>y'],
    ['Close politely, the browser comes back.', 'd>>z'],
  ]),
  qa('What to look for when …', [['401 at OPTIONS', 'http.cors()', 'Before login.'], ['413', 'max-file-size', 'Or the proxy.'], ['events only at the end', 'buffering', 'In the proxy.'], ['breaks after 60 s', ':ping', 'Sign of life.']], 'Exact origins, limits, time limits.'),
];

const clients = [
  sc(`a thread 1 /g || b thread 2 /g || c … thread 200 /g
      p payment provider /v || s all other pages /g`, [
    ['The provider usually answers in 80 ms.', 'a>p, p>a'],
    ['One evening: connection accepted, then nothing.', 'p:b, a>p!, a:b'],
    ['The next one waits as well.', 'b>p!, b:b'],
    ['200 are waiting. No time limit.', 'c>p!, c:b, L0!'],
    ['Now not even the start page works. It needs no payment!', 's:b'],
    ['A slow neighbour is worse than a dead one.', '^p'],
  ], 'RestClient.create()     // no timeout'),
  sc(`a RestClient /g || b WebClient /v || c HTTP interface /g || d RestTemplate /d
      w normal case || x reactive; streams || y only describe || z old`, [
    ['Four clients. Which one?', '-w,x,y,z'],
    ['RestClient: blocking, readable. Nearly always.', 'a>>w'],
    ['WebClient: if everything is reactive.', 'b>>x'],
    ['Interface: you describe, Spring writes.', 'c>>y'],
    ['RestTemplate: still runs, but is on its way out.', 'd>>z, L0'],
  ], 'RestClient.create(oldRestTemplate)'),
  sc(`g get() /v || u uri(…) /v || r retrieve() /h || b body(Quote.class) /g
      q %Quote;symbol=INFY;price=1875 /g`, [
    ['Reads from left to right.', '-u,r,b,q'],
    ['Which method?', '^g'], ['Where to?', 'g>>u'], ['Now fetch …', 'u>>r'], ['… and make this of it.', 'r>>b, b>>q'],
    ['Without body() nothing happens at all: nothing is sent!', 'r:b, L0'],
    ['For lists a special type is needed, otherwise you get maps.', 'L1'],
  ], 'client.get().uri("/quotes/{s}", "INFY").retrieve().body(Quote.class)\n.body(new ParameterizedTypeReference<List<Quote>>() { })'),
  sc(`b Builder from Boot /h
      p payments client /g || w weather client /g
      m metrics /v || t time limits /v || j JsonMapper /v`, [
    ['One client per partner. Built once.', '-p,w, L0'],
    ['Let the builder be given to you …', '^b'],
    ['… then everything is already in it.', 'm>b, t>b, j>b'],
    ['Address, headers and limits per partner.', 'b>>p, b>>w'],
    ['RestClient.create() would have none of it.', '^m,t,j'],
    ['Fixed and shared by all threads.', 'p,w:g'],
  ], '@Bean RestClient payments(RestClient.Builder builder)'),
  sc(`c connect~90 /v || r wait for the answer~330 /h || n and so on…~300 /b
      l $limit=–`, [
    ['Which limits are there?', '-r,n'],
    ['Getting a connection: 1 to 2 seconds is plenty.', '^c, l=connect 1 s:g'],
    ['Waiting for the answer: a bit more than the slowest normal case.', '+r, l=read 2 s:g'],
    ['But: that counts anew for every piece!', '+n, n:b'],
    ['One byte every second: endless.', '^n'],
    ['And together less than the one who is waiting for YOU.', '-n, L0'],
  ], 'spring.http.clients.connect-timeout=1s\nspring.http.clients.read-timeout=2s'),
  sc(`i input: a&b c /h
      x "/search?q=" + input /b || y uri("/search?q={q}") /g
      z q=a  b␣c=? /b || w q=a%26b%20c /g`, [
    ['The user types a&b c.', '-z,w'],
    ['Glued together: suddenly there are two parameters.', 'i>x, x>>z!'],
    ['And ../admin/delete leads somewhere else entirely.', 'i=input: ../admin/delete:b, i>x!'],
    ['With a placeholder everything is wrapped up.', 'i=input: a&b c:h, i>y, y>>w'],
    ['Bonus: in the metrics it stays ONE address.', '^y, L0'],
  ], 'http.client.requests{uri="/search?q={q}"}'),
  sc(`p partner /v || a 404 /h || b 503 /b || t timeout /b
      x QuoteNotFound /g || y PartnerDown /g`, [
    ['From 400 on retrieve() throws.', '-x,y, p>a, p>b, p>t'],
    ['Translate it into your own language.', 'a>>x, L0'],
    ['5xx and silence: both mean “gone”.', 'b>>y, t>>y'],
    ['The rest of your code knows no HTTP.', '^x,y'],
    ['And never pass on a foreign 404 as your own.', 'a:b'],
  ], '.onStatus(s -> s.value() == 404, (req, res) -> { throw new QuoteNotFound(symbol); })'),
  sc(`i interface QuoteApi /v || f factory /h || p proxy /g || r RestClient /v || n partner /h`, [
    ['You write only the interface.', '-p, L0'],
    ['Spring builds the class.', 'i>f, f>>p'],
    ['Call: the proxy reads the annotation …', 'p>r GET /quotes/INFY'],
    ['… and sends.', 'r>n, n>r, r>p'],
    ['The mirror of a controller.', '^i'],
    ['In a test: a simple implementation.', 'i:g'],
  ], '@GetExchange("/quotes/{symbol}") Quote quote(@PathVariable String symbol);'),
  sc(`a 503 /h || b 404 /b || c POST pay /b
      w1 1 s~60 /v || w2 2 s~120 /v || w4 4 s~240 /v
      s all clients at once /b`, [
    ['Failed. Again?', '-w1,w2,w4,s'],
    ['Only if it is temporary. 404 stays 404.', 'b:d, ^a'],
    ['Only if twice does no harm. Paying: only with a key.', 'c:h'],
    ['Wait. Each time twice as long.', '+w1,w2,w4'],
    ['All have the same rhythm: they knock at the same moment!', '+s'],
    ['So a pinch of chance.', 's:g, s=spread out, L0'],
  ], 'wait = base · 2ⁿ + random'),
  sc(`y you /v || b breaker: closed /g || p partner /v
      f fallback /h || n $errors=0`, [
    ['Partner down for half an hour. Repeating makes it worse.', '-f, y>b, b>p'],
    ['It counts the errors.', 'p:b, b>p!, n=5:h'],
    ['Too many: open. Nobody gets through any more.', 'b=breaker: open:b, n=10:b, y>b!'],
    ['Answer at once: a substitute instead of waiting.', 'b>>f, f>y'],
    ['After a while ONE tries it.', 'b=breaker: half open:h, p:v, b>p'],
    ['Works: closed.', 'b=breaker: closed:g, n=0:g, -f'],
  ], 'timeout → retry → circuit breaker → fallback'),
  sc(`c client /v || l connection /g || f firewall /h || p partner /g
      t $time=22:00`, [
    ['Keep connections open: saves the greeting each time.', 'c~l, l~f, f~p'],
    ['At night nobody talks.', 't=03:00, l:d'],
    ['The firewall throws quiet lines away. It tells nobody.', 'f/p, f:b'],
    ['Seven o’clock, first request: “Connection reset”.', 't=07:00, c>l, l>f!, l:b'],
    ['Do not let connections grow older than the firewall allows.', 'l=connection < 60 s:g, L0'],
    ['Then a new one is made in time.', 'f~p, c>l, l>f, f>p, f:h'],
  ], 'Connection reset'),
  sc(`c your client /v
      a MockRestServiceServer /g || b WireMock /h || k contract test /v
      x what do I send? /g || y what if it is slow? /h || z has the partner changed? /v`, [
    ['Three questions, three tools.', '-x,y,z'],
    ['Without a network: are address, headers and body right?', 'c>a, a>>x'],
    ['A real port: time limits, broken connections.', 'c>b, b>>y'],
    ['And does the partner keep to it?', 'c>k, k>>z'],
    ['The first is quick, the second honest, the third looks outwards.', '^a,b,k'],
  ]),
  sc(`o OrderService /v || p interface Payments /g || s StripePayments /h || x Stripe API /d || a AdyenPayments /h`, [
    ['Foreign names in your own code?', '-p,s,a, o>x!'],
    ['Stripe renames something: everywhere red.', 'x:b, o:b'],
    ['An interface of your own, in your own words.', '+p, o:v, x:d, o>p, L0'],
    ['Behind it a class that translates.', '+s, p>s, s>x'],
    ['Change the provider? One class more.', '+a, p>a'],
  ], 'interface Payments { Receipt charge(Money amount, OrderId order); }'),
  sc(`a timeout /v || b limit /v || c retry /h || d breaker /h || e fallback /g || f metrics /g`, [
    ['“What do you watch out for with foreign services?”', '-b,c,d,e,f'],
    ['Never wait without a limit.', '^a'],
    ['Never more than so many at the same time.', 'a>>b'],
    ['Repeat only what is repeatable.', 'b>>c'],
    ['Stop asking when it is broken.', 'c>>d'],
    ['Something instead of nothing.', 'd>>e'],
    ['And see it before the customers do.', 'e>>f, L0'],
  ], 'http.client.requests{uri="/quotes/{s}",status="503"}'),
  qa('What do you do with …', [['400, 404, 409', 'own exception', 'No repeat.'], ['401', 'new token', 'Once.'], ['429, 503', 'wait', 'Retry-After.'], ['timeout at POST', 'only with a key', 'Perhaps it was done.'], ['reset in the morning', 'shorter lifetime', 'Of the connections.']], 'Limits, placeholders, own exceptions.'),
];

const openapi = [
  sc(`w wiki: price /b || a API: cents /g || f front end /h
      d document from the code /g`, [
    ['On the day it was written both were the same.', '-d, w=wiki: cents:g, w~a'],
    ['Then somebody renames something. In the code.', 'w=wiki: price:b, w/a'],
    ['The front end reads the wiki …', 'w>f'],
    ['… and builds something wrong.', 'f>a!, f:b'],
    ['Let the description come out of the code.', '-w, +d, a>d, d>f, f:g'],
  ]),
  sc(`d %openapi.json;info=Shirts 1.0;paths=/shirts;components=Shirt /v
      o %GET /shirts/{id};operationId=getShirt;200=Shirt;404=Problem /h
      s %Shirt;id=integer;name=string;cents=integer /g`, [
    ['Three blocks. Then you can read any of them.', '-o,s'],
    ['info: who am I.', 'd.info=Shirts 1.0:h'],
    ['paths: what can one do?', 'd.paths=/shirts:h, d>>o'],
    ['components: the shapes, once in one place.', 'd.components=Shirt:h, d>>s'],
    ['The operations point to them.', 'o>s, L0'],
  ], '"$ref": "#/components/schemas/Shirt"'),
  sc(`c your controllers /v || s springdoc /h
      j /v3/api-docs /g || u /swagger-ui.html /g`, [
    ['One dependency.', '-j,u, L0'],
    ['It reads your methods and records.', 'c>s'],
    ['The document, for machines.', 's>>j'],
    ['A page to click through, for people.', 's>>u'],
    ['You have written nothing for it.', '^c'],
  ], 'springdoc-openapi-starter-webmvc-ui'),
  sc(`c %code;cents=int @Min(1);create=201;errors=404 409 /v
      d %document;cents=optional ✗;create=200 ✗;errors=– ✗ /b`, [
    ['The generated text lies. Compare!', 'c>d'],
    ['int cannot be missing. In the document: optional.', 'd.cents=optional ✗:b'],
    ['201 is set in the code. Document: 200.', 'd.create=200 ✗:b'],
    ['The errors it does not know at all.', 'd.errors=– ✗:b'],
    ['So read it once, as if you were the client.', '^d'],
    ['And fill in what is missing.', 'd.cents=required:g, d.create=201:g, d.errors=404 409:g, L0'],
  ], '@Schema(requiredMode = REQUIRED) int cents'),
  sc(`m getShirt() /v
      a summary /g || b 404: unknown id /g || c example /g
      x @Schema on every field /b`, [
    ['Annotate only what the code cannot say.', '-a,b,c,x'],
    ['What is it for?', '+a, a>m'],
    ['Which errors come?', '+b, b>m'],
    ['An example says more than three sentences.', '+c, c>m'],
    ['“name: the name”? Leave it out.', '+x, x>m!, L0'],
  ], '@Operation(summary = "One shirt", operationId = "getShirt")'),
  sc(`a advice: 404 → ProblemDetail /v
      g GET /shirts/{id} /g || p POST /shirts /b || l GET /shirts /b`, [
    ['springdoc reads your error handling too.', 'a>g 404'],
    ['And puts it on EVERY operation.', 'a>p! 404, a>l! 404'],
    ['The list can never be 404.', 'l:b, p:b'],
    ['Switch it off …', 'p,l:v, L0'],
    ['… and name the right ones per operation, with an annotation of your own.', 'g:g, L1'],
  ], 'springdoc.override-with-generic-response=false\n@NotFoundResponse   // = @ApiResponse(responseCode = "404", …)'),
  sc(`u you /v || s Swagger UI /h || a API /g || t bearer token /v`, [
    ['A form for each operation.', '-t, u>s'],
    ['“Try it out” sends a REAL request.', 's>a, a>s 200'],
    ['With login: tell it which kind.', '+t, t>s, s>a, L0'],
    ['Then there is a button for the token.', '^s'],
    ['Behind a proxy the address is often wrong: forwarded headers.', 's>a!, L1'],
    ['And real means real: DELETE deletes.', 'a:b'],
  ], '@SecurityScheme(type = HTTP, scheme = "bearer", name = "jwt")\nserver.forward-headers-strategy=framework'),
  sc(`x attacker /b || d /v3/api-docs /h || a /admin/reset /b || i internal network /g`, [
    ['A map of the whole house.', '-i, x>d'],
    ['Even with the forgotten door.', 'd>a!, a:b'],
    ['Internal API: switch it off in production.', 'd:d, x>d!, L0'],
    ['Or only reachable from inside.', '+i, i>d'],
    ['Hiding does not replace locking up!', 'a:h'],
    ['Public API: publish it, of course. On purpose.', 'd:g'],
  ], 'springdoc.api-docs.enabled=false'),
  sc(`o openapi.yaml in Git /v || n from the build /h || c compare /v
      g new field ✓ /g || r field removed ✗ /b`, [
    ['The greatest use is not the pretty page.', '-g,r'],
    ['The last version lies in Git.', '^o'],
    ['The build makes the current one.', '^n'],
    ['Compare.', 'o>c, n>c'],
    ['Something added: fine.', 'c>>g'],
    ['Something gone: the build turns red. BEFORE the client does.', 'c>>r!, L0'],
  ], 'oasdiff breaking openapi.yaml build/openapi.yaml'),
  sc(`a code /v || b document /g
      c document /g || d code /v
      x quick; one team /v || y several teams at once /g`, [
    ['Which comes first?', '-x,y'],
    ['Code first: the document comes out of it.', 'a>b, b>>x'],
    ['Danger: the API looks like your classes.', 'a:h'],
    ['Contract first: agree, then both build.', 'c>d, c>>y'],
    ['The code for it is generated.', '^d, L0'],
    ['Important is only that ONE of the two is the truth.', '^b,c'],
  ], 'openapi-generator generate -i openapi.yaml -g spring'),
  sc(`o openapi.yaml /g
      t type Shirt (TypeScript) /h || j ShirtClient (Java) /h
      f front end /v || s other service /v`, [
    ['One file, many uses.', '-t,j'],
    ['Types for the front end.', 'o>>t, t>f'],
    ['A client for the other service.', 'o>>j, j>s'],
    ['You rename a field …', 'o=openapi.yaml: cents → price:h, o>t'],
    ['… and their build turns red instead of “undefined” on the screen.', 't:b, f:b, L0'],
  ], 'Property \'cents\' does not exist on type \'Shirt\''),
  sc(`m List<Shirt> all() /v || r reflection /h
      l array /g || s %Shirt;id=integer;name=string;sizes=? /g`, [
    ['How does it do that? Forty lines.', '-l,s'],
    ['Read the return type. With what stands in the angle brackets!', 'm>r, L0'],
    ['List: an array.', 'r>>l'],
    ['Shirt: a record. Go through the components.', 'l>>s'],
    ['A list of an enum? Go in again.', 's.sizes=array of S M L'],
    ['Each type once, afterwards only a reference.', '^s'],
  ], 'm.getGenericReturnType()   // List<Shirt>, not just List'),
  sc(`a generate /v || b complete /h || c put into Git /v || d compare /g`, [
    ['“How do you document an API?” Four words.', '-b,c,d'],
    ['Out of the code.', '^a'],
    ['Errors, examples, required fields by hand.', 'a>>b'],
    ['Versioned like code.', 'b>>c'],
    ['And the build says no to a break.', 'c>>d, L0'],
  ], 'messages instead of HTTP → AsyncAPI'),
  qa('What to look for when …', [['int is optional', 'requiredMode', 'Or Integer thinking.'], ['200 instead of 201', '@ResponseStatus', 'It reads that.'], ['name is “one_1”', 'operationId', 'Give one.'], ['404 everywhere', 'override…=false', 'Name them singly.']], 'Types speak, annotations complete, the build compares.'),
];

const idem = [
  sc(`c phone /v || s server /g || k $account=1000
      n connection /h`, [
    ['“Pay 500.”', 'c>s 500, k=500'],
    ['Booked. The answer gets lost.', 's>n!, n:b'],
    ['The phone only sees: no answer. Was it booked?', 'c:h'],
    ['Again, to be on the safe side.', 'c>s 500, k=0:b'],
    ['Paid twice. And nobody made a mistake!', '^k, L0'],
    ['After a timeout nobody knows. That is the problem.', '^c'],
  ], 'POST /payments {"cents": 50000}'),
  sc(`a PUT stock = 95 /g || b DELETE /7 /g || c POST pay 5 /b
      x $stock=100 || y $exists=yes || z $paid=0`, [
    ['Do it twice. What remains?', ''],
    ['PUT: writes 95. Again 95.', 'a>x, x=95:g'],
    ['Twice: still 95.', 'a>x, x=95:g'],
    ['DELETE: gone. Twice gone is gone.', 'b>y, y=no:g, b>y'],
    ['POST: 5. And 10.', 'c>z, c>z, z=10:b'],
    ['Idempotent: the same state after once or five times.', '^x,y, L0'],
  ], 'stock = 95   ✓        stock = stock - 5   ✗'),
  sc(`c client /v || k k1 /h || s server /g
      t %answers;k1=– /g || p $paid=0`, [
    ['Give the operation a name BEFORE the first attempt.', 'c>k, L0'],
    ['Server: k1? Do not know it. Do the work.', 'k>s, p=500'],
    ['And remember the answer.', 's>t, t.k1=201 paid'],
    ['The answer gets lost. Again, with the SAME key.', 'c>s k1'],
    ['k1? I know it. Here is the answer from before.', 't>s, s>c 201 paid, p=500:g'],
    ['Paid once, asked twice.', '^p'],
  ], 'Idempotency-Key: 5f1c…'),
  sc(`a new /g || b finished /g || c still running /h || d other content /b
      w do it and store /g || x stored answer /g || y 409: wait /h || z 422: misuse /b`, [
    ['A key arrives. Four possibilities.', '-w,x,y,z'],
    ['Never seen: work.', 'a>>w'],
    ['Finished: old answer.', 'b>>x'],
    ['The first one is still working! Not a second time.', 'c>>y'],
    ['Same key, but 700 instead of 500?', 'd>>z, L0'],
    ['For that you also store a fingerprint of the content.', '^d'],
  ], 'Entry old = entries.putIfAbsent(key, new Entry(hash));'),
  sc(`m map in memory /b || r restart /b
      t %table;k1=201 /g || p booking /g
      box x one transaction /v : t p`, [
    ['In the example it is a map.', '-x,t,p'],
    ['Restart: forgotten. Second server: never known.', 'r>m!, m=(empty):b'],
    ['So a table. With a unique index.', '-m,r, +x,t, L0'],
    ['And in ONE transaction with the booking.', '+p, p~t'],
    ['Both or neither. No gap between them.', 'x:g'],
    ['Two at the same time? The index lets only one in.', '^t'],
  ], 'INSERT INTO idempotency_key (account, key) …   -- UNIQUE'),
  sc(`s you /v || t %payment;state=– /g || p payment provider /h
      j nightly check /v`, [
    ['The money is moved by somebody else. Your transaction does not reach there.', '-j'],
    ['First write down: I am about to.', 's>t, t.state=PENDING:h'],
    ['Pass the key on. They can do that too.', 's>p k1'],
    ['Answer: finished.', 'p>s, t.state=PAID'],
    ['No answer? Stays PENDING.', 't.state=PENDING:b, s:b'],
    ['Later somebody asks: “what became of k1?”', '+j, j>p k1?, p>t, t.state=PAID, L0'],
  ], 'PENDING → PAID | FAILED'),
  sc(`a 201 /g || b 422 /g || c 503 /b
      t %stored;k1=;k2= /v || z gone after 24 h /h`, [
    ['Which answers do you keep?', '-z'],
    ['Success: yes.', 'a>t, t.k1=201'],
    ['Permanent error: yes, it will be the same again.', 'b>t, t.k2=422'],
    ['Temporary: no! Otherwise it stays broken for ever.', 'c>t!'],
    ['Delete after a day or so.', 't>>z'],
    ['And the key belongs to the account: others may have the same one.', '^t, L0'],
  ], 'k2 → 503   … again → 201'),
  sc(`c client /v || e "v1" /h || s server /g
      d %product;price=20;etag="v1" /g`, [
    ['The other half: a name for a state.', 's>c data + "v1", c>e'],
    ['Next time: “I have v1”.', 'e>s, L0'],
    ['Still the same? 304, without content.', 's>c 304, c:g'],
    ['The price changes: new name.', 'd.price=25:h, d.etag="v2":h'],
    ['“I have v1.” Old! Here is the new one.', 'e>s, s>c data + "v2", e="v2"'],
    ['The browser does this by itself.', '^c'],
  ], 'If-None-Match: "v1"'),
  sc(`f ShallowEtagHeaderFilter /h || d database /v || j JSON /v || n network /g
      v version column /g`, [
    ['One filter, and everything has an ETag. Great?', '-v'],
    ['The query still runs. The JSON is still built.', 'd>j, j>f'],
    ['Only then: “ah, the same”. Only the network is saved.', 'f>n!, n:g, d,j:b'],
    ['Better: compare the version FIRST.', '+v, f:d, v>n, L0'],
    ['Nothing loaded, nothing built.', 'd,j:d'],
  ], 'if (request.checkNotModified(etag)) return null;'),
  sc(`a Asha: "v1" /v || r Ravi: "v1" /h
      d %document;text=old;etag="v1" /g`, [
    ['Both have read v1.', 'd>a, d>r'],
    ['Asha saves: “only if it is still v1”.', 'a>d If-Match "v1"'],
    ['Fits. Now it is v2.', 'd.text=Asha’s, d.etag="v2", a:g'],
    ['Ravi: also “only if v1”.', 'r>d! If-Match "v1"'],
    ['412: somebody was faster. Asha’s text is saved.', 'd>r! 412, r:b'],
    ['Ravi loads anew and decides.', 'd>r "v2", r=Ravi: "v2":g'],
  ], 'If-Match: "v1"   →   412 Precondition Failed'),
  sc(`a request A /v || b request B /h
      c comparison in Java /b || d %row;version=1 /g`, [
    ['First compare, then write. A gap in between!', 'L0'],
    ['A compares: 1. Fits.', 'a>c, c>a ✓'],
    ['B compares: 1. Fits as well!', 'b>c, c>b ✓'],
    ['Both write. One is lost.', 'a>d, b>d!, d:b'],
    ['Let the database compare AND write in one step.', '-c, d:g, a>d, d.version=2, L1'],
    ['B: 0 rows changed. So 412.', 'b>d!, d>b! 0 rows'],
  ], 'if (!ifMatch.equals(doc.etag())) return 412;  … save\nupdate doc set …, version = 2 where id = 7 and version = 1'),
  sc(`a "v1" strong /g || b W/"v1" weak /h
      n nginx: gzip /v
      x If-None-Match /g || y If-Match /b`, [
    ['Strong: exactly the same bytes.', '^a'],
    ['Weak: the same meaning.', '^b'],
    ['nginx compresses, and strong becomes weak.', 'a>n, n>b'],
    ['For reading that is enough.', 'b>x'],
    ['For writing: weak does not count. Always 412!', 'b>y!, y:b, L0!'],
    ['And the quotation marks are part of it.', '^a'],
  ], 'If-Match: W/"v1"   → 412, always'),
  sc(`b button: Pay /h || t second tab /h || r reload /h
      s server + key /g`, [
    ['Disable the button after the click. Finished?', 'b:d'],
    ['Reload: it is back.', 'r>s'],
    ['A second tab.', 't>s'],
    ['The network repeats by itself.', '^s'],
    ['Only the server can decide. By the key.', 's:g, L0'],
    ['Create the key when OPENING the page, not when clicking.', '^b'],
  ], 'const key = crypto.randomUUID();   // once per purchase'),
  sc(`k key /v || u unique index /h || t one transaction /h || a stored answer /g`, [
    ['“How do you prevent paying twice?” Four pieces.', '-u,t,a'],
    ['The client names the operation.', '^k'],
    ['The database lets only one through.', 'k>>u, L0'],
    ['Booking and key together.', 'u>>t'],
    ['And the repeat gets the old answer.', 't>>a'],
    ['“Exactly once” does not exist. At least once + key does.', '^k,a'],
  ], 'UNIQUE (account_id, idempotency_key)'),
  qa('What does the number say?', [['304', 'you have it', 'If-None-Match.'], ['409', 'still running', 'Or state does not fit.'], ['412', 'your version is old', 'If-Match.'], ['428', 'If-Match is missing', 'Demand it.']], 'POST + key · GET + If-None-Match · PUT + If-Match.'),
];

export default {
  'pagination-sorting': lesson([Qn, 'Pageable', 'Trust nobody', 'A total order', 'Page or Slice', 'The response', 'OFFSET is work', 'Moving rows', 'Keyset', 'The cursor', 'In Spring Data', 'Fetch join', 'Which one?', IV, R], paging),
  'api-versioning': lesson([Qn, 'Avoid it first', 'In the mapping', 'The plus', 'Configuration', 'Comparing', 'Unknown versions', 'Four places', 'Path segment', 'Deprecation', 'On the client', 'Inside', IV, R], versioning),
  'filters-interceptors': lesson([Qn, 'The order', 'Filter', 'Interceptor', 'postHandle', 'If B says no', 'Argument resolver', 'Body advice', 'AOP', 'Errors outside', 'The body is gone', 'Order and double', IV, R], filtersi),
  'cors-multipart-async': lesson([Qn, 'What CORS is', 'Preflight', 'Configure', 'Upload', 'Trust no file', 'Download', 'Why async', 'Callable, Deferred', 'SSE', 'SSE in operation', 'Large export', IV, R], cors),
  'http-clients': lesson([Qn, 'Four clients', 'The fluent API', 'Build once', 'Timeouts', 'Build URLs', 'Error responses', 'HTTP interface', 'Retry?', 'Protect yourself', 'Connections', 'Testing', 'An adapter', IV, R], clients),
  'openapi-springdoc': lesson([Qn, 'The document', 'springdoc', 'What is wrong', 'Annotations', 'Errors', 'Swagger UI', 'In production', 'Diff in the build', 'Who comes first?', 'Generated clients', 'How it works', IV, R], openapi),
  'idempotency-etags': lesson([Qn, 'Idempotent', 'The key', 'Four cases', 'One transaction', 'Foreign effects', 'Details', 'ETag', 'What does 304 save?', 'If-Match', 'The gap', 'Strong and weak', 'Front end', IV, R], idem),
};
