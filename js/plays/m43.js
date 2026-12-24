import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'The rules', IV = 'In the interview';

const repos = [
  sc(`i interface Products /v || c class ProductsImpl? /b || d database /g
      a %Product;id=1;name=Pen /g`, [
    ['One line: an interface.', '-c,a, L0'],
    ['Where is the class for it? Nowhere.', '+c, i>c!'],
    ['And yet you call findById …', '-c, i>d select'],
    ['… and get an answer.', 'd>>a, a>i'],
    ['Somebody is standing there. Who?', '^i'],
  ], 'interface Products extends JpaRepository<Product, Long> { }'),
  sc(`y your service /v || p JDK proxy /h || s SimpleJpaRepository /g || e EntityManager /v || d database /g
      t @Transactional /h`, [
    ['At the start Spring finds the interface …', '-p,s,e,d,t'],
    ['… and builds a proxy for it, in memory.', '+p, ^p'],
    ['Call: the proxy passes it on to ONE finished class.', 'y>p findById, p>>s'],
    ['Round it, a transaction.', '+t, t~s'],
    ['That one uses JPA. Nothing more.', 's>>e, e>>d'],
    ['For findByName there is no class: the query is built from the name.', '^p, L0'],
  ], 'products.getClass()   // jdk.proxy2.$Proxy…'),
  sc(`a Repository: empty /v
      b CrudRepository: save findById delete /v
      c ListCrudRepository: List instead of Iterable /h
      d JpaRepository: flush batch /g`, [
    ['Four storeys.', '-b,c,d'],
    ['At the top only a mark.', '^a'],
    ['The basics.', 'a>>b'],
    ['The same, but with a proper List.', 'b>>c'],
    ['And what only JPA can do.', 'c>>d'],
    ['Take the smallest that suffices. Methods that are not there nobody calls.', '^a,b,c,d'],
  ]),
  sc(`s save(product) /v || q new? /h
      p persist: INSERT /g || m merge: SELECT then UPDATE /h
      c managed copy /g`, [
    ['save has only one question.', '-c, s>q'],
    ['No id yet: new.', 'q>p, p:g, m:d'],
    ['INSERT.', '^p, L0'],
    ['With an id: known.', 'p:d, m:h, q>m'],
    ['Load first, copy everything over, then UPDATE.', 'm>>c'],
    ['Go on with the RETURNED object. Yours is not watched!', '^c, L1'],
  ], 'insert into product …\nProduct managed = repo.save(detached);'),
  sc(`n Country "IN" /v || s save /h || x SELECT /b || y INSERT /g
      p %Persistable;isNew=? /g`, [
    ['The key comes from you, not from the database.', '-p,x,y, ^n'],
    ['So there is an id. Not new, thinks save.', 'n>s'],
    ['First look, whether it exists.', 's>>x!'],
    ['Then insert after all. Two trips each time.', 'x>>y'],
    ['Tell it yourself whether it is new.', '+p, p.isNew=true:g, x:d, L0'],
    ['Only one.', 's>y'],
  ], 'class Country implements Persistable<String> { public boolean isNew() { … } }'),
  sc(`t transaction /v || o %Product;cents=200 /g || f photo: 200 /d || d %row;cents=200 /g`, [
    ['Load inside a transaction.', 'd>o, o>f snapshot'],
    ['Change a field. No save.', 'o.cents=250:h'],
    ['End: Hibernate compares with the photo.', 'o>f 250 ≠ 200, f:h'],
    ['Different! UPDATE by itself.', 'o>d UPDATE, d.cents=250, L0'],
    ['save would be superfluous here.', 't:g'],
    ['Without a transaction: nothing at all happens.', 't:d, o>d!'],
  ], '@Transactional void raise(long id) { repo.findById(id).orElseThrow().setCents(250); }'),
  sc(`q limit 2 /g || c select count(*) /h
      p %Page;content=2 rows;total=5;pages=3 /h || s %Slice;content=2 rows;hasNext=true /g`, [
    ['Page: content plus total.', '-s, q>p'],
    ['For the total a second query.', 'c>p, p.total=5:h, L0'],
    ['It leaves it out if it can work it out: last page not full.', 'c:d'],
    ['Slice: only “is there more?”', '+s, q>s, s.hasNext=true'],
    ['On large tables the cheaper one.', 's:g'],
  ], 'select count(p.id) from product p'),
  sc(`r nothing there /h
      a Optional: empty /g || b Product: null /b || c List: [ ] /g || d getReferenceById: stand-in /h
      e exception LATER /b`, [
    ['What comes back if nothing is there?', '-e'],
    ['Optional: you have to think about it.', 'r>a'],
    ['The bare type: null. NullPointerException, somewhere.', 'r>b!'],
    ['List: empty, never null.', 'r>c'],
    ['getReference asks nobody and gives a stand-in …', 'r>d'],
    ['… which only complains when you use it.', 'd>>e!, L0'],
    ['Two found where one was expected? Exception.', '^a'],
  ], 'EntityNotFoundException'),
  sc(`r Countries /v
      s CountrySearch /h || i CountrySearchImpl /g
      j JdbcClient /v || d database /g`, [
    ['Something that no name can express.', '-s,i,j,d'],
    ['An interface with the method …', '+s'],
    ['… and a class called the same plus Impl.', 's>>i, L0'],
    ['Attach it.', 'r~s, L1'],
    ['Inside you may do anything.', 'i>>j, j>>d'],
    ['From outside it looks like ONE repository.', '^r'],
  ], 'class CountrySearchImpl implements CountrySearch\ninterface Countries extends JpaRepository<…>, CountrySearch'),
  sc(`j JpaRepository /b
      a deleteAll() /b || b findById /g || c save /g
      i invoices /g`, [
    ['Every JpaRepository can empty the table.', 'j~a, j~b, j~c'],
    ['For invoices: an accident that is waiting.', 'a>i!, i:b'],
    ['Inherit only from the empty Repository …', '-a, j=Repository:g, i:g, L0'],
    ['… and write down exactly what is allowed.', 'b>i, c>i'],
    ['What does not exist nobody calls by mistake.', '^b,c'],
  ], 'interface Invoices extends Repository<Invoice, Long> { … }'),
  sc(`c controller /v || a save order /g || b save items /b || d database /g
      t one transaction /g`, [
    ['Two saves in the controller. Each its own transaction!', '-t, c>a, a>d commit'],
    ['The second one fails.', 'c>b, b>d!'],
    ['An order without items. For ever.', 'd:b, L0!'],
    ['Round both: the service.', '+t, t>a, t>b, d:g'],
    ['Now: both or neither.', 'b>d!, a:d, L1'],
  ], 'repo.save(order);  itemRepo.save(items);\n@Transactional void place(…) { … }     // in the service'),
  sc(`l saveAll(1000) /v
      a INSERT 1 /h || b INSERT 2 /h || c INSERT … /h || e INSERT 1000 /h
      p packets of 50 /g || d database /g
      n $trips=0`, [
    ['saveAll sounds like one go.', '-p'],
    ['It is a loop.', 'l>a, l>b, l>c, l>e, n=1000:b'],
    ['Switch on packets.', '+p, L0'],
    ['Twenty trips.', 'p>d, a,b,c,e:d, n=20:g'],
    ['With IDENTITY keys it does nothing! Each number has to be asked for.', 'n=1000:b, L1!'],
    ['So sequences. Really many: JdbcClient or COPY.', 'n=20:g'],
  ], 'spring.jpa.properties.hibernate.jdbc.batch_size=50\n@GeneratedValue(strategy = IDENTITY)'),
  qa('How does Spring Data do it?', [['finds', 'scan', 'All Repository interfaces.'], ['builds', 'JDK proxy', 'In memory.'], ['works', 'SimpleJpaRepository', 'One for all.'], ['errors', 'DataAccessException', 'The same for every database.']], 'And queries come from the name, from @Query or from a fragment.'),
  qa('What does save do?', [['new', 'INSERT', 'persist.'], ['detached', 'SELECT + UPDATE', 'merge.'], ['managed', 'nothing', 'Happens at commit anyway.'], ['own key', 'SELECT first', 'Persistable.']], 'Transactions belong on the service.'),
];

