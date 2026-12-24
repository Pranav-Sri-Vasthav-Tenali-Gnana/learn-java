import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', S = 'Scope', E = 'Entities', TQ = 'Tests, questions', R = 'Rules';

const flight = [
  sc(`t traveller /v || p your portal /g || a airline 1 /h || b airline 2 /h
      s1 hold leg 1 /h || s2 hold leg 2 /h || s3 pay /h || s4 issue the ticket /g`, [
    ['Bangalore to Frankfurt, please.', '-s1,s2,s3,s4, t>p'],
    ['The seat does not belong to you.', '^a,b'],
    ['Ask airline 1.', '+s1, p>a'],
    ['Ask airline 2.', '+s2, p>b'],
    ['Pay, and only then the ticket.', '+s3, +s4, s3>s4'],
    ['Everything in between can fail.', '^s1,s2,s3'],
  ]),
  sc(`y YOU: search; offer; booking; payment /g || x NOT you: seats; prices; aircraft /b
      g interface AirlineGateway: hold; confirm; release /h || a Emirates /v || b Lufthansa /v || c the next one /v`, [
    ['An airline, or somebody in between?', '-g,a,b,c, ^y'],
    ['In between. That is the most important limit.', '^x'],
    ['Each airline speaks differently.', '+a, +b, +c'],
    ['You see only three words.', '+g, g>a, g>b, g>c, L0'],
    ['Several stops, several people: yes. Baggage, meals: not now.', '^y'],
  ], 'interface AirlineGateway { String hold(…); void confirm(String); void release(String); }'),
  sc(`a LH 755 /v || b LH 755 on 5 March /g || c leg 2 of trip K7QX2M /h
      a1 a plan: daily /v || b1 aircraft; times; seats /g || c1 this traveller on it /h`, [
    ['Three things are called “flight”.', '-a1,b1,c1, ^a,b,c'],
    ['A number. It flies every day.', 'a>>a1'],
    ['On ONE day. Only this can be booked.', 'b>>b1, L0'],
    ['And this belongs to somebody’s trip.', 'c>>c1'],
    ['Mix them up, and you sell the 5th for the 6th.', '^a,b'],
  ], 'record FlightKey(String number, LocalDate departureDate) {}'),
  sc(`d 03:20 Bangalore /v || a 09:05 Frankfurt /v || x 5 h 45? /b
      u1 21:50 UTC /g || u2 08:05 UTC /g || r 10 h 15 /g`, [
    ['On the ticket. How long does it take?', '-u1,u2,r,x, ^d,a'],
    ['Simply subtract?', '+x, d>x, a>x!'],
    ['The clocks are in different places.', 'x:b, ^x'],
    ['Put both on the same clock.', '-x, d>>u1, a>>u2'],
    ['Now subtract.', '+r, u1>r, u2>r, L0'],
    ['Without a zone one can even land before starting.', '^r'],
  ], 'Duration.between(dep, arr)      // ZonedDateTime, not LocalDateTime'),
  sc(`b Bangalore /v || d Dubai: lands 05:30 /h || f Frankfurt /g
      t1 06:10 too short /b || t2 08:30 ✓ /g || t3 14:15 ✓ /g || t4 23:00 too long /b`, [
    ['Airports are points, flights are lines.', '-t1,t2,t3,t4, b~d, d~f'],
    ['But a line is only there at certain TIMES.', 'b>d'],
    ['40 minutes to change? Too short.', '+t1, d>t1!'],
    ['These fit.', '+t2,t3, d>t2, d>t3'],
    ['Half a day waiting: no.', '+t4, d>t4!'],
    ['Sorted by time: only cut the right piece out.', '^t2,t3, t2>f, L0'],
  ], 'byAirport.get(at).subMap(arrival.plus(min), true, arrival.plus(max), true)'),
  sc(`a 480 €; 10 h; 1 stop /g || b 520 €; 12 h; 2 stops /b || c 610 €; 9 h; direct /g || d 430 €; 16 h; 1 stop /g || s thousands found /v
      k sort: price; time; departure /h`, [
    ['Far too many.', '-k, ^s'],
    ['Look at the second one.', '^b'],
    ['Dearer, longer AND more stops than the first.', 'a>b!, b:b'],
    ['Nobody wants that. Away.', 'b:d, L0'],
    ['The others: each is best at something.', '^a,c,d'],
    ['Only now sort, as the user likes.', '+k'],
  ], 'dominates(a, b) = a ≤ b in price, duration and stops, and not equal'),
  sc(`a 199: 2 left~80 /g || b 249: 40 left~230 /v || c 329: 60 left~330 /h
      p three people /v || r 3 × 249 = 747 /g || q %Quote;total=747;valid=minutes /g`, [
    ['The same seat, different prices. Sold in buckets.', '-r,q, ^a,b,c'],
    ['Three people.', '^p'],
    ['The cheap one has only two left.', 'p>a!, a:d'],
    ['So all three from the next.', 'p>b, L0'],
    ['That is why the price jumps while you look.', '+r, b>r'],
    ['Write down an offer. For minutes, not for ever.', 'r>>q'],
  ], 'buckets.stream().filter(b -> b.left() >= n).findFirst()'),
  sc(`a Emirates: Bangalore–Dubai ✓ /g || b Lufthansa: Dubai–Frankfurt ✗ sold out /b || c customer /v
      x a ticket to Dubai. Nobody wants it /b || d @Transactional: only YOUR database /h
      s1 success /g || s2 failure /b || s3 unknown /h`, [
    ['First leg: confirmed.', '-b,x,d,s1,s2,s3, c>a'],
    ['Second leg: full.', '+b, c>b!'],
    ['Now you are stuck in Dubai.', '+x, x:b'],
    ['Simply roll back? That does not reach the airline.', '+d, d>a!'],
    ['And each answer has three possibilities, not two.', '+s1,s2,s3, ^s3'],
  ]),
  sc(`h1 hold leg 1 /g || h2 hold leg 2 /g || p reserve money /g || c1 confirm 1 /v || c2 confirm 2 ✗ /b
      u1 release 1 /h || u2 release 2 /h || u3 free the money /h`, [
    ['First what is easy to take back.', '-u1,u2,u3,c1,c2, ^h1, L0'],
    ['Hold both. Costs nothing.', 'h1>h2'],
    ['Only reserve the money.', 'h2>p'],
    ['Now it gets serious. And something breaks.', '+c1, p>c1, +c2, c1>c2!, c1:d'],
    ['Back, step by step, in reverse.', 'p>>u3, p:d, h2>>u2, h2:d, L1'],
    ['Until everything is clean again.', 'h1>>u1, h1:d'],
  ], 's.run(); done.push(s);\ncatch (…) { while (!done.isEmpty()) done.pop().undo(); }'),
  sc(`y you /v || l log: leg2 SENT key K7-leg2 /h || a airline /g || t no answer /b || x new request without a key: TWO seats /b || r HELD #LH77 /g`, [
    ['Write down first WHAT you are sending.', '-t,x,r, y>l, L0'],
    ['Then ask.', 'y>a'],
    ['Silence. Did it work? You do not know.', '+t, a>t!'],
    ['Simply again?', '+x, x>a!'],
    ['With the SAME key.', '-x,t, y>a K7-leg2'],
    ['“I know that one”: the same answer. One seat.', 'a>>r, L1'],
  ], 'log.save(step, SENT, key); ref = gateway.hold(key, …);\nlog.save(step, DONE, ref);'),
  sc(`a 100234 /b || a1 next: 100235: a stranger’s trip /b || b K7QX2M /g || c without 0 O 1 I /h || n $possible=1.07 billion || d taken? draw again /v`, [
    ['A code one reads out on the phone.', '-a1,b,c,n,d, ^a'],
    ['Numbers in a row? Anybody can count one further.', 'a>>a1!'],
    ['By chance, six characters.', '-a1, a:d, +b'],
    ['Zero or O? Leave them out.', '+c'],
    ['32 to the power of 6.', '+n'],
    ['Already there? Another one.', '+d, L0'],
  ], 'while (bookings.putIfAbsent(code = random6(), booking) != null) { }'),
  sc(`h0 coupon|leg 1|leg 2
      a0 Asha|FLOWN|OPEN
      r0 Ravi|FLOWN|OPEN
      x status of the booking? /b || d partly refunded: calculated /g`, [
    ['Two people, two legs. Four small tickets.', '-d,x, ^a0,r0'],
    ['The first leg is over.', 'a01:g, r01:g'],
    ['Ravi does not fly back.', 'r02=REFUNDED:b'],
    ['Is the booking now cancelled? Yes and no.', '+x, x:b'],
    ['Each small ticket has its own state.', '-x, L0'],
    ['That of the whole is calculated from them.', '+d, ^a0,r0'],
  ], 'record Coupon(int passenger, FlightKey leg, State state) {}'),
  qa('How do you test it?', [['break each step', 'k = 1 … n', 'Afterwards all clean?'], ['an airline is slow', 'time limit each', 'Show the others.'], ['price rises', 'new offer', 'Agree again.'], ['and back', 'two trips; one booking', 'One saga.']], 'Let it fail after EVERY step.'),
  qa('What to remember.', [['which flight?', 'number + date', 'Not the number.'], ['time', 'with a zone', 'Never without.'], ['price', 'offer with an end', 'Ask again.'], ['two airlines', 'hold; pay; confirm', 'With a way back.'], ['no answer', 'same key', 'Ask again.']], 'Success · failure · unknown.'),
];

