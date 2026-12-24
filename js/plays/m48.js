import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const fund = [
  sc(`a order /v || b stock /g
      x returns ✓ /g || y throws ✗ /b || z silence /h`, [
    ['In one JVM: a method call.', '-x,y,z, a>b, b>a'],
    ['Two outcomes: it works …', 'a>>x'],
    ['… or it throws. Either way you KNOW.', 'a>>y'],
    ['Now stock stands on another machine.', '-x,y, b=<server> stock:g, a>b'],
    ['And no answer comes.', 'a>>z!'],
    ['Reserved or not? The third outcome changes everything.', '^z'],
  ], 'stock.reserve("lamp", 1);'),
  sc(`a the network is reliable /b || b latency is zero /b
      c bandwidth is infinite /b || d the network is secure /b
      e topology never changes /b || f there is one administrator /b
      g transport costs nothing /b || h all is the same technology /b`, [
    ['Eight things beginners believe. All wrong.', '-b,c,d,e,f,g,h, ^a'],
    ['Packets get lost. And a trip costs a thousand times a method call.', '+b'],
    ['Everybody sends too much. Somebody reads along.', '+c, +d'],
    ['Addresses change by the hour.', '+e'],
    ['Others also turn the screws.', '+f'],
    ['It costs money, and the other side is written in Go.', '+g, +h'],
    ['Each one becomes a night shift some day.', 'a,b,c,d,e,f,g,h:d'],
  ]),
  sc(`c shop /v || p %payment;booked=0;key k1=– /g
      n $charged=0`, [
    ['“Pay 50.”', 'c>p 50, p.booked=50, n=50'],
    ['The answer gets lost.', 'p>c!, c:b'],
    ['Do nothing? The customer has paid and gets nothing.', '^c'],
    ['Again? Then 100.', 'c>p 50, p.booked=100:b, n=100:b'],
    ['With a key: the first time as before.', 'p.booked=0, n=0, c>p 50 k1, p.booked=50, p.key k1=paid, n=50'],
    ['The second time: “I know k1”. The old answer.', 'c>p 50 k1, p>c paid, c:g, n=50:g, L0'],
  ], 'Idempotency-Key: k1'),
  sc(`m monitor /h || n node: silent /v
      a crashed /b || b garbage collection /h || c network /h
      t $limit=3 s || x two leaders /b`, [
    ['No sign of life for three seconds.', '-a,b,c,x, m>n!'],
    ['Dead?', 'n>>a'],
    ['Or just clearing up?', 'n>>b'],
    ['Or is only the cable in between broken?', 'n>>c'],
    ['Nobody can tell from outside.', 'm:b'],
    ['Short limit: living ones declared dead. Then there are two of them!', 't=1 s:b, +x'],
    ['Long limit: everybody waits.', 't=30 s:h, x:d'],
  ]),
  sc(`u user /v || a %copy A;stock=1 /g || b %copy B;stock=1 /g || v user 2 /v
      p partition /b`, [
    ['Two copies, connected.', '-p, u>a, v>b, a~b'],
    ['The line breaks.', 'a/b, +p'],
    ['A sells the last lamp. B does not learn of it.', 'u>a, a.stock=0'],
    ['Now user 2 asks B. Two possibilities.', 'v>b'],
    ['Answer: “still one”. Available, but wrong.', 'b>v 1, b:h'],
    ['Or: “I cannot say”. Correct, but no answer.', 'b>v!, b:b'],
    ['C or A. Only in the event of a break, but then you must have chosen.', '^p, L0'],
  ], 'CP: refuse          AP: answer, reconcile later'),
  sc(`p partition? /h
      a A or C /b || e otherwise /g
      l quick: answer from the nearest copy /g || c consistent: ask the majority first /v
      t $time=1 ms`, [
    ['Breaks are rare. And the other 99.9 percent?', '-a,l,c, ^p'],
    ['In a break: A or C.', 'p>>a'],
    ['Otherwise: quick or consistent.', 'p>e'],
    ['The nearest copy: 1 ms, perhaps a bit old.', 'e>>l, t=1 ms:g'],
    ['Ask the majority: right, but 80 ms to the next continent.', 'e>>c, t=80 ms:h'],
    ['You make this decision every day.', '^l,c, L0'],
  ], 'if P then A or C, else L or C'),
  sc(`l linearizable: always the newest /g
      c causal: never the answer before the question /v
      s session: at least my own changes /h
      e eventual: some time later /b
      k bank balance || q chat || m my profile || z like counter`, [
    ['What may a reader see? Four promises.', '-c,s,e,k,q,m,z, ^l'],
    ['As if there were only one copy.', '+k, l>k'],
    ['Whoever sees the answer also sees the question.', '+c,q, c>q'],
    ['I have just saved it: so I want to see it.', '+s,m, s>m'],
    ['At some point they agree.', '+e,z, e>z'],
    ['The stronger, the dearer. Choose per case, not for everything.', '^l,c,s,e'],
  ]),
  sc(`w writer: W = 2 /v
      a %copy 1;v=1 /g || b %copy 2;v=1 /g || c %copy 3;v=1 /g
      r reader: R = 2 /h`, [
    ['Three copies.', '^a,b,c'],
    ['Write: two confirm. Enough.', 'w>a, w>b, a.v=2, b.v=2'],
    ['The third has not got it yet.', 'c.v=1:b'],
    ['Read: ask two. 2 and 3.', 'b>r 2, c>r 1'],
    ['One of them is certainly up to date. Take the newer one.', 'r:g'],
    ['Because 2 + 2 is more than 3, the groups overlap.', '^b, L0'],
    ['R = 1? Then it can be number 3.', 'c>r! 1, r:b'],
  ], 'W + R > N'),
  sc(`a server A: 12:00:00.000 /v || b server B: 11:59:59.800 /h
      x event 1 (A) /v || y event 2 (B): later /h
      l sorted by time: 2 1 /b || n nanoTime: durations /g`, [
    ['Each machine has its own clock. They drift.', '-x,y,l,n, ^a,b'],
    ['Something happens on A.', '+x, a>x'],
    ['THEN, because of it, something on B.', '+y, x>y, b>y'],
    ['Sorted by time: the effect comes before the cause.', '+l, L0!'],
    ['Last one wins? Then the older change can win.', 'l:b'],
    ['For durations: nanoTime, it never jumps.', '+n, L1'],
    ['For the order: numbers, not clocks.', '^x,y'],
  ], 'System.currentTimeMillis()\nSystem.nanoTime()'),
  sc(`a %A;counter=0 /v || b %B;counter=0 /h || c %C;counter=0 /g`, [
    ['No clocks: counters.', '^a,b,c'],
    ['Something of my own: plus one.', 'a.counter=1'],
    ['Send the number along.', 'a>b 1'],
    ['The receiver: larger of the two, plus one.', 'b.counter=2, L0'],
    ['And on.', 'b>c 2, c.counter=3'],
    ['The effect always has the larger number.', '^a,b,c'],
    ['Only the reverse does not hold: larger does not mean “because of it”.', 'L1'],
  ], 'counter = max(own, received) + 1\nvector clocks can tell: independent'),
  sc(`l leader (term 1) /g
      a follower /v || b follower /v || c follower /v || d follower /v
      n new leader (term 2) /g || g log: x=1 x=2 /h`, [
    ['Five have to agree on ONE list.', '-n, ^l,a,b,c,d'],
    ['The leader writes, the others confirm.', 'l>a, l>b, l>c, l>d, a>l, b>l'],
    ['Three of five: valid.', 'g:g, L0'],
    ['The leader fails.', 'l=leader: gone:b'],
    ['Whoever does not hear from it calls an election. New term.', 'b>a vote?, b>c vote?, a>b yes, c>b yes'],
    ['Majority: new leader.', 'b:d, +n'],
    ['The old one comes back with term 1: nobody listens to it.', 'l>a!, l:d'],
  ], 'majority of 5 = 3   → 2 may fail'),
  sc(`k coordinator /h || a orders: lock /v || b stock: lock /v || c payment: lock /v`, [
    ['“Can you?”', 'k>a, k>b, k>c'],
    ['“Yes.” From now on everybody holds their lock.', 'a>k yes, b>k yes, c>k yes, a,b,c:h'],
    ['“Then do.”', 'k>a commit, k>b commit, k>c commit, a,b,c:g'],
    ['But if the coordinator dies just before …', 'a,b,c:h, k:b'],
    ['… everybody waits with locked rows. For how long? Nobody knows.', 'a>k!, b>k!, c>k!, a,b,c:b'],
    ['So hardly anyone does it over HTTP. Instead: sagas.', '^a,b,c, L0'],
  ], 'JTA/XA'),
  sc(`a <server> instance 1 /v || b <server> instance 2 /h
      s %seat 12A;taken by=– /g || l synchronized: only in here /b`, [
    ['The last seat. The code is locked with synchronized.', 'a~l'],
    ['Ana on 1, Ben on 2.', 's>a free, s>b free'],
    ['synchronized knows only its own JVM.', 'l:b, L0!'],
    ['Both book.', 'a>s, b>s!, s.taken by=2 people:b'],
    ['Let ONE decide who sees both: the database.', '-l, s.taken by=ana:g, L1'],
    ['Ben: 0 rows. “Unfortunately just gone.”', 'b>s!, b:b'],
  ], 'if (seat.isFree()) seat.book(user);\nUPDATE seat SET taken_by = ? WHERE nr = ? AND taken_by IS NULL'),
  qa('Questions that come again.', [['is it CA?', 'does not exist', 'Breaks happen.'], ['exactly once?', 'at least once + key', 'Effect once.'], ['who is the leader?', 'majority', 'And a term number.'], ['clocks for order?', 'no', 'Versions.']], 'Always tell: what happens, what goes wrong, what does the user see.'),
  qa('What helps?', [['no answer', 'unknown, not “no”', 'Repeat with a key.'], ['two holders of a lock', 'rising number', 'Storage checks it.'], ['old values', 'read your own', 'From the leader.'], ['one decision', 'one decider', 'Mostly the database.']], 'Timeout, key, version, one decider.'),
];