const queries = [
  sc(`a findBy /v || b Customer /g || c IgnoreCase /g || d And /v || e Cents /h || f GreaterThan /h || g OrderBy… /v
      s select … /g`, [
    ['A method name as a query.', '-s'],
    ['Search …', '^a'],
    ['… customer, never mind capitals …', '^b,c'],
    ['… and …', '^d'],
    ['… more than so many cents …', '^e,f'],
    ['… sorted.', '^g'],
    ['Out of it SQL is made. At the start.', 'd>>s, L0'],
  ], 'where upper(customer) = upper(?) and cents > ? order by cents desc'),
  sc(`w findTop3 /v || i WithAuthor /d || b By /h || c Author_Name /g || o OrderByTitle /v
      e Titel: unknown /b`, [
    ['Four pieces.', '-e'],
    ['What: find, count, exists, delete. And how many.', '^w'],
    ['Anything else up to By is ignored. Only for readers.', '^i'],
    ['By: from here on it counts.', '^b'],
    ['Conditions, also through a relationship.', '^c'],
    ['Order.', '^o'],
    ['A typing error? The application does not even start. Good!', 'c>>e!, L0'],
  ], 'No property \'titel\' found for type \'Book\''),
  sc(`f form: name empty /v || q findByName(null) /h
      x where name is null /b || y 0 hits /b || z all hits? /d
      l findByIdIn([ ]) /v || m 0 hits /g`, [
    ['An empty form field: null.', '-x,y,l,m, f>q'],
    ['You expect: then everything.', 'q>z!'],
    ['It becomes: where name IS NULL.', 'q>>x!'],
    ['Nothing found. The user wonders.', 'x>>y'],
    ['An empty list: no hits. That is right.', '+l, l>>m'],
    ['Optional filters: Specification.', 'q:d, L0'],
  ], 'Specification.allOf(nameLike(name), cityIs(city))'),
  sc(`a findByStateInAndCreatedAtBetweenAndCustomerCountryAnd… /b
      c caller 1 /v || d caller 2 /v
      b dueForReminder(…) /g || q @Query /h`, [
    ['A name as long as the line.', '-b,q, c>a, d>a'],
    ['A further condition: rename it everywhere.', 'a:h, c,d:b'],
    ['Say what is MEANT, not how it is searched.', '-a, +b, c>b, d>b, c,d:v'],
    ['The how stands in @Query.', '+q, b~q, L0'],
    ['Up to about two conditions the name is fine.', '^b'],
  ], '@Query("select o from Order o where …") List<Order> dueForReminder(…)'),
  sc(`j Order  o.customer /v || h Hibernate /h || s orders  customer_name /g
      p :names /g`, [
    ['In @Query stand classes and fields.', '-s, ^j'],
    ['Not tables.', 'j>h'],
    ['Hibernate translates.', 'h>>s, L0'],
    ['Values only as parameters. Never glue!', 'p>h, L1'],
    ['Checked at the start, not at the customer’s.', '^h'],
  ], 'select o from Order o where o.customer in :names\nList<Order> byNames(@Param("names") Collection<String> names)'),
  sc(`j JPQL /v || n native SQL /h
      a CTE /g || b JSON /g || c skip locked /g || d full text /g
      x bound to one database /b || y nobody checks at the start /b`, [
    ['Sometimes your database can do more than JPQL.', '-x,y, j>a!, j>b!'],
    ['Then write real SQL.', 'n>a, n>b, n>c, n>d, L0'],
    ['The price: only this database.', '+x'],
    ['And a typing error shows up only when it runs.', '+y'],
    ['So one test for each, against the real database.', 'x,y:h'],
  ], '@NativeQuery("select … for update skip locked")'),
  sc(`a load 1000 /h || b change 1000 /h || c 1000 UPDATEs /b
      m @Modifying /g || d database /v
      n $statements=0`, [
    ['Close all open orders.', '-m, n=0'],
    ['Load, change, write back. 1,001 statements.', 'a>b, b>c, c>d, n=1001:b'],
    ['Or say it in one sentence.', 'a,b,c:d, +m, m>d, n=1:g, L0'],
    ['Back comes the number of rows.', 'd>m 1000'],
    ['Without @Modifying: exception.', '^m'],
    ['Listeners, version, auditing: all passed by!', 'm:h'],
  ], '@Modifying @Query("update Order o set o.state = \'CLOSED\' where o.state = :from") int close(…)'),
  sc(`p %notebook: order 1;state=OPEN /h || d %row 1;state=OPEN /g
      u bulk update /v || y you /v`, [
    ['Order 1 is loaded. It stands in the notebook.', 'd>p, ^p'],
    ['Then the bulk update, straight into the database.', 'u>d, d.state=CLOSED'],
    ['The notebook does not learn of it.', 'p.state=OPEN:b'],
    ['Read again: “I already have 1.” OPEN!', 'p>y! OPEN, L0!'],
    ['Empty the notebook after it.', 'p.state=–, L1'],
    ['Now fresh.', 'd>p, p.state=CLOSED, p>y CLOSED'],
  ], 'findById(1) → OPEN\n@Modifying(clearAutomatically = true, flushAutomatically = true)'),
  sc(`d %Book;title=Java;cents=999;text=4000 characters … /v
      e whole entity /b || r record TitleRow /g || l list /g`, [
    ['The list shows title and price.', '-r, d>e'],
    ['And 4,000 characters of text come along. Fifty times.', 'd.text=4000 characters …:b, e:b'],
    ['Only two columns.', '+r, d.text=stays there:g, e:d, d>r, L0'],
    ['A record or an interface with getters.', 'r>l'],
    ['Not watched, no photo. Quick.', '^r'],
  ], 'List<TitleRow> findByCentsLessThan(int max)     // select title, cents'),
  sc(`o open: @Value("#{target…}") /b || e whole entity /b
      c closed + default method /g || t two columns /g
      g <T> List<T> find(…, Class<T> type) /h`, [
    ['An open projection may calculate.', '-e,c,t,g, L0'],
    ['But Spring does not know what it needs. So it loads everything.', 'o>>e!'],
    ['A default method can do it too …', '+c, L1'],
    ['… and only two columns are loaded.', 'c>>t'],
    ['And dynamic: the caller says which shape.', '+g, L2'],
  ], '@Value("#{target.title + \' \' + target.cents}") String label();\ndefault String label() { return getTitle() + " " + getCents(); }\nrepo.findByAuthor("Rao", TitleRow.class)'),
  sc(`b 200 books /v
      a author 1 /b || c author 2 /b || d … /b || e author 200 /b
      n $queries=0 || j @EntityGraph /g`, [
    ['One query for the list.', '-j, n=1'],
    ['Then getName(). One more for each book.', 'b>a, b>c, b>d, b>e, n=201:b'],
    ['With you: two books, nobody notices.', '^n'],
    ['Say beforehand that you need the authors.', '+j, L0'],
    ['One query with a join.', 'j>b, a,c,d,e:g, n=1:g'],
  ], '@EntityGraph(attributePaths = "author") List<Book> findAll();'),
  sc(`v value: Rao\'; drop … /h || p parameter ? /g
      c ?sort=password /b || o order by … /b || g gate: title price /g`, [
    ['Values are bound: harmless.', '-c,o,g, v>p, p:g'],
    ['But a COLUMN NAME cannot be bound.', '+c, c>>o!'],
    ['Whoever sorts by password learns something about it.', 'o:b, L0!'],
    ['A list of what is allowed.', '+g, c>g!, c:d'],
    ['The rest: 400.', 'g>o, o:g, L1'],
  ], 'Sort.by(request.getParameter("sort"))\nif (!Set.of("title", "price").contains(field)) throw …'),
  sc(`a derived name /g || b JPQL /g || c native /h || d Specification /v || e projection /g
      v 1 or 2 fixed || w fixed; larger || x only this DB || y optional filters || z only a few columns`, [
    ['Which when?', '-v,w,x,y,z'],
    ['Small and fixed.', 'a>>v'], ['Larger, with joins.', 'b>>w'], ['When the database can do more.', 'c>>x'], ['Filters that may be missing.', 'd>>y'], ['For lists always as well.', 'e>>z, L0'],
  ], 'stats.getPrepareStatementCount()   // count in a test'),
  qa('What to remember.', [['up to 2 conditions', 'name', 'Reads like a sentence.'], ['mass change', '@Modifying', 'And empty the notebook.'], ['list', 'projection', 'Few columns.'], ['201 queries', '@EntityGraph', 'Say it beforehand.'], ['sorting from outside', 'a gate', 'Only certain names.']], 'Switch on the SQL log and look.'),
];