const food = [
  sc(`c customer /v || r restaurant /h || d rider /g || s support /v || o the order /g`, [
    ['Chooses, pays.', 'c>o'],
    ['Accepts, cooks.', 'r>o'],
    ['Collects, brings.', 'd>o'],
    ['Helps when something goes wrong.', 's>o'],
    ['One order, four who pull at it.', '^c,r,d,s'],
    ['Who may do what, and when? That is the question.', '^o, L0'],
  ], 'cart → place → accept → cook → pick up → deliver'),
  sc(`c Cart: may change /v || p Pricing: only calculates /h || o Order: what was agreed /g || d Delivery: rider; way /g
      x search; ratings; chat: not now /d || q “Where shall I go deep?” /h`, [
    ['Too large for 45 minutes. Four parts.', '-x,q, ^c'],
    ['Choice, price, agreement, way.', 'c>p, p>o, o>d'],
    ['These not.', '+x'],
    ['And then ask.', '+q'],
    ['The interviewer chooses. You have shown that you see the whole.', '^q'],
  ]),
  sc(`m %menu;Masala Dosa=120 /v || c %cart;dish=→ menu;price=120 /h || o %order;name=Masala Dosa;price=120 /g`, [
    ['The cart only POINTS to the dish.', '-o, c>m'],
    ['Ordered: now everything is COPIED.', '+o, c>o, L0'],
    ['Tomorrow it costs 140.', 'm.Masala Dosa=140:h'],
    ['The cart shows the new price. Right.', 'c.price=140:h'],
    ['The order the old one. Also right!', 'o.price=120:g'],
    ['A bill does not change afterwards.', '^o'],
  ], 'record Line(String name, long unitCents, int quantity) {}   // copied, not referenced'),
  sc(`a dishes 500~400 /v
      b packing 20~150 /v
      c WELCOME20 −100~200 /g
      d delivery 40~170 /v || e tax 23~150 /v
      s $together=0`, [
    ['Why 483?', '-b,c,d,e, s=500, ^a'],
    ['Line by line.', '+b, s=520'],
    ['The voucher.', '+c, s=420:g'],
    ['The way, the tax.', '+d, +e, s=483'],
    ['A list, not only a number. Then support can explain it.', '^a,b,c,d,e, L0'],
    ['A new rule is a new line.', '^s'],
  ], 'List.of(new Items(), new Packing(), new Coupon(20, 100_00), new DeliveryFee(), new Tax(5))'),
  sc(`t discount 100.00 for three dishes /v
      a 33.33 /v || b 33.33 /v || c 33.33 /v || s $sum=99.99
      q 5 % of 333 cents = 16.65 → 17 /h`, [
    ['Divide by three.', '-q, t>a, t>b, t>c'],
    ['Together?', '^s, s=99.99:b'],
    ['A cent is missing. Somebody will ask.', 's:b'],
    ['The first one takes it.', 'a=33.34:g, s=100.00:g, L0'],
    ['Percent too: half cents. Decide ONE rule, round once.', '+q'],
    ['Never double.', '^s'],
  ], 'long base = total / n, rest = total % n;   // the first `rest` parts get +1'),
  sc(`p PLACED /h || a ACCEPTED /g || c COOKING /g || r READY /g || u PICKED UP /g || d DELIVERED /g
      w1 restaurant /v || w2 rider /v || w3 customer /v || x “picked up”: said by the customer ✗ /b`, [
    ['A chain of states.', '-w1,w2,w3,x, p>a, a>c, c>r'],
    ['And who may push?', '+w1, w1>a, w1>c, w1>r'],
    ['The rider only here.', '+w2, w2>u, w2>d'],
    ['The customer says “picked up”?', '+w3, +x, w3>x!'],
    ['Not in the table. Refused.', 'x:b, L0'],
    ['From, action, to, WHO. In one place.', '^w1,w2'],
  ], 'Rule r = TABLE.get(state).get(action); if (r == null || !r.actors().contains(actor)) throw …'),
  sc(`o1 COOKING /h || o2 READY /g || o3 PICKED UP /g
      d1 SEARCHING /h || d2 ASSIGNED /v || d3 AT RESTAURANT /g
      x COOKING_WITH_RIDER; COOKING_WITHOUT_RIDER … /b || v “being prepared; Ravi is on the way” /g`, [
    ['The food goes its way.', '-x,v, o1>o2, o2>o3'],
    ['The rider another one. At the same time.', 'd1>d2, d2>d3'],
    ['Both in ONE state? They multiply.', '+x, x:b'],
    ['Two machines. They meet only here.', '-x, o2~d3, ^o2,d3, L0'],
    ['For the customer make one sentence of both.', '+v'],
  ], 'READY && AT_RESTAURANT → pick up'),
  sc(`a before accepting /g || b while cooking /h || c after pick-up /b
      a1 all back /g || b1 delivery back; food not /h || c1 support /b
      r restaurant: accept /v || k customer: cancel /v || v $version=3`, [
    ['When does somebody cancel?', '-a1,b1,c1,r,k,v, ^a,b,c'],
    ['Money and state belong together.', 'a>>a1, b>>b1, c>>c1'],
    ['Both press at the same second.', '+r,k,v'],
    ['Accept: version 3 → 4.', 'r>v, v=4:g, r:g'],
    ['Cancel was meant for version 3. Too late.', 'k>v!, k:b, L0'],
    ['Load again, ask again: another refund now.', '^b1'],
  ], 'UPDATE orders SET state = ?, version = 4 WHERE id = 71 AND version = 3'),
  sc(`c customer: waiting … /h || r restaurant: does not see it /b || t $minutes=1 || j timer: older than 5 min? /g || x REJECTED; money back /g || y a second later: accept → refused /d`, [
    ['Ordered.', '-j,x,y, c>r'],
    ['Nobody answers.', 't=5:h, ^r'],
    ['Without an end the customer stares for half an hour.', 't=30:b, c:b'],
    ['Each state in which somebody waits needs a limit.', 't=5:h, c:h, +j, L0'],
    ['Then the system decides.', 'j>>x, x>c, c:g'],
    ['Accepted in the same second? The table says no. No damage.', '+y'],
  ], "SELECT id FROM orders WHERE state = 'PLACED' AND placed_at < now() - INTERVAL '5 minutes'"),
  sc(`o Order /g || ob outbox /h || a app /v || k kitchen /v || r rider /v || b bill /v || n new: statistics /g`, [
    ['Five want to know.', '-ob,n, ^a,k,r,b'],
    ['Call them all? Each new one changes the most important class.', 'o>a!, o>k!, o>r!, o>b!'],
    ['Only say WHAT happened.', '+ob, o>ob, L0'],
    ['In the same transaction. So it is never forgotten.', '^ob'],
    ['Whoever wants it listens.', 'ob>a, ob>k, ob>r, ob>b'],
    ['Another one? The order does not notice.', '+n, ob>n'],
  ], 'UPDATE orders … ;  INSERT INTO outbox … ;  COMMIT'),
  sc(`f food ready in 20 min /h
      a A: there in 2; waits 18 /b || b B: there in 12; waits 8 /h || c C: there in 19; waits 1 /g`, [
    ['Whom do you send?', '-b,c, ^f'],
    ['The nearest! Really?', '^a'],
    ['Stands about for 18 minutes, unpaid.', 'a:b'],
    ['This one?', '+b'],
    ['Finishes another delivery first, and comes just right.', '+c, c>f, c:g, L0'],
    ['Not near. In TIME.', '^c'],
  ], 'comparingInt(late).thenComparingInt(idle).thenComparingInt(distance)'),
  sc(`p1 P1 collect 1 /v || p2 P2 collect 2 /h || d1 D1 bring 1 /v || d2 D2 bring 2 /h
      n $possible ways=6 || t three orders: 90 /b || g put the new one in where it costs least /g`, [
    ['Two orders, one rider. A row of stops.', '-t,g, ^p1,d1'],
    ['Collect before you bring.', 'p1>d1, p2>d2'],
    ['Six rows are possible. Try them all.', '^n'],
    ['With three already 90.', '+t'],
    ['So only insert the new one well.', '+g'],
    ['And the first customer must not get cold food.', '^d1, L0'],
  ], 'P1 P2 D1 D2 · P1 P2 D2 D1 · P1 D1 P2 D2 · …'),
  qa('How do you test, what is asked?', [['the table', 'every state × action × person', 'All of them.'], ['a dish is out', 'partly; customer confirms', 'New bill.'], ['rider gone', 'search again', 'The order stays.'], ['for tomorrow', 'SCHEDULED', 'A timer places it.']], 'Three loops check the whole table.'),
  qa('What to remember.', [['order', 'copies the price', 'Cart points.'], ['price', 'a list of lines', 'Explainable.'], ['who may?', 'in the table', 'One place.'], ['order; rider', 'two machines', 'Meet once.'], ['waiting', 'always a limit', 'Then the system.']], 'apply(action, actor)'),
];

