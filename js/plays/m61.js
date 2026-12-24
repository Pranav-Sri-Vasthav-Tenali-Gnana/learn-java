import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', Q = 'Questions';

const approach = [
  sc(`q “Design a parcel locker station” /v || t $time=45 min || e empty editor /d
      s servers? No /d || c classes; methods; it runs /g || h how do you think? /h`, [
    ['One sentence.', '-s,c,h, ^q'],
    ['45 minutes, an empty screen.', '^t,e'],
    ['Nobody asks about servers here.', '+s'],
    ['But about classes, and at the end it should run.', '+c, q>c'],
    ['What is really being watched: how you get there.', '+h'],
  ]),
  sc(`a ask 5~70 /g || b things 5~70 /g || c relations 5~70 /v || d interfaces 5~80 /v || e code 18~250 /h || f extend 7~100 /b
      m now 0 min /d`, [
    ['45 minutes, divided.', '-b,c,d,e,f, ^a'],
    ['What things are there?', '+b, m=now 10 min'],
    ['Who has whom? Which methods outside?', '+c, +d, m=now 20 min'],
    ['Write. The longest part.', '+e, m=now 38 min'],
    ['What if …?', '+f, m=now 45 min'],
    ['Straight to the keyboard? Then you often build the wrong thing.', '^a'],
  ]),
  sc(`w who? courier; customer /v || f flows: put in; collect /v || r rules: sizes; time limit /v || n not now: payment /d
      l %written down;1=a parcel goes into the smallest free locker;2=code opens once;3=after 3 days: back /g`, [
    ['Four kinds of questions.', '-f,r,n,l, ^w'],
    ['What do they do?', '+f'],
    ['What applies?', '+r'],
    ['And what do we leave out?', '+n'],
    ['Write it down. As sentences one can test.', '+l, w>l, f>l, r>l'],
    ['Later you say: “number 2, here.”', '^l'],
  ]),
  sc(`a station /g || b locker /g || c parcel /g || d code /h || e size /h || f courier /d || g customer /d
      i has identity: changes; stays itself /g || v only a value /h || x outside /d`, [
    ['Underline all the nouns.', '-i,v,x, ^a,b,c,d,e,f,g'],
    ['Locker 7 stays locker 7, full or empty.', '+i, b>i'],
    ['Size M is simply M.', '+v, e>v, d>v, L0'],
    ['The courier? The program only knows that somebody puts something in.', '+x, f>x, g>x'],
    ['Things: class. Values: record or enum.', '^a,b,c,e'],
  ], 'enum Size { S, M, L }   record Parcel(String id, Size size) {}   final class Locker { … }'),
  sc(`m %StationManager;does=everything /b || l1 %Locker;parcel=;getters= /d || l2 %Locker;parcel=;fits=;put=;take= /g || s Station /v`, [
    ['One that knows all, and data without any mind.', '-l2,s, ^m,l1, L0!'],
    ['It reaches into everything.', 'm>l1!'],
    ['Who has the data? The locker.', 'm:d, l1:d, +l2'],
    ['Then the locker answers.', '+s, s>l2, L1'],
    ['And nobody can put something into a full one.', 'l2.put=throws if full:g'],
    ['Do not ask for the data. Say what should happen.', '^l2'],
  ], 'if (l.getParcel() == null && l.getSize().ordinal() >= p.getSize().ordinal()) l.setParcel(p);\nif (l.fits(p)) l.put(p);'),
  sc(`s station /g || l locker /g || d deposit /v || p parcel /v || r LockerChoice /h || n Nearest /h
      a dies with it: has /g || b only knows it: uses /v || c is one: implements /h`, [
    ['Station and lockers.', '-a,b,c, s~l'],
    ['No station without lockers, no locker without the station.', '+a, a>s'],
    ['A deposit knows its parcel. The parcel exists without it.', 'd~p, +b, b>d'],
    ['Nearest IS a choice.', 'n~r, +c, c>n'],
    ['And how many? One station, many lockers.', '^s,l'],
    ['Three words: has, uses, is.', '^a,b,c'],
  ]),
  sc(`s S · M · L /g || p price by hour; by day; weekend /h
      e enum: fixed set; same behaviour /g || i interface: will grow; own rule each /h
      x switch over kinds in five places /b`, [
    ['Two sets.', '-e,i,x, ^s,p'],
    ['Will there ever be a fourth size? Hardly.', 's>>e, L0'],
    ['A new price rule? Certainly.', 'p>>i, L1'],
    ['The same switch in five places?', '+x, x:b'],
    ['Then it should have been an interface.', 'x>i, x:d'],
  ], 'enum Size { S(30), M(50), L(80); final int cm; }\ninterface PriceRule { long cents(Duration stay); }'),
  sc(`l Locker /v || c CooledLocker /b || p PaidLocker /b || cp CooledPaidLocker /b || x CooledPaidLargeLocker … /b
      o Locker + list of features /g || f1 cooling /g || f2 payment /g`, [
    ['A cooled locker is a locker. So extends!', '-p,cp,x,o,f1,f2, l~c'],
    ['One with payment.', '+p, l~p'],
    ['Cooled AND with payment?', '+cp, c~cp, p~cp'],
    ['Twice as many with each property.', '+x'],
    ['Better: a locker HAS properties.', '-c,p,cp,x, l:d, +o'],
    ['Put together as you like.', '+f1,f2, o~f1, o~f2, L0'],
  ], 'new Locker("7", Size.M, List.of(new Cooling(4), new Payment()))'),
  sc(`o outside /v || s %Station;deposit(Parcel)=code;collect(code)=Parcel /g || x StationFullException /b
      i LockerChoice: may change /h || a smallest that fits /h || b nearest to the door /h`, [
    ['What does the outside call?', '-x,i,a,b, o>s, L0'],
    ['Say also what happens when it does not work.', 's>>x!'],
    ['Then: what will change?', '+i, s>i, L1'],
    ['Today like this.', '+a, i~a'],
    ['Tomorrow like that.', '+b, i~b'],
    ['Interfaces only there. Not for everything.', '^i'],
  ], 'String deposit(Parcel p) throws StationFullException;   Parcel collect(String code);\ninterface LockerChoice { Optional<Locker> choose(List<Locker> free, Parcel p); }'),
  sc(`a rule changes /v || b creating depends on data /v || c behaves by state /v || d others want to know /v
      a1 Strategy /g || b1 Factory /g || c1 State /g || d1 Observer /g || x Singleton; Visitor … “because I know it” /b`, [
    ['First the need. Then the name.', '-a1,b1,c1,d1,x, ^a,b,c,d'],
    ['Exchangeable.', 'a>>a1'],
    ['Made by a name.', 'b>>b1'],
    ['Free, occupied, out of order.', 'c>>c1'],
    ['Tell the customer.', 'd>>d1'],
    ['A pattern without a need costs points.', '+x, x:b'],
  ]),
  sc(`a 1 enums; records: 2 min /g || b 2 Station.deposit /g || c 3 main: calls it /h || d runs after 10 min ✓ /g || e 4 collect; errors /v || x everything half; nothing runs /b`, [
    ['Which order?', '-a,b,c,d,e, ^x'],
    ['First the small ones.', '-x, +a'],
    ['Then ONE way, from top to bottom.', '+b'],
    ['Call it at once.', '+c, b>c, L0'],
    ['Something runs. From now on you always have something to show.', 'c>>d'],
    ['Then the rest.', '+e'],
  ], 'var station = new Station(lockers, new SmallestFit()); System.out.println(station.deposit(new Parcel("P1", Size.M)));'),
  sc(`a courier A /v || b courier B /v || l locker 7: free /g || x two parcels; one locker /b || s synchronized deposit /g || n locker 9 /g`, [
    ['Both at the same moment.', '-x,s,n, ^a,b'],
    ['A looks: free. B looks: free.', 'a>l, b>l'],
    ['Both put something in.', '+x, a>x!, b>x!, l:b, L0!'],
    ['Between looking and doing somebody else came in.', '^l'],
    ['Both in ONE step.', '-x, +s, l:g, L1'],
    ['A gets 7, B then sees: occupied.', 'a>s, s>l, b>s, +n, s>n'],
  ], 'var l = findFree(p); l.put(p);\nsynchronized (this) { var l = findFree(p); l.put(p); }'),
  sc(`s Station: unchanged ✓ /g || q1 “nearest to the door?” /v || q2 “remind after 2 days?” /v || q3 “pay?” /v
      a1 new LockerChoice /g || a2 listener /g || a3 new service in front /g`, [
    ['Now the design is tested.', '-q1,q2,q3,a1,a2,a3, ^s'],
    ['What if …', '+q1'],
    ['One new class.', 'q1>>a1'],
    ['And if …', '+q2, q2>>a2'],
    ['Payment?', '+q3, q3>>a3'],
    ['Old code stays closed. That is how one recognises a good design.', '^s'],
  ]),
  qa('What is written down about you?', [['asked?', 'yes; four questions', 'Limits named.'], ['classes', 'have behaviour', 'No manager.'], ['why?', '“because …”', 'And the other way.'], ['runs?', 'after 10 min', 'Then more.'], ['extends?', 'one new class', 'Old stays.']], '“I chose … because …; the other way would be …”'),
  qa('What to remember.', [['ask', 'sentences to test', 'And: not now.'], ['things', 'class or record', 'Identity?'], ['who does it?', 'who has the data', 'No manager.'], ['interface', 'where it changes', 'Only there.'], ['two at once', 'look + do in one', 'Name the place.']], 'Ask → things → relations → interfaces → code → what if.'),
];

