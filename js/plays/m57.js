import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const method = [
  sc(`s “it is slow” /b
      a more heap! /v || b a cache! /v || c virtual threads! /v || d another collector! /v || e more pods! /v
      m measure /g || x one of them; or none /h`, [
    ['The shop is slow.', '-a,b,c,d,e,m,x, ^s'],
    ['Within minutes: five suggestions.', '+a, +b, +c'],
    ['Each can help.', '+d, +e'],
    ['Or do nothing. Or make it worse.', '+x'],
    ['First look where the time goes.', '-x, a,b,c,d,e:d, +m, s>m'],
    ['Then mostly only one is left.', 'c:d, b:g, m>b'],
  ]),
  sc(`l $latency=50 ms /g || d $throughput=100 per s /v || u $utilisation=50 % /h || q $saturation=0 waiting /b
      a road: one car /g || b road: full; 80 km/h /h || c jam /b`, [
    ['How long for one.', '-a,b,c, ^l'],
    ['How many per second.', '^d'],
    ['An empty road: quick, but few.', '+a'],
    ['Well filled: many, hardly slower.', '+b, d=180 per s, u=90 %:h, l=80 ms:h'],
    ['Over the edge: a queue. That is saturation.', '+c, u=100 %:b, q=40 waiting:b, l=900 ms:b'],
    ['Look at the queue, not only at the percentage.', '^q'],
  ]),
  sc(`a “faster” /b || q when are you finished? /h
      p 99 % /g || w POST /orders /g || t under 300 ms /g || r at 200 per s /g || n with 5 million rows /g
      f finished ✓ /g`, [
    ['Faster!', '-q,p,w,t,r,n,f, ^a'],
    ['And when is it enough?', '+q, a>q!'],
    ['How many. Of what.', '-q, a:d, +p, +w'],
    ['How quick.', '+t'],
    ['Under which load, with how much data.', '+r, +n'],
    ['Now you can stop.', '+f'],
  ]),
  sc(`u $utilisation=50 % /g || w $latency=2 × /g
      l work~40 /g
      q waiting~40 /h
      c work ÷ (1 − utilisation) /v`, [
    ['Half full: on average as long waiting as working.', '^l,q, L0'],
    ['70 percent.', 'u=70 %, w=3.3 ×:h, q*92'],
    ['80.', 'u=80 %:h, w=5 ×:h, q*160'],
    ['90.', 'u=90 %:b, w=10 ×:b, q*360, q:b'],
    ['From 50 to 90: five times as bad. Although it is “not full yet”.', '^u,w'],
    ['So never plan up to the edge.', 'u=60 %:g, w=2.5 ×:g, q*60, q:h'],
  ], '1 ÷ (1 − 0.9) = 10'),
  sc(`a 1 till; own queue /b || a1 long one in front /b || a2 waits /d || a3 waits /d
      q one common queue /g || t1 till 1: long one /b || t2 till 2 /g || t3 till 3 /g
      x $p99 alone=227 ms || y $p99 eight together=51 ms`, [
    ['Each till its own queue.', '-q,t1,t2,t3,x,y, a1>a!'],
    ['A long one in front: everybody behind it waits.', 'a2,a3:b, +x, x=227 ms:b'],
    ['One queue for all.', '+q,t1,t2,t3'],
    ['The long one occupies one …', 'q>t1'],
    ['… the others go past it.', 'q>t2, q>t3, q>t2'],
    ['The same load of 80 percent, a quarter of the waiting.', '+y, y=51 ms:g'],
  ]),
  sc(`d $per second=200 /v || z $seconds each=0.25 /h || n $in progress=50 /g
      p pool: 10 connections /v || m $at most=? /g || x whatever the distribution /d`, [
    ['200 arrive, each stays for a quarter of a second.', '-p,m,x, ^d,z'],
    ['How many are inside? 50. Always.', 'n=50:h, L0'],
    ['Each takes twice as long?', 'z=0.5:b, n=100:b'],
    ['Backwards: ten connections, held for 20 ms each.', '+p,m, n:d, d,z:d'],
    ['500 per second. More does not go through.', 'm=500 per s:g, L1'],
    ['Needs no measuring device. Only two numbers.', '+x'],
  ], '200 × 0.25 = 50\n10 ÷ 0.02 = 500'),
  sc(`r rate /g || e errors /g || d duration /g
      c <cpu> CPU || m memory || p connection pool || k disk
      u utilised? || s queue? || f errors?`, [
    ['From outside: which path, since when?', '-c,m,p,k,u,s,f, ^r,e,d'],
    ['More requests? No. Errors? No. Duration: yes!', 'd:b'],
    ['Now inside, thing by thing.', '+c,m,p,k'],
    ['Three questions for each.', '+u,s,f'],
    ['CPU no. Memory no. Pool: queue!', 'c:g, m:g, p:b, s:b, p~s'],
    ['Go through the list. Do not guess.', '^p'],
  ]),
  sc(`q slow: is it calculating or waiting? /h
      c <cpu> CPU 100 % /b || w CPU 15 % /v
      f flame graph: who burns? /g || t trace; thread dump: whom for? /g
      f1 JSON; regex; hashing /b || t1 lock; pool; database; partner /b`, [
    ['The first fork.', '-c,w,f,t,f1,t1, ^q'],
    ['Calculating.', '+c, q>c'],
    ['Then a profile shows who.', '+f, c>f, f>>f1, L0'],
    ['Waiting.', '+w, q>w'],
    ['A CPU profile shows NOTHING then! Ask whom it waits for.', '+t, w>t, t>>t1, L1'],
    ['Most services wait.', '^w'],
  ], 'java -XX:StartFlightRecording …    asprof -e cpu\nasprof -e wall    jcmd <pid> Thread.dump_to_file …'),
  sc(`a the rest: 95 %~530 /v || b JSON 5 %~28 /h
      c the rest: 40 %~224 /v || d SQL 60 %~336 /h
      g1 $total=1.05 × || g2 $total=2.17 ×`, [
    ['5 percent of the time is JSON.', '-c,d,g1,g2, ^b'],
    ['Ten times as fast! What is it worth?', 'b*24, b=½:g, +g1, g1=1.05 ×:b'],
    ['Nothing anybody would notice.', '^a'],
    ['60 percent is SQL.', '+c,d'],
    ['The same effort.', 'd*34, d:g, +g2, g2=2.17 ×:g, L0'],
    ['First look how large the piece is.', '^d'],
  ], '1 ÷ (0.4 + 0.6 ÷ 10) = 2.17'),
  sc(`p page /v || a 1 ✓ /g || b 2 ✓ /g || c 3 ✓ /g || d … /g || e 10: 1 s /b
      n $calls=1 || q $page is slow=1 % || h hedge: ask a second one after 95 ms /g`, [
    ['One in a hundred is slow. So what?', '-a,b,c,d,e,h, ^q'],
    ['A page asks ten services.', '+a, +b, +c, +d, +e, n=10'],
    ['The page waits for the SLOWEST.', 'e>p!, p:b'],
    ['Ten percent of the pages.', 'q=10 %:h, L0'],
    ['A hundred calls: 63 percent!', 'n=100, q=63 %:b'],
    ['Ask fewer times. Or ask a second one when it takes long.', '+h, L1, q=2 %:g'],
  ], '1 − 0.99¹⁰ = 0.096\n1 − 0.99¹⁰⁰ = 0.63'),
  sc(`t $p99=1 900 ms /b || p pool: 10; 61 waiting /b || d <db> database: 14 % /g || c CPU 35 % /g
      v “pool of 100!” /h || h held for 180 ms: calls a partner inside /b || o partner outside the transaction /g`, [
    ['Slow. CPU: no. Database: bored.', '-v,h,o, ^t,c,d'],
    ['61 waiting for a connection.', '^p'],
    ['Enlarge it?', '+v'],
    ['First ask: why is each one held for so long?', 'v:d, +h, p>h'],
    ['In the middle of the transaction it calls a foreign service!', 'h:b, L0!'],
    ['Out with it. Held for 12 ms. The ten are plenty.', '-h, +o, p=pool: 10; 0 waiting:g, t=140 ms:g, L1'],
  ], '@Transactional … { save(); payment.charge(); update(); }\nsave();  payment.charge();  update();'),
  sc(`a index /h || b pool /h || c heap /h || r faster ✓ /g || q why? /b
      m measure /g || o one change /v || n measure again; same load /g || u no use? undo /h`, [
    ['Three things at once.', '-m,o,n,u,q, a>r, b>r, c>r'],
    ['Faster! And by what?', '+q, r>q!'],
    ['Nobody knows. Two are dragged along for years.', 'b,c:b'],
    ['Measure. ONE thing.', '-a,b,c,r,q, +m,o, m>o'],
    ['The same measurement again.', '+n, o>n'],
    ['No use? Back. That takes courage.', '+u, n>u, u>m'],
  ]),
  qa('What to remember.', [['under load', 'work ÷ (1 − utilisation)', '90 %: ten times.'], ['inside', 'rate × duration', 'Always.'], ['pool can do', 'size ÷ held', 'Hold it briefly.'], ['worth it?', 'how large is the piece?', 'Amdahl.'], ['order', 'RED → trace → USE', 'Then change one thing.']], 'Is it calculating or waiting?'),
];