const cab = [
  sc(`r rider /v || a A 900 m /v || b B 50 m /g || c C 3 km /v || d D /v
      o offer /h || y yes /g || t ride; money /g`, [
    ['50,000 drivers. Who is near?', '-o,y,t, ^r'],
    ['Find some within a second.', 'r>b, r>a'],
    ['Ask.', '+o, b>o'],
    ['Yes.', 'o>>y'],
    ['Drive, measure, charge.', 'y>>t'],
    ['And nobody may be given away twice.', '^b, L0'],
  ], 'request → nearby(5) → offer → accept → trip'),
  sc(`a DriverIndex: where is who? /g || b Matcher: who gets it? /h || c Trip: states /v || d FarePolicy: price /v || r Roads: from outside /d
      n 5 nearest as the crow flies /h || e then ask: who is really there first? /g`, [
    ['Four parts, and one from outside.', '-n,e, ^a,b,c,d'],
    ['Roads you do not calculate yourself.', '^r'],
    ['Near as the crow flies …', '+n'],
    ['… may be beyond the river.', 'n:b'],
    ['So ask only for five of them how long it takes.', '+e, n>e, e>r, L0'],
  ], 'nearest(p, 5) → eta() for 5 → best'),
  sc(`m %Driver;name=Ravi;car=KA-05;rating=4.8 /v || p position: every 4 s /h || s status: FREE; OFFERED; BUSY /g || x one object; one row /b`, [
    ['This hardly ever changes.', '-p,s,x, ^m'],
    ['This all the time.', '+p'],
    ['And over this one fights.', '+s'],
    ['All in one? Then each step of the car writes the name anew.', '+x, p>x!, m>x!'],
    ['Apart: what is quick, and what is slow.', '-x, L0'],
  ], 'AtomicReference<Status> status = new AtomicReference<>(FREE);'),
  sc(`r rider /v || a full: 50 000 distances /b || n × 100 requests a second /b || s $per second=5 million
      x sorted by east–west: north–south is missing /h || g cut the map into cells /g`, [
    ['Compare with everybody.', '-n,s,x,g, r>a'],
    ['A hundred at once.', '+n, +s, s=5 million:b'],
    ['Possible. But nearly all are miles away.', '^a'],
    ['Sort them? By which direction?', '+x'],
    ['Two directions need something else.', 'x:d, a:d, +g'],
  ]),
  sc(`a0 ·|·|·|·
      a1 ·|3|R|1
      a2 2|·|4|·
      p new position /h || c floor(x ÷ size) floor(y ÷ size) /g`, [
    ['Squares on the city. In each: who is there.', '-p,c, ^a0,a1,a2'],
    ['A driver reports.', '+p, +c, p>c, L0'],
    ['Usually the same square. Nothing to do.', 'a11:g'],
    ['Moved over: out here, in there.', 'a11=2:h, a21=1:h'],
    ['Rider R: first the own square, then the 8 around.', 'a12:h, a01:v, a02:v, a03:v, a11:v, a13:v, a21:v, a22:v, a23:v'],
    ['The rest of the city is not even looked at.', 'a00:d, a10:d, a20:d'],
  ], 'cells.computeIfAbsent(cellOf(p), k -> new HashSet<>()).add(driver)'),
  sc(`a0 ·|·|·|·
      a1 A|·|R|B
      a2 ·|·|·|·
      n own square: A 900 m /h || m next square: B 50 m /g || c $certain up to=0 m`, [
    ['The rider stands at the very edge.', '-n,m, a12:h'],
    ['In the own square: A, 900 metres.', '+n, a10:h'],
    ['Found! Finished?', '^n'],
    ['No. Up to where are you SURE?', '^c, c=0 m:b'],
    ['One ring further: B, 50 metres.', '+m, a13:g, a10:d, c=1 000 m:g'],
    ['Stop only when nobody outside can be nearer.', '^c, L0'],
  ], 'if (best.size() == n && worst(best) <= r * size) break;'),
  sc(`r1 ride 1 /v || d Ravi: FREE /g || r2 ride 2 /v || m Meera: FREE /g || a true /g || b false /b`, [
    ['Both find Ravi.', '-a,b, r1>d, r2>d'],
    ['Look, then take? A gap.', '^d'],
    ['“If still FREE, then OFFERED.” One step.', 'r1>d, d=Ravi: OFFERED:h, L0'],
    ['One hears yes.', 'd>>a'],
    ['The other no.', 'd>>b!'],
    ['Then simply the next one.', 'r2>m, m=Meera: OFFERED:h'],
  ], 'if (d.status.compareAndSet(FREE, OFFERED)) return d;'),
  sc(`q request /v || a Ravi /v || b Meera /v || c Kiran /v
      t $seconds left=15 || w wider circle /h || x NO_DRIVER after 2 min /b`, [
    ['Ask one after another. 15 seconds each.', '-w,x, q>a'],
    ['No.', 'a:d, a>q!'],
    ['Meera: silence.', 'q>b, t=0:b, b:d'],
    ['Kiran.', 'q>c, t=15'],
    ['Yes!', 'c:g, c>q'],
    ['Nobody? Look further away. And at some point give an answer.', '+w, +x'],
  ], 'OFFERED → BUSY (accept) | FREE (refuse, timeout)'),
  sc(`a ASSIGNED /h || b ARRIVED /v || c STARTED /g || d COMPLETED /g || x CANCELLED /b
      p PIN 4711 /h || w wrong passenger /b`, [
    ['Is on the way.', '-w,p, ^a'],
    ['Stands at the door.', 'a>b'],
    ['Who is getting in? The passenger says four digits.', '+p, p>b, L0'],
    ['Wrong ones: does not start.', '+w, w>c!'],
    ['Right ones: off.', '-w, b>c'],
    ['There. Cancelling: only before the start.', 'c>d, a>x, b>x'],
  ], 'if (!pin.equals(expected)) throw …; state = STARTED;'),
  sc(`a base 50~170 /v
      b 8.4 km × 14 = 117.60~330 /v
      c 22 min × 1.5 = 33~150 /v
      s $fare=0 || m at least the minimum /d`, [
    ['Get in.', '-b,c, s=50.00, ^a'],
    ['The way.', '+b, s=167.60'],
    ['The time.', '+c, s=200.60'],
    ['A lot going on: times 1.5.', 's=300.90:h'],
    ['Very short? Then the minimum.', '^m, L0'],
    ['The same function before and after the ride. Only other numbers.', '^s'],
  ], 'long raw = base + perKm * metres / 1000 + perMin * seconds / 60;'),
  sc(`q requests~100 /v
      d free drivers~300 /g
      r $ratio=0.3 || f $factor=1.0 || w some wait; drivers come over /g || l limit 2.0 /b`, [
    ['Quiet.', '-w,l, ^d'],
    ['Rain.', 'q*300, d*200, r=1.5:h, f=1.5:h'],
    ['Even more.', 'q*480, d*120, r=4.0:b, f=2.0:b'],
    ['Never higher than this.', '+l, L0'],
    ['What for?', '+w, q*250, d*220, r=1.1, f=1.2:g'],
    ['Show it BEFORE the request, and keep it for this ride.', '^f'],
  ], 'factor = table.floorEntry(ratio).getValue()'),
  sc(`p position: 12 500 changes a second /v || c moving to another cell /h || s status /b
      p1 volatile: enough /g || c1 for a moment in both or in none: harmless /h || s1 compareAndSet: exact /g`, [
    ['What needs a lock?', '-p1,c1,s1, ^p,c,s'],
    ['Position: one reference. The newest wins.', 'p>>p1, L0'],
    ['Two sets. Somebody is briefly found twice.', 'c>>c1'],
    ['Does not matter. Next time it is right.', '^c1'],
    ['Only HERE it must be exact.', 's>>s1, L1'],
    ['Be exact where it costs money. Not everywhere.', '^s1'],
  ], 'volatile Point at;\nAtomicReference<Status> status;'),
  qa('How do you test, what is asked?', [['grid', 'against the full search', '1 000 by chance.'], ['cancelled late', 'fee after 2 min', 'Driver free again.'], ['almost finished', 'candidate too', 'With remaining time.'], ['shared rides', 'row of stops', 'Insert.']], 'The slow, simple way checks the quick one.'),
  qa('What to remember.', [['near', 'cells', 'Only a few.'], ['finished?', 'when certain', 'Not at the first.'], ['one driver', 'compareAndSet', 'One step.'], ['offer', '15 seconds', 'Then the next.'], ['exact', 'only the status', 'Position not.']], 'Near → take → ask → yes → PIN → there.'),
];

