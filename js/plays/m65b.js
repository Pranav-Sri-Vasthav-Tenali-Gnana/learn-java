import { sc, qa, lesson } from './sc.js';
const M = 'The method';

const spring = [
  sc(`a @Transactional /v || w who reads it? /h || t when? /h || c what is made? /h
      p proxy /g || s your service /g || q “and from the same class?” /b`, [
    ['What does this annotation do?', '-w,t,c,p,s,q, ^a'],
    ['By itself: nothing. Somebody must read it.', '+w, a>w'],
    ['When? While starting.', '+t, w>t'],
    ['And makes something of it.', '+c, t>c, +p, +s, c>p'],
    ['A shell round your object.', 'p>s'],
    ['Then the next question is easy too.', '+q, q>s!, L0'],
  ], 'annotation → who reads it? → when? → what is created?'),
  sc(`c container /g || r OrderRepository /v || k Clock /v || s %OrderService;repo=;clock= /h || x new OrderRepository() inside /b || t test: false clock /g`, [
    ['The service needs two things.', '-x,t, ^s'],
    ['Make them itself? Then nobody can exchange them.', '+x, s:b'],
    ['The container makes them …', '-x, s:h, c>r, c>k'],
    ['… and hands them in through the constructor.', 'r>s, s.repo=✓:g, k>s, s.clock=✓:g, L0'],
    ['final. Never half finished.', '^s'],
    ['And in the test you hand in others. Without Spring.', '+t, t>s'],
  ], 'OrderService(OrderRepository repo, Clock clock) { … }'),
  sc(`a Ana /v || b Ben /v || s %@Service (one!);count=0 /g || x both use the same field /b
      p prototype: a new one each time /h || r request: one per call /h`, [
    ['One object for the whole application.', '-x,p,r, ^s'],
    ['Ana uses it.', 'a>s, s.count=1'],
    ['Ben at the same time. The same one!', 'b>s, s.count=1:b'],
    ['Counted twice, only one arrived.', '+x, L0!'],
    ['So: no changing fields in a service.', '-x, s.count=–:g'],
    ['There are others. Rarely needed.', '+p, +r'],
  ], 'private int count;   // in a @Service: a race condition'),
  sc(`l list: 150 auto-configurations~260 /v || c1 class there? /h || c2 bean of yours there? /h || d DataSource /g || y your own DataSource /g || n switched off /d`, [
    ['Boot has a long list.', '-c1,c2,d,y,n, ^l'],
    ['Is the database driver on the path?', '+c1, l>c1'],
    ['Yes. Do you have one yourself?', '+c2, c1>c2'],
    ['No. Then it makes one for you.', '+d, c2>d, L0'],
    ['But if you have made one …', '-d, +y, y>c2'],
    ['… it steps back. Yours always wins.', '+n, c2>n'],
  ], '@AutoConfiguration @ConditionalOnClass(DataSource.class) … @ConditionalOnMissingBean'),
  sc(`b POST /orders /v || f filters: who are you? /h || d DispatcherServlet /g || c your controller /g || j converter: JSON /h || a 201; Location: /orders/42 /g || x 200 for everything /b`, [
    ['A request.', '-a,x, b>f'],
    ['First the filters.', 'f>d'],
    ['One who distributes everything.', 'd>c'],
    ['Your object becomes JSON.', 'c>j'],
    ['Created: so 201, and where it is.', 'j>>a, L0'],
    ['Always 200? Then nobody can rely on it.', '+x, x:b'],
  ], 'return ResponseEntity.created(uri).body(dto);   // 201 + Location'),
  sc(`i interface OrderRepository /v || p proxy: made at start /g
      q $queries=0 || o 200 orders /v || t items /v || d <db> /g || j join fetch /g`, [
    ['You write only the interface. Who does the work?', '-q,o,t,d,j,p, ^i'],
    ['Spring makes the class while starting.', 'i>>p'],
    ['Load 200 orders. One query.', '+q, +o, +d, o>d, q=1'],
    ['Then for each one its items …', '+t, t>d, t>d, t>d, q=201:b'],
    ['Nobody wrote these 200. That is N+1.', '^q'],
    ['Fetch both at once.', '+j, j>d, q=1:g, L0'],
  ], '@Query("select o from Order o join fetch o.items where o.id = :id")'),
  sc(`c caller /v || p proxy: begin … commit /g || s service.save() /g
      m service.all(): this.save() /h || x no transaction /b || o another bean /g`, [
    ['From outside: through the shell.', '-m,x,o, c>p'],
    ['begin. Your method. commit.', 'p>s, s>p, L0'],
    ['Now all() calls save() itself.', '+m, c>p, p>m'],
    ['this.save(): right past the shell!', 'm>s!, +x, s:b'],
    ['The annotation is there and does nothing.', '^x'],
    ['Put it into another bean. Then it goes through the shell again.', '-x, +o, m>o, s:g, o>s'],
  ], 'caller → [proxy: begin … commit] → service.save()'),
  sc(`a call /v || t $time=– || m your method /g || r result /g
      p pointcut: @Timed /h || v advice: around it /h`, [
    ['How long does each method take? Write it a hundred times?', '-p,v,r, ^m'],
    ['Once. Around it.', '+v, a>v'],
    ['Where? Wherever @Timed stands.', '+p, p>v'],
    ['Start the watch.', 't=0:h, v>m, L0'],
    ['The method knows nothing about it.', 'm>>r'],
    ['Stop.', 't=12 ms:g, r>v'],
  ], '@Around("@annotation(Timed)") Object time(ProceedingJoinPoint p) throws Throwable { … }'),
  sc(`u user /v || f1 token valid? /h || f2 may he do that? /h || c controller /g || k SecurityContextHolder /v
      x1 401: who are you? /b || x2 403: you may not /b`, [
    ['Everything goes through a chain of filters.', '-x1,x2,k, u>f1'],
    ['No token.', '+x1, f1>x1!'],
    ['With a token: who it is gets noted.', '-x1, u>f1, +k, f1>k'],
    ['Known, but not allowed.', 'f1>f2, +x2, f2>x2!'],
    ['Allowed: only now your code.', '-x2, f2>c'],
    ['Everything not named is closed. Not the other way round.', '^f2, L0'],
  ], 'http.authorizeHttpRequests(a -> a.requestMatchers("/public/**").permitAll().anyRequest().authenticated())'),
  sc(`a new OrderService(…): 5 ms~60 /g
      b @WebMvcTest: 1 s~200 /h
      c @SpringBootTest: 8 s~440 /b
      r real rules; many /g || w JSON; status /h || e does it fit together? few /b`, [
    ['Three ways of testing a service.', '-b,c,r,w,e, ^a'],
    ['Quite without Spring. Take many of these.', '+r'],
    ['Only the web layer.', '+b, +w'],
    ['Everything.', '+c, +e'],
    ['All tests like this? Then nobody runs them any more.', '^c'],
    ['The constructor makes the first one possible.', '^a, L0'],
  ], 'new OrderService(repo, Clock.fixed(…))   // the fastest Spring test needs no Spring'),
  sc(`t $answer=4.0 s || l SQL log /v || n 201 queries /b || i one slow query /h || p waits for the pool /h || j JOIN FETCH /g || x “I would take Redis” /b`, [
    ['Four seconds. What do you do?', '-l,n,i,p,j,x, ^t'],
    ['Not this.', '+x, x:b'],
    ['First look.', '-x, +l, t>l'],
    ['So many! For 200 orders.', '+n, l>n'],
    ['Repaired.', '+j, n>j, t=0.2 s:g, n=1 query:g, L0'],
    ['Otherwise it would have been: an index. Or an empty pool.', '+i, +p'],
  ], '201 queries → JOIN FETCH → 1 query'),
  sc(`c click; click /v || a server 1 /v || b server 2 /v || t0 key abc|–|–
      x exists? no. exists? no /b || g second one gets the stored answer /g`, [
    ['Impatient, or a timeout. The same order twice.', '-x,g, c>a, c>b'],
    ['Ask first, then save? Both hear: no.', '+x, a>t0, b>t0'],
    ['Two orders.', 't01=order 1:b, t02=order 2:b'],
    ['Let the TABLE decide: this key only once.', '-x, t01=order 1:g, t02=–:d, a>t0'],
    ['The second one is refused.', 'b>t0!, L0'],
    ['And gets the answer of the first.', '+g, t0>g'],
  ], 'catch (DataIntegrityViolationException e) → return the stored result, or 409'),
  qa('For the last evening.', [['DI', 'constructor; final', 'Testable.'], ['singleton', 'one for all', 'No changing fields.'], ['Boot', 'list + conditions', 'Mine wins.'], ['@Transactional', 'only through the proxy', 'Not this.'], ['slow', 'count the queries', 'N+1.'], ['twice', 'unique key', 'The table decides.']], 'Then talk about your project: one problem and its solution.'),
];