const mono = [
  sc(`s one application /g
      a orders /v || b stock /v || c payment /v || d shipping /v
      n ? /h`, [
    ['A shop with four topics.', '-n, ^a,b,c,d'],
    ['Everything in one: deployed together.', 's>a, s>b, s>c, s>d'],
    ['Or each on its own: twenty services, twenty databases?', 's:d, a,b,c,d:h'],
    ['Or something in between.', '+n'],
    ['The question is not “how small”.', '^n'],
    ['But: what changes together?', 's:g, a,b,c,d:v'],
  ]),
  sc(`o order /v || s stock /v || d <db> one database /g
      a call: 10 ns /g || b one transaction /g || c renaming in the IDE /g || e one log /g`, [
    ['What you get for nothing.', '-a,b,c,e, o>s'],
    ['Nanoseconds. And no call gets lost.', '+a'],
    ['Both or neither.', '+b, o>d, s>d'],
    ['The compiler finds every place.', '+c'],
    ['One debugger, one log, one deployment.', '+e'],
    ['You give all that up when you split.', 'a,b,c,e:h'],
  ]),
  sc(`a order /b || b stock /b || c discount /b || d customer /b || e report /b
      t %tables;stock=who all writes here? /h`, [
    ['After some years.', 'a>b, b>c'],
    ['Everybody calls everybody.', 'c>a, d>b, e>d, a>e'],
    ['And reads the tables of the others.', 'a>t!, d>t!, e>t!'],
    ['Change one column?', 't:b'],
    ['Nobody dares to any more.', 'a,b,c,d,e:b'],
    ['Splitting this into services: the same ball, with a network in between.', 'L0'],
  ], 'missing walls, not the single process'),
  sc(`o shop.order /g || oi order.internal /d
      s shop.stock /g || si stock.internal /d
      p shop.payment /g || pi payment.internal /d`, [
    ['One application, but with walls.', '-oi,si,pi'],
    ['Cut by topic, not by layer.', '^o,s,p'],
    ['Each has something in front of the door …', 'o>s, s>o'],
    ['… and something behind it.', '+oi,si,pi, o~oi, s~si, p~pi'],
    ['Reach in through the wall? Forbidden.', 'o>si!'],
    ['Each has its own tables as well.', '^oi,si,pi'],
  ]),
  sc(`t @Test verify() /h
      o shop.order /g || s shop.stock /g || i shop.stock.internal.StockRow /d
      r red: order depends on non-exposed type /b`, [
    ['Walls on paper do not hold.', '-r, ^o,s'],
    ['Three lines of test.', 't>o, t>s, L0'],
    ['Somebody reaches in.', 'o>i!'],
    ['Red. With the exact place.', 't>>r!'],
    ['It draws the diagram as well.', '-r, o>s, o:g'],
  ], 'ApplicationModules.of(ShopApplication.class).verify();'),
  sc(`a orders /g || da <db> its own /g
      b stock /g || db <db> its own /g
      t team A: Tuesday /v || u team B: every hour /v`, [
    ['What makes a service? Not the number of lines.', '-t,u'],
    ['One business task.', '^a,b'],
    ['Its own data. Nobody else goes to them.', 'a>da, b>db, a>db!'],
    ['Asked for: over the interface.', 'a>b'],
    ['And goes out when ITS team wants to.', '+t,u, t>a, u>b'],
    ['If one of the three is missing, it is not one.', '^a,da,t'],
  ]),
  sc(`p page /v || a /v || b /v || c /v || d … 10 calls /h
      s $slow=1 % || v $available=99.9 %`, [
    ['The bill. Each call slow in 1 percent of cases.', 'a=1, b=2, c=3, p>a, p>b, p>c'],
    ['Ten calls: the page in 10 percent.', 'p>d, s=9.6 %:b, L0'],
    ['Each available 99.9 percent.', '^v'],
    ['Ten in a row: 99.0. That is 7 hours a month.', 'v=99.0 %:b, L1'],
    ['Plus: monitoring, tracing, contracts, on call.', '^d'],
    ['It must be worth that.', '^p'],
  ], '1 − 0.99¹⁰ = 9.6 %\n0.999¹⁰ = 99.0 %'),
  sc(`a teams block each other /g || b quite different load /g || c other language needed /g || d failure must stay apart /g
      e “modern” /b || f code is untidy /b || g everybody does it /b`, [
    ['Good reasons are concrete.', '-b,c,d,e,f,g, ^a'],
    ['Search needs 100 times as much as the rest.', '+b'],
    ['A piece in Python.', '+c'],
    ['If the report dies, one should still be able to buy.', '+d'],
    ['Bad reasons …', '+e'],
    ['… untidy? Then you will have untidy services.', '+f, +g'],
  ]),
  sc(`a customer /b || b order /b || c invoice /b || d <db> shared /b
      r release on Saturday: first a then b then c /b`, [
    ['The worst of both worlds.', '-r,d, a>b, b>c'],
    ['Everything goes out together, in a fixed order.', '+r'],
    ['One database for all.', '+d, a>d, b>d, c>d'],
    ['One falls over: all fall over.', 'b:b, a>b!, c>b!'],
    ['Many small ones, but ONE thing after all.', '^a,b,c'],
    ['Then rather put them back together.', 'L0'],
  ], 'distributed monolith'),
  sc(`o order /v || p price /g || e OrderPlaced /h
      m mail /v || s statistics /v || l points /v`, [
    ['A question. The answer is needed now.', '-e,m,s,l, o>p what does it cost?, p>o 42'],
    ['So wait: HTTP or gRPC.', '^p'],
    ['News: something has happened.', 'o>>e'],
    ['Nobody has to answer.', 'e>>m, e>>s, e>>l'],
    ['Mail is down? It gets it later.', 'm:b, m:h'],
    ['News instead of questions wherever possible.', '^e, L0'],
  ], 'question → synchronous        news → event'),
  sc(`c customers /v || g gateway /h || m old shop /b
      n stock: new /g || p payment: new /g`, [
    ['Write everything anew, two years, then switch over? Nearly always fails.', '-g,n,p, c>m'],
    ['Put something in front.', '+g, c>g, g>m'],
    ['Take ONE piece out.', '+n, g>n'],
    ['Problems? Turn the switch back.', '^g'],
    ['The next one.', '+p, g>p'],
    ['The old one gets smaller, the shop was never closed.', 'm:d'],
  ]),
  sc(`o order_line /v || s stock /h || j JOIN /b || f foreign key /b || t @Transactional /b
      a ask by interface /g || i only the id /g || g saga /g`, [
    ['Moving classes: a day. Tables: months.', '-a,i,g, o~s'],
    ['A report joins both.', 'o>j, s>j'],
    ['A foreign key. And a common transaction.', '^f,t'],
    ['Cut them ONE after another, still in the monolith.', 'j:d, +a, o/s'],
    ['Foreign key becomes a mere number.', 'f:d, +i'],
    ['One transaction becomes several.', 't:d, +g'],
    ['Only then move. Then it is easy.', '^a,i,g'],
  ]),
  sc(`a 5 people /v || b 40 people /v || c 300 people /v
      x one application; 5 modules /g || y monolith + 2 services /g || z many services + platform team /g`, [
    ['The same shop, three sizes.', '-x,y,z'],
    ['Three releases a day. Services would only slow them down.', 'a>>x'],
    ['Search and payment have good reasons.', 'b>>y'],
    ['Now the teams stand in each other’s way.', 'c>>z'],
    ['But you need people who only look after the platform.', '^z'],
  ]),
  qa('What to do?', [['new product', 'modular monolith', 'Boundaries are still moving.'], ['untidy', 'clean modules', 'Not services.'], ['teams block each other', 'cut along the teams', 'A good reason.'], ['released together', 'put them back together', 'Honestly.']], 'First walls, then a test, then a reason, then extract.'),
];

