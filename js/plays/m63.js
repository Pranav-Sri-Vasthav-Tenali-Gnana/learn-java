import { sc, qa, lesson } from './sc.js';
const O = 'On one page';

const hld = [
  sc(`a gateway /v || b service /v || c cache /h || d <db> database /g
      q “And how would you build that in Java?” /b || x Caffeine or Redis? when old? when down? /g`, [
    ['The boxes are quickly drawn.', '-q,x, a>b, b>c, b>d'],
    ['Then comes the question.', '+q, q>c'],
    ['“A cache” is not an answer.', 'c:b'],
    ['Which one? For how long? And when it is away?', '+x, c:g'],
    ['Look into each box.', '^a,b,c,d'],
  ]),
  sc(`u 10 million users × 20 /v || d $per day=– || s $per second=– || p $at the peak=–
      t 10 ms each /h || b $busy connections=– || i 8 instances × 10 /g`, [
    ['First calculate.', '-t,b,i, ^u'],
    ['200 million a day.', 'u>d, d=200 M'],
    ['A day has about 100,000 seconds.', 'd>s, s=2 000'],
    ['In the evening four times that.', 's>p, p=8 000:h'],
    ['Each one needs the database for 10 ms.', '+t, +b, p>b, b=80:h, L0'],
    ['Now you know how large the box is.', 'b>>i'],
  ], '8 000 / s × 0.010 s = 80'),
  sc(`c client /v || dns DNS /d || cdn CDN: pictures /h || lb load balancer: ends TLS /g || g gateway: who? how often? /g || s service 1 /v || s2 service 2 /b`, [
    ['Where is it?', 'c>dns, dns>c'],
    ['Pictures come from round the corner.', 'c>cdn, cdn>c'],
    ['The rest to here.', 'c>lb'],
    ['Logged in? Not too often?', 'lb>g'],
    ['To one that is READY.', 'g>s, g>s2!'],
    ['The app must know that the real caller stands further in front.', '^s, L0'],
  ], 'server.forward-headers-strategy=framework   ·   /actuator/health/readiness'),
  sc(`a HTTP + JSON /g || b gRPC /v || c SSE /h || d WebSocket /h || e message /v
      a1 for outside; the normal case /g || b1 many small calls inside /v || c1 server tells the browser /h || d1 both at any time: chat /h || e1 need not be now /v`, [
    ['How do they talk?', '-a1,b1,c1,d1,e1, ^a,b,c,d,e'],
    ['First choice.', 'a>>a1'],
    ['Small and strict.', 'b>>b1'],
    ['One way.', 'c>>c1'],
    ['Both ways.', 'd>>d1'],
    ['Later. Nobody waits.', 'e>>e1'],
  ]),
  sc(`u user /v || a instance 1 /v || b instance 2 /v || r Redis /g
      s login in memory /b || c copy from a cache ✓ /g || t @Scheduled runs on BOTH /b || l ShedLock: only one /g`, [
    ['Logged in on 1.', '-s,c,t,l, u>a, +s'],
    ['Next request: 2. “Who are you?”', 'u>b!, b:b'],
    ['Whatever must be shared goes outside.', 's:d, a>r, b>r, b:g'],
    ['A copy that may be lost: fine.', '+c'],
    ['And the nightly job? Runs twice.', '+t'],
    ['A lock in the database.', '+l, t:d, L0'],
  ], '@Scheduled(cron = "0 0 2 * * *") @SchedulerLock(name = "invoices")'),
  sc(`r request /v || l1 Caffeine: nanoseconds /g || l2 Redis: 0.5 ms /h || d <db> database: 5 ms /v
      x 1 000 at once after the end /b || y sync: only ONE fetches /g || z each instance has its own copy: may be old /h`, [
    ['Right here?', '-x,y,z, r>l1'],
    ['Next door?', 'l1>l2'],
    ['Only then far away.', 'l2>d, d>l1'],
    ['The time is over, and a thousand come at the same moment.', '+x, x>d!'],
    ['One fetches, the others wait for a moment.', '+y, x:d, L0'],
    ['And say how old it may be.', '+z'],
  ], '@Cacheable(cacheNames = "products", key = "#id", sync = true)'),
  sc(`p PostgreSQL /g
      a 1 index /g || b 2 cache /g || c 3 read copies /v || d 4 partitions /h || e 5 several databases /b
      m money: PostgreSQL /g || s session: Redis /h || w huge writes: Cassandra /v || f text search: OpenSearch /v`, [
    ['Begin here. It can do nearly everything.', '-a,b,c,d,e,m,s,w,f, ^p'],
    ['Too slow? In THIS order.', '+a, p>a'],
    ['Then remember, then copies for reading.', '+b, +c, a>b, b>c'],
    ['Dividing comes last. It is expensive.', '+d, +e, c>d, d>e'],
    ['Something else only with a reason.', '+m,s,w,f'],
    ['Change tables in three small steps, old and new run side by side.', '^p, L0'],
  ], 'Flyway: expand → migrate → contract'),
  sc(`o order + outbox row: ONE transaction /g || r relay /v || k Kafka /h || c consumer /v || m e-mail /g || i number seen? /g`, [
    ['The user waits for the order, not for the e-mail.', '-i, ^o'],
    ['Write both, or neither.', '^o'],
    ['One takes it along.', 'o>r, r>k'],
    ['Somebody reads.', 'k>c, c>m'],
    ['It can come twice.', 'k>c'],
    ['Known already: nothing.', '+i, c>i, L0'],
  ], 'INSERT INTO processed(id) VALUES (?) ON CONFLICT DO NOTHING → 0 rows: already done'),
  sc(`a you /v || f fuse: CLOSED /g || b neighbour: slow /b
      t 1 limit on time /g || r 2 again; growing pauses /g || c 3 fuse /g || u 4 limit on how many at once /g`, [
    ['The neighbour answers in 30 seconds. All your threads stand there.', '-t,r,c,u, a>b'],
    ['Do not wait for ever.', '+t'],
    ['Again: only if it does no harm twice.', '+r, L0'],
    ['Half go wrong: out. Not even ask any more.', '+c, f=fuse: OPEN:b, a>f, f>a!'],
    ['After 30 seconds a few to try.', 'f=fuse: HALF OPEN:h, f>b, b=neighbour: well again:g'],
    ['Works. In again.', '+u, f=fuse: CLOSED:g, f>b'],
  ], 'delay = random(0, min(cap, base · 2^attempt))'),
  sc(`a instance A /g || l %lease;owner=A;token=7;until=12:00:30 /h || b instance B /v || s storage /v || x A was only asleep /b`, [
    ['Only one may do it. With an end.', '-x, a>l'],
    ['A long pause. The time is over.', 'a:d'],
    ['B takes over. Number 8.', 'b>l, l.owner=B:g, l.token=8:g, L0'],
    ['A wakes up, and thinks it is still its turn.', '+x, a:b, a>s 7!'],
    ['The storage has already seen 8. 7 is refused.', 'b>s 8, s:g'],
    ['The lock alone is not enough. The NUMBER does it.', '^l'],
  ], 'UPDATE lease SET owner = ?, token = token + 1, until = now() + 30 s WHERE until < now()'),
  sc(`s service /v || m metrics → Prometheus /g || t traces → OpenTelemetry /h || l logs: JSON + trace id /v
      avg $average=80 ms || p $p99=2 400 ms || o 99.9 %: 43 minutes a month /h`, [
    ['How is it doing?', '-avg,p,o, ^s'],
    ['Numbers. Ways. Lines.', 's>m, s>t, s>l'],
    ['On average fine!', '+avg, avg:g'],
    ['One in a hundred waits 2.4 seconds.', '+p, p:b'],
    ['So look at that.', '^p'],
    ['And say how much may go wrong.', '+o'],
  ]),
  sc(`a gateway /v || b service /v || c cache /h || d messages /h || e data /g
      a1 Spring Cloud Gateway /v || b1 Spring Boot; virtual threads /v || c1 Caffeine; Redis /h || d1 Kafka /h || e1 PostgreSQL /g
      x 50 requests a second: one app; one database /g`, [
    ['Each box has a name.', '-a1,b1,c1,d1,e1,x, ^a,b,c,d,e'],
    ['In front. Danger: business rules creep in.', 'a>>a1'],
    ['Danger: something in memory.', 'b>>b1'],
    ['Danger: old, or all at once.', 'c>>c1'],
    ['Danger: twice. And: full.', 'd>>d1, e>>e1'],
    ['And say so when none of this is needed.', '+x'],
  ]),
  sc(`a ask 5~70 /g || b API; data 5~90 /g || c overview 10~160 /v || d deep 20~330 /h || e failures 5~80 /b
      r requirement /v || n number /h || k decision /g || f consequence /b`, [
    ['45 minutes.', '-b,c,d,e,r,n,k,f, ^a'],
    ['What goes in and out?', '+b'],
    ['The picture.', '+c'],
    ['Where it is difficult: most of the time.', '+d'],
    ['And when something fails?', '+e'],
    ['Each sentence like this: because, so, but.', '+r,n,k,f, r>n, n>k, k>f'],
  ]),
  qa('What to remember.', [['how much?', 'rate × duration', 'First calculate.'], ['state', 'not in the memory', 'Outside.'], ['cache', 'an end; one fetches', 'After the commit.'], ['far away', 'limit; again; fuse', 'Always.'], ['twice', 'the number', 'Known already?']], 'Requirement → number → box → technology → failure.'),
];