const specs = [
  sc(`a city /v || b rent /v || c rooms /v || d garden /v || e pets /v
      n $methods=1 || s puzzle pieces /g`, [
    ['Five fields. Each may stay empty.', '-s'],
    ['With one field: 2 methods.', '^a, n=2'],
    ['Two: 4.', '^b, n=4'],
    ['Three, four …', '^c,d, n=16:h'],
    ['Five: 32 methods. And tomorrow there is a sixth.', '^e, n=32:b'],
    ['Better: pieces that you put together.', '+s, n=5:g'],
  ]),
  sc(`s Specification /v
      r root: Flat /h || q query /d || c cb /h
      p rent ≤ 1000 /g`, [
    ['A Specification is a function.', '-p, ^s'],
    ['It gets the entity …', 'r>s'],
    ['… and a tool for building conditions.', 'c>s'],
    ['Out comes a piece of WHERE.', 's>>p, L0'],
    ['No query yet! Only a piece.', '^p'],
  ], '(root, query, cb) -> cb.lessThanOrEqualTo(root.get("rent"), max)'),
  sc(`a city = Pune /g || b rent ≤ 1000 /g || c rooms: null /d || d garden: yes /g
      w where … /h`, [
    ['Three filled in, one empty.', '-w'],
    ['Each method makes a piece.', '^a,b,d'],
    ['Empty: null. It simply drops out.', 'c:b, c:d, L0'],
    ['All together.', 'a>>w, b>w, d>w, w=where city and rent and garden:g, L1'],
    ['Form completely empty: no WHERE, everything. So always with paging!', 'w=(no where):b'],
  ], 'static Specification<Flat> minRooms(Integer n) { return n == null ? null : … }\nrepo.findAll(Specification.allOf(city(c), maxRent(r), minRooms(n), garden(g)), pageable)'),
  sc(`a rent ≤ 750 /v || b garden /v || c city = Goa /h
      o cheapOrGreen /g || n not /b || r result /g`, [
    ['Building blocks.', '-o,n,r'],
    ['Two together with or.', 'a>>o, b>o, L0'],
    ['Turn one round.', 'c>>n'],
    ['Combine.', 'o>>r, n>r, L1'],
    ['The brackets are right by themselves.', '^r, L2'],
  ], 'var cheapOrGreen = maxRent(750).or(garden(true));\ncheapOrGreen.and(Specification.not(city("Goa")))\nwhere (rent <= ? or garden) and not city = ?'),
  sc(`h flat|tag /d
      a 1|balcony /g
      b 1|balcony view /g
      c 2|garden
      j join: 1 and 1 /b || e exists: 1 /g`, [
    ['Which flats have a balcony?', '-j,e'],
    ['A join makes a row for each tag that fits.', '^a,b'],
    ['Flat 1 twice.', 'a>>j!'],
    ['The page suddenly shows 19 instead of 20.', 'j:b'],
    ['exists only asks: is there one?', 'j:d, a>>e, L0'],
  ], 'cb.exists(subquery)     // or query.distinct(true)'),
  sc(`s "rent" /b || r field: price /h || p production: error /b
      m Flat_.rent /g || c compiler /g`, [
    ['A field name as text.', '-m,c, ^s'],
    ['Somebody renames the field.', 'r=field renamed'],
    ['Everything compiles. The search breaks in production.', 's>p!, L0!'],
    ['A generated class with all the names.', '+m, s,p:d, L1'],
    ['Now the compiler complains.', '+c, m>c'],
  ], 'root.get("rent")\nroot.get(Flat_.rent)'),
  sc(`s Specification /g || q Querydsl /h || e Query by Example /v
      a comes with it || b reads nicer; extra tool || c only “equal” and “like”`, [
    ['Are there others?', '-a,b,c'],
    ['The one that is already there.', 's>>a'],
    ['Reads almost like SQL. But one more tool in the build.', 'q>>b, L0'],
    ['An example object: find similar ones.', 'e>>c, L1'],
    ['“Less than” is impossible there.', 'c:b'],
  ], 'flat.city.eq("Pune").and(flat.rent.loe(1000))\nExample.of(new Flat("Pune"))'),
  sc(`f %Contract;created=–;createdBy=–;changed=–;changedBy=– /v
      s save /h || l listener /g`, [
    ['Who? When? First time? Last time?', '^f'],
    ['Set by hand: forgotten in one out of ten places.', 'f.changedBy=(forgotten):b'],
    ['Let it happen automatically.', 's>l, L0'],
    ['First saving: all four.', 'l>f, f.created=3 Mar, f.createdBy=asha, f.changed=3 Mar, f.changedBy=asha'],
    ['Later only the last two.', 's>l, l>f, f.changed=9 Apr:h, f.changedBy=ben:h'],
    ['Do not forget to switch it on!', 'L1'],
  ], '@CreatedDate @CreatedBy @LastModifiedDate @LastModifiedBy\n@EnableJpaAuditing   +   @EntityListeners(AuditingEntityListener.class)'),
  sc(`l listener /v || a AuditorAware /h || s SecurityContext /g || r %result;by=? /g
      j nightly job /v`, [
    ['The time is easy. But WHO?', '-j, L0'],
    ['It asks a bean of yours.', 'l>a who?'],
    ['That one looks at who is logged in.', 'a>s, s>a asha'],
    ['Enter.', 'a>r, r.by=asha'],
    ['At night nobody is logged in.', '+j, j>a, r.by=system:h'],
    ['Do not save the whole user: only the name or number.', '^r'],
  ], 'Optional<String> getCurrentAuditor()'),
  sc(`l JPA listener /g
      a save() /g || b @Modifying /b || c JDBC /b || d script /b
      r %row;changedBy=asha /h`, [
    ['The listener lives in JPA.', 'a>l, l>r'],
    ['A bulk update passes it by.', 'b>r!'],
    ['JDBC as well.', 'c>r!'],
    ['And the script of the administrator.', 'd>r!'],
    ['Then the row says: asha. It was not her.', 'r.changedBy=asha ???:b'],
    ['Set the columns along in the update.', 'r.changedBy=script:g, L0'],
  ], 'update Contract c set c.state = :s, c.changedBy = :who, c.changed = :now'),
  sc(`f %fields;first=asha 3 Mar;last=ben 9 Apr /h
      a 3 Mar: 100 /g || b 12 Mar: 120 /g || c 9 Apr: 90 /g
      q What did it cost on 20 March? /v`, [
    ['Four fields know the first and the last.', '-a,b,c'],
    ['And in between? Gone.', 'q>f!, f:b'],
    ['A history writes a row for EVERY change.', '+a,b,c, L0'],
    ['20 March: the last one before it.', 'q>b, ^b'],
    ['120.', 'b>q 120, f:d'],
    ['Costs space. Only where it is asked for.', '^a,b,c'],
  ], '@Audited      // Hibernate Envers'),
  sc(`a Asha: duration 24 /v || b Ben: customer Rao /h
      r %contract;duration=12;customer=Old;version=1 /g`, [
    ['Both open the same one.', 'r>a, r>b'],
    ['Asha saves.', 'a>r, r.duration=24, r.version=2'],
    ['Ben saves his OLDER copy. All fields!', 'b>r!, r.customer=Rao, r.duration=12:b'],
    ['Asha’s change is gone. Auditing shows: “ben”. That does not help.', '^r'],
    ['@Version: Ben brings 1, there is 2.', 'r.duration=24, r.customer=Old, b>r! 1 ≠ 2, L0'],
    ['Exception instead of loss.', 'b:b'],
  ], 'update … where id = 7 and version = 1   → 0 rows'),
  sc(`a allOf /g || b Pageable /g || c projection /v || d index /h || e test: empty form /g`, [
    ['“How do you build a search with optional filters?”', '-b,c,d,e'],
    ['Pieces, combined.', '^a'], ['With an upper limit.', 'a>>b'], ['Only the columns shown.', 'b>>c'], ['An index for the usual combination.', 'c>>d'], ['And test the empty form.', 'd>>e, L0'],
  ], 'repo.findAll(FlatSpecs.of(filter), PageRequest.of(page, Math.min(size, 100), sort))'),
  qa('Which tool?', [['optional filters', 'allOf', 'null drops out.'], ['filter on a list', 'exists', 'No duplicates.'], ['who and when', 'auditing', 'First and last.'], ['what was it before?', 'history', 'Every change.'], ['two at once', '@Version', 'Prevents it.']], 'A Specification is only a piece of WHERE.'),
];

const txdeep = [
  sc(`p placeOrder /v || a audit.log /h || d %database;order=– /g
      c commit /g`, [
    ['Store an order, then write a log entry.', '-c, p>d, d.order=7'],
    ['The log fails.', 'p>a, a:b'],
    ['placeOrder catches it. Never mind the log!', 'a>p!, p:g'],
    ['Commit.', '+c, p>c'],
    ['And everything is gone. Even the order!', 'c:b, d.order=– :b, L0!'],
    ['Caught, and still. Why?', '^p,a'],
  ], 'UnexpectedRollbackException: … marked as rollback-only'),
  sc(`u caller /v || p proxy /h || t transaction manager /v || m your method /g || d connection /g`, [
    ['Three steps around your method.', '-t,d'],
    ['The proxy fetches a connection. BEGIN.', '+t,d, u>p, p>t, t>d BEGIN'],
    ['It lies in the thread. Everybody on this thread finds it.', '^d, L0'],
    ['Your method.', 'p>m, m>d SQL'],
    ['Came back normally: COMMIT.', 'm>p, p>t, t>d COMMIT, d:g'],
    ['Exception: ROLLBACK.', 'm>p!, t>d! ROLLBACK, d:b'],
  ], 'TransactionSynchronizationManager.isActualTransactionActive()'),
  sc(`o outer /v || i inner /h
      t %transaction;mark=ok /g`, [
    ['REQUIRED, the default.', 'o>t BEGIN'],
    ['The inner one asks: is there one already? Then I join in.', 'o>i, i>t'],
    ['The inner one fails. It must not end it, only put a mark.', 'i>t!, t.mark=rollback-only:b'],
    ['The outer one catches the exception and wants to commit.', 'i>o!, o>t COMMIT?'],
    ['The mark says no. That was it with the order!', 't:b, L0!'],
    ['One boat: it floats or sinks with everybody.', '^t'],
  ], 'UnexpectedRollbackException'),
  sc(`o order /v || a audit REQUIRES_NEW /h
      c connection 1 /v || e connection 2 /g`, [
    ['The log is to survive, whatever happens.', '-e, o~c'],
    ['REQUIRES_NEW: park the outer one, take a second connection.', 'c:d, +e, a~e, L0'],
    ['Its own commit.', 'a>e COMMIT, e:g'],
    ['Then the order fails.', 'c:v, o>c! ROLLBACK, c:b'],
    ['The entry stays.', '^e'],
    ['Price: two connections per request. Pool of 10, ten at once: all waiting!', 'e:b'],
  ], '@Transactional(propagation = REQUIRES_NEW)'),
  sc(`o outer /v || s savepoint /h || i inner /b
      t %transaction;outer=–;inner=– /g`, [
    ['One transaction, with a bookmark.', 'o>t, t.outer=✓'],
    ['Set a bookmark.', 'o>s, L0'],
    ['The inner part writes, and fails.', 's>i, i>t, t.inner=✓:h'],
    ['Back to the bookmark. Only that is gone.', 'i>s!, t.inner=– :b, L1'],
    ['Go on, commit.', 'o>t COMMIT, t:g'],
    ['JPA cannot do it: its notebook cannot go back. Only with JDBC.', 's:b'],
  ], 'savepoint sp1;\nrollback to sp1;'),
  sc(`h |there is one|there is none /d
      a SUPPORTS|join in|without /v
      b NOT_SUPPORTED|park it|without /v
      c MANDATORY|join in|exception /h
      d NEVER|exception|without /b`, [
    ['The other four, rarely needed.', ''],
    ['If there is one, fine.', 'a1:g, a2:h'],
    ['Please without one: long reports.', 'b1:h, b2:g'],
    ['Never without one: for helpers.', 'c1:g, c2:b'],
    ['Never with one.', 'd1:b, d2:g'],
    ['In practice: REQUIRED and now and then REQUIRES_NEW.', '^a,b,c,d'],
  ]),
  sc(`a RuntimeException /g || b Error /g || c OutOfStock (checked) /b
      r ROLLBACK /g || k COMMIT /b`, [
    ['Which exceptions roll back?', '-r,k'],
    ['The unchecked ones.', 'a>>r'],
    ['Errors.', 'b>r'],
    ['A checked one? COMMIT!', 'c>>k!'],
    ['Half the work remains.', 'k:b, L0!'],
    ['Say it: rollbackFor. Or use only unchecked ones.', 'c:g, k:d, c>r, L1'],
  ], 'void order() throws OutOfStock\n@Transactional(rollbackFor = Exception.class)'),
  sc(`m method /v || r Result: refused /h || s setRollbackOnly /b || t transaction /g
      x TransactionTemplate /g`, [
    ['No exception, but still “no”.', '-s,x, m>t'],
    ['The payment says: refused.', 'r>m'],
    ['Then nobody would notice. COMMIT.', 't:b'],
    ['Say it yourself.', '+s, m>s, s>t!, t:d, L0'],
    ['Or draw the borders yourself, in a lambda.', '+x, L1'],
    ['Good if only three of thirty lines need one.', '^x'],
  ], 'TransactionAspectSupport.currentTransactionStatus().setRollbackOnly();\ntemplate.execute(status -> { …; return result; });'),
  sc(`h |dirty|changed|new rows /d
      a READ_COMMITTED|no|possible|possible /v
      b REPEATABLE_READ|no|no|depends /h
      c SERIALIZABLE|no|no|no /g`, [
    ['What do you see of the others meanwhile?', ''],
    ['The usual one: only what is committed.', 'a1:g, a2:h, a3:h'],
    ['Read twice: the same both times.', 'b1:g, b2:g, b3:h'],
    ['As if you were alone. In exchange aborts: be ready to repeat.', 'c1:g, c2:g, c3:g'],
    ['DEFAULT: whatever the database has set.', 'L0'],
  ], '@Transactional(isolation = Isolation.REPEATABLE_READ)'),
  sc(`a request A /v || b request B /h
      s $stock=1 || n $sold=0`, [
    ['One left. Both look.', 's>a 1, s>b 1'],
    ['Both think: 1 > 0, all right.', 'a,b:g'],
    ['Both write 0. Sold twice.', 'a>s, b>s, s=0, n=2:b'],
    ['Everything according to READ_COMMITTED!', '^s, L0!'],
    ['Let the database check and subtract in ONE step.', 's=1:n, n=0:n, a>s, s=0:g, n=1:g, L1'],
    ['B: 0 rows. Sold out.', 'b>s!, b:b'],
  ], 'if (stock > 0) stock = stock - 1;\nupdate item set stock = stock - 1 where id = ? and stock > 0'),
  sc(`r readOnly = true /g
      a no comparing /g || b connection.setReadOnly /g || c may go to the copy /g
      w a change /h || x is quietly NOT written /b`, [
    ['A promise: “I only read”.', '-a,b,c,w,x'],
    ['No photos, no comparing: less memory.', 'r>>a'],
    ['The driver knows it too.', 'r>>b'],
    ['And can go to a replica.', 'r>>c'],
    ['Changed something all the same?', '+w, r>w'],
    ['With JPA: simply lost. Without an error!', 'w>>x!, L0'],
  ], '@Service @Transactional(readOnly = true)      // methods that write: @Transactional'),
  sc(`t 5 seconds~500 /g
      a SQL 1 s~100 /v || b HTTP call 10 s~600 /b || c SQL /h`, [
    ['timeout = 5.', '-a,b,c'],
    ['First statement. Fine.', '+a'],
    ['Now something that is not SQL. Ten seconds.', '+b'],
    ['Nobody interrupts it!', 'b:b, t:b'],
    ['Only the NEXT statement notices: too late.', '+c, c:b, L0!'],
    ['It is checked, not enforced.', '^c'],
  ], 'TransactionTimedOutException'),
  sc(`r REQUIRED /v || n NESTED /h || w REQUIRES_NEW /g
      a one boat: all gone /b || b back to the bookmark /h || c own boat: stays /g`, [
    ['Tell it as a story: the log fails.', '-a,b,c'],
    ['Same boat.', 'r>>a!'],
    ['Same boat, but with a bookmark.', 'n>>b'],
    ['A boat of its own, second connection.', 'w>>c'],
    ['And repeat attempts: OUTSIDE around it. Each attempt a new one.', '^r,n,w, L0'],
  ], '@Retryable around @Transactional, never inside'),
  qa('Which setting?', [['one business step', 'REQUIRED', 'On the service.'], ['entry must survive', 'REQUIRES_NEW', 'Second connection.'], ['checked exception', 'rollbackFor', 'Otherwise COMMIT.'], ['counter', 'UPDATE with condition', 'Not isolation.'], ['only reading', 'readOnly', 'Less work.']], 'Short, and no foreign calls inside.'),
];