const tricky = [
  sc(`q i = i++ + ++i /v || c cover the answer /h || p predict /v || r name the rule /g || k compare /g || x guess /b`, [
    ['Nobody writes that. Why do they ask?', '-c,p,r,k,x, ^q'],
    ['To see whether you know the rules.', '+x, x:b'],
    ['Cover.', '-x, +c, q>c'],
    ['Say what comes out.', '+p, c>p'],
    ['And WHY. The rule.', '+r, p>r'],
    ['Only then look. A dozen rules explain them all.', '+k, r>k, L0'],
  ], 'cover → predict → name the rule → compare'),
  sc(`e0 1|2|"3"|4|5
      s $so far=1 || t text or number? /h || d 10 / 4 * 2.5 = 5.0 /v`, [
    ['What is 1 + 2 + "3" + 4 + 5?', '-t,d, ^e0'],
    ['From the left. Two numbers: add.', 'e00:g, e01:g, s=3:g'],
    ['Now a text comes.', '+t, e02:h, s="33":h'],
    ['From here on it is only stuck on.', 'e03:h, s="334":h'],
    ['Not 9!', 'e04:h, s="3345":g, L0'],
    ['The same here: 10 / 4 are whole numbers, so 2. Then 5.0.', '+d'],
  ], '1 + 2 + "3" + 4 + 5  →  ((3 + "3") + 4) + 5'),
  sc(`e0 24|60|60|1000|1000
      s $int=24 || m largest int: 2 147 483 647 /h || l $long=– || x silently wrong /b`, [
    ['Microseconds in a day. In int.', '-x,l, ^e0,m'],
    ['Times 60. Times 60.', 'e00:g, e01:g, e02:g, s=86 400'],
    ['Milliseconds: still fits.', 'e03:g, s=86 400 000'],
    ['Times 1000: too large. It goes round.', 'e04:b, s=500 654 080:b, +x'],
    ['No error. No warning.', '^x'],
    ['One L at the start, and everything is long.', '-x, e00=24L:g, e04:g, +l, l=86 400 000 000:g, s:d, L0'],
  ], 'long day = 24L * 60 * 60 * 1000 * 1000;'),
  sc(`p pool: "ab" /g || h heap: "ab" /h
      a "a" + "b" /v || b a + "b" /v || c final a + "b" /v
      r1 true /g || r2 false /b || r3 true /g`, [
    ['Which of them == "ab"?', '-r1,r2,r3,h, ^a,b,c'],
    ['Two constants: the COMPILER sticks them together. Pool.', 'a>p, +r1'],
    ['With a variable: only while running. A new object.', '+h, b>h, +r2'],
    ['final with a fixed value? Then that is a constant too.', 'c>p, +r3'],
    ['So ask: does the compiler already know it?', '^p, L0'],
  ], 'compile-time constant → pool   ·   calculated → heap'),
  sc(`t try { return x; } /v || x $x=1 || b put aside: 1 /h || f finally { x = 2; } /h || r returned: 1 /g || g finally { return 3; } /b`, [
    ['What comes back?', '-b,r,g, ^t'],
    ['Work out the value. Put it aside.', 't>>b'],
    ['Then finally. x becomes 2.', 'f>x, x=2:h'],
    ['But put aside was the 1.', 'b>>r, L0'],
    ['And if finally has a return itself?', '+g, r:d'],
    ['Then that one wins. It even swallows exceptions. Never do it.', 'g>r!, r=returned: 3:b'],
  ], 'evaluate → put aside → finally → return'),
  sc(`c g(1): an int /v
      a 1 widen: g(long) /g || b 2 box: g(Integer) /h || v 3 varargs: g(int...) /d`, [
    ['Three methods called g. Which one?', '^c'],
    ['Exactly int does not exist. First try: widen.', 'c>a, a:g'],
    ['long is taken. Though Integer looks closer!', '^a, L0'],
    ['Without this one: put it in a box.', 'a:d, c>b, b:g'],
    ['Only as a last resort the dots.', 'b:d, c>v, v:g'],
    ['Always in this order.', 'a,b,v:v, a>b, b>v'],
  ], 'widening → boxing → varargs'),
  sc(`a0 9|9|9
      i $i=0 || l left: a[i] → a[0] /h || r right: i = 1 /v`, [
    ['a[i] = i = 1. Where does the 1 go?', '-l,r, ^a0,i'],
    ['From the left: which box is meant? i is still 0.', '+l, l>a0, a00:h'],
    ['That is now fixed.', '^l'],
    ['Then the right side. i becomes 1.', '+r, r>i, i=1:g'],
    ['And the 1 goes into box 0.', 'r>a0, a00=1:g, L0'],
    ['Not into box 1. Left to right, always.', 'a01:d'],
  ], 'a[i] = i = 1   →   a[0] = (i = 1)'),
  sc(`a0 1|−2|−3|4
      i $i=0 || x −3 was skipped /b || g removeIf /g || r remove(1): the INDEX. remove(Integer.valueOf(1)): the value /h`, [
    ['Remove all negative ones, with a loop.', '-x,g,r, i>a0, a00:g'],
    ['Place 1: negative. Out.', 'i=1, i>a0, a01:b'],
    ['Everybody moves up.', 'a01=−3:h, a02=4, a03=·:d'],
    ['i goes on to 2. −3 was never looked at.', 'i=2, i>a0, a02:g, a01:b, +x'],
    ['Leave it to the list.', '-x, +g, g>a0, a01=4:g, a02=·:d, L0'],
    ['And another trap: a number is a place, not a value.', '+r'],
  ], 'list.removeIf(x -> …)   // instead of removing in the loop'),
  sc(`a0 1|2|3
      f filter: even? /h || m map: ×10 /h || t findFirst /g || o >out:4:260 || n without an end: nothing prints /b`, [
    ['What is printed, and in which order?', '-t,n, ^a0,f,m'],
    ['Without an end: nothing at all.', '+n'],
    ['With one: the 1 goes in alone.', '-n, +t, a00:b, a0>f, o+=filter 1'],
    ['The 2. All the way through.', 'a01:g, a0>f, o+=filter 2, f>m, o+=map 2'],
    ['Found. Finished!', 'm>t, o+=done'],
    ['The 3 never comes. One element after another, not one step after another.', 'a02:d, L0'],
  ], 'filter 1 · filter 2 · map 2 · done'),
  sc(`q byte b = 10; b = b + 1; /v || c compiles? /h || t throws? /h || p prints? /h
      x Error: b + 1 is an int /b || g b += 1: has a cast inside /g`, [
    ['What does that print?', '-c,t,p,x,g, ^q'],
    ['Stop. Five seconds for the FIRST question.', '+c, q>c'],
    ['Nothing! It does not compile at all.', '+x, c>x!'],
    ['This one does.', '+g, q:d'],
    ['Then: does something fly?', '-x, +t, c>t'],
    ['Only then: what is printed?', '+p, t>p, L0'],
  ], 'compiles? → throws? → prints'),
  sc(`a thread 1: A /v || b thread 2: B /v || o >out:3:200
      r t.run(): no new thread; order fixed /g || s “AB” /b || d “not determined” /g || j join: now it is /h`, [
    ['Two threads. What is printed?', '-r,s,d,j, ^a,b'],
    ['Once like this.', 'a>o, o+=A B'],
    ['Once like that.', 'b>o, o+=B A'],
    ['Whoever says “AB” is in the trap.', '+s, s:b'],
    ['Say: not determined. Unless somebody waits.', '-s, +d, +j'],
    ['But look closely: run() is no thread at all.', '+r, L0'],
  ], 't.run() ≠ t.start()'),
  sc(`e0 x|+=|x++|* 2|+ x
      x $x=5 || l $put aside=– || s $right=–`, [
    ['x += x++ * 2 + x. Think aloud.', '^e0'],
    ['“+= first remembers the left one: 5.”', 'e00:h, l=5:h'],
    ['“x++ gives 5. After that x is 6.”', 'e02:g, s=5, x=6:h'],
    ['“Times 2 is 10.”', 'e03:g, s=10'],
    ['“Plus x, that is now 6: 16.”', 'e04:g, s=16'],
    ['“And the 5 put aside: 21.” Wrong somewhere? They can hear where, and help.', 'x=21:g, L0'],
  ], '5 + ((5 * 2) + 6) = 21'),
  sc(`a int milliseconds /v || b id == id /v || c Math.abs(hash) % n /v || d remove in the loop /v
      a1 after 25 days: negative /b || b1 from 128 on: false /b || c1 once in 4 billion: −8 /b || d1 one is skipped /b
      g floorMod /g`, [
    ['Only puzzles? All of these were real bugs.', '-a1,b1,c1,d1,g, ^a,b,c,d'],
    ['A server that ran for a long time.', 'a>>a1'],
    ['All tests green, with small numbers.', 'b>>b1'],
    ['abs of the smallest number stays negative.', 'c>>c1'],
    ['Repair.', '+g, g>c1, c1=always 0 … n−1:g, L0'],
    ['And a cleaning job that left something behind.', 'd>>d1'],
  ], 'Math.floorMod(key.hashCode(), n)'),
  qa('Few rules explain a hundred puzzles.', [['small types', 'become int', 'byte + byte.'], ['too large', 'goes round silently', 'L in time.'], ['order', 'from left to right', 'Always.'], ['+=', 'has a cast inside', 'b += 1.'], ['==', 'the same object?', 'equals.'], ['which method?', 'widen; box; dots', 'The compiler chooses.']], 'Wrong → rule → lesson → again in two days.'),
];