const notif = [
  sc(`t1 orders /v || t2 marketing /v || s notifications.publish(…) /g || e e-mail /v || m SMS /v || p push /v || u Ana /g`, [
    ['“Tell Ana: it has been sent.”', 't1>s, L0'],
    ['One method. Whoever calls needs to know nothing.', '^s'],
    ['Who is that? What does she want? On which way?', 's>e, s>m, s>p'],
    ['Arrives.', 'e>u, p>u'],
    ['Another team: the same method.', 't2>s'],
    ['A small door, many rules behind it.', '^s'],
  ], 'notifications.publish(new Event("e-1", "ORDER_SHIPPED", "ana", Map.of("order", "A-17")));'),
  sc(`a which ways? will there be more? /v || b can one switch off? /v || c something urgent? /v || d provider down? /v || e twice allowed? /v
      a1 Sender /g || b1 Policy /g || c1 Priority /g || d1 Retry /g || e1 id /g`, [
    ['Five questions first.', '-a1,b1,c1,d1,e1, ^a'],
    ['More will come: an interface.', 'a>>a1'],
    ['Yes, per kind.', 'b>>b1'],
    ['The one-time password.', 'c>>c1'],
    ['Again, or another provider.', 'd>>d1'],
    ['No.', 'e>>e1'],
  ]),
  sc(`e Event e-1: sent /v
      m1 e-1 EMAIL /g || m2 e-1 SMS /h || m3 e-1 PUSH /d
      t1 attempt 1 ✓ /g || t2 attempt 1 ✗ /b || t3 attempt 2 ✗ /b`, [
    ['Something happened.', '-m1,m2,m3,t1,t2,t3, ^e'],
    ['One event: several messages.', '+m1,m2,m3, e>m1, e>m2, e>m3'],
    ['One message: several attempts.', '+t1, m1>t1'],
    ['The SMS gets stuck.', '+t2, m2>t2, +t3, m2>t3'],
    ['Push: she does not want it. That is noted too.', '^m3'],
    ['Did it arrive? Only answerable per WAY.', '^m1,m2,m3, L0'],
  ], 'record Message(String id, String user, Channel channel, Priority priority, String text) {}'),
  sc(`w worker /v || i interface Sender: send(m) /g || a provider A /b || b provider B /g || f Fallback(A B) /h || e temporary? final? /h`, [
    ['The worker knows only this.', '-f,e, w>i'],
    ['Behind it each provider speaks differently.', 'i>a, i>b'],
    ['Its errors are translated too.', '+e, a>e!'],
    ['A is down. And now?', 'a:b'],
    ['A Sender made of two Senders.', '+f, i>f, f>a!, f>b, L0'],
    ['The worker never notices.', '^w'],
  ], 'Sender sms = new Fallback(new ProviderA(), new ProviderB());'),
  sc(`k ORDER_SHIPPED + way /v || d order = A-17 /v
      e E-MAIL: subject + long text /g || s SMS: “A-17 is on its way” /g || p PUSH: title + link /g
      x text in the code /b || n 160 characters /h`, [
    ['The same news, three texts.', '-e,s,p,n, ^k'],
    ['In the code? Then each comma needs a deployment.', '^x'],
    ['Outside. The key is kind AND way.', '-x, +e, k>e'],
    ['Short!', '+s, k>s, +n, n~s'],
    ['And this one.', '+p, k>p'],
    ['Values are put in when it is created. Repeated, it says the same.', 'd>s, L0'],
  ], 'templates.render("ORDER_SHIPPED", SMS, Map.of("order", "A-17"))'),
  sc(`h0 kind|normally|switch off?
      t1 security|SMS|no
      t2 orders|e-mail push|yes
      t3 marketing|nothing|only with consent
      a Ana: orders only push /h || r push /g`, [
    ['Forty kinds of events. Forty switches?', '-r, ^h0'],
    ['No: three groups.', '^t1,t2,t3'],
    ['Security: always.', 't12:b'],
    ['Marketing: nothing, unless somebody says yes.', 't31:d'],
    ['Ana has chosen something.', '^a, a>t2'],
    ['Hers counts, otherwise the usual.', '+r, t2>r, L0'],
  ], 'category.mandatory() ? category.defaults() : prefs.getOrDefault(category, category.defaults())'),
  sc(`h0 21:59|23:30|02:00|06:59|07:00
      x after 22 AND before 7: never true /b || g after 22 OR before 7 /g || o one-time password: at once /h || w wait until 07:00 /h`, [
    ['Quiet from 22 to 7.', '-g,o,w, ^h0'],
    ['Is it after 22 and before 7?', 'h01>x!, L0!'],
    ['There is no such time! Midnight lies in between.', 'x:b'],
    ['Then OR.', '-x, +g, h01:h, h02:h, h03:h, h00:g, h04:g, L1'],
    ['Do not throw it away: wait until seven.', '+w'],
    ['Except when it is urgent.', '+o'],
  ], '!t.isBefore(from) && t.isBefore(to)\nfrom.isBefore(to) ? … : !t.isBefore(from) || t.isBefore(to)'),
  sc(`p publish: only put in /v || h front || q1 LOW advert 1 /d || q2 LOW advert 2 /d || q3 NORMAL sent /v || w worker /g || o URGENT password /h`, [
    ['Put in, finished. The caller does not wait.', '-o, p>q3'],
    ['200,000 adverts are in there.', '^q1,q2'],
    ['And now a password.', '+o, p>o'],
    ['Not to the back!', 'q1=URGENT password:h, q2=NORMAL sent:v, q3=LOW advert 1:d'],
    ['First urgent, then due, then in turn.', 'q1>w, L0'],
    ['The adverts can wait.', 'q3:d'],
  ], 'comparing(Message::priority).thenComparingLong(Message::seq)'),
  sc(`m message /v || s sender /h || a timeout: may be gone soon /h || b address does not exist: never /b
      w1 1 min~50 /d || w2 2 min~100 /d || w3 4 min~200 /d || x dead letters /b`, [
    ['Does not work. WHY?', '-a,b,w1,w2,w3,x, m>s'],
    ['Never will: stop at once.', '+b, s>b!'],
    ['Perhaps later: again.', '+a, s>a'],
    ['After one minute. Two. Four.', '+w1, +w2, +w3'],
    ['Plus a bit of chance, so that not all come at once.', '^w1,w2,w3, L0'],
    ['Then put it aside, and somebody looks.', '+x'],
  ], 'due = now + min(cap, base * 2^(attempt - 1)) + jitter'),
  sc(`e1 e-1 /v || e2 e-1 again /h || i id: e-1/ana/EMAIL /g || l %log for ana;email= /v || a mail /g || x second mail /b`, [
    ['The queue brings everything at least once.', '-a,x, ^e1'],
    ['Do not roll dice for the id: calculate it.', 'e1>i'],
    ['Not known yet: write it in.', 'i>l, l.email=sent:g, L0'],
    ['Send.', 'l>>a'],
    ['It comes again. The same id.', 'e2>i, i>l'],
    ['Already there: nothing. No second mail.', '^l'],
  ], 'if (log.putIfAbsent(id, message) != null) return;   // seen before'),
  sc(`t0 09:00|12:00|18:00 || n 19:30 /h || m $within 24 h=3 of 3 || x suppressed /b || k next day 09:30 /g`, [
    ['At most three a day.', '-n,x,k, ^t0'],
    ['A fourth.', '+n, n>t0!'],
    ['Suppressed.', '+x, m=3 of 3:b'],
    ['Next morning.', '-n,x, +k'],
    ['First throw out what is older than a day.', 't00:d, t00=–, m=2 of 3:g, L0'],
    ['Fits.', 'k>t0, m=3 of 3'],
  ], 'while (!times.isEmpty() && times.peekFirst() <= now - window) times.pollFirst();'),
  sc(`e event /v || a 1 seen before? /h || b 2 wanted? /h || c 3 too many? /h || d 4 quiet hours? /h || q queue /g
      x limit first: repeats use it up /b || y wait first; then “not wanted” /b`, [
    ['Four questions. The order is not all the same.', '-x,y, e>a'],
    ['Seen before: out.', 'a>b'],
    ['Wanted? Then count.', 'b>c'],
    ['Only then wait. And in.', 'c>d, d>q'],
    ['Limit first? Then repeats use up your three.', '+x, x>a!'],
    ['Quiet first? Then something waits all night that nobody wants.', '+y, y>b!, L0'],
  ], 'sealed interface Decision permits Allow, Suppress, Delay {}'),
  qa('How do you test, what is asked?', [['a sender that fails', 'twice; then works', 'FlakySender(2).'], ['WhatsApp too', 'one Sender', 'And its texts.'], ['Monday at nine', 'due time', 'In the event.'], ['only once?', 'cannot be promised', 'But no harm.']], 'The clock is handed in. No sleep in the test.'),
  qa('What to remember.', [['three things', 'event; message; attempt', 'Not the same.'], ['id', 'calculated', 'So twice is harmless.'], ['error', 'temporary or final', 'Only then again.'], ['waiting', 'in the queue', 'No thread.'], ['order', 'seen; wanted; many; quiet', 'Has a reason.']], 'Event → rules → text → queue → send → note.'),
];