const pitfalls = [
  sc(`i importAll() /v || s save() @Transactional /h || d %database;line 1=–;line 2=–;line 3=– /g`, [
    ['The annotation is there. Tests green.', 'i>s'],
    ['Line 1.', 's>d, d.line 1=✓'],
    ['Line 2.', 's>d, d.line 2=half:h'],
    ['Crash in the middle.', 's:b, d.line 2=half:b'],
    ['Half a line remains. There never was a transaction!', '^s, L0'],
    ['Where did it go?', '^i'],
  ], 'void importAll() { for (Line l : lines) save(l); }'),
  sc(`c caller /v || p proxy: starts it /h || o %your object;importAll=;save= /g`, [
    ['The caller holds the proxy.', 'c>p, p:g'],
    ['The proxy calls your object.', 'p>o, o.importAll=running'],
    ['this.save(): from object to object. Quite ordinary Java.', 'o.save=running:b'],
    ['The proxy stands outside and sees nothing.', 'p:d, o>p!'],
    ['No transaction.', 'L0!'],
    ['Same for @Async, @Cacheable, @PreAuthorize.', '^p'],
  ], 'this.save(line)'),
  sc(`a second bean /g || b TransactionTemplate /g || c inject yourself /h || d AspectJ /d
      p proxy /v || s save() /g`, [
    ['Four repairs.', ''],
    ['A bean of its own: the call goes through the proxy.', 'a>p, p>s'],
    ['Mostly the better design as well.', '^a'],
    ['Or draw the border yourself.', 'b>s, L0'],
    ['Inject yourself: works, looks strange.', 'c>p'],
    ['Weaving into the bytecode: for this alone too much.', '^d'],
  ], 'for (Line l : lines) template.executeWithoutResult(s -> save(l));'),
  sc(`p proxy = subclass /h
      a public /g || b private /b || c static /b || d final /b
      x wrapped /g || y ignored /b || z runs on the PROXY: fields null /b`, [
    ['The proxy is a subclass. What can it override?', '-x,y,z, ^p'],
    ['public: yes.', 'a>>x'],
    ['private, static: no. Without a word.', 'b>>y!, c>y!'],
    ['final is worse: runs on the empty shell.', 'd>>z!'],
    ['NullPointerException at a field that is certainly set!', 'z:b, L0!'],
  ], 'repo is null   // inside a final method'),
  sc(`m method: catch and log /b || p proxy /h || d %database;half=✓ /v
      i inner: throws /b`, [
    ['Catch, log, go on.', '-i, m>d'],
    ['The proxy sees no exception.', 'm>p all fine'],
    ['Commit. Half the work stays.', 'p>d COMMIT, d.half=✓ for ever:b, L0!'],
    ['The other variant: the inner one marks, the outer one swallows.', '+i, i>m!, d.half=–'],
    ['Then you get an exception at the end that nobody understands.', 'p:b, L1!'],
    ['So: throw on, or decide consciously.', 'm=method: throws:g'],
  ], 'catch (Exception e) { log.error("…", e); }\nUnexpectedRollbackException'),
  sc(`o placeOrder /v || h payment: 200 ms /g
      p pool: 10 connections /g || w others: waiting /d`, [
    ['Save, pay, save. All in one transaction.', 'o~p, o>h'],
    ['200 ms: all is well.', 'h>o'],
    ['Today it takes 10 seconds.', 'h=payment: 10 s:b, o>h!'],
    ['Each request holds a connection meanwhile. And does nothing with it.', 'p=pool: 0 free:b, w:b'],
    ['Three steps: PENDING, commit. Pay. PAID, commit.', 'p=pool: 9 free:g, w:d, L0'],
    ['No foreign call while a transaction is open.', '^h'],
  ], 'tx { PENDING }  →  payment.charge()  →  tx { PAID }'),
  sc(`t transaction /v || m mail: confirmed /h || r rollback /b || c commit /g || u customer /v`, [
    ['Send the mail inside the transaction.', '-r,c, t>m, m>u'],
    ['Then it fails.', 't>>r!'],
    ['The customer has a confirmation for nothing.', 'u:b, m:b'],
    ['First commit …', '-r, u:v, m:h, t>>c'],
    ['… then the mail.', 'c>m, m>u, u:g, L0'],
    ['Must it arrive for certain? Outbox.', '^c'],
  ], '@TransactionalEventListener(phase = AFTER_COMMIT)'),
  sc(`a thread 1: transaction /g || b thread 2: – /b || c thread 3: – /b
      d %database;1=;2=;3= /v`, [
    ['The transaction lies in the thread.', '^a'],
    ['parallelStream, @Async: other threads.', 'a>b, a>c'],
    ['They know nothing of it. Each statement counts at once.', 'b>d, d.2=committed:b, c>d, d.3=committed:b, L0!'],
    ['Thread 1 fails and rolls back.', 'a>d!, d.1=–'],
    ['2 and 3 stay.', '^b,c'],
    ['Each thread draws its own border. Or do it on one.', 'b,c:h'],
  ], 'lines.parallelStream().forEach(this::save);'),
  sc(`s service: session open /g || o %Order;items=(lazy) /h || c controller /v || d database /g`, [
    ['The order is loaded, its items not yet.', 's>o'],
    ['Transaction over, session closed.', 's=service: session closed:d'],
    ['The controller asks for the items.', 'o>c, c>o items?'],
    ['Nobody can fetch them any more.', 'o>d!, o.items=✗:b, L0!'],
    ['Load them beforehand. Or return a finished record.', 's=service: session open:g, d>o, o.items=3:g, L1'],
  ], 'LazyInitializationException: no session\n@EntityGraph(attributePaths = "items")      or a record'),
  sc(`r request~900 /v
      t transaction~250 /g || j JSON + unnoticed SQL~560 /b
      c connection held~900 /h`, [
    ['open-in-view: true by default.', '-j,c'],
    ['The exception from before is gone. Nice?', '^t'],
    ['The session stays open until the answer is written.', '+j'],
    ['SQL while building JSON. N+1 without anybody noticing.', 'j:b'],
    ['And the connection is held just as long.', '+c, c:b'],
    ['Switch it off. The error shows you the places.', 'c*250, c:g, j:d, L0'],
  ], 'spring.jpa.open-in-view=false'),
  sc(`o %Order;name=Asha Rao /v || m mask for display /h || d %row;name=Asha Rao /g`, [
    ['For display the name is to be shortened.', 'd>o, L0'],
    ['A setter.', 'm>o, o.name=A*** R***:h'],
    ['No save anywhere!', '^o'],
    ['But the object is watched. Commit: UPDATE.', 'o>d!, d.name=A*** R***:b'],
    ['The real name is gone.', 'd:b'],
    ['Never change an entity for display. Copy it into a record.', 'o.name=Asha Rao, d.name=Asha Rao, L1'],
  ], 'order.setName(mask(order.getName()));\nnew OrderView(order.id(), mask(order.name()))'),
  sc(`l >log:4:560
      a line there: works /g || b line missing: no proxy /b`, [
    ['Do not guess: have it shown.', '-a,b, L0'],
    ['Call.', 'l+=Getting transaction for [OrderService.place]'],
    ['And the end.', 'l+=Completing transaction for [OrderService.place]'],
    ['Seen? Then there is one.', '+a'],
    ['Nothing there? Look at the proxy.', '+b'],
    ['In code you can ask as well.', 'L1'],
  ], 'logging.level.org.springframework.transaction.interceptor=TRACE\nTransactionSynchronizationManager.isActualTransactionActive()'),
  sc(`a proxy? /v || b rule? /h || c caught? /h || d thread? /v || e manager? /v`, [
    ['“@Transactional does not work.” Go through five questions.', '-b,c,d,e'],
    ['Did the call go through the proxy? this, new, final …', '^a'],
    ['Does this exception roll back? Checked!', 'a>>b'],
    ['Did somebody swallow it?', 'b>>c'],
    ['Same thread?', 'c>>d'],
    ['And the right manager, with two databases?', 'd>>e'],
  ]),
  qa('What to look for when …', [['no rollback', 'this, checked, caught', 'In this order.'], ['Unexpected rollback', 'inner one marked it', 'And you caught it.'], ['fields null', 'final method', 'On the shell.'], ['pool empty', 'HTTP inside', 'Take it out.'], ['mail for nothing', 'AFTER_COMMIT', 'Only then.']], 'Short, through the proxy, on one thread.'),
];