const tactical = [
  sc(`r “a placed order cannot be changed” /h
      s service: 2000 lines /b || c controller /b || q SQL /b || j nightly job: forgotten /b
      o Order /g`, [
    ['A rule. Where does it stand?', '-s,c,q,j,o, ^r'],
    ['Once in the service.', '+s, r>s'],
    ['Again in the controller, slightly different.', '+c, r>c'],
    ['And in a query.', '+q, r>q'],
    ['The nightly job knows nothing of it.', '+j, r>j!'],
    ['In one place that nobody can get past: the object itself.', '-s,c,q, +o, r>o, j>o!'],
  ]),
  sc(`a %Money;amount=10;currency=EUR /g || b %Money;amount=10;currency=EUR /g
      n new Money(-5 EUR) /b || p a.plus(b) /h || c %Money;amount=20;currency=EUR /g`, [
    ['Two notes of ten. Which is which? Does not matter.', '-n,p,c, a~b'],
    ['Same content: equal. A record.', 'L0'],
    ['Does not change. Adding gives a new one.', '+p, a>p, b>p, p>>c'],
    ['It checks itself when it is made.', '+n, n:b, L1'],
    ['So a wrong one never exists anywhere.', 'n:d, ^a,b'],
  ], 'record Money(BigDecimal amount, Currency currency)\nif (amount.signum() < 0) throw new IllegalArgumentException(…)'),
  sc(`o %Order 17;address=Pune;lines=2;state=OPEN /g || p %Order 18;address=Pune;lines=2;state=OPEN /h`, [
    ['Order 17.', '^o'],
    ['Address changes. Still 17.', 'o.address=Goa'],
    ['State too. Still 17.', 'o.state=PLACED'],
    ['And 18 with the same content: another one.', 'o.address=Pune, o.state=OPEN, ^o,p'],
    ['So compare only the id.', 'L0'],
    ['hashCode must not change when it is saved.', 'L1'],
  ], 'equals: id != null && id.equals(other.id)\nhashCode: getClass().hashCode()'),
  sc(`c caller /v || o Order (root) /g || l1 line: 2 × pen /v || l2 line: 1 × cup /v
      t $total=42`, [
    ['Total = sum of the lines. That concerns several objects.', 'o~l1, o~l2'],
    ['Reach for a line directly?', 'c>l1!, l1=line: 9 × pen:b, t=42:b'],
    ['The total is wrong. The rule is broken.', '^t'],
    ['Only through the root.', 'l1=line: 2 × pen:v, t=42, c>o changeQty(pen 9)'],
    ['It changes the line AND the total.', 'o>l1, l1=line: 9 × pen:g, t=112:g'],
    ['An aggregate: only valid as a whole.', '^o,l1,l2, L0'],
  ], 'order.changeQuantity("pen", 9);     // not: order.getLines().get(0).setQty(9)'),
  sc(`c Customer /h || o 4000 orders /b || p products /b || r reviews /b
      i customerId: 7 /g || k small aggregate /g`, [
    ['The customer has orders, they have products …', '-i,k, c~o, o~p, p~r'],
    ['Change the telephone number: load half the database.', 'c>o!, o>p!, p>r!'],
    ['Two people at once: conflict. Always.', 'c:b'],
    ['Only what a RULE holds together.', 'o,p,r:d, c/o, +k, c:g'],
    ['To others: only the number.', '+i, o>i'],
  ], 'record CustomerId(long value) { }'),
  sc(`o Order: placed /g || t transaction 1 /v || e OrderPlaced /h || u transaction 2 /v || p Points + 42 /g`, [
    ['Placing an order also gives points.', '-e,u,p, t~o'],
    ['Both in one transaction? Then a hanging points account blocks buying.', '+p, t>p!, p:b'],
    ['One transaction, ONE aggregate.', '-p, ^t,o'],
    ['Report what has happened.', 'o>>e'],
    ['A second one takes care of the points. A moment later.', 'e>>u, u>>p'],
    ['Ask the business: is a second later all right? Nearly always.', '^u'],
  ]),
  sc(`s service /v || i interface Orders /g || j JpaOrders /h || m in memory: for tests /v || d database
      l OrderLines repository? /b`, [
    ['For the business: a collection that survives switching off.', '-j,m,d,l, s>i, L0'],
    ['Behind it JPA.', '+j,d, i>j, j>d'],
    ['Or a map, in the test.', '+m, i>m'],
    ['One for each AGGREGATE.', '^i'],
    ['One for the lines? Then somebody gets past the root.', '+l, s>l!, l:d'],
  ], 'interface Orders { Optional<Order> byId(OrderId id); void save(Order order); }'),
  sc(`o Order.place() /g || e OrderPlaced(17 ana 42 €) /h
      m mail /v || p points /v || h history /v
      x PlaceOrder /b`, [
    ['Something has happened.', '-e,m,p,h,x, ^o'],
    ['A record, in the past tense. Nobody can refuse it any more.', 'o>>e, L0'],
    ['Whoever wants to reacts.', 'e>>m, e>>p, e>>h'],
    ['PlaceOrder would be a command: that CAN be refused.', '+x, x>o'],
    ['Send only when it is saved.', '^e, L1'],
  ], 'record OrderPlaced(OrderId order, CustomerId customer, Money total, Instant at) { }\n@TransactionalEventListener(phase = AFTER_COMMIT)'),
  sc(`a application service /h || d domain service /g || x Account A /v || y Account B /v || r repository /v`, [
    ['A transfer: does it belong to A or to B?', '-a,r, ^x,y'],
    ['Neither. A domain service: a rule without an owner.', 'd>x −50, d>y +50'],
    ['The application service has no rules.', '+a,r, ^a'],
    ['It loads …', 'a>r, r>a'],
    ['… lets the domain do it …', 'a>d'],
    ['… saves. Transaction round it.', 'a>r, L0'],
  ], '@Transactional void transfer(…) { var a = accounts.byId(…); … transfers.transfer(a, b, amount); accounts.save(a); … }'),
  sc(`o %Order;state=OPEN;getState()=;setState()= /b || s service 1: checks /v || t service 2: forgets /b
      n %Order;state=OPEN;place()=;cancel()= /g`, [
    ['Only getters and setters. The rules stand elsewhere.', '-n, ^o'],
    ['Service 1 checks and sets.', 's>o, o.state=PLACED'],
    ['Service 2 sets. Without checking.', 't>o!, o.state=OPEN:b'],
    ['Nobody can prevent it.', 'L0!'],
    ['Methods that say what is MEANT.', '-o, +n, s>n place(), n.state=PLACED:g, L1'],
    ['And they refuse. For everybody.', 't>n!, t:h'],
  ], 'order.setState(OPEN);\nvoid place() { if (state != OPEN) throw new AlreadyPlaced(id); state = PLACED; }'),
  sc(`o Order + @Entity /g || p protected Order() { } /h
      d Order (domain) /v || e OrderRow (@Entity) /h || m mapper /b`, [
    ['JPA wants an empty constructor. Pure doctrine wants none.', '-d,e,m, ^o'],
    ['Pragmatic: one class for both.', 'o~p, L0'],
    ['protected: nobody else uses it.', '^p'],
    ['Strict: two classes and a translator in between.', '+d,e,m, d>m, m>e'],
    ['Twice the work for each field.', 'm:b'],
    ['Begin with one. Separate when it really hurts.', 'd,e,m:d, ^o'],
  ], '@Entity class Order { protected Order() { }   Order(CustomerId customer) { … } }'),
  sc(`l $limit=1000 || s $open=0
      a order 600 /v || b order 600 /h || c %CreditAccount;open=0;version=1 /g`, [
    ['At most 1,000 open.', '-c, ^l'],
    ['Two orders at the same time. Both ask: 0 open.', 's>a 0, s>b 0'],
    ['600 is less than 1,000. Both fine!', 'a,b:g, s=1200:b'],
    ['The rule concerned something nobody owned.', '^s'],
    ['Make an aggregate of it: the credit account.', '+c, s=0:n, a>c reserve 600, c.open=600, c.version=2'],
    ['The second one: version old. Again: 1,200? No.', 'b>c!, b:b, L0'],
  ], 'creditAccount.reserve(Money.eur(600));   // checks limit, @Version'),
  qa('What is it?', [['value object', 'record', 'Checks itself.'], ['entity', 'id counts', 'No setters.'], ['aggregate', 'root + parts', 'One transaction.'], ['to others', 'only the id', 'And events.']], 'Load, ONE method, save, report.'),
];