const stack = [
  sc(`s a hundred screws /h
      a round trips: × 100 /g || b rows: × 100 /g || c waiting: × 10 /v || d bytes: × 5 /v || e flags: × 1.1 /d`, [
    ['pool-size, fetch_size, threads.max, -Xmx …', '-a,b,c,d,e, ^s'],
    ['They are not equally large.', 's:b'],
    ['How often do you go over the network?', '+a'],
    ['How many rows does it read?', '+b'],
    ['Whom does it wait for, how many bytes?', '+c, +d'],
    ['And only right at the end the flags.', '+e'],
  ]),
  sc(`j service /v || d <db> database /g || n $queries=1 || t $time=1 ms
      f JOIN FETCH; or IN (…) /g`, [
    ['100 orders.', '-f, j>d'],
    ['For each one its customer.', 'j>d, d>j, n=2, t=2 ms'],
    ['And again.', 'j>d, d>j, j>d, d>j, n=50, t=50 ms:h'],
    ['101 trips. The database was bored.', 'n=101:b, t=100 ms:b'],
    ['In one go.', '+f, j>d, n=2:g, t=3 ms:g, L0'],
    ['Count the statements in a test. Then it stays that way.', '^n'],
  ], 'select o from Order o join fetch o.customer'),
  sc(`q WHERE customer_id = 7 /h
      a read all: 1 000 000 rows~560 /b
      b index: 12 rows~14 /g
      e EXPLAIN ANALYZE /v || c each write updates the index too /h`, [
    ['The same question.', '-a,b,e,c, ^q'],
    ['Ask the database how it does it.', '+e, q>e, L0'],
    ['It reads everything.', '+a, a:b, L1!'],
    ['Set an index.', '+b, L2'],
    ['12 rows.', 'a:d, b:g, L3'],
    ['Not for everything: each one makes writing slower.', '+c'],
  ], 'EXPLAIN (ANALYZE, BUFFERS) SELECT …\nSeq Scan on orders (rows=1000000)\nCREATE INDEX orders_customer ON orders (customer_id);\nIndex Scan using orders_customer (rows=12)'),
  sc(`j service /v || d <db> database /g || n $trips=0
      a 1 /h || b 2 /h || c 3 /h || e … /h || f 100 /h || p packet of 100 /g
      x IDENTITY: no batch /b || s SEQUENCE /g`, [
    ['300 rows, one by one.', '-p,x,s, a>d, n=1, b>d, n=2, c>d, n=3'],
    ['300 trips.', 'n=300:b'],
    ['Pack a hundred together.', '+p, a>p, b>p, c>p, f>p, L0'],
    ['Three trips.', 'p>d, n=3:g'],
    ['Hibernate can do that too, but not with IDENTITY.', '+x, L1'],
    ['There it needs the number at once. So a sequence.', '+s, x:d'],
  ], 'ps.addBatch(); … ps.executeBatch();\nhibernate.jdbc.batch_size=50   hibernate.order_inserts=true'),
  sc(`c <cpu> database: 8 cores /g || p pool: 4 /v || t $throughput=400 per s /h || w $waiting at the database=0
      f cores × 2 + disks /g || i 20 pods × 20 = 400 /b`, [
    ['8 cores can do 8 things at once.', '-f,i, ^c'],
    ['A pool of 16.', 'p=pool: 16:g, t=1 400 per s:g'],
    ['Of 200?', 'p=pool: 200:h, t=1 300 per s:h, w=184:b'],
    ['Not faster. They only queue up somewhere else, and get in each other’s way.', 'c:b'],
    ['A rule of thumb.', '+f, p=pool: 16:g, w=0, c:g, t=1 400 per s:g, L0'],
    ['For ALL pods together!', '+i, i:b'],
  ], 'spring.datasource.hikari.maximum-pool-size=16'),
  sc(`c client /v || a hello /h || b key /h || g request /g || s partner /v
      p pool: per route 5 /b || w 50 threads: 45 waiting /b || q pool: per route 50 /g`, [
    ['Opening costs two or three trips before the first byte.', '-p,w,q, c>a, a>s'],
    ['Then once more.', 's>b, b>s'],
    ['Only then what you want.', 'c>g, g>s'],
    ['So keep it open.', 'a,b:d, c>g, g>s'],
    ['But how many? One client allows 5 per address.', '+p,w, w>p!'],
    ['45 threads wait, and nobody sees why.', '-p, +q, w=50 threads: all going:g, L0'],
  ], 'PoolingHttpClientConnectionManagerBuilder.create().setMaxConnPerRoute(50).setMaxConnTotal(200)'),
  sc(`a browser: 10 s~540 /v
      b gateway: 5 s~400 /v
      c shop: 3 s~290 /g
      d payment: 1 s~120 /g || k connect: 0.3 s /h || r read: 1 s /h || p wait for the pool: 0.5 s /h`, [
    ['Without a limit one slow one holds everybody.', '-b,c,d,k,r,p, ^a'],
    ['The further inside, the shorter.', '+b, +c, +d'],
    ['Otherwise inside goes on working while outside has given up.', '^b,c'],
    ['Three kinds.', '+k'],
    ['Opening the door. Waiting for the answer.', '+r'],
    ['And the forgotten one: for a free connection.', '+p, L0'],
  ], 'spring.datasource.hikari.connection-timeout=500   (default 30000)'),
  sc(`t Tomcat: 200 threads /v || z $seconds each=0.1 || m $at most=2 000 per s /g
      p pool: 10 connections /b || x 2 000 threads /h || v virtual threads /g || s semaphore: 50 /h`, [
    ['200 threads, 0.1 seconds each.', '-p,x,v,s, m=2 000 per s:g, L0'],
    ['All wait for ten connections?', '+p, t>p!, m=100 per s:b'],
    ['More threads: more waiting. That is all.', '+x, x>p!'],
    ['Virtual ones: good if they wait for something that is NOT scarce.', '-x, +v, p:d, t:d, m=20 000 per s:g'],
    ['Then nothing slows them down any more.', '^v'],
    ['Say yourself how many may go to the partner.', '+s, v>s, L1'],
  ], '200 ÷ 0.1 = 2 000\nspring.threads.virtual.enabled=true   +   new Semaphore(50)'),
  sc(`a asks~200 /v || h hit: 1 ms /g || m miss: 40 ms /b || q $hit rate=50 % || d $on average=20.5 ms || o may be old /h`, [
    ['Half found.', '-o, a>h, a>m!'],
    ['Then you save only half.', 'd=20.5 ms:h, L0'],
    ['90 percent.', 'q=90 %, d=4.9 ms:g, a>h'],
    ['99.', 'q=99 %:g, d=1.4 ms:g, a>h'],
    ['And the price: perhaps out of date. How old may it be?', '+o'],
    ['First make the query quick. Then perhaps none is needed.', '^m'],
  ], '0.5 × 1 + 0.5 × 40 = 20.5'),
  sc(`a JSON: 500 KB~500 /b
      b gzip: 60 KB~60 /g
      c only the fields needed: 8 KB~10 /g
      p 10 000 rows? Pages /h || x compress pictures again: pointless /d`, [
    ['Half a megabyte. On the phone: a second.', '-b,c,p,x, ^a'],
    ['Compressed.', '+b, a:d, L0'],
    ['Does the list need every field?', '+c'],
    ['And everything at once?', '+p'],
    ['Pictures are compressed already.', '+x'],
  ], 'server.compression.enabled=true'),
  sc(`h heap: 25 % by default /b || g G1: under 2 CPUs not /h || z ZGC: large heap; short pauses /v || w warm up /v
      f 40 flags from a blog /b`, [
    ['Three decisions are enough.', '-f, ^h,g,w'],
    ['Three quarters unused.', 'h=heap: 70 %:g, L0'],
    ['Say which collector.', 'g=G1: said:g, L1'],
    ['Pauses hurt? Then this one.', '^z'],
    ['Copied from 2014?', '+f'],
    ['Throw them out, one after another.', 'f:d, L2'],
  ], '-XX:MaxRAMPercentage=70\n-XX:+UseG1GC   or   -XX:+UseZGC\n-Xlog:gc*'),
  sc(`t $duration=2 400 ms /b || a 214 statements → 6 /v || b seq scan → index /v || c select * → 8 fields /v || d gzip /v || e cache? /d
      z bar~600 /b`, [
    ['The order list: 2.4 seconds.', '-a,b,c,d,e, ^z'],
    ['214 statements. Six.', '+a, z*225, z:h, t=900 ms:h'],
    ['The largest one reads the whole table. Index.', '+b, z*88, t=350 ms:h'],
    ['Only what the page shows.', '+c, z*60, t=240 ms:g'],
    ['Compressed.', '+d, z*45, z:g, t=180 ms:g'],
    ['A cache? No longer needed. Heap and flags: never touched.', '+e'],
  ]),
  qa('In this order.', [['queries', 'count them', 'No N+1.'], ['index', 'plan first', 'Then set it.'], ['pool', 'cores × 2', 'For all pods.'], ['limits', 'shorter inside', 'The pool too.'], ['last', 'JVM', 'Three flags.']], 'Trips → rows → waiting → bytes → machines.'),
];