const migrations = [
  sc(`g Git: code v7 /g
      a test DB: + column by hand /h || b production DB: index missing /b || c new colleague: ??? /b`, [
    ['The code: every state can be fetched.', '-a,b,c, ^g'],
    ['And the database? On the test system somebody added something.', '+a'],
    ['In production they forgot the index.', '+b'],
    ['The new colleague needs a day.', '+c'],
    ['Which version does this database have? Nobody knows.', 'a,b,c:b'],
    ['Put the changes in Git too, as numbered scripts.', 'g>a, g>b, g>c, a,b,c:g, L0'],
  ], 'src/main/resources/db/migration/V1__create.sql'),
  sc(`e entity: name /v || h ddl-auto=update /b
      t %table;full_name=Asha;name=–  /g`, [
    ['Let Hibernate do it?', '-t, e>h'],
    ['You rename full_name to name.', '+t, e=entity: name (was full_name):h'],
    ['It sees: a column is missing. So a new one.', 'h>t, t.name=(empty):b'],
    ['The old one stays there, the data too. All names gone from the screen.', 't:b'],
    ['It never deletes, and does not know what you meant.', 'h:b'],
    ['In production: only compare.', 'h=ddl-auto=validate:g, L0'],
  ], 'spring.jpa.hibernate.ddl-auto=validate'),
  sc(`a V1__create.sql /g || b V2__add_email.sql /g || c V10__index.sql /g
      f Flyway /h || d database /v
      h >history:3:240`, [
    ['The file name is the instruction.', '^a, L0'],
    ['At the start Flyway looks what has already run.', 'f>d'],
    ['V1: new. Run.', 'a>f, f>d, h+=V1 ✓'],
    ['V2.', 'b>f, f>d, h+=V2 ✓'],
    ['V10 comes after 9: as numbers, not as text.', 'c>f, f>d, h+=V10 ✓'],
    ['Next start: nothing new, on it goes.', '^h'],
  ], 'V  2  __  add_email  .sql'),
  sc(`v V2: checksum 8f3a /g || h %history;V1=11c0;V2=8f3a /g || f Flyway /h`, [
    ['For each script a fingerprint.', 'v>h'],
    ['Somebody corrects V2 afterwards.', 'v=V2: checksum 77d1:h'],
    ['Next start: compare.', 'v>f, h>f'],
    ['Unequal. No start.', 'f:b, h.V2=8f3a ≠ 77d1:b, L0!'],
    ['Right: V2 has long run elsewhere. Then the databases would differ.', '^h'],
    ['What has run stays. A correction is V3.', 'v=V3: fixes it:g, f:g'],
  ], 'Migration checksum mismatch for migration version 2'),
  sc(`s V4 /v || a 1 add column ✓ /g || b 2 typing error ✗ /b
      m MySQL Oracle H2 /h || p PostgreSQL /g
      x half stays /b || y nothing stays /g`, [
    ['Two statements, the second one is wrong.', '-x,y, s>a'],
    ['Failed.', 'a>b!'],
    ['With many databases every ALTER is final at once.', 'm>>x!'],
    ['The column is there, the script is “broken”. Clear up by hand.', '^x, L0'],
    ['PostgreSQL rolls back the structure as well.', 'p>>y'],
    ['So: one change per script.', '^s'],
  ], 'flyway repair'),
  sc(`c %changeset;author=asha;id=add-phone;context=prod /v
      l Liquibase /h || d database /g || r rollback /h`, [
    ['The other tool: change sets.', '-r, ^c'],
    ['Known by author, id and file. Not by a number.', 'c.id=add-phone:h, L0'],
    ['Run only in certain environments.', 'c.context=prod:h, c>l'],
    ['Off.', 'l>d'],
    ['And a way back can stand beside it.', 'l>>r, L1'],
    ['Flyway: simpler. Liquibase: can do more. One of them!', '^l'],
  ], '--changeset asha:add-phone context:prod\n--rollback alter table customer drop column phone;'),
  sc(`d drop column email /b || r add column email /h || t %customer;email=asha@x /g`, [
    ['Back? There is a script for it.', '-r'],
    ['Drop.', 'd>t!, t.email=(gone):b'],
    ['The way back: create the column again.', '+r, r>t, t.email=(empty):h'],
    ['But the addresses do not come back.', 't:b'],
    ['So only forwards. And the old app must be able to live with the new table.', 'L0'],
    ['For real accidents: a backup you have tried out.', '^t'],
  ], 'schema V12 must work with app v11 AND v12'),
  sc(`l load balancer /v
      a <server> app v1: full_name /b || b <server> app v2: name /g
      t %customer;full_name=Asha /h`, [
    ['During a deployment both are running.', 'l>a, l>b, a>t'],
    ['v2 starts first and renames the column.', 'b>t, t.full_name=→ name:b'],
    ['v1 still wants full_name!', 'a>t!, a:b'],
    ['Errors for half of the users, until the last one is changed.', 'l>a!, L0!'],
    ['Each change must suit BOTH versions.', 't.full_name=Asha + name:g, a,b:g'],
  ], 'column "full_name" does not exist'),
  sc(`t %customer;full_name=Asha;name= /v
      a v1 /d || b v2: writes both /h || c v3: reads name /h || d v4: only name /g`, [
    ['Rename without a pause. Small steps.', '-b,c,d, a:v'],
    ['Expand: a new column, may be empty.', 't.name=(null):h'],
    ['v2 writes both, still reads the old one.', '+b, a:d, b>t, t.name=new ones only'],
    ['Fill up the old rows.', 't.name=Asha'],
    ['v3 reads the new one.', '+c, b:d, t>c'],
    ['v4 has forgotten the old one.', '+d, c:d, t.full_name=(unused):b'],
    ['Contract: away with it.', 't.full_name=–, L0'],
  ], 'expand → migrate → contract'),
  sc(`r report: reading, 20 min /h || a ALTER TABLE /b || q select /v || s select /v || w select /v
      t table orders /g`, [
    ['A tiny ALTER. Milliseconds.', '-a,q,s,w, t:g'],
    ['But a long report is reading right now.', 'r>t'],
    ['The ALTER needs the table to itself. It waits.', '+a, a>t!'],
    ['And EVERYBODY behind it waits as well!', '+q,s,w, q>a!, s>a!, w>a!, t:b'],
    ['Twenty minutes of standstill.', 'L0!'],
    ['Give up after 3 seconds, try later.', 'a:d, q,s,w:g, t:g, L1'],
  ], 'alter table orders add column x int;\nset lock_timeout = \'3s\';'),
  sc(`a 50 million rows in one go~800 /b
      p 10 000~90 /g || q 10 000~90 /g || s 10 000~90 /g || w …~60 /g`, [
    ['Fill the new column.', '-p,q,s,w, L0'],
    ['One UPDATE: an hour, all rows locked.', 'a:b'],
    ['Aborted at 99 %? Back to the start.', '^a'],
    ['In portions. Each with its own commit.', 'a:d, +p, L1'],
    ['Next. A short pause between.', '+q'],
    ['Aborted? Go on where you were.', '+s,w'],
  ], 'update customer set name = full_name\nupdate … where name is null and id between ? and ?'),
  sc(`a app 1 /v || b app 2 /v || c app 3 /v || l lock /h
      d database /g || j pipeline job /g`, [
    ['All three start and want to migrate.', '-j, a>l, b>l, c>l'],
    ['A lock: only one works, the others wait.', 'a>d, a:g, b,c:d'],
    ['Simple. But the app needs the right to change tables.', 'a:h'],
    ['And a slow script: Kubernetes loses patience.', 'a:b'],
    ['Larger: a job before the deployment, with its own user.', '+j, a,b,c:v, l:d, j>d, L0'],
  ], 'spring.flyway.enabled=false     # in the app'),
  sc(`a expand /v || b write both /h || c fill up /h || d read new /g || e contract /b
      n $releases=0`, [
    ['“Rename a column without downtime.”', '-b,c,d,e'],
    ['Add the new one.', '^a, n=1'], ['App writes both.', 'a>>b, n=2'], ['Old rows in portions.', 'b>>c'], ['App reads the new one.', 'c>>d, n=3'], ['Remove the old one.', 'd>>e, n=4'],
    ['Each release fits the one before. Always one step back possible.', '^a,b,c,d,e'],
  ]),
  qa('How do you change …', [['new column', 'may be empty', 'At once.'], ['rename', 'expand, contract', 'Four steps.'], ['many rows', 'in portions', 'With commits.'], ['mistake in V2', 'V3', 'Never touch it again.'], ['large table', 'lock_timeout', 'Rather give up.']], 'In Git, numbered, only forwards.'),
];