const strategic = [
  sc(`c Customer /h
      s sales: credit limit; discount /v || p shipping: name; address; floor /v || a accounts: tax number /v || u support: 14 tickets /v
      g class Customer: 60 fields /b`, [
    ['What is a customer?', '-s,p,a,u,g, ^c'],
    ['Sales: somebody with a credit limit.', '+s, c>s'],
    ['Shipping: a name and a floor.', '+p, c>p'],
    ['Accounts, support: something else again.', '+a,u, c>a, c>u'],
    ['One class for all: 60 fields, and everybody has to join in the discussion.', '+g, s>g, p>g, a>g, u>g'],
    ['Four words that only sound alike.', '-g, ^s,p,a,u'],
  ]),
  sc(`e expert: “the policy lapses” /v
      a policy.setStatus(7) /b || b policy.lapse() /g
      t test: lapses_after_two_missed_payments /g`, [
    ['How does the expert say it?', '-b,t, ^e'],
    ['And how does it stand in the code?', 'e>a!, a:b'],
    ['Somebody has to translate, each time. And makes mistakes.', '^a'],
    ['The same word.', 'a:d, +b, e>b, b:g, L0'],
    ['In the test too. The expert can read it.', '+t, b>t'],
  ], 'policy.lapse();'),
  sc(`s sales /v || x %Customer;id=7;limit=1000 /v
      p shipping /h || y %Recipient;customerId=7;floor=3 /h`, [
    ['A border. Inside it a word means exactly ONE thing.', 's~x, p~y'],
    ['With sales: limit.', '^x'],
    ['With shipping it is called differently, and is different.', '^y'],
    ['What connects them? Only the number.', 'x~y'],
    ['“But that is double!” Only the word was.', '^x,y'],
    ['Each may change without asking.', 'x.limit=2000:g'],
  ]),
  sc(`a OrderPlaced /h || b PaymentReceived /h || c ParcelPacked /v || d ParcelDelivered /v || e InvoiceSent /g
      s sales /g || p shipping /v || i accounts /g`, [
    ['Sticky notes on a wall: what HAPPENS here?', '-b,c,d,e,s,p,i, ^a'],
    ['One after another, in time order.', '+b, +c, +d, +e'],
    ['Now look: where does the language change?', '^c'],
    ['Where does the person who knows change?', '+s, s~a, s~b'],
    ['There are the borders.', '+p,i, p~c, p~d, i~e'],
    ['Not at the tables. Those show the past.', '^s,p,i'],
  ]),
  sc(`k core: planning the routes /g || s supporting: driver’s roster /h || g generic: invoices /d
      b best people; own code /g || o simple; good enough /h || c buy /d`, [
    ['Not everything deserves the best code.', '-b,o,c'],
    ['What do we live on? The routes.', 'k>>b'],
    ['Needed, but does not win customers.', 's>>o'],
    ['Everybody has it: buy.', 'g>>c'],
    ['Often it is the other way round: the most beautiful code is in the login.', 'g:b, L0'],
  ], 'where do your best people sit?'),
  sc(`u catalogue (upstream) /h || d shop (downstream) /v
      a partnership /g || b customer and supplier /h || c conformist /b || e own translator /g`, [
    ['Who depends on whom?', '-a,b,c,e, u>d'],
    ['Upstream renames a field. Downstream has to live with it.', 'u>d!, d:b'],
    ['Do they talk to each other as equals?', '+a'],
    ['May you make wishes?', '+b'],
    ['Or do you take what comes?', '+c'],
    ['Then at least protect yourself.', '+e, e>d, d:g'],
  ]),
  sc(`o %ERP;KNDNR="0004711 ";STAT_CD="G";DT=20261231 /b
      t translator /h
      n %Customer;id=4711;state=BLOCKED;until=2026-12-31 /g`, [
    ['What the old system delivers.', '-t,n, ^o'],
    ['Let that into your model?', 'o.STAT_CD="G":b'],
    ['Then in two years everybody writes STAT_CD.', 'o:b'],
    ['One class at the border.', '+t, o>t'],
    ['Space gone, G becomes BLOCKED, a real date.', 't>>n, L0'],
    ['The old one is replaced? Only the translator changes.', 'o:d, ^t'],
  ], 'Customer toCustomer(ErpKunde k)'),
  sc(`s OrderService /v || t translator /g || e ErpKunde /b || a ArchUnit test /g`, [
    ['The way.', '-a, s>t, t>e'],
    ['Somebody is in a hurry.', 's>e!, s:b'],
    ['The wall has a hole. Nobody notices.', '^s'],
    ['A test does.', '+a, a>s!, L0'],
    ['Back to the path.', 's:v, s>t, a:g'],
  ], 'noClasses().that().resideOutsideOfPackage("..erp..").should().dependOnClassesThat().resideInAPackage("..erp.generated..")'),
  sc(`c catalogue /g || p one API; documented format /h
      a shop /v || b app /v || d partner /v || e … 10 users /v`, [
    ['Ten users, ten wishes.', '-p, a>c, b>c, d>c, e>c'],
    ['A special route for each? The team does nothing else any more.', 'c:b'],
    ['One API for all.', '+p, c>p, p>a, p>b, p>d, p>e, c:g'],
    ['With a format that is described and versioned.', '^p, L0'],
    ['It is a translation too: inside it may look different.', '^c'],
  ], 'OpenAPI · AsyncAPI · Protobuf'),
  sc(`a team A /v || k Money; CustomerId /g || b team B /h
      g CustomerDto; OrderUtils; 200 classes /b`, [
    ['Both need Money.', '-g, a>k, b>k'],
    ['Small, stable, well tested: good.', 'k:g'],
    ['Then this comes along, and that …', '+g, k>g'],
    ['Every change needs both teams. And a common release.', 'a>g!, b>g!, a,b:b'],
    ['Keep it tiny. Or simply copy.', '-g, a:v, b:h, ^k'],
  ]),
  sc(`f front-end team /v || b back-end team /h || d database team /g
      x layer /v || y layer /h || z layer /g
      s team order /g || t team shipping /g`, [
    ['Three teams.', '-x,y,z,s,t, ^f,b,d'],
    ['Guess what the system looks like.', 'f>>x, b>>y, d>>z'],
    ['For every feature three teams and three meetings.', 'x>y!, y>z!'],
    ['Conway, 1968: the system copies the organisation.', '^x,y,z'],
    ['So cut the TEAMS the way you want the system.', '-f,b,d,x,y,z, +s,t'],
  ]),
  sc(`t %orders;status=PLACED /b || s sales: COMPLETED = paid /v || p shipping: COMPLETED = handed over /h
      a %sales.order;payment=PAID /g || b %shipping.parcel;state=TO_PACK /g`, [
    ['One table, one column.', '-a,b, ^t'],
    ['Paid: sales sets COMPLETED.', 's>t, t.status=COMPLETED'],
    ['Shipping reads: ah, already gone.', 't>p, p:b'],
    ['Nobody packs. 300 customers wait.', 't:b'],
    ['Two worlds, two models.', '-t, +a,b, s>a, p>b, p:h'],
    ['And in between an event.', 'a>b OrderPaid, L0'],
  ], 'record OrderPaid(long orderId, Instant at) { }'),
  qa('What does it mean?', [['how large is a service?', 'at most one context', 'Never half of one.'], ['one word, two meanings', 'two models', 'Common number.'], ['foreign, ugly model', 'translator', 'With a test.'], ['your best people', 'to the core', 'Buy the login.']], 'Language → border → map → team → module → perhaps a service.'),
];