const load = [
  sc(`h today: 150 000 a day /v || b campaign: 1 000 000 /b || a app: scales by itself /g || d <db> database: does not /b || q will it hold? /h || t try it out /g`, [
    ['Normal.', '-b,a,d,q,t, ^h'],
    ['Black Friday.', '+b, h>b'],
    ['“We scale automatically.”', '+a'],
    ['The database does not.', '+d, a>d!'],
    ['So: will it hold?', '+q'],
    ['Calculate, and then try it.', '+t, q>t'],
  ]),
  sc(`t $per day=1 000 000 || m $average=12 per s || h $busiest hour=12 % || s $peak=? /b || r $requests per order=25 || z $goal=? /g`, [
    ['A million a day.', '^t'],
    ['12 per second. Useless: nobody buys at four in the morning.', 'm=12 per s:d'],
    ['In the busiest hour an eighth of the day.', 'h=12 %:h, L0'],
    ['Inside the hour it is not even either. Times two.', 's=67 per s:b, L1'],
    ['And each one looks at 25 pages before.', 'r=25:h'],
    ['That is the number.', 'z=1 667 per s:g, L2'],
  ], '1 000 000 × 0.12 ÷ 3600 = 33\n33 × 2 = 67\n67 × 25 ≈ 1 667'),
  sc(`a load: expected peak /g || a1 ▁▅▅▅▁~130 /g
      b stress: ever more /h || b1 ▁▂▄▆█~130 /h
      c spike: suddenly /b || c1 ▁▁█▁▁~130 /b
      d soak: for hours /v || d1 ▃▃▃▃▃~130 /v`, [
    ['Four tests, four questions.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['Does it reach the goal?', '+a1'],
    ['Where is the limit, and HOW does it break?', '+b1'],
    ['What happens when everybody comes at once?', '+c1'],
    ['Does something fill up slowly?', '+d1'],
    ['The last one finds the leak. Nobody does it.', '^d'],
  ]),
  sc(`v virtual user /v || s system /g || p stands still: 2 s /b || m $measured slow=1 || w $really=200
      o open: 100 per s; no matter what /g`, [
    ['Asks, waits, asks.', '-p,o, v>s, s>v'],
    ['The system stands still for two seconds.', '+p, s:b, v>s!'],
    ['The user politely waits. ONE slow measurement.', 'm=1:b'],
    ['Real people would have gone on coming: 200.', 'w=200:b'],
    ['The test looks good, reality does not.', '^m,w'],
    ['Send at a fixed rate, and count from when it SHOULD have started.', '+o, o>s, m=200:g, L0'],
  ], 'k6: executor: "constant-arrival-rate"     Gatling: injectOpen(constantUsersPerSec(100))'),
  sc(`a 100 → 100; 21 ms /g
      b 150 → 150; 30 ms /g
      c 180 → 180; 75 ms /h
      d 200 → 197; 600 ms /b
      e 250 → 198; 9 s /b
      k knee: here /h`, [
    ['100 in, 100 out.', '-b,c,d,e,k, ^a'],
    ['150: a bit slower.', '+b'],
    ['180: noticeable.', '+c'],
    ['200: no longer everything comes out.', '+d'],
    ['250: no more than before, only waiting.', '+e'],
    ['Where the goal is missed is your limit. Not where it dies.', '+k, k~c'],
  ]),
  sc(`a 1 000 rows /b || b always product 1 /b || c from your laptop /b || d cold JVM /b || e payment switched off /b
      r 50 million /g || s some often; most rarely /g || t from outside /g || u after warming up /g || v slow stand-in /g`, [
    ['How a test becomes worthless.', '-r,s,t,u,v, ^a'],
    ['Few rows: everything is quick.', 'a>>r'],
    ['Always the same: all from the cache.', 'b>>s'],
    ['The laptop is the bottleneck.', 'c>>t'],
    ['The first minute does not count.', 'd>>u'],
    ['And a partner that answers in 0 ms does not exist.', 'e>>v'],
  ]),
  sc(`g $goal=1 667 per s || i $one can do=200 || n $needed=9 /h || a zone a: 3 /g || b zone b: 3 /g || c zone c: 3 /g`, [
    ['1,667 divided by 200.', '-a,b,c, n=9:h, L0'],
    ['Nine. At 100 percent! Then everything takes for ever.', 'n=9:b'],
    ['At 60 percent.', 'n=14:h, L1'],
    ['Spread over three zones.', '+a,b,c, a=zone a: 5, b=zone b: 5, c=zone c: 5'],
    ['One fails. The other two must be enough.', 'a:d, b:b, c:b'],
    ['So 21, seven each.', 'a=zone a: 7:d, b=zone b: 7:g, c=zone c: 7:g, n=21:g, L2'],
  ], '1667 ÷ 200 = 9\n9 ÷ 0.6 = 14\n14 ÷ 2 zones × 3 = 21'),
  sc(`a 21 instances: 4 200~504 /g
      p connections: 5 250~560 /g
      d <db> database CPU: 2 667~320 /h
      z payment partner: 1 500~180 /b
      g $goal=1 667`, [
    ['Your instances: plenty.', '-p,d,z, ^a,g'],
    ['Connections too.', '+p'],
    ['Database: just about.', '+d'],
    ['And the partner allows …', '+z'],
    ['… less than you need! Twenty more pods change nothing.', '^z, g=1 667:b'],
    ['The narrowest place decides. Ask the partner, or a queue in front.', 'z=payment: through a queue:g, g=1 667:g'],
  ]),
  sc(`a 1 machine: 100~40 /g
      b 10 machines: 910~200 /g || c should be 1 000 /d
      d 50 machines: 2 400~400 /h || e 5 000 /d
      f 100 machines: 2 100~350 /b || g 10 000 /d
      l lock /b || s talking to each other /b`, [
    ['One does 100.', '-b,c,d,e,f,g,l,s, ^a'],
    ['Ten: nearly a thousand.', '+b,c'],
    ['Fifty: only half.', '+d,e'],
    ['A hundred: LESS than fifty.', '+f,g'],
    ['Everybody wants the same row.', '+l'],
    ['And everybody has to agree with everybody.', '+s'],
  ]),
  sc(`b one large test; 2 weeks before /b || p problem: too late /b
      n every night: 5 min; fixed rate /g || g p99 +10 %: red /h || c the culprit: yesterday’s 6 commits /g`, [
    ['The large test shortly before.', '-p,n,g,c, ^b'],
    ['Finds something. And now?', 'b>>p!'],
    ['Better a small one, every night.', '-b,p, +n'],
    ['Always the same, so that one can compare.', '^n'],
    ['Slower than yesterday?', '+g, n>g'],
    ['Then it was one of six changes.', '+c, g>c, L0'],
  ], 'thresholds: { http_req_duration: ["p(99)<300"] }'),
  sc(`n night: 6~140 /g || t day: 12~200 /g || a evening: 21~260 /h
      x 21 round the clock~600 /b
      q queue smooths it /g || c $cost=100 %`, [
    ['21 machines, needed for two hours.', '-n,t,a,q, ^x'],
    ['They stand around for the rest.', 'x:b'],
    ['You know the day. By the clock.', '-x, +n, +t, +a, c=48 %:g'],
    ['And what can wait does not need a machine now.', '+q, a=evening: 15:g, a*200, c=40 %:g'],
    ['Reserve costs money. A failure too. Compare the two.', '^c'],
  ]),
  sc(`t test: 2 000 users; p99 80 ms ✓ /g || b Black Friday: broken at a third /b
      a polite users /b || c 200 products; all in the cache /b || d vouchers: one row for all /b
      f fixed rate; real data; whole way /g`, [
    ['Green.', '-b,a,c,d,f, ^t'],
    ['And yet.', '+b, t>b!'],
    ['The users in the test waited politely.', '+a'],
    ['Everything came from the cache.', '+c'],
    ['And nobody had tried vouchers: everybody wants the same row.', '+d'],
    ['The test was not wrong. It answered another question.', '+f, a,c,d:g'],
  ]),
  qa('From day to machine.', [['peak', 'average × 5', 'Better measured.'], ['test', 'fixed rate', 'Not polite.'], ['data', 'as large as real', 'And as uneven.'], ['machines', '60 %; one zone gone', '9 becomes 21.'], ['limit', 'the narrowest place', 'Mostly not the app.']], 'Day → peak → requests → machines → which link tears first?'),
];

const ready = [
  sc(`g tests ✓ /g || d demo ✓ /g || q Tuesday: live /h
      a database away for 30 s? /b || b stopped in the middle? /b || c ten times as many? /b || e same request twice? /b || f who notices? /b`, [
    ['Everything works.', '-a,b,c,e,f, ^g,d'],
    ['Database gone for a moment?', '+a'],
    ['A pod is stopped in the middle of an order?', '+b'],
    ['Many at once? Twice?', '+c,e'],
    ['And who gets to know?', '+f'],
    ['“Works” and “ready” are two things.', '^q'],
  ]),
  sc(`s startup: finished? /h || r readiness: traffic? /g || l liveness: beyond help? /b
      d <db> database: down /b || p 30 pods /g || x all restart /b`, [
    ['Three questions.', '-d,p,x, ^s,r,l'],
    ['Somebody lets liveness ask the database.', '+d,p, l>d'],
    ['Database away for 20 seconds.', 'l>d!'],
    ['Then ALL pods are killed.', '+x, p>x!, p:b'],
    ['And do not come up without a database. Now it lasts for an hour.', 'x:b'],
    ['Liveness asks only itself.', '-x, l/d, p:g, l:g'],
  ]),
  sc(`a readiness: no /h || b wait 5 s /h || c finish requests /g || d connections closed /v || e exit ✓ /g
      n $lost per day=600 || x SIGKILL in the middle /b`, [
    ['10 deployments, 20 pods: 200 stops a day.', '-a,b,c,d,e, ^n'],
    ['Cut off in the middle: three requests each time.', 'n=600:b, ^x'],
    ['First: take nothing more.', '-x, +a'],
    ['Wait a moment, not everybody knows it yet.', '+b, a>b'],
    ['Finish what was begun.', '+c, b>c, L0'],
    ['Then clear up and go.', '+d, c>d, +e, d>e, n=0:g'],
  ], 'server.shutdown=graceful   preStop: sleep 5   terminationGracePeriodSeconds: 45'),
  sc(`t deadline: 2 000 ms~600 /g
      a stock: 300~90 /v || b price: 700~210 /h || c payment: the rest; 1 000~300 /g
      x each 2 s: together 6 s /b`, [
    ['Each call has its limit: 2 seconds.', '-a,b,c, ^x'],
    ['Three in a row: six. The user left long ago.', 'x:b'],
    ['ONE limit for the whole.', '-x, ^t'],
    ['300 used.', '+a'],
    ['700.', '+b'],
    ['The last one gets what is left. Pass it on in the header.', '+c, L0'],
  ], 'X-Deadline: 2026-12-24T10:00:02Z     grpc-timeout: 1000m'),
  sc(`g gateway × 3 /v || s shop × 3 /v || p payment × 3 /v || d <db> database /h || n $queries=1
      o only ONE repeats /g || b at most 10 % more /g`, [
    ['The database is overloaded.', '-o,b, g>s, s>p, p>d!'],
    ['Payment tries three times.', 'p>d!, p>d!, n=3'],
    ['The shop three times as well.', 'n=9:h'],
    ['The gateway too.', 'n=27:b, d:b'],
    ['27 instead of one, just when it can bear the least.', '^d'],
    ['One layer. And a budget.', '+o,b, n=1.1:g, d:g, L0'],
  ], 'retry budget: retries ≤ 10 % of requests · backoff + jitter'),
  sc(`c client /v || p payment /g || k %keys;abc=– /h || n $charged=0 || x timeout: happened or not? /b`, [
    ['Pay!', '-x, c>p, n=1'],
    ['The answer gets lost.', '+x, p>c!'],
    ['“I do not know” is not “no”.', '^x'],
    ['Again: charged twice.', 'c>p!, n=2:b'],
    ['With a number from the client.', 'n=1, k.abc=paid:g, L0'],
    ['Second time: known. The same answer, nothing charged.', 'c>p, p>k, p>c, n=1:g, -x'],
  ], 'Idempotency-Key: abc'),
  sc(`r requests: 1 000 /b || s can do: 600 /h || a everybody waits: ALL fail /b
      g 600 served /g || n 400: 503 at once /h || d without recommendations; but selling /g`, [
    ['More than fits.', '-a,g,n,d, r>s!'],
    ['Let them all wait?', '+a, s>a!'],
    ['Then nobody gets anything.', 'a:b'],
    ['Serve 600, send 400 away at once.', '-a, +g, +n, s>g, s>n, L0'],
    ['And leave out what is only nice.', '+d'],
    ['Important ones first: paying before browsing.', '^g'],
  ], '503 Service Unavailable   Retry-After: 5'),
  sc(`i incidents~600 /b
      c after a change: 70 %~420 /h || o others: 30 %~175 /d
      a 5 %; look /g || f flag off: 10 s /g || r old version: 1 min /g || d <db> database: must suit both /b`, [
    ['When does something break?', '-c,o,a,f,r,d, ^i'],
    ['Mostly after somebody changed something.', '+c,o'],
    ['So: few people first.', '+a'],
    ['And a quick way back.', '+f,r'],
    ['Has the way back ever been tried?', '^r'],
    ['The table must suit the old version too, otherwise there is none.', '+d'],
  ]),
  sc(`p 3 a.m.: never seen the service /b
      a what does it mean for users? /g || b where do I look? /g || c what do I try first? /g || d whom do I call? /g
      x 40 pages from 2023 /b`, [
    ['Ring.', '-a,b,c,d,x, ^p'],
    ['40 pages? Nobody reads that now.', '+x, x:b'],
    ['One page. Is anybody harmed?', '-x, +a, p>a'],
    ['Links to the dashboard and log.', '+b'],
    ['Commands to copy.', '+c, L0'],
    ['And if that does not help.', '+d, p:g'],
  ], 'kubectl rollout undo deployment/shop -n prod'),
  sc(`a notice /h || b limit the damage /g || c tell people /v || d search for the cause /d
      r go back; flag off; more pods /g || l one leads /v || w one writes /v`, [
    ['Something is burning.', '-b,c,d,r,l,w, ^a'],
    ['The reflex: look for the cause.', '+d, a>d!'],
    ['Meanwhile nobody can buy.', 'd:b'],
    ['First: stop the bleeding.', 'd:d, +b, a>b, +r, b>r'],
    ['Tell people. One leads, one writes along.', '+c, +l,w'],
    ['Only then search in peace.', 'd:g'],
  ]),
  sc(`b “Ben deleted the table” /b
      w1 why could they? /h || w2 console looks like test /h || w3 no second pair of eyes /h
      m1 red bar in production /g || m2 deleting needs two /g || d by when; by whom /v`, [
    ['The cause: Ben?', '-w1,w2,w3,m1,m2,d, ^b'],
    ['Then everybody will hide the next mistake.', 'b:b'],
    ['Go on asking.', 'b:d, +w1, b>w1'],
    ['It looked like the test one. Nobody had to nod.', '+w2,w3, w1>w2, w1>w3'],
    ['That can be changed.', '+m1,m2, w2>m1, w3>m2'],
    ['With a name and a date. Otherwise it was only a nice talk.', '+d'],
  ]),
  sc(`d <db> database: 20 s away /h || l liveness asks it /b || p 30 pods restart /b || c caches empty /b || s all at the database /b || o orders lost /b
      t $failure=20 s`, [
    ['14:00. Changes over to its copy, as planned.', '-l,p,c,s,o, ^d,t'],
    ['Liveness says: dead.', '+l, d>l!'],
    ['30 pods restart, all at once.', '+p, l>p!, t=5 min:h'],
    ['Caches empty: everybody to the database.', '+c, p>c!, +s, c>s!, t=40 min:b'],
    ['Out of 20 seconds, 40 minutes.', '^t'],
    ['Four small things. Each alone would have been harmless.', '+o, l,p,c,s:g, o:g, t=20 s:g'],
  ]),
  qa('Before going live.', [['stopped?', 'finish; then go', 'Under load.'], ['neighbour slow?', 'limits everywhere', 'One deadline.'], ['twice?', 'the same answer', 'With a key.'], ['too much?', 'refuse early', 'Important first.'], ['bad version?', 'back in 1 min', 'Tried it?'], ['who notices?', 'alarm + one page', 'Not the customer.']], 'It works. Now it is ready too.'),
];

export default {
  'perf-method': lesson([Qn, 'Four words', 'Goal', 'Hockey stick', 'One queue', 'Little', 'RED, USE', 'CPU or waiting', 'Amdahl', 'Tail', 'Case', 'Change', R], method),
  'tuning-the-stack': lesson([Qn, 'Round trips', 'Plan', 'Batching', 'Pool size', 'HTTP pools', 'Timeouts', 'Threads', 'Cache', 'Bytes', 'JVM', 'Case', R], stack),
  'load-testing-capacity': lesson([Qn, 'Peak', 'Four tests', 'Omission', 'Knee', 'Realistic', 'Instances', 'Bottleneck', 'Scaling', 'In the pipeline', 'Cost', 'Case', R], load),
  'production-readiness': lesson([Qn, 'Health', 'Stopping', 'Deadline', 'Retry storm', 'Idempotent', 'Shedding', 'Rollback', 'Runbook', 'Incident', 'Review', 'Case', 'Checklist'], ready),
};