const multids = [
  sc(`a application /v
      w <db> old warehouse /h || r <db> replica: reading /g || t <db> one per customer /v`, [
    ['One database: three lines, done.', '-w,r,t'],
    ['A second one. Why? Three quite different reasons.', '^a'],
    ['Another system.', 'a>>w'],
    ['Relief: a copy for reading.', 'a>>r'],
    ['Separation: each customer their own.', 'a>>t'],
    ['Three reasons, three solutions. First ask which one it is.', '^w,r,t'],
  ]),
  sc(`b Boot /d
      d <db> shop DataSource @Primary /g || e <db> audit DataSource /h
      j JdbcClient shop /g || k JdbcClient audit /h
      t manager shop /g || m manager audit /h`, [
    ['As soon as you define one yourself, Boot steps back.', '-e,k,m, ^d'],
    ['So everything yourself: source, client, manager.', 'd>j, d>t'],
    ['And the same once more.', '+e,k,m, e>k, e>m'],
    ['@Primary: the normal case.', '^d,j,t'],
    ['The other one always by name.', '^e, L0'],
  ], '@Qualifier("audit") JdbcClient audit'),
  sc(`m both(): @Transactional /v
      s %shop;orders=0 /g || a %audit;entries=0 /h`, [
    ['One method, two databases.', 'L0'],
    ['An order.', 'm>s, s.orders=1:h'],
    ['An audit entry.', 'm>a, a.entries=1:h'],
    ['Exception!', 'm:b'],
    ['The shop rolls back. The audit does not!', 's.orders=0, a.entries=1 (stays):b'],
    ['The annotation knows exactly ONE manager.', 'L0!'],
  ], '@Transactional   // = shop, the primary one'),
  sc(`k coordinator /b || a database 1 /g || b database 2 /g
      o outbox /g || w worker /v`, [
    ['Both or neither. There is a protocol for it.', '-o,w'],
    ['“Can you?” “Yes.” “Yes.”', 'k>a ready?, k>b ready?, a>k yes, b>k yes'],
    ['“Then do!”', 'k>a commit, k>b commit'],
    ['If the coordinator dies in between, all are standing with locks.', 'k:b, a>k!, b>k!, a,b:b'],
    ['Better: write the order AND the task into the FIRST one.', '-k, +o, a,b:g, a~o, L0'],
    ['Somebody carries it over. Again, if necessary.', '+w, o>w, w>b'],
  ], 'insert into orders …; insert into outbox …;   -- one transaction'),
  sc(`c repository /v || r routing DataSource /h || k key? /v
      p <db> primary /g || q <db> replica /g`, [
    ['The same repository, but a different connection each time.', '-k'],
    ['A DataSource that contains several.', 'c>r getConnection()'],
    ['It asks you for a key.', '+k, r>k, L0'],
    ['Writing: primary.', 'k=write, r>p'],
    ['Reading: replica.', 'k=read, r>q'],
    ['The rest of the application knows nothing of it.', '^c'],
  ], 'Object determineCurrentLookupKey() { return isCurrentTransactionReadOnly() ? "replica" : "primary"; }'),
  sc(`t transaction begins /v || g gets connection /h || f sets readOnly /h || r routing: readOnly? /v
      p <db> primary /b || q <db> replica /g`, [
    ['Built, tested, and yet everything goes to the primary.', '-p,q'],
    ['The manager FIRST gets the connection.', 't>g, g>r'],
    ['The flag comes only afterwards. Answer: “no”.', 'r>>p!, f:d'],
    ['Nobody notices. It works, after all!', 'p:b'],
    ['Put a lazy proxy in front: it gets the connection only at the first SQL.', 'g:g, g=lazy connection, L0'],
    ['Then the flag is long since set.', 't>f, f>g, g>r, r>>q, p:d'],
  ], 'new LazyConnectionDataSourceProxy(routing)'),
  sc(`u user /v || p %primary;name=New /g || q %replica;name=Old /h`, [
    ['The user saves.', 'u>p New'],
    ['The page loads again. Reading: replica.', 'u>q'],
    ['It lags behind.', 'q>u! Old, u:b'],
    ['“I have just saved it!”', '^u'],
    ['A little later it is there.', 'p>q, q.name=New'],
    ['After writing, read a few seconds from the primary.', 'u>p, p>u New, u:g, L0'],
  ], 'read your own writes'),
  sc(`a one table + tenant_id /g || b one schema each /h || c one database each /v
      x cheap; one WHERE forgotten… || y 500 × migrate || z fully separate; expensive`, [
    ['Many customers, one application. Three models.', '-x,y,z'],
    ['A column. Thousands of customers no problem.', 'a>>x'],
    ['But a forgotten condition shows foreign data.', 'x:b'],
    ['Separate schemas: every change 500 times.', 'b>>y'],
    ['Separate databases: safest, dearest.', 'c>>z'],
    ['Most take the column, and secure it twice.', '^a, L0'],
  ], 'create index on orders (tenant_id, created)'),
  sc(`q findAll() /v || h Hibernate + @TenantId /h || d %orders;acme=3;beta=5 /g
      r resolver: acme /v || p policy in the database /g`, [
    ['Nobody is to have to think of the condition.', '-p, ^h'],
    ['A query without a word about customers.', 'q>h'],
    ['Hibernate asks: who is it?', 'h>r, r>h acme'],
    ['And adds it.', 'h>d, d.acme=3:g, L0'],
    ['Native SQL passes it by!', 'q>d!, d.beta=5:b'],
    ['So a second lock in the database itself.', '+p, p>d, d.beta=5 (blocked), L1'],
  ], 'where tenant_id = ?\ncreate policy t on orders using (tenant_id = current_setting(\'app.tenant\'))'),
  sc(`t %thread 7;tenant=– /h
      a request 1: acme /v || b request 2: (no tenant) /b`, [
    ['The customer lies in the thread.', 'a>t, t.tenant=acme'],
    ['Request 1 finished. Forgot to clear up.', 'a:d, t.tenant=acme:b'],
    ['The thread is used again.', 'b>t'],
    ['Request 2 sees the data of acme!', 't>b! acme, L0!'],
    ['finally: remove. Always.', 't.tenant=–, L1'],
    ['And no tenant: exception, never “all”.', 'b>t!'],
  ], '// this must never happen\ntry { … } finally { Tenant.clear(); }'),
  sc(`a %request thread;tenant=acme /g || b %async thread;tenant=null /b
      d TaskDecorator /h || m message: tenant in the header /v`, [
    ['@Async: another thread.', '-d,m, a>b'],
    ['It does not know the customer.', 'b.tenant=null:b'],
    ['Somebody carries it over.', '+d, a>d, d>b, b.tenant=acme, L0'],
    ['And clears up afterwards.', 'b.tenant=–:h'],
    ['With messages it travels in the header.', '+m, m>b, b.tenant=acme'],
    ['Nightly jobs: for each customer, explicitly.', '^b'],
  ], 'var t = Tenant.get();\nreturn () -> { Tenant.set(t); try { r.run(); } finally { Tenant.clear(); } };'),
  sc(`i $servers=8 || t $customers=50 || p $pool=10
      n $connections=? || d <db> PostgreSQL: max 100 /g`, [
    ['A pool for each database.', '^p'],
    ['Do the sum: 8 × 50 × 10.', 'n=4000:b'],
    ['The database allows 100.', 'n>d!, d:b'],
    ['Smaller pools, that shrink to zero.', 'p=2:g, n=800:h, L0'],
    ['Or a schema per customer: ONE pool.', 't=1:g, p=10, n=80:g, d:g'],
    ['Do the sum BEFORE you decide.', '^n'],
  ], 'maximumPoolSize=2   ·   minimumIdle=0'),
  sc(`l lazy proxy /h || r routing /v || p <db> primary /g || q <db> replica /g
      a lag? /h || o two systems: outbox /v`, [
    ['“How do you separate reading and writing?”', '-a,o'],
    ['Connection only at the first SQL.', '^l'],
    ['Then choose by readOnly.', 'l>r'],
    ['There or there.', 'r>p, r>q'],
    ['Mention without being asked: it lags behind.', '+a, a>q'],
    ['And: never one transaction over both.', '+o, L0'],
  ], 'LazyConnectionDataSourceProxy → Routing → { primary, replica }'),
  qa('Which solution?', [['second system', 'second DataSource', 'With its own manager.'], ['both or neither', 'outbox', 'Not 2PC.'], ['relief', 'routing + lazy proxy', 'Order counts.'], ['customers', '@TenantId + policy', 'Two locks.'], ['thread', 'finally clear()', 'Always.']], 'First the reason, then the technique.'),
];