const saga = [
  sc(`o order /v || s stock /h || p payment /g
      d <db> /d || e <db> /d || f <db> /d
      t @Transactional /b`, [
    ['Before: one method, one transaction.', '-d,e,f, t~o, t~s, t~p'],
    ['Payment refused? Everything back, by itself.', 'p:b, t:g'],
    ['Now three services, three databases.', '+d,e,f, p:g, o~d, s~e, p~f'],
    ['The annotation reaches only as far as its own.', 't:b, t/s, t/p'],
    ['Stock reserved, payment refused. And now?', 's:h, p:b'],
    ['Nobody takes anything back.', '^s'],
  ]),
  sc(`a T1 reserve stock /g || b T2 charge /g || c T3 book shipping /b
      x C1 release /h || y C2 refund /h`, [
    ['A chain of small transactions.', '-b,c,x,y, ^a'],
    ['Each final at once.', '+b, a>b'],
    ['The third fails.', '+c, b>c!'],
    ['Go back: undo the second …', '+y, c>y, b:d'],
    ['… and the first. In reverse order.', '+x, y>x, a:d'],
    ['Not a rollback: a counter-booking. The customer sees both.', '^x,y, L0'],
  ], 'refund ≠ rollback'),
  sc(`k OrderSaga /h || d %saga 17;step=1;waiting for=stock /g
      s stock /v || p payment /v || v shipping /v`, [
    ['One conductor who knows the sequence.', 'k~d'],
    ['“Reserve.”', 'k>s, s>k ok'],
    ['Note down how far we are.', 'd.step=2, d.waiting for=payment'],
    ['“Charge.”', 'k>p'],
    ['Crash! After the start: read the note, go on.', 'k:b, k:h, d>k'],
    ['No answer after 10 minutes? It notices, and turns round.', 'p>k!, k>s release'],
    ['In one place one can see what is going on.', '^k,d'],
  ]),
  sc(`o order /v || e1 OrderPlaced /h || s stock /v || e2 StockReserved /h || p payment /v || e3 PaymentReceived /h`, [
    ['Without a conductor: everybody listens.', '-e1,s,e2,p,e3, ^o'],
    ['“An order!”', 'o>>e1'],
    ['Stock hears it, and reports in turn.', 'e1>>s, s>>e2'],
    ['Payment hears that.', 'e2>>p, p>>e3'],
    ['Nobody knows anybody. Lovely, for two or three steps.', '^o,s,p'],
    ['With eight nobody knows any longer what happens when.', 'o,s,p:b'],
  ]),
  sc(`s %lamp;stock=1;state=free /g || a saga A /v || b saga B /h`, [
    ['Between the steps everybody sees the half-finished state.', 'a>s'],
    ['A has only just begun. The lamp still looks free.', 's>b free!, b:b'],
    ['B sells it too.', 'b>s!, s.stock=-1:b'],
    ['Say openly that something is in progress.', 's.stock=1, s.state=RESERVED by A:h'],
    ['B sees: reserved. Waits or takes another.', 'b>s!, b:h'],
    ['PENDING is a state of the business, not a makeshift.', 's:g, L0'],
  ], 'PENDING → CONFIRMED | CANCELLED'),
  sc(`r release(order 17) /h || q release(order 17) again /b
      s $stock=9 || t %reservations;17=reserved /g || e release before reserve /b`, [
    ['Messages come at least once. So perhaps twice.', '-q,t,e, r>s, s=10'],
    ['“Plus one” twice: more than on the shelf.', '+q, q>s!, s=11:b'],
    ['Do not count. Set the state of reservation 17.', '+t, s=9:n, r>t, t.17=released, s=10:g'],
    ['Second time: is released already.', 'q>t, s=10:g'],
    ['Too early? Remember it, so that the late one finds: cancelled.', '+e, e>t, t.17=cancelled:h'],
    ['And if it does not work at all? An alarm, a person.', '^t'],
  ]),
  sc(`s service /v || d %database;order=– /g || x crash /b || k Kafka /h || p shipping /v`, [
    ['Save, then send. Two lines.', '-x, L0'],
    ['Saved.', 's>d, d.order=17'],
    ['Exactly now the process dies.', '+x, x>s!, s:b'],
    ['Nobody learns of 17. No parcel, ever.', 'k:d, p:d'],
    ['The other way round? Then a parcel without an order.', '-x, d.order=–, s>k, k>p, p:b, L1!'],
    ['Two systems have no common commit.', '^d,k'],
  ], 'orders.save(order); kafka.send(event);\nkafka.send(event); orders.save(order);'),
  sc(`t %one database;orders=–;outbox=– /g || r relay /h || k Kafka /h || p shipping: inbox /g`, [
    ['The event becomes a ROW. In the same database.', '^t'],
    ['One transaction: both or neither.', 't.orders=17, t.outbox=OrderPlaced 17, L0'],
    ['Somebody goes round and collects.', 'r>t, t>r'],
    ['Off.', 'r>k, k>p'],
    ['Tick it off. Crash before that? Then it sends twice.', 't.outbox=OrderPlaced 17 ✓:g'],
    ['So the receiver notes which ones it has already had.', '^p, L1'],
  ], 'insert into orders …; insert into outbox …; commit;\ninsert into inbox(message_id) …   -- duplicate key: skip'),
  sc(`p @Scheduled: every second /v || c Debezium: reads the log of the database /h || m Spring Modulith /g
      x 30 lines; 1 s late || y at once; one more thing to run || z a starter; retries at start`, [
    ['Who empties the outbox?', '-x,y,z'],
    ['Look every second. Simple, enough for most.', 'p>>x, L0'],
    ['Read along in the write-ahead log.', 'c>>y'],
    ['Or ready-made.', 'm>>z'],
    ['And somebody has to delete the old rows.', '^x'],
  ], 'select … where sent_at is null order by id limit 100 for update skip locked'),
  sc(`a orders /v || b payment /v || c shipping /v || d products /v
      v %my_orders;17=lamp · paid · DHL 88 /g || u page /g`, [
    ['One page needs data from four services.', '-v, u>a, u>b, u>c, u>d'],
    ['Four calls for each row. Slow.', 'u:b'],
    ['A table of its own, exactly as the page needs it.', '+v, ^v'],
    ['The events keep it up to date.', 'a>v, b>v, c>v, d>v'],
    ['One read.', 'v>u, u:g'],
    ['A second late. Say so, or show your own change at once.', '^v'],
  ]),
  sc(`e1 Opened /v || e2 Deposited 100 /g || e3 Withdrew 30 /b || e4 Deposited 50 /g
      b $balance=0 || s snapshot /h`, [
    ['Normally you store: 120. And how did it come about?', '-e1,e2,e3,e4,s, b=120'],
    ['Here only what HAPPENED is stored.', '+e1, b=0'],
    ['100.', '+e2, b=100'],
    ['70.', '+e3, b=70'],
    ['120. Calculated from the history.', '+e4, b=120:g'],
    ['A million events? Take a snapshot now and then.', '+s'],
    ['Deleting, changing the format: hard. Only where the history IS the business.', '^e1,e2,e3,e4'],
  ]),
  sc(`o 212 orders: paid /b || p parcels: 0 /b || g gap: save … send /b || r rolling update /h
      x outbox /g || q query: paid but no parcel /g`, [
    ['212 paid, no parcel. After a deployment.', '-g,r,x,q, ^o,p'],
    ['Pods were stopped. Some exactly in the gap.', '+r,g, r>g!'],
    ['Saved, but never sent.', 'g>o!'],
    ['First help the customers: find them and send again.', '+q, q>o, p=parcels: 212:g, o:g'],
    ['Then close the gap.', '-g, +x, r:g'],
    ['And let the query run daily.', '^q'],
  ]),
  sc(`a does it belong in one service? /g || b can the second step wait? /g || c is a check beforehand enough? /h || s saga /b`, [
    ['The best saga is the one you do not need.', '-b,c, s:b'],
    ['Three steps, always together? Then ONE service.', '^a'],
    ['Only one can fail? Do that one first, the rest by event.', '+b'],
    ['Sometimes “sorry, sold out” with a voucher is enough.', '+c'],
    ['Only then.', 's:h'],
  ]),
  qa('What for what?', [['several services', 'saga', 'With counter-bookings.'], ['many steps', 'conductor', 'With a stored state.'], ['event must not get lost', 'outbox', 'Same transaction.'], ['comes twice', 'inbox', 'Note the number.'], ['page from four sources', 'own read table', 'By events.']], 'Local transaction + outbox → relay → inbox + local transaction.'),
];