const uml = [
  sc(`a Ana’s arrows /b || b Ben’s arrows /h || c Cem’s arrows /v || u UML: the same for all /g || t a third of it is enough /g`, [
    ['Five classes on a board.', '-u,t, ^a,b,c'],
    ['Each draws differently.', 'a>b!, b>c!'],
    ['Then you talk about arrows, not about the design.', '^a,b,c'],
    ['A common sign language.', '+u, a>u, b>u, c>u, a,b,c:g'],
    ['You need only a third of it.', '+t'],
  ]),
  sc(`c %Order;- id: String=;- lines: List=;+ total(): Money=;+ add(l: OrderLine): void= /g
      a + everybody /g || b - only itself /b || d # children /h || e ~ package /v`, [
    ['One box: name …', '-a,b,d,e, ^c'],
    ['… what it knows …', '^c'],
    ['… what it can do.', '^c, L0'],
    ['The type stands BEHIND it.', '^c'],
    ['The sign in front: who may?', '+a, +b, +d, +e'],
    ['Leave out what does not matter. Getters never.', '^a,b'],
  ], 'public Money total()   →   + total(): Money'),
  sc(`a Customer /v || b Order /v || c OrderLine /g || p Playlist /h || s Song /h
      l1 ──> knows /v || l2 ◆── has; dies with it /g || l3 ◇── has; lives on /h`, [
    ['A line: knows it for ever. In Java a field.', '-l1,l2,l3, a~b, +l1, L0'],
    ['Filled diamond: the lines belong to the order.', 'b~c, +l2, L1'],
    ['Order gone: lines gone.', 'b:d, c:d'],
    ['Empty diamond: playlist and songs.', 'b:v, c:g, p~s, +l3, L2'],
    ['Playlist gone: the songs stay.', 'p:d, ^s'],
    ['The diamond stands on the side of the WHOLE.', 'p:h, ^b,p'],
  ], 'private final List<Order> orders;\nlines.add(new OrderLine(product, 2));      // created inside\nnew Playlist(songs)                        // passed in'),
  sc(`p Payment (interface) /h || c CardPayment /g || a Account /v || s SavingsAccount /g || o Order /v || r Printer /d
      l1 ──▷ extends /v || l2 - -▷ implements /h || l3 - -> only uses it /d`, [
    ['Solid with a triangle: extends.', '-l1,l2,l3, s~a, +l1, s>a'],
    ['The triangle points to the PARENT.', '^a'],
    ['Dashed with a triangle: implements.', 'c~p, +l2, c>p'],
    ['Dashed, open arrow: only for a moment, as a parameter.', 'o~r, +l3, o>r, L0'],
    ['Solid: stays. Dashed: loose.', '^l1,l3'],
  ], 'void print(Printer printer)'),
  sc(`c Customer /v || o Order /g || l OrderLine /h || p Payment /v
      n1 1 — * /g || n2 1 — 1..* /h || n3 1 — 0..1 /v`, [
    ['How many?', '-n1,n2,n3, c~o'],
    ['One customer: any number of orders. The star stands at ORDER.', '+n1, L0'],
    ['An order has at least one line.', 'o~l, +n2, L1'],
    ['Perhaps a payment, perhaps not yet.', 'o~p, +n3, L2'],
    ['Star: a list. 0..1: may be missing. 1: never null.', '^n1,n2,n3'],
  ], 'List<Order> orders\nif (lines.isEmpty()) throw …\nOptional<Payment> payment()'),
  sc(`d1 Customer 1 — * Order /v || d2 Order 1 ◆ 1..* OrderLine /g || d3 OrderLine * → 1 Product /h || d4 Payment: interface /v
      j1 List<Order> orders /v || j2 add(product qty) makes the line /g || j3 private final Product product /h || j4 interface Payment { … } /v`, [
    ['A drawing becomes code.', '-j1,j2,j3,j4, ^d1,d2,d3,d4'],
    ['Star: list.', 'd1>>j1'],
    ['Filled diamond: made INSIDE. Nobody outside says new OrderLine.', 'd2>>j2'],
    ['Arrow with a 1: a field, never null.', 'd3>>j3'],
    ['And this almost by itself.', 'd4>>j4'],
    ['No arrow back? Then the product knows nothing of the lines.', '^j3'],
  ]),
  sc(`u user /v || s OrderService /g || p Payment /h || d <db> Repository /v
      t1 pay(4711) || t2 find → order || t3 charge(49 €) → ok || t4 save`, [
    ['Side by side: who takes part.', '-t1,t2,t3,t4, ^u,s,p,d'],
    ['From top to bottom: time.', '+t1, u>s pay'],
    ['Solid arrow: a call.', '+t2, s>d find'],
    ['Dashed back: the answer.', 'd>s order'],
    ['Next.', '+t3, s>p charge, p>s ok'],
    ['And the last one. One drawing, ONE story.', '+t4, s>d save, s>u ok'],
  ]),
  sc(`a → pay(id) into OrderService /v || b → find to Repository /v || c → charge to Payment /h || d → save to Repository /v
      m OrderService.pay /g`, [
    ['An arrow INTO it: a method of this class.', '-b,c,d, a>m, L0'],
    ['Arrows out of it: the lines inside.', '+b, m>b, L1'],
    ['The next one.', '+c, m>c, L2'],
    ['And the last.', '+d, m>d, L3'],
    ['Whom it calls must be a field.', '^m, L4'],
  ], 'void pay(String id) {\n  Order o = repo.find(id);\n  payment.charge(o.total());\n  o.markPaid(); repo.save(o); }\nprivate final Repository repo; private final Payment payment;'),
  sc(`b1 paid /b || b2 shipped /b || b3 cancelled /b || b4 returned /b || n $possible=2
      x shipped AND cancelled? /b
      s1 NEW /v || s2 PAID /g || s3 SHIPPED /g || s4 CANCELLED /d`, [
    ['One yes-or-no: two possibilities.', '-b2,b3,b4,x,s1,s2,s3,s4, ^b1'],
    ['Four: sixteen.', '+b2, +b3, +b4, n=16:b'],
    ['Only five of them make sense.', '+x, x:b'],
    ['ONE value instead.', '-b1,b2,b3,b4,x, +s1,s2,s3,s4, n=4:g'],
    ['And arrows: what is allowed after what?', 's1~s2, s2~s3, s1~s4, s1>s2, s2>s3'],
    ['Shipped to cancelled: no arrow, not possible.', 's3>s4!'],
  ]),
  sc(`t %may go to;NEW=PAID CANCELLED;PAID=SHIPPED CANCELLED;SHIPPED=DELIVERED /g || o %order;status=NEW /v || m moveTo /h || x IllegalStateException /b`, [
    ['The drawing as a table.', '-x, ^t, L0'],
    ['One method, one check.', 'm>t, L1'],
    ['NEW to PAID: stands there.', 'o>m, m>o, o.status=PAID:g'],
    ['PAID to DELIVERED?', 'o>m, m>t'],
    ['No. Loudly.', 'm>>x!'],
    ['Nobody else may set the status.', '^m,o'],
  ], 'enum Status { NEW, PAID, SHIPPED, … ; Set<Status> next() { … } }\nvoid moveTo(Status s) { if (!status.next().contains(s)) throw new IllegalStateException(status + " → " + s); status = s; }'),
  sc(`s start /v || c check stock /v || d there? /h || n order more /b || p pack /g || i write invoice /g || e ship /g`, [
    ['Steps, one after another.', '-n,p,i,e, s>c'],
    ['A diamond: it depends.', 'c>d'],
    ['No: this way.', '+n, d>n!, n>c'],
    ['Yes: a thick bar. Both at the SAME time.', '+p,i, d>p, d>i'],
    ['Second bar: go on when both are finished.', '+e, p>e, i>e'],
    ['In Java the bars are often two futures.', '^p,i, L0'],
  ], 'CompletableFuture.allOf(pack, invoice).thenRun(this::ship)'),
  sc(`p drawing.vsdx: 2021 /b || t @startuml … Order "1" *-- "1..*" OrderLine /g || g Git /g || r pull request: visible /g || i picture /v`, [
    ['A picture from a drawing program.', '-t,g,r,i, ^p'],
    ['Nobody opens it any more. Wrong for years.', 'p:b'],
    ['As text.', 'p:d, +t, L0'],
    ['Lies beside the code.', '+g, t>g'],
    ['Whoever changes the code changes this line too, and one can see it.', 'g>>r'],
    ['The picture makes itself.', 't>>i'],
  ], 'classDiagram\n  Order "1" *-- "1..*" OrderLine'),
  qa('What is asked?', [['which classes?', 'class diagram', 'Connected how.'], ['what happens when paying?', 'sequence', 'One story.'], ['what may follow what?', 'states', 'Table in Java.'], ['filled or empty?', 'made inside or handed in', 'Dies with it?'], ['how much?', 'ten boxes', 'Not more.']], '“The order creates its lines, and they are deleted with it.”'),
  qa('What to remember.', [['──▷ · - -▷', 'extends · implements', 'Points to the parent.'], ['◆ · ◇', 'dies · lives on', 'At the whole.'], ['──> · - ->', 'field · parameter', 'Stays or not.'], ['*', 'List', '0..1 may be missing.'], ['states', 'one enum', 'Not four booleans.']], 'First the question, then the kind of drawing.'),
];