const cache = [
  sc(`p product page /v || d database /b || c cache /g
      n $queries per minute=5000`, [
    ['The same 200 bestsellers. 5,000 times a minute.', '-c, p>d, d>p'],
    ['Each time the same answer.', 'p>d, n=5000:b'],
    ['Remember it.', '+c, d>c, L0'],
    ['Now from the memory.', 'p>c, c>p, n=20:g, d:g'],
    ['One line. And three new questions: how old? how large? how to delete?', '^c'],
  ], '@Cacheable("products") Product find(long id)'),
  sc(`u caller /v || p proxy /h || c %cache;1=– /g || m find(1) /v`, [
    ['The proxy looks first.', 'u>p, p>c 1?'],
    ['Not there. So call.', 'c>p!, p>m'],
    ['Store the result.', 'm>p Pen, p>c, c.1=Pen'],
    ['Second time.', 'u>p, p>c 1?, c>p Pen'],
    ['Your method does not run at all.', 'm:d, p>u Pen'],
    ['Without @EnableCaching nothing happens, without a word.', 'L0'],
  ], '@Configuration @EnableCaching'),
  sc(`a find(7) → "products" /v || b findName(7) → "products" /h
      c %cache products;7=– /g`, [
    ['The key is made of the parameters.', '^a'],
    ['find(7) stores under 7.', 'a>c, c.7=Product'],
    ['Another method, the same cache, also 7.', 'b>c 7?'],
    ['It gets a Product instead of a name!', 'c>b!, b:b, L0!'],
    ['The method name is not in the key.', '^c'],
    ['A cache of its own for each method.', 'b=findName(7) → "names":g, L1'],
  ], 'ClassCastException\n@Cacheable("names")     key = "#tenant + \':\' + #id"'),
  sc(`u update() @CachePut /h || e delete() @CacheEvict /b || d %row;1=Pen /g || c %cache;1=Pen;list=Pen Cup /g`, [
    ['Changed in the database. And in the cache?', ''],
    ['@CachePut: always runs, stores the new result.', 'u>d, d.1=Pen XL, u>c, c.1=Pen XL'],
    ['@CacheEvict: away with it.', 'e>d, d.1=–, e>c, c.1=–'],
    ['But the list also contains it!', 'c.list=Pen Cup:b'],
    ['Clear that as well.', 'c.list=–, L0'],
    ['Whoever caches a list has to think of it everywhere.', '^c'],
  ], '@Caching(evict = { @CacheEvict("products"), @CacheEvict(cacheNames = "lists", allEntries = true) })'),
  sc(`a this.find(1) /b || b result null /h || c a shared list /b
      x past the proxy /b || y null is cached too /h || z somebody changes it: all see it /b`, [
    ['Three quiet faults.', '-x,y,z'],
    ['Calling yourself: the cache never learns of it.', 'a>>x!'],
    ['“Not found” is remembered. Created later? Still not found!', 'b>>y, L0'],
    ['In local memory it is the SAME object.', 'c>>z!'],
    ['So put only immutable things in: records.', 'z:g, L1'],
  ], '@Cacheable(cacheNames = "products", unless = "#result == null")\nList.copyOf(…)'),
  sc(`q page 1 /v || r page 57 /v || c condition: page < 3 /h || m method /g || s unless: result empty /h || k cache /g`, [
    ['Not everything is worth storing.', '-s'],
    ['condition: asked BEFORE the call.', 'q>c, c>m, m>k, L0'],
    ['Page 57: nobody asks for it twice.', 'r>c, c>m'],
    ['Neither read nor stored.', 'm>k!, k:d'],
    ['unless: asked AFTERWARDS, knows the result.', '+s, k:g, m>s, s>k!, L1'],
  ], 'condition = "#page < 3"\nunless = "#result.isEmpty()"'),
  sc(`c %Caffeine;maximumSize=–;expireAfterWrite=–;hit rate=? /g
      h heap: 100 MB /g || m metrics /v`, [
    ['A cache without a limit is a memory leak.', 'h=heap: 4 GB:b, L0'],
    ['At most so many.', 'c.maximumSize=10 000, h=heap: 100 MB:g'],
    ['At most so old.', 'c.expireAfterWrite=10 min'],
    ['And count.', 'c.hit rate=94 %, c>m'],
    ['3 percent? Then take it away again.', 'c.hit rate=3 %:b'],
  ], 'spring.cache.caffeine.spec=maximumSize=10000,expireAfterWrite=10m,recordStats'),
  sc(`a 1 /v || b 2 /v || c … /v || e 500 /v
      k entry: expired /b || d database /b`, [
    ['The favourite entry expires. At the busiest time.', 'd:g'],
    ['500 ask at the same moment. All miss.', 'a>k!, b>k!, c>k!, e>k!'],
    ['All 500 start the same expensive query.', 'k>d! ×500, d:b, L0'],
    ['sync: only the first one goes.', 'd:g, a:g, a>d, b,c,e:d, L1'],
    ['The others wait for its result.', 'd>k, k=entry: new:g, k>b, k>c, k>e, b,c,e:g'],
    ['Only within one server.', '^k'],
  ], '@Cacheable("products")\n@Cacheable(cacheNames = "products", sync = true)'),
  sc(`a <server> server 1 + cache /g || b <server> server 2 + cache /g || c <server> server 3 + cache /g
      r Redis /h`, [
    ['Local: 100 nanoseconds. Nothing is faster.', '-r'],
    ['But each has its own. A change: only one knows.', 'a:g, b,c:b, L0'],
    ['Shared: all see the same.', '+r, a>r, b>r, c>r, a,b,c:g, L1'],
    ['For that a trip: half a millisecond. And it can fail.', 'r:b'],
    ['Hardly ever changes: local. Must agree: shared.', 'r:h'],
  ], 'heap ≈ 100 ns\nRedis ≈ 0.5 ms'),
  sc(`y @Cacheable /v || r Redis /g
      a TTL: unlimited /b || b \\xac\\xed… bytes /b || c no prefix /b`, [
    ['Annotations stay the same. Redis behind it.', '-a,b,c, y>r'],
    ['Attention: nothing ever expires.', '+a, a>r!'],
    ['Say how long.', 'a=TTL: 10 min:g, L0'],
    ['Default format: Java bytes. A changed class: broken.', '+b, b>r!'],
    ['JSON.', 'b=JSON:g'],
    ['And a prefix with the version: products:v2.', '+c, c=products:v2:: :g, L1'],
  ], 'spring.cache.redis.time-to-live=10m\nRedisCacheConfiguration.defaultCacheConfig().prefixCacheNameWith("v2:")'),
  sc(`a reader A /v || b writer B /h
      d %row;price=20 /g || c %cache;price=– /g`, [
    ['Even done correctly there is a gap.', ''],
    ['A finds nothing and reads 20.', 'a>c!, d>a 20'],
    ['B changes to 25 and clears the cache.', 'b>d, d.price=25, b>c'],
    ['Now A stores its 20.', 'a>c, c.price=20:b'],
    ['Old value, although everything was cleared.', '^c'],
    ['That is why a lifetime ALWAYS. It limits the error.', 'c.price=– (expired), L0'],
  ], 'maximum error = TTL'),
  sc(`a stock /b || b account balance /b || c free search /b || d rights /b
      e product text /g || f countries /g`, [
    ['What does not belong in there?', '-e,f'],
    ['What must be exact.', '^a,b'],
    ['What is hardly asked twice: 3 percent hits.', '^c'],
    ['Rights: somebody was thrown out and still gets in.', '^d'],
    ['What is read often and rarely changes: yes.', '+e,f'],
    ['And first look whether an index is enough!', '^e,f, L0'],
  ], 'cache.gets{cache="products",result="hit"}'),
  sc(`a switched on? /v || b this? /h || c key? /h || d value old? /v || e measured? /g`, [
    ['“You add @Cacheable and it does not work.”', '-b,c,d,e'],
    ['@EnableCaching there?', '^a'], ['Through the proxy?', 'a>>b'], ['The same key each time? A new object without equals …', 'b>>c'], ['Who deletes it after a change?', 'c>>d'], ['And does it help at all?', 'd>>e, L0'],
  ], 'logging.level.org.springframework.cache=TRACE'),
  qa('Which annotation?', [['@Cacheable', 'only on a miss', 'Then stores.'], ['@CachePut', 'always', 'Stores the new one.'], ['@CacheEvict', 'deletes', 'After success.'], ['sync = true', 'one loads', 'Others wait.']], 'Key, size, lifetime, metrics. All four.'),
];