const contracts = [
  sc(`s stock: qty → quantity /h || o order /v || i invoice /v || r report /v || p partner outside /v
      t Tuesday? /b`, [
    ['The field is to be called differently.', '-t, ^s'],
    ['In the monolith: a second with the IDE.', '^o,i,r'],
    ['Here nobody sees who reads it.', 's>o!, s>i!, s>r!, s>p!'],
    ['Ask everybody? A common release?', '+t, o,i,r,p:b'],
    ['We want to deploy on Tuesday, without asking anybody.', 't:h'],
    ['For that you need rules about what may change.', 't:g, o,i,r,p:v'],
  ]),
  sc(`f %visible;path=/stock;amount=number;status=200 404 /v
      m %invisible;currency=cents or euros?;empty list=null or [ ]?;how fast=200 ms;twice=harmless? /b`, [
    ['What is agreed?', '-m, ^f'],
    ['Fields, types, status codes: that can be written down.', 'L0'],
    ['But is the amount in cents?', '+m, m.currency=cents or euros?:h'],
    ['Is “nothing” null or an empty list?', 'm.empty list=null or [ ]?:h'],
    ['How quick? May one repeat it?', 'm.how fast=200 ms:h, m.twice=harmless?:h'],
    ['Changing this breaks others too. Without any tool noticing.', 'm:b'],
  ], 'OpenAPI · Protobuf · Avro · JSON Schema'),
  sc(`o <server> old: v1 /v || n <server> new: v2 /g
      a old data /v || b new data /g`, [
    ['During a rolling update both are running.', '^o,n'],
    ['New one reads old data: backward.', 'a>n, n:g'],
    ['OLD one reads new data: forward!', 'b>o, o:h'],
    ['Both occur at the same time.', 'a>n, b>o'],
    ['And in Kafka old messages lie around for weeks.', '^a'],
    ['So always think of both directions.', 'o,n:g'],
  ]),
  sc(`p provider: SHIPPED new /h || c %enum Status;PLACED=✓;PAID=✓ /v || e InvalidFormatException /b || u UNKNOWN /g`, [
    ['The provider only ADDS something.', '-e,u, ^p'],
    ['The user knows two values.', '^c'],
    ['SHIPPED? Never heard of it.', 'p>c! SHIPPED'],
    ['Exception. The whole order cannot be read.', 'c>>e!, L0!'],
    ['A place for everything unknown.', '-e, +u, p>c SHIPPED, c>u, L1'],
    ['Then goes on, and can show “something else”.', 'c:g'],
  ], 'Cannot deserialize value of type Status from "SHIPPED"\n@JsonEnumDefaultValue UNKNOWN'),
  sc(`j {"sku" "quantity" "color" "weight" … 40} /h || r %record Stock;sku=;quantity= /g || x copied class: 40 fields /b`, [
    ['The answer has 40 fields. You need two.', '-r,x, ^j'],
    ['Take over their class? Then every change hits you.', '+x, j>x!, x:b'],
    ['Your own record, with only these two.', '-x, +r, j>r, r.sku=lamp, r.quantity=7'],
    ['Ignore the rest.', '^r, L0'],
    ['39 changes a year? You notice two of them.', 'r:g'],
  ], '@JsonIgnoreProperties(ignoreUnknown = true)   // Jackson 3: default'),
  sc(`p %provider;qty=7;quantity= /g
      a order /v || b invoice /v || c report /v
      m $reads of qty=3`, [
    ['Rename in three steps, without a common release.', '^p'],
    ['Expand: send BOTH.', 'p.quantity=7'],
    ['Nobody is broken.', '^a,b,c'],
    ['Each changes over when it suits them.', 'a:g, m=2, b:g, m=1'],
    ['Measure: does anybody still read it?', 'c:g, m=0:g'],
    ['Only then contract.', 'p.qty=–, L0'],
  ], 'expand → migrate → contract'),
  sc(`a /v1/stock /v || b /v2/stock /g || t %stock;places=3 /h
      x bugs: repair twice /b || w end: 1 March /h`, [
    ['The meaning changes: several places instead of one.', '-b,x,w, t>a'],
    ['Adding does not help there.', 'a:b'],
    ['A second version, side by side.', '+b, t>b, a:v'],
    ['Costs: everything twice, until the last one is gone.', '+x'],
    ['So set an end, and count.', '+w, a:d, L0'],
    ['Never more than two.', '^a,b'],
  ], 'Deprecation: …   Sunset: Sun, 01 Mar 2027 00:00:00 GMT'),
  sc(`e shared test environment: 30 services /b
      a order ✓ /g || b stock ✗ /b || c payment ? /h || d mail (old version) /b
      q queue for the environment /b`, [
    ['Install everything together and test. Obvious?', '-a,b,c,d,q, ^e'],
    ['With three: works.', '+a'],
    ['With thirty something is always broken.', '+b, +c, +d'],
    ['Red. Whose fault is it? Nobody knows.', 'e:b'],
    ['And everybody queues up for it.', '+q'],
    ['Keep a few of them. But not as a proof.', 'e:d'],
  ]),
  sc(`c user: order /v || k %expectation;ask=GET /stock/lamp;status=200;quantity=number /g || p provider: stock /h
      m its test uses it as a stub /v || v its build checks itself against it /h`, [
    ['The user writes down what it needs. No more.', '-m,v, c>k'],
    ['Used once here …', 'k>c, +m, c~m'],
    ['… and once there.', 'k>p, +v, p~v'],
    ['The provider renames the field?', 'p:b, k.quantity=missing!:b'],
    ['Its own build turns red, with the name of the user.', 'v:b'],
    ['And fields nobody mentions it may delete.', '^k'],
  ]),
  sc(`p Pact /g || s Spring Cloud Contract /g || o OpenAPI diff /h || r schema registry /h
      a user writes || b provider writes || c compares two versions || d for messages`, [
    ['Four tools.', '-a,b,c,d'],
    ['Begins with the user.', 'p>>a, L0'],
    ['Lies with the provider.', 's>>b'],
    ['“Is that a break?” Even without knowing the users.', 'o>>c'],
    ['Refuses incompatible formats already when registering.', 'r>>d'],
  ], 'can-i-deploy'),
  sc(`a order /v || pa proxy /h || pb proxy /h || b stock /g
      t TLS both ways /g || r retries; limits /g || m metrics /g || x idempotent? /b`, [
    ['Encrypt, repeat, measure: in each of 30 services?', '-pa,pb,t,r,m,x, a>b'],
    ['A small proxy beside each one.', '+pa,pb, a>pa, pa>pb, pb>b'],
    ['It does that. In every language.', '+t,r,m'],
    ['5 percent to the new version: also there.', 'pa>pb'],
    ['But whether twice is harmless it does not know.', '+x, r>x!'],
    ['And it is one more thing to look after.', '^pa,pb'],
  ]),
  sc(`c customer service: faxNumber away /h || g search in all repositories: 0 hits /g
      h hospital chain: invoices gone /b || p partner’s program /b
      l access log per user /g`, [
    ['A field nobody needs any more.', '-g,h,p,l, ^c'],
    ['Searched everywhere: nothing.', '+g'],
    ['Deleted. Two days later:', '+h, c>h!'],
    ['A program outside. Not in our repositories.', '+p, p>c!'],
    ['Do not look at the code. Look at who CALLS.', '-g, +l, l>c, l:g'],
    ['Announce, count, then delete.', 'L0'],
  ], 'Deprecation + one key per consumer'),
  qa('May I do that?', [['new field in the answer', 'yes', 'If the others are tolerant.'], ['new required field', 'no', 'Make it optional.'], ['rename', 'in three steps', 'Expand, migrate, contract.'], ['new enum value', 'careful', 'UNKNOWN.'], ['new meaning', 'version 2', 'With an end.']], 'A compatible change is a release without a meeting.'),
];