const conc = [
  sc(`a LRU cache /v || b rate limiter /v || c thread pool /v || d logger /v || e pub-sub /v
      m under 100 lines each /g || t each has ONE classic trap /b`, [
    ['“And now make it thread-safe.”', '-m,t, ^a'],
    ['Five small things, asked again and again.', '^a,b,c,d,e'],
    ['Each is short.', '+m'],
    ['And in each lies a trap.', '+t'],
    ['Whoever knows it looks calm.', '^t'],
  ]),
  sc(`a 1 what is shared? what must always hold? /v || b 2 what must be ONE step? /v || c 3 full? /h || d 4 end? /h || e 5 how do I prove it? /g`, [
    ['The same five questions every time.', '-b,c,d,e, ^a'],
    ['Map and list must know the same keys.', '^a'],
    ['Nobody may see the middle.', '+b'],
    ['Wait? Refuse? Throw away?', '+c'],
    ['Who stops the threads?', '+d'],
    ['Which test shows it?', '+e'],
  ]),
  sc(`h oldest /d || a A /b || b B /v || c C /v || n newest /d
      t1 thread 1: get(A) /g || t2 thread 2: get(B) /g || l ReadLock? /b || x list broken /b || s one ordinary lock /g`, [
    ['The one not used for longest goes out.', '-t1,t2,l,x,s, ^a'],
    ['Somebody reads A.', '+t1, t1>a'],
    ['Then A moves to the END. Reading has changed something!', 'a=B, b=C, c=A:g, L0'],
    ['Two readers at once, “only reading”?', '+l, +t2, t1>c, t2>a'],
    ['Both move. The chain tears.', '+x, l>x!'],
    ['So one that lets only one in. For get too.', '-l,x, +s, L1'],
  ], 'new LinkedHashMap<>(16, 0.75f, true)   // access order\nlock.lock(); try { return map.get(key); } finally { lock.unlock(); }'),
  sc(`m map /g || l lock /h || t1 thread 1: key 7 /v || t2 thread 2: key 7 /v || t3 thread 3: key 3 /g
      d load: 300 ms /b || f future for 7 /g`, [
    ['The lock is held for nanoseconds.', '-d,f, t3>l, l>m'],
    ['7 is missing. Load it INSIDE the lock?', '+d, t1>l, l>d!'],
    ['300 ms, and everybody is standing. The one who wants 3 too.', 't3:b, t2:b'],
    ['Put in a promise, quickly. Then let go.', 't3:g, t2:v, +f, t1>f, f~m, L0'],
    ['Load outside.', 'f>d, t3>m'],
    ['The second one for 7 waits for the same promise. Loaded once.', 't2>f, f>t1, f>t2'],
  ], 'lock: f = map.computeIfAbsent(key, k -> new CompletableFuture<>());   unlock: if (mine) f.complete(load(key));'),
  sc(`b $tokens=10 || r +10 per second /g || q1 request ✓ /g || q2 request ✓ /g || q3 11th: 429 /b || t timer for a million users? /b || c calculate when somebody comes /g`, [
    ['A bucket with ten.', '-q1,q2,q3,t,c, ^b'],
    ['Each request takes one.', '+q1, q1>b, b=9, +q2, q2>b, b=8'],
    ['Empty: no.', 'b=0:b, +q3, q3>b!'],
    ['It fills up again. By a timer per person?', 'q3:d, +t, t:b'],
    ['No: when somebody comes, calculate how much time has passed.', '-t, +c, c>b, b=6:g, L0'],
    ['Never more than ten. That is the burst.', 'b=10:g'],
  ], 'tokens = min(capacity, tokens + (now − last) × rate)'),
  sc(`t1 thread 1 /v || t2 thread 2 /v || b %bucket ana;tokens=1;last=17.2 s /g || c compute("ana" …) /g || o bucket ben: at the same time /g || x both take the last one /b`, [
    ['One left. Two come.', '-c,o,x, t1>b, t2>b'],
    ['Both read 1, both take it.', '+x, b.tokens=-1:b'],
    ['Number and time must change TOGETHER.', '^b'],
    ['compute: for this key one after another.', '-x, +c, b.tokens=1, t1>c, c>b, b.tokens=0:g, L0'],
    ['The second one sees 0.', 't2>c, c>t2!'],
    ['Ben is not held up.', '+o'],
  ], 'buckets.compute(user, (k, old) -> { Bucket b = refill(old, now); ok[0] = b.tokens() >= 1; return ok[0] ? b.take() : b; });'),
  sc(`e execute(task) /v || q BlockingQueue /h || w1 worker 1 /g || w2 worker 2 /g || t task ✗ exception /b || d worker gone /b || c catch in the loop /g`, [
    ['A queue and a few threads. That is all.', '-t,d,c, e>q, L0'],
    ['take, run, take, run …', 'q>w1, q>w2, L1'],
    ['Empty: they wait. The queue takes care of that.', '^q'],
    ['One task throws.', '+t, q>t, t>w1!'],
    ['Then the worker is dead. One less, silently. Until none is left.', '+d, w1:d'],
    ['Catch it inside the loop.', '-d, w1:g, +c, t:d, L2'],
  ], 'queue.put(task)\nwhile (running) queue.take().run();\ntry { task.run(); } catch (Throwable t) { log(t); }'),
  sc(`p pool /v || a accept nothing more /h || q in the queue: 3 /h || w workers /g || e finished ✓ /g || n shutdownNow: interrupt; give back 3 /b || t awaitTermination /v`, [
    ['Two ways to stop.', '-a,e,n,t, ^p'],
    ['Orderly: close the door.', '+a, p>a, L0'],
    ['Finish what is there.', 'q>w, q=in the queue: 0:g'],
    ['Then everybody goes.', 'w:d, w>>e'],
    ['At once: disturb them, and say what was left over.', '+n, n>w!, L1'],
    ['And wait, but not for ever.', '+t, L2'],
  ], 'shutdown()\nList<Runnable> rest = shutdownNow();\nif (!awaitTermination(10, SECONDS)) shutdownNow();'),
  sc(`t1 thread 1 /v || t2 thread 2 /v || t3 thread 3 /v || q queue: at most 1 000 /h || w one writer /g || c console /v || f <file> file /v || x full: wait or drop? /b || p poison pill: last one /g`, [
    ['Many want to write, the disk is slow.', '-x,p, t1>q, t2>q, t3>q'],
    ['Only put it in. Finished.', '^q'],
    ['ONE takes and writes.', 'q>w, w>c, w>f'],
    ['Then nothing gets mixed up, without a lock.', '^w'],
    ['Queue full? Decide: DEBUG away, ERROR waits.', '+x, q>x!'],
    ['At the end a special message: after this one stop.', '+p, p>q, q>w'],
  ]),
  sc(`p publish /v || a mail: 2 s /b || b statistics: exception /b || c stock /d
      qa queue /h || qb queue /h || qc queue /h`, [
    ['Call them in turn?', '-qa,qb,qc, p>a'],
    ['The slow one: everybody waits.', 'a:b, p:b'],
    ['The one with the mistake: the third never hears it.', 'p>b!, c:b'],
    ['A queue for each.', '+qa,qb,qc, p:g, p>qa, p>qb, p>qc'],
    ['Each at its own speed.', 'qa>a, qb>b, qc>c, a:v, b:v, c:g'],
    ['And say what happens when ONE queue gets full.', 'qa=queue: full:b'],
  ]),
  sc(`a one lock: simple /g || b 16 locks; by key /h || c atomic numbers /v || d only one thread: queue /g
      m measure first /v || x size() over 16 locks? /b`, [
    ['Four ways.', '-m,x, ^a,b,c,d'],
    ['One for everything: easy to prove right. Mostly quick enough.', '^a, L0'],
    ['Divided: only if they really queue up there.', '^b'],
    ['But then everything about ALL gets difficult.', '+x, x>b!'],
    ['One number: LongAdder. Only one may touch it: queue.', '^c,d'],
    ['Begin on the left.', '+m, m>a'],
  ], '100 ns inside the lock → up to 10 000 000 per second'),
  sc(`t 8 threads × 10 000 /v || g all start together /h || s $sum=80 000 || x $without a lock=71 384 || i invariant: size ≤ capacity /g || c clock handed in /g`, [
    ['The order cannot be predicted.', '-g,x,i,c,s, ^t'],
    ['But what must hold at the END can.', '+s, s=80 000:g, L0'],
    ['All begin at the same moment, otherwise they never meet.', '+g, t>g, L1'],
    ['Take the lock out: the test must turn red!', '+x, x=71 384:b'],
    ['Never larger than allowed. Exactly 100 let in.', '+i'],
    ['And time comes from outside, no sleep.', '+c'],
  ], 'assertEquals(80_000, counter.sum());\nCountDownLatch start = new CountDownLatch(1); … start.await();'),
  qa('What is asked afterwards?', [['ReadWriteLock for LRU?', 'no: get changes', 'The order.'], ['100 want the same', 'a future', 'Loaded once.'], ['several servers?', 'Redis', 'One step there.'], ['worker died?', 'catch in the loop', 'Silent.'], ['in real life?', 'Caffeine', 'Say so first.']], '“I would use Caffeine; if I have to build it, then like this …”'),
  qa('What to remember.', [['cache', 'one lock', 'Loading outside.'], ['limiter', 'calculate the time', 'compute per key.'], ['pool', 'queue + loop', 'Catch.'], ['logger', 'one writer', 'Full: decide.'], ['test', 'what must hold', 'Take the lock out.']], 'No foreign code and no waiting under a lock.'),
];

export default {
  'lld-approach': lesson([Qn, 'The route', 'Requirements', 'Entities', 'Behaviour', 'Relationships', 'Enum or interface', 'Inheritance', 'Interfaces', 'Patterns', 'Code', 'Two at once', 'Extensions', 'What is graded', R], approach),
  'uml-java': lesson([Qn, 'A class', 'Has a', 'Is and uses', 'How many', 'From diagram to code', 'Sequence', 'Sequence to code', 'States', 'States in Java', 'Activity', 'Diagrams as text', Q, R], uml),
  'lld-concurrency-java': lesson([Qn, 'Five questions', 'LRU cache: trap', 'LRU cache', 'Rate limiter', 'Limiter, safe', 'Thread pool', 'Shutdown', 'Logger', 'Pub-sub', 'Which lock', 'Testing', Q, R], conc),
};