const redismongo = [
  sc(`p PostgreSQL /g
      r Redis: memory; under 1 ms /h || m MongoDB: documents /v
      a count limit rank lock || b nested things in one piece`, [
    ['Besides the relational one, two names keep coming up.', '-r,m,a,b, ^p'],
    ['Redis: structures in memory.', '+r, r>>a'],
    ['MongoDB: whole documents.', '+m, m>>b'],
    ['Neither replaces the first. They complement it.', '^p'],
    ['Spring speaks to both in a similar way.', 'L0'],
  ], 'spring-boot-starter-data-redis      spring-boot-starter-data-mongodb'),
  sc(`t StringRedisTemplate /v
      a opsForValue /h || b opsForHash /h || c opsForZSet /h || d opsForSet /h
      w counter: 42 /g || x cart: pen 2 /g || y ranking /g || z tags /g`, [
    ['One object, a drawer for each structure.', '-w,x,y,z'],
    ['Strings and numbers.', 't>a, a>>w'], ['Fields.', 't>b, b>>x'], ['Sorted.', 't>c, c>>y'], ['Sets.', 't>d, d>>z, L0'],
  ], 'redis.opsForValue().increment("visits")'),
  sc(`j RedisTemplate /b || k \\xac\\xed\\x00\\x05t… session:42 /b || c redis-cli: session:42? /h
      s StringRedisTemplate /g || l session:42 /g`, [
    ['You store under session:42.', '-k,s,l'],
    ['And look: nothing there?', 'c>j!'],
    ['In front of it stand Java bytes.', 'j>>k!, L0!'],
    ['Nobody else can read that.', 'k:b'],
    ['Take the string variant.', '+s, s>>l, j,k:d'],
    ['Values as JSON. Then everybody understands them.', 'c>l, L1'],
  ], '"\\xac\\xed\\x00\\x05t\\x00\\nsession:42"\nStringRedisTemplate'),
  sc(`j "{…whole cart…}" /b || h %HASH cart:7;pen=1;cup=2 /g || z %ZSET sales;pen=17;cup=9 /h
      q top 1? /v`, [
    ['Everything as one text?', '-h,z,q'],
    ['Then fetch all, change, write all. And two at once?', 'j:b'],
    ['A hash: change ONE field.', '+h, h.pen=2, L0'],
    ['A ranking that is always sorted.', '+z, z.cup=18:h, L1'],
    ['Top one: at once, without sorting.', '+q, q>z, z>q cup'],
    ['Choose the structure, not only the key.', '^h,z'],
  ], 'HINCRBY cart:7 pen 1\nZINCRBY sales 9 cup'),
  sc(`a INCR rate:asha /v || x crash /b || e EXPIRE 60 /h
      r %rate:asha;count=0;expires=– /g || l Lua: both in one /g`, [
    ['100 requests a minute.', '-x,l'],
    ['Count.', 'a>r, r.count=1'],
    ['Then set the time. If something happens in between …', '+x, a>x!, e:d'],
    ['… it never expires. Asha is locked out for ever.', 'r.count=101:b, r.expires=never:b'],
    ['Both in ONE step: a small script in Redis.', '-x, +l, l>r, r.count=1, r.expires=60 s, L0'],
    ['It runs undisturbed.', '^l'],
  ], 'if redis.call("INCR", KEYS[1]) == 1 then redis.call("EXPIRE", KEYS[1], 60) end'),
  sc(`a server A /v || b server B /h || k %lock:report;owner=– /g`, [
    ['Only one is to make the report.', 'a>k, k.owner=A (30 s), L0'],
    ['A pauses for 40 seconds.', 'a:d'],
    ['The lock expires. B takes it.', 'k.owner=–, b>k, k.owner=B (30 s):h'],
    ['A wakes up. Two are working!', 'a:b, ^b'],
    ['A finishes and deletes the lock. B’s!', 'a>k!, k.owner=–:b'],
    ['Delete only if it is still MINE. And the work must stand being done twice.', 'k.owner=B (30 s), L1'],
  ], 'SET lock:report A NX PX 30000\nif redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) end'),
  sc(`m memory~400 /g
      r RDB: every few minutes~250 /h || l gone~140 /b
      a AOF everysec~385 /g || s 1 s~40 /b`, [
    ['Redis lives in memory. And if it falls over?', '-r,l,a,s'],
    ['A photo every few minutes.', '+r'],
    ['Everything since then: gone.', '+l'],
    ['Or write down each change, to disk every second.', '+a'],
    ['At most a second gone.', '+s'],
    ['And memory full? Say what may be thrown out.', 'm:b, L0'],
  ], 'maxmemory 4gb   ·   maxmemory-policy allkeys-lru'),
  sc(`r record Order /v || d %document;_id=7;address=Main St Pune;lines=[pen 2 | cup 1] /g
      a orders || b addresses || c lines`, [
    ['An order with address and lines.', '-d'],
    ['Relational: three tables, two joins.', '^a,b,c'],
    ['Here: one piece, as it is.', 'a,b,c:d, r>>d, L0'],
    ['One read, everything there.', '^d'],
    ['At most 16 MB per document.', '^d'],
  ], '@Document("orders") record Order(String id, Address address, List<Line> lines) { }'),
  sc(`o order /v || l lines /g || p post /v || c comments: 10 … 100 000 /b || k customer /h
      box e embed /g : o l`, [
    ['Inside or beside it?', ''],
    ['Lines belong to the order, and there are few: inside.', '^l'],
    ['Comments grow without end: beside.', 'p>c!, L0'],
    ['The customer is used by many: only the number.', 'o~k'],
    ['And the name at the time of ordering? Copy it in, on purpose.', 'k>o name'],
    ['What is read together is stored together.', '^o,l'],
  ], 'comments: { postId: 7, … }'),
  sc(`y Criteria /v || j %filter;state=OPEN;city=Pune or Goa /h || m MongoDB /g
      a pen | qty 1 /b || b cup | qty 5 /b || e elemMatch /g`, [
    ['Queries with the names of your fields.', '-a,b,e, y>j, j>m, L0'],
    ['Trap: “a line with pen AND more than 3”.', '+a,b'],
    ['pen fits the first, 5 fits the second. Hit?!', 'a>m!, b>m!, L1!'],
    ['It checked each condition for itself.', '^a,b'],
    ['elemMatch: both in the SAME line.', '+e, e>m, a,b:d, L2'],
  ], 'query(where("state").is("OPEN").and("address.city").in("Pune", "Goa"))\nwhere("lines.sku").is("pen").and("lines.qty").gt(3)\nwhere("lines").elemMatch(where("sku").is("pen").and("qty").gt(3))'),
  sc(`a Asha: state /v || b Ben: address /h || d %document;state=OPEN;address=Pune /g`, [
    ['save() replaces the WHOLE document.', 'd>a, d>b'],
    ['Asha saves.', 'a>d, d.state=PAID'],
    ['Ben saves his copy.', 'b>d!, d.address=Goa, d.state=OPEN:b'],
    ['PAID is gone.', 'L0!'],
    ['Change only the one field.', 'd.state=PAID, d.address=Pune, b>d $set, d.address=Goa, L1'],
    ['Both stay. Or @Version.', '^d'],
  ], 'mongo.save(order)\nmongo.updateFirst(query, new Update().set("address", …), Order.class)'),
  sc(`a orders: 10 000 /v || m $match: paid /h || u $unwind lines /h || g $group by sku /h || s $sort $limit 3 /g`, [
    ['The three best sellers. A pipeline.', '-m,u,g,s'],
    ['First throw away what is not needed.', 'a>>m, a=orders: 800'],
    ['Each line a document of its own.', 'm>>u'],
    ['Add up.', 'u>>g'],
    ['The first three.', 'g>>s, L0'],
    ['$match first: only there does an index help.', '^m'],
  ], 'newAggregation(match(…), unwind("lines"), group("lines.sku").sum("lines.qty").as("sold"), sort(…), limit(3))'),
  sc(`p PostgreSQL /g || r Redis /h || m MongoDB /v
      x default: joins; transactions || y fast and short lived || z whole documents; shape varies`, [
    ['“When NoSQL?”', '-x,y,z'],
    ['Start here. Nearly always.', 'p>>x'],
    ['In addition, when it has to be fast and may get lost.', 'r>>y'],
    ['When the data really are documents.', 'm>>z'],
    ['And JSON in PostgreSQL covers many of these cases.', '^p, L0'],
  ], 'jsonb + GIN index'),
  qa('Which structure?', [['one-time code', 'string + TTL', 'Goes by itself.'], ['ranking', 'sorted set', 'Always sorted.'], ['rate limit', 'INCR + EXPIRE in Lua', 'One step.'], ['order with lines', 'embedded', 'One document.'], ['change one field', '$set', 'Not save.']], 'StringRedisTemplate, a lifetime, targeted updates.'),
];

export default {
  'spring-data-repositories': lesson([Qn, 'The proxy', 'The hierarchy', 'What save does', 'Assigned keys', 'Without save', 'Paging', 'Optional and null', 'Own methods', 'Expose less', 'Transactions', 'Many rows', IV, R], repos),
  'query-methods': lesson([Qn, 'The grammar', 'Null and empty', 'Too long', '@Query', 'Native SQL', '@Modifying', 'Stale objects', 'Projections', 'Open, dynamic', 'N+1', 'Sort and inject', IV, R], queries),
  'specifications-auditing': lesson([Qn, 'What it is', 'Optional filters', 'and, or, not', 'Joins', 'Safer names', 'Querydsl, QBE', 'Auditing', 'Who?', 'The gaps', 'Real history', 'Lost update', IV, R], specs),
  'transactional-deep': lesson([Qn, 'The mechanism', 'REQUIRED', 'REQUIRES_NEW', 'NESTED', 'The other four', 'Rollback rules', 'By hand', 'Isolation', 'Lost update', 'readOnly', 'timeout', IV, R], txdeep),
  'transaction-pitfalls': lesson([Qn, 'Self-invocation', 'Four repairs', 'Which methods', 'Swallowed', 'Too large', 'After commit', 'Threads', 'Lazy', 'Open in view', 'Writes unasked', 'Find it', IV, R], pitfalls),
  'migrations': lesson([Qn, 'ddl-auto', 'Flyway', 'History', 'It failed', 'Liquibase', 'Back?', 'Two versions', 'Expand, contract', 'Large tables', 'Moving data', 'Who runs it', IV, R], migrations),
  'multiple-datasources': lesson([Qn, 'Two databases', 'One transaction?', 'Two systems', 'Routing', 'Too early', 'Stale', 'Tenants', 'In Hibernate', 'Wrong customer', 'Other threads', 'Pools', IV, R], multids),
  'spring-cache': lesson([Qn, '@Cacheable', 'The key', 'After changes', 'Silent failures', 'Conditions', 'Caffeine', 'Stampede', 'Local or shared', 'Redis', 'Staleness', 'Better not', IV, R], cache),
  'spring-data-redis-mongo': lesson([Qn, 'The template', 'Which bytes', 'Structures', 'Rate limit', 'Locks', 'Durability', 'Documents', 'Embed, refer', 'Queries', 'Changes', 'Aggregation', IV, R], redismongo),
};