const split = [
  sc(`a Ana: hotel 90 /v || b Bob: dinner 60 /v || c Cem /v || d Dia /v || g who gives whom how much? /h || x 33.33 × 3 = 99.99 /b`, [
    ['Four are travelling.', '-g,x, ^a,b,c,d'],
    ['One pays this, another that.', '^a,b'],
    ['In the end nobody wants to calculate.', '+g'],
    ['Looks easy. Until somebody divides by three.', '+x, x:b'],
    ['One cent. The whole question is about it.', '^x'],
  ]),
  sc(`e %Expense;paid=who how much;owed=who how much /g
      a add /v || b delete /v || c replace /v || n net: who stands how? /h || s simplify: who pays whom? /h || x move money: no /d`, [
    ['The heart: who paid, who owes.', '-a,b,c,n,s,x, ^e'],
    ['Several may pay. So two lists.', '^e, L0'],
    ['Put in, delete, change.', '+a,b,c, a>e'],
    ['How does everybody stand?', '+n, e>n'],
    ['And how do we get even?', '+s, n>s'],
    ['Really transferring: not here.', '+x'],
  ], 'record Expense(String id, Map<String, Long> paid, Map<String, Long> owed) {}'),
  sc(`d $double=0.30000000000000004 || q 0.1 + 0.2 /v || z after a hundred bookings: −0.00 “not even” /b || l $long cents=30`, [
    ['What is 0.1 + 0.2?', '-z,l,d, ^q'],
    ['Not quite 0.3.', '+d, q>d, d=0.30000000000000004:b'],
    ['It adds up. And nobody is ever even.', '+z, d>z!'],
    ['Whole cents.', '-z, d:d, +l, L0'],
    ['Exact. Zero is zero.', 'l=30:g'],
  ], 'long cents = 10_000;   // 100.00'),
  sc(`t 10 000 cents /v
      a 3 333 /v || b 3 333 /v || c 3 333 /v || s $sum=9 999 || r left over: 1 /h`, [
    ['For three.', '-r, t>a, t>b, t>c'],
    ['Together?', 's=9 999:b'],
    ['One is left over.', '+r'],
    ['The first one takes it.', 'r>a, a=3 334:g, -r, s=10 000:g, L0'],
    ['Two left over? The first two.', '^a,b'],
    ['Always by the same rule. Otherwise it differs each time.', '^s'],
  ], 'long part = total / n + (i < total % n ? 1 : 0);'),
  sc(`t 9.99 · one quarter; one quarter; half /v
      a 249.75 /v || b 249.75 /v || c 499.50 /v
      s $sum=997 || m two cents missing /b`, [
    ['Does not come out even.', '-s,m, t>a, t>b, t>c'],
    ['Cut everything off.', 'a=249, b=249, c=499, +s, s=997:b'],
    ['Two are missing.', '+m'],
    ['Who lost most? .75 and .75.', '^a,b'],
    ['They get them.', 'm>a, m>b, a=250:g, b=250:g, -m, s=999:g, L0'],
    ['Never more than one cent away from what is right.', '^s'],
  ], 'floor(total * w / sum), then +1 for the largest remainders'),
  sc(`e %Expense;total=960;rule=12.5 % …;result=120 … /g || x only the result: which rule was it? /b
      a Equal /v || b Exact /v || c Weighted: percent; shares /v || i sealed interface Rule /h || n a new one: compiler shows the places /g`, [
    ['Three kinds of splitting.', '-x,i,n,e, ^a,b,c'],
    ['A closed family.', '+i, i~a, i~b, i~c, L0'],
    ['Store the RULE along, not only the result.', '+e, i>e'],
    ['Otherwise nobody can change it later.', '+x, x:b'],
    ['Percent and shares: the same calculation.', '-x, ^c'],
    ['And if one comes along?', '+n'],
  ], 'sealed interface Rule permits Equal, Exact, Weighted {}'),
  sc(`h0 |paid|owes|stands
      a0 Ana|90|30|0
      b0 Bob|0|30|0
      c0 Cem|0|30|0
      s $sum=0 || x column “balance” in the database /b`, [
    ['Ana pays 90 for three.', '-x, a01:g'],
    ['Each owes 30.', 'a02:h, b02:h, c02:h'],
    ['Paid minus owed.', 'a03=+60:g, b03=−30:b, c03=−30:b'],
    ['Together always zero. A free test!', '^s, s=0:g'],
    ['Store the result? One day it no longer fits.', '+x, x:b'],
    ['Calculate it from the entries. They are the truth.', '-x, L0'],
  ], 'paid.forEach((m, c) -> net.merge(m, c, Long::sum)); owed.forEach((m, c) -> net.merge(m, -c, Long::sum));'),
  sc(`a Ana paid 40: +20 /g || b Bob paid 20: 0 /v || c Cem paid 0: −20 /b
      x one way: 13.33 to Ana; 6.67 to Bob … /h || y other way: 20 to Ana. Finished /g`, [
    ['Dinner 60, for three. Two have paid.', '-x,y, ^a,b'],
    ['Cem owes 20. To WHOM?', '^c'],
    ['A bit to each?', '+x, c>a, c>b'],
    ['Then Bob has to pay it on to Ana.', 'b>a'],
    ['Or: Bob is even. All to Ana.', '-x, +y, c>a 20'],
    ['Both are right. Say which you show.', '^y, L0'],
  ], 'net per group, not n² pairs'),
  sc(`a Ana +60 /g || b Bob −20 /b || c Cem −40 /b
      p1 Cem → Ana 40 /g || p2 Bob → Ana 20 /g`, [
    ['Who owes most? Who gets most?', '-p1,p2, ^a,c'],
    ['These two, as much as possible.', 'c>a 40, a=Ana +20:g, c=Cem 0:d, +p1, L0'],
    ['Again: the largest two.', '^a,b'],
    ['The rest.', 'b>a 20, a=Ana 0:d, b=Bob 0:d, +p2'],
    ['Each time at least one is finished.', '^p1,p2'],
    ['So never more payments than people minus one.', '^a,b,c'],
  ], 'long pay = Math.min(debtor.amount, creditor.amount);'),
  sc(`a +4 /g || b +3 /g || c −3 /b || d −2 /b || e −2 /b
      n $greedy=4 payments || m $best=3 payments`, [
    ['Largest to largest.', '-m, c>a 3, a=+1:g, c=0:d'],
    ['Then it crumbles.', 'd>b 2, b=+1:g, d=0:d, e>a 1, e>b 1, n=4 payments:h'],
    ['Look again. 3 and 3!', 'a=+4:g, b=+3:h, c=−3:h, d=−2:b, e=−2:b'],
    ['Even among themselves.', 'c>b 3, b,c:d'],
    ['And 4 gets twice 2.', 'd>a 2, e>a 2, +m, m=3 payments:g'],
    ['Finding such groups gets expensive. Greedy is good enough in an app.', '^n, L0'],
  ], 'best[mask] = max over i of best[mask without i] + (sum[mask] == 0 ? 1 : 0)'),
  sc(`v1 v1: 60; Ana /v || v2 v2: 66; Bob /g || x overwritten: who was that? /b || c Cem: also has v1 open /h || e conflict: load again /b`, [
    ['Bob corrects something.', '-v2,c,e, ^v1'],
    ['Overwrite? Then nobody sees it any more.', '^x, x:b'],
    ['A new one. The old one stays in the history.', '-x, v1>>v2, v1:d'],
    ['The balance only looks at the newest.', '^v2'],
    ['Cem changes something too, but still sees v1.', '+c, c>v1!'],
    ['Say so. Do not win silently.', '+e, c>e!, L0'],
  ], 'if (current.version() != expected) throw new ConcurrentModificationException(id);'),
  sc(`b Bob −20 /b || a Ana +20 /g || p %Expense “payment”;paid=Bob 20;owed=Ana 20 /g || x second table for payments /b`, [
    ['Bob gives Ana 20 in cash.', '-p, b>a 20'],
    ['A table of its own? Then add up two things.', '^x, x:b'],
    ['It is an expense, the other way round.', '-x, +p, L0'],
    ['Bob has “paid” 20, Ana “owes” 20.', 'b>p, p>a'],
    ['The same formula.', 'b=Bob 0:g, a=Ana 0:g'],
    ['One kind of entry for everything.', '^p'],
  ], 'new Expense("p1", Map.of("Bob", 2000L), Map.of("Ana", 2000L))'),
  qa('How do you test, what is asked?', [['by chance', 'sum of parts = total', '1 000 times.'], ['1 cent for three', '1; 0; 0', 'Allowed.'], ['paid; did not eat', 'only in “paid”', 'Works already.'], ['rent every month', 'template + timer', 'Ordinary entries.']], 'Three laws: parts = total; all together 0; after settling all 0.'),
  qa('What to remember.', [['money', 'long cents', 'Never double.'], ['last cent', 'by a rule', 'Always the same.'], ['who stands how?', 'calculate', 'Not store.'], ['settle', 'largest to largest', 'At most n − 1.'], ['paying back', 'an entry as well', 'The other way round.']], 'Entry → split → book → stand → payments.'),
];