export default {
  'distributed-fundamentals': lesson([Qn, 'Eight fallacies', 'Lost answer', 'Slow or dead', 'CAP', 'PACELC', 'Consistency models', 'Quorums', 'Clocks', 'Lamport clocks', 'Consensus', 'Two-phase commit', 'Last seat', 'Interview', R], fund),
  'monolith-to-microservices': lesson([Qn, 'Monolith', 'Big ball of mud', 'Modular monolith', 'Spring Modulith', 'Microservice', 'Price', 'When to split', 'Distributed monolith', 'Talking', 'Strangler fig', 'Separating data', 'Case', R], mono),
  'ddd-tactical-java': lesson([Qn, 'Value object', 'Entity', 'Aggregate', 'Too large', 'One per transaction', 'Repository', 'Domain events', 'Services', 'Anemic model', 'JPA and domain', 'Case', R], tactical),
  'ddd-strategic': lesson([Qn, 'Ubiquitous language', 'Bounded context', 'Finding borders', 'Subdomains', 'Context map', 'Anti-corruption', 'Guarding it', 'Published language', 'Shared kernel', 'Conway’s law', 'Case', R], strategic),
  'saga-outbox-cqrs-java': lesson([Qn, 'Saga', 'Orchestration', 'Choreography', 'Lacking isolation', 'Bad compensations', 'Dual write', 'Outbox', 'Tools', 'CQRS', 'Event sourcing', 'Case', 'Do I need it?', R], saga),
  'service-contracts': lesson([Qn, 'What is agreed', 'Two directions', 'New enum value', 'Tolerant reader', 'Expand and contract', 'Versions', 'End-to-end tests', 'Consumer-driven', 'Tools', 'Service mesh', 'Case', R], contracts),
};