const sys = [
  sc(`a requirements /g || b numbers /h || c API + data /v || d sketch /v || e go deep /g
      x Kafka; Redis; ten services: after one minute /b`, [
    ['“Design Twitter.”', '-a,b,c,d,e, ^x'],
    ['Drawing at once? For what, actually?', 'x:b'],
    ['Ask first. What must it be able to do?', '-x, +a'],
    ['How much?', '+b, a>b'],
    ['Who calls what? What is stored?', '+c, b>c'],
    ['Then the boxes. And then where it is difficult.', '+d, c>d, +e, d>e, L0'],
  ], 'requirements → numbers → API + data → sketch → depth'),
  sc(`u 10 million × 10 reads /v || d $per day=– || s $per second=– || p $peak=–
      w $writes=– || g one PostgreSQL is enough /g || r 1 KB × 1 million = 1 GB a day /h`, [
    ['Calculate roughly. It need not be exact.', '-w,g,r, ^u'],
    ['100 million a day.', 'u>d, d=100 M'],
    ['One million a day is 12 per second. Learn that one.', 'd>s, s=1 200, L0'],
    ['In the evening four times as much.', 's>p, p=5 000:h'],
    ['One in a hundred writes.', '+w, w=12'],
    ['One database is bored by that. You would not have guessed.', '+g, w>g, +r'],
  ], '1 million/day ≈ 12/s'),
  sc(`b browser /v || s server /g
      p polling: anything? anything? /b || l long polling: answers later /h || e SSE: server talks /g || w WebSocket: both talk /g`, [
    ['How does the browser hear of something new?', '-p,l,e,w, ^b,s'],
    ['Ask again and again.', '+p, b>s, b>s, b>s'],
    ['Ask, and the server waits with its answer.', '-p, +l, b>s, s>b'],
    ['One line stays open: server to browser.', '-l, +e, s>b, s>b'],
    ['Both at any time. Chat, games.', '-e, +w, b>s, s>b'],
    ['Take the simplest one that is enough.', '+p, +l, +e, L0'],
  ], 'polling → long polling → SSE → WebSocket'),
  sc(`u user /v || l load balancer /g || a app 1 /v || b app 2 /v || r Redis /h || d <db> database /g || x login only in app 1 /b`, [
    ['One machine larger? At some point that ends.', '-x,b, u>l, l>a'],
    ['So another one.', '+b, l>b'],
    ['Who remembers the login?', '+x, l>b!, b:b'],
    ['Nobody. It lies in Redis.', '-x, a>r, b>r, b:v'],
    ['Read: first here.', 'b>r'],
    ['Not there: fetch it, and remember it. With an end.', 'r>d, d>r, L0'],
  ], 'read(k): cache ?? (db → cache, ttl + jitter)'),
  sc(`a node A /g || n network /d || b node B /g || w write: 5 /v || r read /v
      c refuses: consistent /h || v old value: available /h`, [
    ['Two copies of the same data.', '-c,v, a>n, n>b'],
    ['The line between them breaks.', 'n:b, a~n!'],
    ['Somebody writes here.', 'w>a, a=node A: 5'],
    ['And somebody reads there. What should B say?', 'r>b, b:h'],
    ['“I do not know.” Or the old value.', '+c, +v'],
    ['You can only choose while it is broken. Otherwise you have both.', 'n:g, a>b, b=node B: 5:g'],
  ]),
  sc(`m0 orders|customers|stock || o one program /g
      a orders /v || b customers /v || c stock /v
      x cut wrongly: each wish needs all three /b || d each has its own data /g`, [
    ['First one, with clean parts inside.', '-a,b,c,x,d, ^m0,o, L0'],
    ['Teams get in each other’s way? Take one out.', '+c, m0>c, m02:d'],
    ['It can now be released alone, and scaled alone.', '^c'],
    ['Then the next ones.', '+a, +b, m00:d, m01:d'],
    ['Cut in the wrong place?', '+x, a>b!, b>c!'],
    ['Along the business. And never share tables.', '-x, +d'],
  ], 'modular monolith first; cut along real boundaries'),
  sc(`o save order /v || t0 order|outbox || r relay /h || k Kafka /g || m e-mail service /v
      x saved; but Kafka was away /b`, [
    ['Save, and tell the others.', '-t0,r,x, o>k'],
    ['One after the other? In between it can crash.', '+x, o>k!'],
    ['Then the order is there, and nobody knows.', '^x'],
    ['Both into ONE database, in one transaction.', '-x, +t0, o>t0, t00:g, t01:g, L0'],
    ['Somebody takes it along from there.', '+r, t0>r, r>k'],
    ['Perhaps twice. So the receiver remembers the number.', 'k>m, k>m'],
  ], 'BEGIN; insert order; insert outbox; COMMIT; → relay → Kafka'),
  sc(`a gateway /v || b orders /v || c stock /v || d <db> /b
      n $requests at the database=1 || r only ONE layer repeats /g || f fuse /h`, [
    ['The database stumbles.', '-r,f, a>b, b>c, c>d!'],
    ['stock tries three times.', 'c>d!, c>d!, n=3:h'],
    ['orders tries three times too. Each time three.', 'b>c!, b>c!, n=9:h'],
    ['And the gateway too.', 'a>b!, a>b!, n=27:b, L0'],
    ['It was already ill. Now it is dead.', '^d'],
    ['Repeat in one place only. And a fuse in front.', '+r, +f, n=1:g, d:h'],
  ], '3 × 3 × 3 = 27 requests'),
  sc(`l long address /v || a app 1: 1 … 1 000 /h || b app 2: 1 001 … 2 000 /h || c code 7 signs /g || d <db> code → url /g || r Redis /h || v visitor /v || o 302 /g`, [
    ['The difficult thing: short, and never the same twice.', '-c,o, ^l'],
    ['Each server gets a range of numbers. No asking.', '^a,b'],
    ['Next number, written in 62 signs.', 'l>a, a>>c'],
    ['Seven signs: 3.5 trillion. Enough.', 'c>d'],
    ['Reading comes a hundred times as often. So from here.', 'v>r, r>>o, L0'],
    ['Not there? Fetch it once.', 'r>d, d>r'],
  ], 'POST /urls → 201 {code}   ·   GET /{code} → 302 Location'),
  sc(`a Ana /v || b Ben /v || s %seat F7;status=FREE;held by=;until= /g || t five minutes over /h || x a lock for five minutes /b`, [
    ['One seat, two people. Paying takes minutes.', '-t,x, ^s'],
    ['Lock the row that long? Everything would stand still.', '+x, x:b'],
    ['Only write down: held, until when.', '-x, a>s, s.status=HELD:h, s.held by=Ana, s.until=10:05'],
    ['Ben: 0 rows changed. Taken.', 'b>s!'],
    ['Ana does not pay. The time is over.', '+t, t>s, s.status=FREE:g, s.held by=, s.until='],
    ['Now Ben gets it, and pays.', 'b>s, s.status=SOLD:g, s.held by=Ben, L0'],
  ], 'FREE → HELD (5 min) → SOLD   ·   expired → FREE'),
  sc(`a news feed /v || b messenger /v || c payment /v || d limiter /v
      a1 a star with 10 million /h || b1 which server holds whom? /h || c1 never twice /h || d1 count together /h
      r the rest: gateway; services; database; cache /d`, [
    ['You need not know them all by heart.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['Find the ONE difficult thing.', 'a>>a1'],
    ['Here it is another one.', 'b>>b1'],
    ['And here.', 'c>>c1, d>>d1'],
    ['Everything else is the same everywhere.', '^r'],
    ['Say the sentence aloud. Then they know you have seen it.', '^a1,b1,c1,d1, L0'],
  ], '“The difficult thing here is the double booking.”'),
  sc(`x “It depends.” /b || a I choose X /g || b because of Y /g || c the price is Z /h || d if W changes: V /v
      p asynchronous copy /v || o read quickly; one second old is fine /v || q last second lost in a crash /b`, [
    ['True. And no answer.', '-a,b,c,d,p,o,q, ^x'],
    ['Say on WHAT it depends. First the choice.', '-x, +a, +p, p>a'],
    ['Because.', '+b, a>b, +o'],
    ['And what it costs. That is what they are waiting for.', '+c, b>c, +q'],
    ['And when you would do it differently.', '+d, c>d, L0'],
  ], '“It depends” – and then you say on what.'),
  sc(`u ten times the users /h || s services: more of them /g || c cache: takes reading /g || l leader: writing /b
      r Redis gone /b || d <db> bears it: limit; local cache /h || m latency; traffic; errors; saturation /v`, [
    ['“And if ten times as many come?” Go through the chain.', '-r,d,m, u>s'],
    ['Easy. Easy.', 's>c'],
    ['There it is: writing.', 'c>l, l:b'],
    ['“And if Redis fails?” Never say: it does not fail.', '+r, +d, r>d!'],
    ['The database must survive that.', 'd:g'],
    ['“How do you notice?” These four.', '+m, L0'],
  ], 'latency · traffic · errors · saturation'),
  sc(`a 0–5: questions~90 /g || b 5–8: numbers~80 /h || c 8–15: API; tables~130 /v || d 15–25: sketch~170 /v || e 25–40: the difficult part~240 /g || f 40–45: end~80 /d
      w “Is it OK if I start with the requirements?” /g`, [
    ['45 minutes. Have this in your head.', '-b,c,d,e,f, ^w'],
    ['Three functions, and what is NOT included.', '^a, L0'],
    ['How much? Then what goes in and out.', '+b, +c'],
    ['The picture. Follow ONE request through it.', '+d'],
    ['Most of the time belongs here.', '+e'],
    ['What would you do next? Once a week, aloud, with a clock.', '+f'],
  ], '“Is it OK if I start with the requirements?”'),
];

const cs = [
  sc(`q What is a semaphore? /v || a a counter with n permits /g || b car park: 3 places /h || c Semaphore: at most 3 calls /g || x definition from the book /b`, [
    ['Fundamentals. Always the same questions.', '-a,b,c,x, ^q'],
    ['Recite it?', '+x, x:b'],
    ['First simply: what is it?', '-x, +a, q>a'],
    ['A small picture.', '+b, a>b'],
    ['And where do I meet it in Java?', '+c, b>c, L0'],
    ['With the third step the talk is about YOUR subject.', '^c'],
  ], 'what is it → small example → where do I meet it in Java?'),
  sc(`a A: 24~480 /b || b B: 3~60 /g || c C: 3~60 /g || w $average wait=–
      b2 B: 3~60 /g || c2 C: 3~60 /g || a2 A: 24~480 /b || w2 $average wait=–`, [
    ['Three tasks, one processor.', '-b2,c2,a2,w,w2, ^a,b,c'],
    ['In order of arrival. B waits 24, C waits 27.', '^b,c'],
    ['On average 17.', '+w, w=17:b'],
    ['The short ones first?', '+b2, +c2, +a2'],
    ['0, 3 and 6. On average 3!', '+w2, w2=3:g, L0'],
    ['But a long one might wait for ever.', '^a2'],
  ], 'FCFS: 0, 24, 27 → 17   ·   SJF: 0, 3, 6 → 3'),
  sc(`p process 1 /v || a printer /g || q process 2 /v || b scanner /g
      c1 only one may /h || c2 hold and want more /h || c3 nobody takes away /h || c4 in a circle /h`, [
    ['Two things, two processes.', '-c1,c2,c3,c4, p>a, q>b'],
    ['Each wants the other one as well.', 'p>b!, q>a!, a:b, b:b'],
    ['Four things must come together.', '+c1, +c2'],
    ['All four!', '+c3, +c4'],
    ['Break ONE of them. Easiest: the circle.', 'c4:b'],
    ['Everybody first the printer.', 'c4:d, p>a, q>a!, p>b, a:g, b:g, L0'],
  ], 'mutual exclusion · hold and wait · no preemption · circular wait'),
  sc(`h0 process|has|still needs
      a0 P0|0 1 0|7 4 3
      b0 P1|2 0 0|1 2 2
      c0 P3|2 1 1|0 1 1
      v $available=3 3 2 || s safe: P1; P3; … P0 /g`, [
    ['Who can finish with what is there?', '-s, ^v'],
    ['P0 needs 7. No.', 'v>a0!, a02:b'],
    ['P1 needs 1 2 2. Yes!', 'v>b0, b02:g'],
    ['It finishes and gives everything back.', 'b0>v, v=5 3 2:g, b01:d, b02:d'],
    ['Now P3. It gives back too.', 'v>c0, c02:g, c0>v, v=7 4 3:g'],
    ['Now it is enough for P0. All get through: safe.', 'a02:g, +s, L0'],
  ], 'need ≤ available → finish → available += allocated → repeat'),
  sc(`v address: page 2 + 100 /v || t TLB: noted /h
      p0 page|0|1|2|3
      f0 frame|5|–|7|1
      r RAM: frame 7 + 100 /g || d <disk> page fault /b`, [
    ['The program believes it has all the memory to itself.', '-t,r,d, ^v'],
    ['Page 2. Where is that really?', 'v>p0, p03:h'],
    ['In frame 7.', 'f03:g, +r, f0>r, L0'],
    ['Remember it. Next time without the table.', '+t, v>t, t>r'],
    ['Page 1 is not there at all.', 'p02:b, f02:b'],
    ['Fetch it from the disk. A thousand times slower.', '+d, d>f0, f02=3:g'],
  ], 'virtual address = page number + offset'),
  sc(`h HTTP~120 /g
      s segment: port~240 /v
      p packet: IP address~360 /h
      f frame: MAC address~480 /d
      w cable /v || z other side /g`, [
    ['You send: GET /.', '-s,p,f,w,z, ^h'],
    ['TCP puts its envelope round it: which PORT?', '+s, h>s'],
    ['IP another one: which COMPUTER?', '+p, s>p'],
    ['And the network card: who is next here in the room?', '+f, p>f'],
    ['Off it goes.', '+w, +z, f>w, w>z'],
    ['On the other side each layer opens its own envelope.', 'f:d, p:d, s:d, h>z, L0'],
  ], 'frame [ packet [ segment [ HTTP ] ] ]'),
  sc(`c client /v || s server /g || t $round trips=0
      a SYN /h || b SYN-ACK /h || d ACK /h || l TLS /v || h HTTP /g || u UDP: simply off it goes /d`, [
    ['Before anything is said, they shake hands.', '-a,b,d,l,h,u, ^c,s'],
    ['Can you hear me?', '+a, c>s SYN'],
    ['Yes. And you me?', '+b, s>c SYN-ACK, t=1'],
    ['Yes. Now both know it.', '+d, c>s ACK'],
    ['Exchange keys. Only then the question.', '+l, c>s, s>c, t=2, +h, L0'],
    ['For a video call too slow: UDP does not ask.', '+u'],
  ], 'SYN → SYN-ACK → ACK → TLS → HTTP'),
  sc(`e0 emp|Ana|Ben|Cem
      d0 dept|10|20|–
      r0 city|Pune|·|·
      i INNER: only Ana /b || l LEFT: all three /g || x condition in WHERE: Ben and Cem gone /b`, [
    ['Three people. Cem has no department.', '-r0,i,l,x, ^e0,d0'],
    ['INNER JOIN: only those with a partner.', '+i, e01:g, e02:g, e03:d, i=INNER: Ana; Ben:h'],
    ['LEFT: all from the left. Missing: NULL.', '-i, +l, e03:h'],
    ['Only departments in Pune. In ON: all stay.', '+r0, r01:g, r02=NULL:h, r03=NULL:h, L0'],
    ['The same in WHERE? NULL is not Pune. Gone.', '+x, e02:b, e03:b'],
    ['Then the LEFT was for nothing.', '^x'],
  ], "FROM emp e LEFT JOIN dept d ON d.id = e.dept_id AND d.city = 'Pune'"),
  sc(`n0 name|Ana|Ben|Cem|Dia
      s0 salary|900|900|700|500
      r0 rank|–|–|–|–
      x LIMIT 1 OFFSET 1: 900 /b || g second highest: 700 /g`, [
    ['The second-highest salary, please.', '-x,g,r0, ^s0'],
    ['Sort, take the second row?', '+x, s02:b'],
    ['Wrong! Two earn the same.', '^x'],
    ['Give ranks. Equal ones the same.', '-x, +r0, r01=1:h, r02=1:h, s02:n'],
    ['No gap after that.', 'r03=2:g, r04=3'],
    ['Rank 2. Per department? One word more.', '+g, s03:g, L0'],
  ], 'DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC)'),
  sc(`a0 order|items|customer|city
      b0 7|pen; book|Ana|Pune
      c0 8|cup|Ana|Goa
      n1 1 one value per cell /h || n2 2 depends on the WHOLE key /h || n3 3 only on the key /h || g customer: Ana; Goa ONCE /g`, [
    ['Everything in one table.', '-n1,n2,n3,g, ^b0,c0'],
    ['Two things in one cell.', '+n1, b01:b'],
    ['Part of a composite key is not enough.', '+n2'],
    ['And where does Ana live? Two answers.', 'b03:b, c03:b'],
    ['The city belongs to the customer, not to the order.', '+n3'],
    ['Out into its own table. Each fact in one place.', '+g, b03=·:d, c03=·:d, b01:n, L0'],
  ], '1NF: atomic · 2NF: whole key · 3NF: only the key'),
  sc(`a transaction A /v || k $account=100 || b transaction B /v
      r A rolls back /b || i0 index|Ana@x|Ben@x || f LOWER(email): index is no use /b || g index on LOWER(email) /g`, [
    ['A changes something, not finished yet.', '-r,i0,f,g, a>k, k=500:h'],
    ['B already reads it.', 'k>b 500'],
    ['A takes it back. B has read something that never existed.', '+r, k=100, b:b'],
    ['That is a dirty read. Usually forbidden by default.', 'b:v'],
    ['Something else: why does my index not help?', '-r, +i0, +f, f>i0!'],
    ['You are looking for something that does not stand in it.', '-f, +g, g>i0, i01=ana@x:g, i02=ben@x:g, L0'],
  ], 'WHERE LOWER(email) = ?   → index on LOWER(email)'),
  sc(`b browser /v || d DNS /d || t TCP; TLS /h || k kernel: buffer; wake up /h || j Tomcat; Spring /g || p pool /v || i <db> index; row /g || r JSON /g`, [
    ['One question, the whole subject.', '-r, b>d'],
    ['The address. Then the line.', 'd>b, b>t'],
    ['The operating system wakes a waiting thread.', 't>k, k>j'],
    ['Your code. A connection from the pool.', 'j>p'],
    ['The index leads to the row.', 'p>i'],
    ['And all the way back.', 'i>>r, r>b, L0'],
  ], 'DNS → TCP → TLS → HTTP → thread → pool → index → JSON'),
  sc(`a semaphore /v || b deadlock /v || c context switch /v || d page fault /v
      a1 Semaphore /g || b1 jcmd Thread.print /g || c1 virtual threads /g || d1 -Xms; AlwaysPreTouch /g
      s “In Java …” /h`, [
    ['For every term one sentence.', '-a1,b1,c1,d1, ^s'],
    ['Limit how many call at once.', 'a>>a1'],
    ['It names the threads and the locks.', 'b>>b1'],
    ['Why thousands may wait today.', 'c>>c1'],
    ['Get the memory at the start, not later.', 'd>>d1'],
    ['That leads the talk to where you are at home.', '^a1,b1,c1,d1, L0'],
  ], 'concept → API → experience'),
  qa('Short and certain.', [['deadlock', 'four conditions', 'Fixed order.'], ['mutex; semaphore', 'owner; counter', 'One; n.'], ['page', 'fixed size', 'In a frame.'], ['TCP; UDP', 'waits; goes on', 'File; call.'], ['LEFT JOIN', 'all from the left', 'NULL.'], ['3NF', 'each fact once', 'Only the key.']], 'On paper, without help, aloud.'),
];

const career = [
  sc(`a “Good knowledge of Spring Boot” /b || n nobody can check that /d
      b order service; 40 integration tests; link /g || q “Tell me: why 40?” /h || s your story /g`, [
    ['Stands in every résumé.', '-n,b,q,s, ^a'],
    ['And has no effect.', '+n, a>n!'],
    ['Something one can look at.', '-a,n, +b'],
    ['Then they ask about THAT.', '+q, b>q'],
    ['And you tell something you know better than anybody.', '+s, q>s, L0'],
    ['So you decide yourself what the talk is about.', '^b'],
  ], 'claim → evidence → question → story'),
  sc(`t1 begun /d || t2 begun /d || t3 begun /d || t4 begun /d
      p expenses in the flat share /g || h one difficult point /h || f finished; online /g || c clone of a shop from a tutorial /b`, [
    ['Ten beginnings.', '-p,h,f,c, ^t1,t2,t3,t4'],
    ['Something copied?', '+c, c:b'],
    ['Better one thing. Something YOU need.', '-t1,t2,t3,t4,c, +p'],
    ['With one place where you had to think hard.', '+h, p>h'],
    ['And finished. Others can click on it.', '+f, h>f, L0'],
    ['Then you can answer every why.', '^p,h,f'],
  ], 'your own problem + one difficult point + finished'),
  sc(`v reviewer: three minutes /v || r README /g || t tests /g || m one file in the middle /g
      c clone /h || u docker compose up /h || o runs /g || x “works on my machine” /b`, [
    ['Somebody looks at it. Three minutes.', '-c,u,o,x, ^v'],
    ['They open three things.', 'v>r, v>t, v>m'],
    ['And try to start it.', '+c, v>c'],
    ['An hour of setting up? Then they are gone.', '+x, c>x!'],
    ['One command.', '-x, +u, c>u, L0'],
    ['There it is.', '+o, u>o'],
  ], 'git clone … && docker compose up'),
  sc(`w what; for whom: one sentence~400 /g
      p <file> picture~400 /v
      s start: to copy~400 /v
      d three decisions; and why~400 /h
      m what is missing~400 /d`, [
    ['The README. One minute.', '-w,p,s,d,m, +w'],
    ['One look says more.', '+p'],
    ['How to start it.', '+s'],
    ['Here you show that you have thought.', '+d'],
    ['And what is missing. That is honest, and nobody finds it for you.', '+m, L0'],
  ], 'what · picture · start · decisions · what is missing'),
  sc(`a Improved performance /b
      v Reduced /g || w the order list /g || m by removing an N+1 query /g || r 4.1 s → 180 ms /g
      q measured? /h`, [
    ['Everybody writes that.', '-v,w,m,r,q, ^a'],
    ['A verb: what did you DO?', 'a:d, +v'],
    ['What.', '+w, v>w'],
    ['With what.', '+m, w>m'],
    ['And what came of it.', '+r, m>r, L0'],
    ['Only numbers you can prove. They will ask.', '+q, q>r'],
  ], 'verb + what + with what + result'),
  sc(`b before: 4.1 s~410 /b
      a after: 180 ms~40 /g
      k k6: load test /v || n note: date; what; before; after /g || x half a year later: “it was much faster” /b`, [
    ['Something is slow.', '-a,k,n,x, ^b'],
    ['Measure FIRST. Before you repair it.', '+k, k>b'],
    ['Then repair. Measure again.', '+a, k>a'],
    ['Write it down. One line.', '+n, L0'],
    ['Not written down?', '+x, n:d'],
    ['Then the number is gone for ever.', '^x'],
  ], '2026-11-20 | order list | 4.1 s → 180 ms | JOIN FETCH | k6 report'),
  sc(`t top: role; core skills; link~420 /g
      p project and work: with evidence~420 /v
      e education~420 /d
      s <server> system reads the text /h || c two columns; pictures: jumbled /b || w words from the advertisement /g`, [
    ['One page. Up to about five years.', '-p,e,s,c,w, ^t'],
    ['What matters stands at the top.', '+p, +e'],
    ['Often a machine reads it first.', '+s, s>t'],
    ['Beautiful columns? It mixes everything up.', '+c, c:b'],
    ['Simple text, clear headings.', '-c, L0'],
    ['And the same words as in the advertisement, if they are true.', '+w, w>t'],
  ], 'Languages: Java 25, SQL · Frameworks: Spring Boot, JPA (Hibernate) · …'),
  sc(`s situation + task: 20 s~130 /v || a what I did: 60 s~390 /g || r result; learnt: 20 s~130 /h
      x two minutes of background; ten seconds of you~520 /b`, [
    ['“Tell me about a conflict.”', '-s,a,r, ^x'],
    ['The usual mistake.', 'x:b'],
    ['Only as much as one needs to understand.', '-x, +s'],
    ['Then YOU. What did you do? “I”, not “we”.', '+a, s>a'],
    ['What came of it, and what did you learn?', '+r, a>r, L0'],
    ['Six such stories fit nearly every question.', '^s,a,r'],
  ], '20 s S+T · 60 s A · 20 s R + lesson'),
  sc(`b <db> booking saved /g || x restart /b || e event /v || m e-mail /v
      t test: stop exactly here /h || o outbox /g || l “what if it crashes here?” /g`, [
    ['“Bookings without a confirmation e-mail. Only at restarts.”', '-x,t,o,l, b>e, e>m'],
    ['“I searched the logs: saved, but never sent.”', 'e:b, m:d, ^b'],
    ['“The process had ended in between.”', '+x, b>x!'],
    ['“I built a test that stops exactly there.”', '+t, t>x'],
    ['“Then both into one transaction.”', '-x, +o, b>o, o>e, e:g, m:g'],
    ['“Since then I always ask this.”', '+l, L0'],
  ], '“… and since then I have always asked: what if it crashes here?”'),
  sc(`a ask /g || s simple solution /v || i better /g || t test: empty list /h || p price /h || x ten minutes of silence /b`, [
    ['A task. Typing at once?', '-s,i,t,p,x, ^a'],
    ['“May the list contain null?”', 'a:g'],
    ['Silence. Nobody knows what you are thinking.', '+x, x:b'],
    ['“I would begin simply, O(n²).”', '-x, +s, a>s'],
    ['“It is better with a map. That costs memory.”', '+i, s>i, +p, i>p'],
    ['“I go through it with an empty list.” Test it yourself, before they do.', '+t, i>t, L0'],
  ], 'ask → simple solution → improve → test → price'),
  sc(`q1 the first three months? /g || q2 how are reviews done? /g || q3 what breaks at night? /g || x what stands on the website /b
      n same day: write down /h || w what I did not know /b || l lesson /v || a better answer /g`, [
    ['“Do you have any questions?”', '-n,w,l,a,x, ^q1,q2,q3'],
    ['The answers tell you whether you want to go there.', '^q3'],
    ['Not what one could have read.', '+x, x:b'],
    ['At home, on the same day.', '-x, +n'],
    ['Above all what you could NOT answer.', '+w, n>w'],
    ['Then even a refusal has been good for something.', '+l, +a, w>l, l>a, L0'],
  ], 'question | my answer | better answer | lesson'),
  sc(`v0 17|·|21|·|25|·|29
      m March; September: every six months /v || l LTS: every two years /g || j JEP: read what is coming /h || p preview: do not use in production /b`, [
    ['Twice a year a new Java.', '-l,j,p, ^m'],
    ['Every two years one with long support.', '+l, v00:g, v02:g, v04:g, v06:h'],
    ['Companies jump from one to the next.', 'l>v0'],
    ['What is coming? Written down, with reasons.', '+j, L0'],
    ['Preview means: try it out.', '+p'],
    ['Half an hour every six months is enough.', '^j'],
  ], 'openjdk.org/projects/jdk/27 → list of JEPs'),
  sc(`d0 Mo|Tu|We|Th|Fr|Sa|Su
      r repeat: 30 min /g || b build: 60 min /v || l read: 15 min /h || x eight hours on Sunday; then three weeks nothing /b`, [
    ['Everything on Sunday?', '-r,b,l, d06:b, ^x'],
    ['Three weeks later nothing is left.', 'x:b'],
    ['Better a little, often.', '-x, d06:n, +r, r>d0, d01:g, d04:g'],
    ['One hour on your project.', '+b, b>d0, d05:v'],
    ['Fifteen minutes of reading.', '+l, l>d0, d03:h'],
    ['Two hours and a quarter a week. One can keep that up.', '^r,b,l, L0'],
  ], '2 × 30 min repeat · 60 min build · 15 min read'),
  sc(`a 1–7: core; collections~200 /g || b 8–14: concurrency; JVM~200 /v || c 15–21: Spring; SQL~190 /h || d 22–27: design~170 /v || e rest /d
      m mock interview: from week 2 /b || l explain aloud /g || g gap /h`, [
    ['Thirty days. What is asked everywhere comes first.', '-b,c,d,e,m,l,g, ^a'],
    ['Then this.', '+b'],
    ['Do not practise talking only at the end!', '+m, m>b'],
    ['Aloud. That is where you notice the gap.', '+l, +g, l>g, L0'],
    ['Then this, and tidy up the project.', '+c, +d'],
    ['The last days: only repeat. And sleep.', '+e'],
  ], 'learn → explain aloud → note the gap → close it'),
  sc(`a project: starts with one command /v || b README: one minute /v || c résumé: evidence in each line /v
      d six stories: 90 seconds /v || e the questions you missed /v
      z better evidence /g || y interview /h || w feedback /h`, [
    ['The last list of this course.', '-z,y,w, ^a,b,c,d,e'],
    ['Starts?', 'a:g'],
    ['Would a stranger understand it?', 'b:g, c:g'],
    ['Spoken aloud?', 'd:g, e:g'],
    ['Then go.', '+y, +w, y>w'],
    ['Each round makes the next one better. Good luck!', '+z, w>z, z>y, L0'],
  ], 'evidence → conversation → feedback → better evidence'),
];

export default {
  'interview-spring': lesson([M, 'DI', 'Scopes', 'Boot', 'REST', 'Data JPA', 'Transactions', 'AOP', 'Security', 'Tests', 'Scenario: slow', 'Scenario: double', 'Drill'], spring),
  'interview-tricky-output': lesson([M, '1–13', '14–25', '26–38', '39–50', '51–63', '64–75', '76–88', '89–100', 'Compiles?', 'Threads', 'Aloud', 'Real bugs', 'Drill'], tricky),
  'interview-microservices-system': lesson([M, 'Estimate', 'Network', 'Scaling', 'Data', 'Services', 'Messages', 'Resilience', 'URL shortener', 'Tickets', 'Six sketches', 'Trade-offs', 'Question back', 'Drill'], sys),
  'interview-cs-core': lesson([M, 'Processes', 'Sync', 'Banker', 'Memory', 'Layers', 'TCP', 'Joins', 'Queries', 'Normal forms', 'ACID', 'One request', 'In Java', 'Drill'], cs),
  'career-portfolio': lesson(['The idea', 'Which project', 'Equipment', 'README', 'Résumé lines', 'Where numbers come from', 'Form', 'STAR', 'Example', 'The interview', 'Your questions', 'Releases', 'Learning', '30 days', 'Checklist'], career),
};