const issue = [
  sc(`c customer: money gone /b || i issue I1 /h || a agent: knows payments /v || u what happened … /v || r solved /g`, [
    ['Paid, failed, and the money is gone.', '-i,a,u,r, ^c'],
    ['A report. It gets a number.', 'c>>i, L0'],
    ['To somebody who knows about it.', '+a, i>a'],
    ['Writes down what they find.', 'a>>u'],
    ['Solved.', 'u>>r, i:g'],
    ['And the next one is already waiting.', '^a'],
  ], 'desk.createIssue("T1", PAYMENT, "Payment failed", "money debited", "ana@…")'),
  sc(`q1 several at once? /v || a1 one /g
      q2 several skills? /v || a2 yes /g
      q3 nobody free? /v || a3 waiting list /h
      q4 open it again? /v || a4 yes /g`, [
    ['Ask what changes the design.', '-a1,a2,a3,a4, ^q1,q2,q3,q4'],
    ['One, today. Perhaps three later.', 'q1>>a1'],
    ['A set of skills.', 'q2>>a2'],
    ['This is the interesting one.', 'q3>>a3'],
    ['Then the way back must exist.', 'q4>>a4'],
  ]),
  sc(`i %Issue I1;type=PAYMENT;state=IN PROGRESS /h || g %Agent Meera;skills=PAYMENT GOLD;now=I1 /v || s %Assignment;issue=I1;agent=Meera;from=9:00;to=– /g || x who had it yesterday? /b`, [
    ['A report. A person.', '-s,x, i~g'],
    ['Simply point to each other?', '^i,g'],
    ['Then nobody knows who had it before.', '+x'],
    ['The connection is a thing of its own.', '-x, +s, i~s, g~s, L0'],
    ['Handed on: close it, open a new one.', 's.to=11:20:h'],
    ['Now both have a history.', '^s'],
  ], 'record Assignment(String issue, String agent, long from, Long to) {}'),
  sc(`o OPEN /h || p IN PROGRESS /v || w WAITING FOR CUSTOMER /h || r RESOLVED /g || c CLOSED /d || x closed → in progress ✗ /b`, [
    ['Reported.', '-x, ^o'],
    ['Somebody has it.', 'o>p'],
    ['Needs an answer from the customer. And back.', 'p>w, w>p'],
    ['Solved.', 'p>r'],
    ['“Not at all!” Open again. Otherwise closed.', 'r>o, r>c'],
    ['Anything that is not in the table does not work.', '+x, c>x!, L0'],
  ], 'if (!NEXT.get(state).contains(to)) throw new IllegalStateException(state + " -> " + to);'),
  sc(`i new one: PAYMENT /h
      r Ravi: 5 today /v || m Meera: 2 today /v || k Kiran: 2; free since 9:00 /v || d Dev: only GOLD /d
      s AssignmentStrategy /g`, [
    ['Who gets it?', '-s, ^i'],
    ['Whoever cannot do it is out.', '^d, i>d!'],
    ['The first in the list? Then Ravi works all day.', 'i>r, r:h'],
    ['Whoever has had the fewest.', 'r:d, m:h, k:h'],
    ['A tie: whoever has been free longest.', 'i>k, k:g, m:v, L0'],
    ['Exchangeable. But the skill is checked BEFORE, always.', '+s'],
  ], 'comparingInt(Agent::handledToday).thenComparingLong(Agent::freeSince)'),
  sc(`i3 I3 waits: PAYMENT /h || i4 I4 waits: FUND /h || m Meera: PAYMENT /v || n new one comes /v || f somebody becomes free /g || x waits for ever /b`, [
    ['Nobody free: onto the list.', '-f,x, n>i3'],
    ['Many stop here.', '^i3,i4'],
    ['Then it lies there.', '+x, i3>x!'],
    ['Two moments matter. This one too.', '-x, +f'],
    ['Finished: “is there something for me?”', 'm>f, f>i3'],
    ['The oldest that Meera can do.', 'i3>m, i3:g, L0'],
  ], 'skills.stream().map(queues::get).map(Queue::peek).filter(Objects::nonNull).min(BY_PRIORITY_AND_AGE)'),
  sc(`l LOW since 09:00 /v || h1 HIGH 10:30 → counts as 08:30 /h || h2 HIGH 11:30 → counts as 09:30 /h || n $next=? || x HIGH always first: LOW waits for ever /b`, [
    ['Important ones first, always?', '-n, ^x'],
    ['On a full day LOW never has its turn.', 'x:b'],
    ['Instead: HIGH gets two hours as a present.', '-x, +n, ^h1,h2, L0'],
    ['08:30 is before 09:00.', 'n=HIGH 10:30:h, h1:g'],
    ['But then LOW, before the second HIGH.', 'h1:d, n=LOW:g, l:g'],
    ['Whoever waits long enough gets to the front.', '^l'],
  ], 'long key = createdAt - priority.bonusMinutes();'),
  sc(`t1 thread 1: I1 /v || m Meera: free /g || t2 thread 2: I2 /v || x two at once /b || l lock: choose + write in /g || q I2: list /h`, [
    ['Two reports at the same moment.', '-x,l,q, ^t1,t2'],
    ['Both see: Meera is free.', 't1>m, t2>m'],
    ['Both give her something.', '+x, m:b'],
    ['Choosing and writing in as ONE.', '-x, +l, t1>l, l>m, m=Meera: I1:h, L0'],
    ['The second one sees: busy.', 't2>l, l>>q'],
    ['Sending mails: after the lock.', '^l, L1'],
  ], 'synchronized (lock) { choose → agent.issue = i → i.move(IN_PROGRESS) }\npublish(event);   // outside'),
  sc(`a A: new report /v || q list /h || b B: Meera becomes free /v || x both wait. For ever /b || l the SAME lock for both /g`, [
    ['A looks: nobody free.', '-x,l, ^a'],
    ['A little pause. B has just finished.', '^b'],
    ['B looks in the list: empty. Meera goes and rests.', 'b>q'],
    ['Now A puts it in.', 'a>q, q=list: I5:h'],
    ['The report waits, Meera waits. Nobody wakes anybody.', '+x, x:b'],
    ['Looking and putting in must be one piece.', '-x, +l, a>l, b>l, q>b, L0'],
  ], 'check(queues.isEmpty() || no free agent matches)'),
  sc(`a working 60 min~120 /g || b waiting for the customer 440 min~440 /d || c rest 180~220 /h
      u $used=0 || d $end at=240 || p clock stands still /g`, [
    ['Promised: within 4 hours.', '-b,c,p, u=60, ^a'],
    ['The customer has to send something. Takes until evening.', '+b, d=over!:b'],
    ['Is that OUR delay?', '^b'],
    ['The clock stops.', '+p, u=60:g, d=–:d'],
    ['It answers. Go on, with the rest.', '+c, d=680:g, L0'],
    ['Store the time USED, not only the end.', '^u'],
  ], 'long deadline = runningSince + (limit - used);'),
  sc(`t $used=50 % || m Meera: level 1 /v || r reminder /h || e level 2: Kiran /g || x exception? /b || i needed level = 2 /h`, [
    ['Time is running.', '-r,e,x,i, m~t'],
    ['75 percent: a reminder.', 't=75 %:h, +r, r>m'],
    ['100: somebody with more experience.', 't=100 %:b, +e, m>e'],
    ['Something special? No.', '+x, x:b'],
    ['The same handing over, only with a higher level.', '-x, +i, i>e, L0'],
    ['The list, the lock, the history: everything stays.', '^i'],
  ], 'return a.skills().contains(type) && a.level() >= level;'),
  sc(`a findByType /b || b findByTypeAndState /b || c findByTypeAndStateAndAgent … /b
      f %Filter;type=PAYMENT;state=OPEN;customer= /g || p one Predicate /g || r I3; I7 /v`, [
    ['By type. By type and state …', '-f,p,r, ^a'],
    ['A method for each combination?', 'a>b, b>c, a,b,c:b'],
    ['A filter with fields one may leave empty.', '-a,b,c, +f'],
    ['Each filled field is a condition.', 'f>>p, L0'],
    ['Joined with “and”.', 'p>>r'],
    ['In SQL it is called Specification. The same idea.', '^p'],
  ], 'filter.toPredicate() = byType.and(byState).and(byCustomer)'),
  qa('How do you test, what is asked?', [['the most important one', 'solve I1', 'I2 starts by itself.'], ['three at once', 'number instead of yes; no', 'capacity.'], ['on holiday', 'OFFLINE', 'Back to the front.'], ['5 000 with the same', 'one parent issue', 'Solved together.']], 'resolve(I1) → I2 is IN_PROGRESS, without another call.'),
  qa('What to remember.', [['who had it?', 'Assignment', 'A thing of its own.'], ['list', 'two moments', 'New one; free one.'], ['important', 'plus waiting time', 'Nobody waits for ever.'], ['one at a time', 'one lock', 'Looking too.'], ['deadline', 'clock can stop', 'Time used.']], 'Report → give or wait → solve → next one.'),
];