const blocks = [
  sc(`a which server for this key? /v || b is it in there at all? /v || c a new number; without asking /v || d may he? /v
      a1 ring /g || b1 Bloom filter /g || c1 Snowflake /g || d1 token bucket /g`, [
    ['Four questions of large systems.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['Cassandra.', 'a>>a1'],
    ['So as not to look on the disk for nothing.', 'b>>b1'],
    ['50 servers, no number twice.', 'c>>c1'],
    ['Not too often.', 'd>>d1'],
    ['Each fits into one small class.', '^a1,b1,c1,d1'],
  ]),
  sc(`a node-1 /v || b node-2 /v || c node-3 /v
      a1 …250 /b || b1 …249 /b || c1 …248 /b
      a2 8f3a… /g || b2 21c7… /g || c2 e905… /g
      m Math.abs(MIN_VALUE) is still negative /b`, [
    ['Similar names.', '-a1,b1,c1,a2,b2,c2,m, ^a,b,c'],
    ['hashCode: right next to each other.', 'a>>a1, b>>b1, c>>c1'],
    ['Then they all stand at one spot of the ring.', '^a1,b1,c1'],
    ['A good one scatters.', '-a1,b1,c1, a>>a2, b>>b2, c>>c2'],
    ['And careful with the minus sign.', '+m, L0'],
  ], 'Math.floorMod(h, n) ≥ 0'),
  sc(`r0 A|·|B|·|C|·|A|·|B|·
      k key “ana” /h || n next point clockwise /g || x one point each: one has twice as much /b || y 100 points each: about even /g`, [
    ['Bend it into a ring. Servers have points on it.', '-n,x,y, r00:g, r06:g, r02:v, r08:v, r04:h'],
    ['The key falls here.', 'k>r0, r03:b'],
    ['It belongs to the next point: C.', '+n, r04:g'],
    ['C is gone? Then on to A. Only C’s keys move.', 'r04=·:d, r06:b'],
    ['With one point each it is unfair.', '+x'],
    ['With a hundred it evens out.', '-x, +y, L0'],
  ], 'for (int i = 0; i < points; i++) ring.put(hash(node + "#" + i), node);\nring.ceilingEntry(hash(key))'),
  sc(`r0 key|A|A|B|A|C|B
      n $different ones=0 || x A twice: both copies on one machine /b || y A; B; C /g`, [
    ['Three copies, please. On from the key.', '-x,y, r00:h'],
    ['A.', 'r01:g, n=1'],
    ['A again! The next POINT is not the next SERVER.', '+x, r02:b'],
    ['Skip.', '-x, r02:d'],
    ['B. A: skip. C.', 'r03:g, r04:d, r05:g, n=3:g'],
    ['Three different ones.', '+y, L0'],
  ], 'if (seen.add(node)) result.add(node);'),
  sc(`h0 0|1|2|3|4|5|6|7|8|9
      b0 0|0|0|0|0|0|0|0|0|0
      a add “ana” /g || q “ben”? “eve”? /h || n certainly NOT /g || m perhaps /h`, [
    ['Only noughts.', '-n,m,q, ^b0'],
    ['“ana”: three hashes, three ones.', 'a>b0, b02=1:g, b07=1:g, b09=1:g'],
    ['Is “ben” in there? Its places: 2, 5, 9.', '+q, q>b0, b05:b'],
    ['There is a 0. Then certainly not.', '+n'],
    ['“eve”: 9, 7, 2. All ones!', '-n, b05:n, b02:h, b07:h, b09:h'],
    ['But those are ana’s. So only: perhaps.', '+m, L0'],
  ], 'bits.set(Math.floorMod(h1 + (long) i * h2, m));'),
  sc(`a wrong in 10 %: 4.8 bits~120 /b
      b wrong in 1 %: 9.6 bits; 7 hashes~250 /g
      c wrong in 0.1 %: 14.4 bits~375 /v
      m a million entries at 1 %: 1.2 MB /g || x more than planned: suddenly nearly always “perhaps” /b`, [
    ['How large?', '-b,c,m,x, ^a'],
    ['Ten bits per entry. Remember that one.', '+b'],
    ['Ten times better: only 5 bits more.', '+c'],
    ['A million things in a little more than a megabyte.', '+m'],
    ['Put in more than planned?', '+x, L0'],
  ], 'm = −n · ln p / (ln 2)²      k = m / n · ln 2'),
  sc(`z 0~40 /d || t time: 41 bits~440 /g || m machine: 10~180 /h || c counter: 12~210 /v
      a 69 years /g || b 1 024 machines /h || d 4 096 per ms /v || x clock goes back? wait or refuse /b`, [
    ['64 places in a long.', '-a,b,d,x, ^z,t,m,c'],
    ['In front the time. So later ones are larger.', 't>>a'],
    ['Who is asking?', 'm>>b'],
    ['Several in the same millisecond.', 'c>>d'],
    ['Nobody has to ask anybody.', '^t,m,c, L0'],
    ['Only the clock must not go backwards.', '+x'],
  ], 'id = (now - EPOCH) << 22 | machine << 12 | sequence'),
  sc(`a sequence 1 2 3 /g || b UUID v4 /h || c UUID v7 /g || d Snowflake /g
      a1 one database /v || b1 16 bytes; all over the index /b || c1 16 bytes; by time /g || d1 8 bytes; by time; machine number /v
      j JavaScript rounds large numbers: send as text /b`, [
    ['Which one?', '-a1,b1,c1,d1,j, ^a,b,c,d'],
    ['The simplest. As long as there is ONE database.', 'a>>a1'],
    ['Needs nobody. But the index gets torn apart.', 'b>>b1'],
    ['The same, in order of time.', 'c>>c1'],
    ['Half the size.', 'd>>d1'],
    ['A long in JSON? The browser makes another one of it.', '+j, L0'],
  ], '@JsonFormat(shape = JsonFormat.Shape.STRING) long id;'),
  sc(`t $tokens=5 || r one per second /g || a five at once ✓ /g || b sixth: 429 /b || n $time=0 s || x after 100 s: 5; not 100 /h`, [
    ['Five in the bucket.', '-a,b,x, ^t'],
    ['Five requests at once: allowed.', '+a, a>t, t=0:h'],
    ['The sixth: no.', '+b, b>t!'],
    ['Two seconds later.', 'n=2 s, r>t, t=2:g'],
    ['Long quiet. The bucket does not overflow.', 'n=100 s, t=5:g, +x'],
    ['No timer: calculate when somebody comes.', '^t,n, L0'],
  ], 'tokens = Math.min(capacity, tokens + (now - last) / 1e9 * rate); last = now;'),
  sc(`s1 server 1 /v || s2 server 2 /v || t $token in Redis=1 || x both let through /b || l Lua script: read; refill; take; write /g`, [
    ['Ten servers, one bucket together.', '-x,l, ^t'],
    ['GET: 1. GET: 1.', 's1>t, s2>t'],
    ['SET 0. SET 0.', 't=0:b, +x'],
    ['One too many. Again a gap.', '^x'],
    ['Everything as one piece, INSIDE Redis.', '-x, t=1, +l, s1>l, l>t, t=0:g, L0'],
    ['The second one sees 0.', 's2>l, l>s2!'],
  ], 'EVAL script 1 bucket:ana 5 1   — read, refill, take, write, EXPIRE'),
  sc(`h0 row|0|1|2|3
      a0 hash 1|0|0|0|0
      b0 hash 2|0|0|0|0
      q how often “cat”? /h || m smallest: 2 /g || h HyperLogLog: how many DIFFERENT? 1 % off; a few KB /v`, [
    ['Billions of words, little memory.', '-q,m,h, ^a0,b0'],
    ['“cat”.', 'a02=1:h, b01=1:h'],
    ['“cat” again.', 'a02=2:h, b01=2:h'],
    ['“dog” meets it in one row.', 'a02=3:b, b04=1:v'],
    ['How often cat? 3 and 2. Take the smaller one.', '+q, q>b0, +m, b01:g'],
    ['Never too low. And for “how many different” there is a sister.', '+h, L0'],
  ], 'min over rows of table[row][hash_row(x)]'),
  sc(`i in the interview: write it yourself /v || p at work: take the finished one /g
      a Guava: hash; Bloom /g || b Bucket4j; Resilience4j /g || c DataSketches /g || d the ring: in the driver of Cassandra; Redis /g`, [
    ['Forty lines each.', '-p,a,b,c,d, ^i'],
    ['Then you understand what can go wrong.', '^i'],
    ['At work: tested by thousands.', '+p'],
    ['For each there is something.', '+a, +b, p>a, p>b'],
    ['Often you already have it without knowing.', '+c, +d'],
  ]),
  qa('What comes after the code?', [['one key too popular', 'copies; keep it here', 'Ring.'], ['delete from Bloom?', 'not possible', 'Build anew.'], ['5 000 in one ms', 'wait for the next', 'Snowflake.'], ['refused', '429 + Retry-After', 'Say for how long.']], 'For each block know what it can NOT do.'),
  qa('What to remember.', [['where?', 'ring; 100 points', 'ceilingEntry.'], ['in there?', 'Bloom; 10 bits', 'Perhaps.'], ['number', 'time + machine + counter', 'In a long.'], ['may he?', 'level + time', 'Calculate.'], ['hash', 'Murmur3; xx', 'Not hashCode.']], 'Where? In it? Which number? May it?'),
];

const designs = [
  sc(`a tickets /v || b short URLs /v || c chat /v || d payment /v || e ad clicks /v
      f cache /v || g feed /v || h limiter /v || i webhooks /v || j trends /v
      q what is HARD about this one? /h`, [
    ['Ten systems.', '-q, ^a,b,c,d,e'],
    ['Learn ten drawings?', '^f,g,h,i,j'],
    ['No. Ask each of them one question.', '+q'],
    ['Here: the last seat. Here: never twice.', 'q>a, q>d, a,d:h'],
    ['Here: a star with ten million readers.', 'q>g, g:h'],
    ['The rest is the same boxes again and again.', 'b,c,e,f,h,i,j:d, L0'],
  ], 'hard part → solution → stack → what fails first'),
  sc(`a Ana /v || b Ben /v || s0 F7|FREE|– || n $rows=– || p paying: outside the lock /h || u unique (show seat) /g`, [
    ['Both on F7.', '-p,u, a>s0, b>s0'],
    ['Ana is first.', 'a>s0, s01=HELD:h, s02=10 min, n=1:g, L0'],
    ['Ben: 0 rows.', 'b>s0!, n=0:b'],
    ['No looking before. Otherwise a gap.', '^s0'],
    ['She pays in peace.', '+p, a>p'],
    ['Booked. And a second net in the table.', 's01=BOOKED:g, +u'],
  ], "UPDATE seat SET held_by = ?, held_until = ? WHERE id = ? AND status = 'FREE'"),
  sc(`l long address /v || n $number=125 000 000 || c code: aZ3k9Qx /g || r Redis /h || d <db> database /v || v visitor /v || o 302: there /g`, [
    ['Make it short.', '-c,v,o, ^l'],
    ['It gets a number. Never one twice.', 'l>n'],
    ['Written with 62 signs: seven places are enough for 3.5 trillion.', 'n>>c, c>d'],
    ['Reading happens a hundred times as often.', '+v, v>r'],
    ['Known: there you go.', 'r>>o, L0'],
    ['Unknown: fetch once, then remember.', 'r>d, d>r'],
  ], 'GET /aZ3k9Qx → Redis → 302 Location: …'),
  sc(`a Ana /v || s1 server 1 /v || k store: 4712 “Hi” /g || r registry: Ben → server 7 /h || s7 server 7 /v || b Ben /v || o Ben offline /b || p push /h`, [
    ['Ana hangs on server 1, Ben on 7.', '-o,p, a~s1, s7~b'],
    ['First store. THEN the tick.', 'a>s1, s1>k, s1>a'],
    ['Where is Ben?', 's1>r'],
    ['Over there.', 's1>s7, s7>b'],
    ['Ben has no signal.', '+o, s7/b, +p, k>p'],
    ['Back again: “everything after 4711, please”.', 'b>s7, s7>k, k>b, L0'],
  ], 'PRIMARY KEY ((conversation_id), seq)'),
  sc(`s shop /v || g gateway /g || t %key abc;amount=49 €;state=PENDING;answer= /h || b bank /v || x timeout /b || u UNKNOWN: ask; do not guess /h`, [
    ['49 euros, key abc.', '-x,u, s>g, g>t'],
    ['To the bank, with the same key.', 'g>b'],
    ['Silence.', '+x, b>g!, t.state=UNKNOWN:b'],
    ['The shop asks once more. Key known: no second debit.', 's>g, g>t, L0'],
    ['Do not guess. Ask the bank.', '-x, +u, g>b, b>g'],
    ['Went through. The same answer for both.', 't.state=PAID:g, t.answer=ok, g>s'],
  ], 'INSERT INTO payment(idempotency_key, …) … ON CONFLICT DO NOTHING'),
  sc(`c clicks: billions /v || k Kafka /h || f counts per minute /g || o ClickHouse: dashboard /g || s S3: everything raw /v || r once more at night: invoice /g || d the same click twice /b || l late: from 10:01 /h`, [
    ['Straight in.', '-r,d,l, c>k'],
    ['Per advert and minute.', 'k>f, f>o'],
    ['And put the raw ones aside.', 'k>s'],
    ['Twice? Each click has a signed number.', '+d, d>f!'],
    ['Late? The time of the CLICK counts, not of arrival.', '+l, l>f, L0'],
    ['Quick for looking at. Exact for the invoice.', '+r, s>r'],
  ], 'windowedBy(TimeWindows.ofSizeAndGrace(1 min, 5 min))'),
  sc(`c client /v || h hash(key) /h || s1 shard 1 /g || s2 shard 2 /g || s3 shard 3 /g
      r2 copy of 2 /v || l full: throw out the one not used longest /h || x last writes lost /b`, [
    ['Which one has it? Calculate.', '-r2,l,x, c>h, h>s2'],
    ['Full?', '+l'],
    ['Each has a copy that runs a little behind.', '+r2, s2>r2'],
    ['Number 2 dies.', 's2:b'],
    ['The copy takes over.', 'h>r2, r2:g'],
    ['The last writes are gone. In a cache that is all right.', '+x, L0'],
  ], 'client → hash(key) → shard → primary, asynchronously → replica'),
  sc(`a Ana posts /v || f1 feed Ben /g || f2 feed Cem /g || f3 feed Dia /g
      s star posts: 10 million /b || m fetched when somebody opens /h || r feed + star: mixed /g`, [
    ['Ana posts.', '-s,m,r, ^a'],
    ['Put into everybody’s feed at once.', 'a>f1, a>f2, a>f3'],
    ['Reading is then very quick.', '^f1,f2,f3'],
    ['And the star? Ten million writes!', '+s, s>f1!, s>f2!, s>f3!'],
    ['Leave it with the star, fetch it on opening.', 's:v, +m, s>m'],
    ['Normal ones pushed, stars fetched.', '+r, f1>r, m>r, L0'],
  ], 'WHERE id < :cursor ORDER BY id DESC LIMIT 20'),
  sc(`r request /v || g gateway /g || l Lua in Redis /h || s service /v || x 429; Retry-After: 2 /b
      k by what? key; user; IP; address /v || d Redis down? let through; or close? /b`, [
    ['The algorithm you know. Where does it go?', '-x,k,d, ^g'],
    ['Right in front, before anything gets expensive.', 'r>g, g>l'],
    ['Good: through.', 'l>g, g>s'],
    ['Too much: say for how long.', 'g>>x!, L0'],
    ['Counted by what?', '+k'],
    ['And decide this BEFORE it happens.', '+d'],
  ], 'RequestRateLimiter = replenishRate 10, burstCapacity 20'),
  sc(`e event + outbox /g || q queue /h || a customer A ✓ /g || b customer B: slow /b || p per customer: a limit of its own /g
      w 1 min … 1 h … 1 day~360 /h || f after 3 days: failed; button “again” /b || s signed; with time /g`, [
    ['You call servers that do not belong to you.', '-p,w,f,s, e>q, q>a'],
    ['B hangs.', 'q>b!'],
    ['Then A must not wait for it.', '+p, q>a'],
    ['Again, with growing pauses.', '+w, q>b'],
    ['At some point enough. Say so.', '+f'],
    ['And let them check that it is from you.', '+s, L0'],
  ], 'X-Signature: t=…, v1=HMAC_SHA256(secret, t + "." + body)'),
  sc(`m0 12:00|12:01|12:02|…|12:59|13:00
      c0 5|9|4|…|7|–
      s $#java last hour=300 || h the ten largest /g || p three parts; each its ten; then put together /v`, [
    ['How often in the last hour? One number per minute.', '-h,p, ^c0'],
    ['A new minute: add.', 'c05=20:g, s=320:g'],
    ['The oldest: take off.', 'c00:b, s=315, c00=–:d'],
    ['No counting anew.', '^s, L0'],
    ['Only remember the ten largest.', '+h'],
    ['Divided by hashtag each part is exact, so the whole is too.', '+p, p>h'],
  ], 'window += minute[now]; window -= minute[now - 60];'),
  sc(`a two want the same /v || b comes twice /v || c must not be lost /v || d read very often /v
      a1 condition in the UPDATE /g || b1 a key /g || c1 outbox + broker /g || d1 cache; prepared /g`, [
    ['After ten you see it.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['Seat. Alias. Payment.', 'a>>a1'],
    ['Payment. Webhook. Click.', 'b>>b1'],
    ['Ticket. Payment. Webhook.', 'c>>c1'],
    ['Short URL. Feed.', 'd>>d1'],
    ['Four questions for the eleventh.', '^a,b,c,d, L0'],
  ], 'Who competes? What must not be lost? What is read often? What may be old?'),
  sc(`b Spring Boot + PostgreSQL + Redis + Kafka /g
      a chat: + WebSocket; Cassandra /v || c clicks: + stream; ClickHouse /v || d payment: + ledger; fuse /v || e short URL: + CDN /v || f “… because the dashboard adds up billions” /h`, [
    ['The basis is always the same.', '-a,c,d,e,f, ^b'],
    ['And ONE special part.', '+a, b>a'],
    ['Here.', '+c, b>c'],
    ['Here.', '+d, b>d, +e, b>e'],
    ['With a reason. Otherwise leave it.', '+f, f>c'],
  ]),
  qa('Questions that decide.', [['crash after paying?', 'state in the database', 'Somebody continues.'], ['unfollowed', 'filter when reading', 'Do not rebuild.'], ['one customer hangs', 'own limit', 'The others go on.'], ['done; not confirmed', 'comes again', 'Number known.']], 'State in the database + somebody who continues it.'),
  qa('Ten in one line each.', [['tickets; payment', 'condition; key', 'Never twice.'], ['short URL; cache', 'read quickly', 'Redis; 302.'], ['chat', 'store; then the tick', 'Number each.'], ['clicks; trends', 'windows', 'Time of the event.'], ['feed; webhooks', 'push + fetch; per customer', 'Nobody holds up others.']], 'Hard part → solution → stack → failure.'),
];

const ent = [
  sc(`o one system /g
      a CRM /v || b ERP: bought 2009 /d || c shop /v || d warehouse /v || e … a hundred /d
      q who is right about the customer’s address? /h`, [
    ['Until now: one.', '-a,b,c,d,e,q, ^o'],
    ['A company has a hundred. From three decades.', '+a,b,c,d,e, o:d'],
    ['Everything is connected with everything.', 'a~c, b~d, c~d, a~b'],
    ['Four addresses for one customer.', '+q, q>a, q>c, q>d'],
    ['The questions are different now.', '^q, L0'],
  ], 'enterprise (years) → solution (months) → software (weeks)'),
  sc(`a business: what can we do? /g || b applications: which systems? /v || c data: who owns what? /h || d technology: on what? /v
      z1 context /g || z2 container /v || z3 component /h || z4 code /d`, [
    ['The same company, four views.', '-z1,z2,z3,z4, ^a'],
    ['From top to bottom.', '^b, ^c, ^d'],
    ['And for ONE system: a map with zoom.', '+z1'],
    ['Who uses it? Which running parts?', 'z1>>z2'],
    ['What is in one part? The code hardly ever.', 'z2>>z3, z3>>z4'],
    ['Container here means: runs by itself. Not Docker.', '^z2'],
  ]),
  sc(`x frontend team /b || y backend team /b || z database team /b
      a sales /g || b shipping /g || c accounting /g
      k “customer”? /h
      a1 interests /v || b1 address /v || c1 debts /v`, [
    ['Cut by technology?', '-a,b,c,k,a1,b1,c1, ^x,y,z'],
    ['Then every wish needs all three.', 'x>y!, y>z!'],
    ['Cut by what the company DOES.', '-x,y,z, +a,b,c'],
    ['A word means something different in each.', '+k, k>a, k>b, k>c'],
    ['Then each has its own customer.', 'a>>a1, b>>b1, c>>c1'],
    ['One team each. The system will look like the teams anyway.', '^a,b,c, L0'],
  ], 'Conway: the system looks like the organisation that builds it'),
  sc(`a shared tables /b || b file at night /h || c API /g || d events /g
      a1 one changes; three break /b || b1 a day late; robust /h || c1 both must be there /v || d1 whoever likes listens /g
      n $30 systems; connections=435`, [
    ['How do they talk?', '-a1,b1,c1,d1,n, ^a,b,c,d'],
    ['Quickest. And worst.', 'a>>a1'],
    ['Banks still do it.', 'b>>b1'],
    ['For questions: now, please.', 'c>>c1'],
    ['For news.', 'd>>d1'],
    ['Each with each? 435. So put something in between.', '+n, n:b, L0'],
  ], 'n · (n − 1) / 2'),
  sc(`v %Order v1;id=7;total=49 /g || r reader: another team /v
      a + optional field ✓ /g || b − field ✗ /b || c rename ✗ /b
      s1 1 both names /h || s2 2 everybody moves /h || s3 3 old one away /g`, [
    ['Others read along.', '-a,b,c,s1,s2,s3, v>r'],
    ['Something added: harmless.', '+a'],
    ['Something gone, or called differently: breaks for THEM.', '+b, +c, r:b'],
    ['Then in three steps.', 'r:v, +s1'],
    ['Wait until nobody uses the old one.', 's1>>s2'],
    ['Only then.', 's2>>s3, L0'],
  ], 'expand → migrate → contract'),
  sc(`c CRM: owns the address /g || e AddressChanged /h || s shipping: copy /v || w warehouse: history /v || x shipping changes it itself /b`, [
    ['For each kind of data ONE owner.', '-x, ^c'],
    ['It says when something changes.', 'c>e, L0'],
    ['The others have copies.', 'e>s, e>w'],
    ['Shipping changes its copy?', '+x, x>s!'],
    ['Then two are right again. So nobody is.', 's:b'],
    ['Ask the owner.', '-x, s:v, s>c'],
  ], 'PostgreSQL → Debezium → Kafka → warehouse → report'),
  sc(`a public /g || b internal /v || c confidential /h || d personal /b
      z who may see it? /v || y how long? /v || w why at all? /v || l delete on request: in ALL copies /b`, [
    ['First sort it.', '-z,y,w,l, ^a,b,c,d'],
    ['The class decides the rest.', '+z, d>z'],
    ['Not for ever.', '+y, d>y'],
    ['There must be a purpose.', '+w, d>w'],
    ['“Please delete me.” Where is everything?', '+l'],
    ['Only whoever has noted where data come from can do that.', '^l, L0'],
  ], 'class → access, encryption, retention'),
  sc(`o outside /b || w wall /d || i inside: everybody trusted /b
      t TLS /g || u token valid? /g || r role? /g || p YOUR order? /g`, [
    ['It used to be: a wall.', '-t,u,r,p, ^w'],
    ['One gets over it.', 'o>i!'],
    ['And inside he may do anything.', '^i'],
    ['Trust nobody, inside either.', '-w,i, +t, o>t'],
    ['Who? What may you?', '+u, t>u, +r, u>r'],
    ['And: is it YOURS? Most often forgotten.', '+p, r>p, p:h, L0'],
  ], '@PostAuthorize("returnObject.customerId == authentication.name")'),
  sc(`b browser /b || g border /h || s service /v || d <db> data /g
      a pretend? change? /h || c deny it? read along? /h || e bring it down? get more rights? /h
      m one measure each; or: accepted /g`, [
    ['One hour, one drawing.', '-a,c,e,m, b>s, s>d'],
    ['Where does an arrow cross a border?', '^g'],
    ['Six questions for each such arrow.', '+a, +c, +e'],
    ['Pretend: login. Change: signature.', '^a'],
    ['Deny: a log. Read: encryption.', '^c'],
    ['For each a measure. Or say openly: we accept that.', '+m, L0'],
  ], 'STRIDE'),
  sc(`q “Why Kafka?” two years later /h || n nobody knows /b
      a %ADR 7;status=accepted;context=5 readers;decision=Kafka;consequence=operating it /g || g Git; beside the code /v || b ADR 19 replaces 7 /v`, [
    ['Somebody asks.', '-a,g,b, ^q'],
    ['The one who knew it has left.', 'q>n!'],
    ['One page. When you decide.', '-n, +a, q>a'],
    ['Also what is BAD about it.', '^a'],
    ['It lies beside the code.', '+g, a>g, L0'],
    ['Thought better of it? A new one. The old one stays.', '+b, a.status=replaced:h'],
  ], 'docs/adr/0007-kafka-for-order-events.md'),
  sc(`c committee: every second Thursday /b || t team /v || p template: logging; login; pipeline ready /g || a ArchUnit: test fails /g || x “please observe page 47” /b`, [
    ['Everything through a committee?', '-p,a, t>c'],
    ['Three weeks. Then they go round it.', 'c>t!, x:b'],
    ['Better: make the right way the EASY one.', '-c,x, +p, p>t'],
    ['And let the rule check itself.', '+a, t>a, L0'],
    ['Few rules. But these really apply.', '^p,a'],
  ], 'noClasses().that().resideInAPackage("..domain..").should().dependOnClassesThat().resideInAPackage("org.springframework..")'),
  sc(`x “fast and safe” /b || g “500 orders a second: 99 % under 300 ms” /g
      o last copy /v || c crash /b || b running again /g
      r1 RPO: how much may be lost? /h || r2 RTO: how long may it take? /h`, [
    ['How does one check that?', '-g,o,c,b,r1,r2, ^x'],
    ['Like this.', 'x:d, +g'],
    ['And when it breaks?', '+o, +c, +b, o~c, c~b'],
    ['Backwards: what is gone.', '+r1, c>o'],
    ['Forwards: how long nothing works.', '+r2, c>b'],
    ['Both have a price. The business says how much.', '^r1,r2'],
  ]),
  sc(`p proxy /g || o old system /d || f1 orders /h || f2 invoices /h || f3 customers /h
      n1 orders: new /g || n2 invoices: new /g || n3 customers: new /g || x all anew: twice as long; and the old one keeps changing /b`, [
    ['All at once? Rarely goes well.', '-p,n1,n2,n3, ^x, o~f1, o~f2, o~f3'],
    ['Put something in front.', '-x, +p, p>o'],
    ['One function new. Turn the way.', '+n1, p>n1, f1:d'],
    ['The next one. You could stop at any time.', '+n2, p>n2, f2:d'],
    ['The last one.', '+n3, p>n3, f3:d'],
    ['Off.', '-o, ^n1,n2,n3, L0'],
  ], 'retire · retain · rehost · replatform · refactor'),
  qa('How does one answer that?', [['buy or build?', 'is it OUR core?', 'Cost over 5 years.'], ['one or many?', 'how many teams?', 'Why divide?'], ['how do rules hold?', 'template + test', 'No committee.'], ['replace the old one?', 'piece by piece', 'Can be undone.']], 'Situation → options → criterion → decision → result → lesson.'),
  qa('What to remember.', [['cut', 'by the business', 'A team each.'], ['connect', 'API; events', 'Never tables.'], ['contracts', 'only add', 'Then migrate.'], ['data', 'one owner', 'Others copy.'], ['decide', 'one page', 'With the bad side.']], 'Business → domains → applications → data → security → decisions.'),
];

export default {
  'hld-for-java': lesson(['The gap', 'Numbers', 'The edge', 'Protocols', 'Stateless', 'Cache', 'Storage', 'Async', 'Resilience', 'Coordination', 'Operation', 'The map', '45 minutes', O], hld),
  'building-blocks-java': lesson(['Four classes', 'Hash', 'Ring', 'Replicas', 'Bloom filter', 'Its size', 'Snowflake', 'Which id', 'Token bucket', 'In Redis', 'Sketches', 'Library', 'Follow-ups', O], blocks),
  'hld-roadmap-designs': lesson(['Ten designs', '1 Tickets', '2 Short URLs', '3 Chat', '4 Payment', '5 Ad clicks', '6 Cache', '7 News feed', '8 Rate limiter', '9 Webhooks', '10 Trends', 'Patterns', 'Stack', 'Typical digging', O], designs),
  'enterprise-architecture': lesson(['The larger picture', 'Four views', 'Domains', 'Integration', 'Contracts', 'Data ownership', 'Governing data', 'Security', 'Threat model', 'ADR', 'Governance', 'Quality', 'Modernise', 'Senior questions', O], ent),
};