export default {
  'lld-flight-booking': lesson([Qn, S, 'Flight', 'Time zones', 'Search', 'Results', 'Fares', 'Two airlines', 'Saga', 'Unknown', 'PNR', 'Cancel', TQ, R], flight),
  'lld-food-ordering': lesson([Qn, S, 'Cart', 'Price', 'Rounding', 'States', 'Two machines', 'Cancel', 'Nobody answers', 'Events', 'Which rider', 'Two orders', TQ, R], food),
  'lld-cab-booking': lesson([Qn, S, E, 'Nearby', 'Grid', 'When to stop', 'Claim', 'Offer', 'Trip', 'Fare', 'Surge', 'Concurrency', TQ, R], cab),
  'lld-notification-service': lesson([Qn, S, E, 'Senders', 'Templates', 'Preferences', 'Quiet hours', 'Queue', 'Retries', 'Twice', 'Limits', 'The order', TQ, R], notif),
  'lld-splitwise': lesson([Qn, S, 'Money', 'Equal split', 'Percent, shares', 'Extensible', 'Ledger', 'Pairwise', 'Simplify', 'True minimum', 'Edit, delete', 'Settling up', TQ, R], split),
  'lld-customer-issue': lesson([Qn, S, E, 'States', 'Assignment', 'The waiting list', 'Priority', 'One at a time', 'Lost wake-up', 'SLA', 'Escalation', 'Search', TQ, R], issue),
};
