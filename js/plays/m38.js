import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules', I = 'In the interview';

const landscape = [
  sc(`q questions || m data model || p product
      -
      r relational /g || k key-value /v || d document /h || c wide column /v || g graph /h`, [
    ['A relational database can answer questions nobody thought of beforehand.', '-k,d,c,g, ^r'],
    ['So why leave it at all?', 'r:g'],
    ['Others do ONE thing much better: speed, size, flexible shape, connections.', '+k,d,c,g'],
    ['The order when choosing: first the questions …', 'q:g'],
    ['… then the shape of the data, and only then the name of a product.', 'q>m, m:g, m>p, p:g'],
  ]),
  sc(`a app /v || k cart:ana /h || v {tea ×2} /g
      _ || l cart:ben /h || w {cup ×1} /g
      n $values read=0`, [
    ['A HashMap over the network.', ''],
    ['The key goes in, the value comes out. One step, even with a billion entries.', 'a>k get, k>v, v>a, n=1:g'],
    ['The store does not look into the value.', '^v,w'],
    ['“All carts with tea?” It does not know. You would have to read everything.', 'a>k!, a>l!, n=all:b'],
    ['So it is right for what you always fetch by key: session, cart, cache.', 'k,l:g'],
  ]),
  sc(`o %order 2;customer=ana;lines.0=tea ×2;lines.1=pot ×1 /g || q lines.sku = pot? /v
      n $documents fetched=0`, [
    ['What is read together lies together: the order WITH its lines.', '^o'],
    ['One fetch, everything there. No join.', 'n=1:g'],
    ['And here the store understands the content.', 'q>o, o.lines.1=pot ×1:h'],
    ['It can search and index even inside the list.', '^q, L0'],
    ['The price: ana’s address may stand in many documents.', 'o.customer=ana:b'],
  ], 'orders.countDocuments(Filters.eq("lines.sku", "pot"))'),
  sc(`h customer|day|item /d
      a ana|12-05|cup /v
      b ana|12-01|tea /v
      c ben|12-03|pot /h
      -
      m machine 1 /v || k machine 2 /h`, [
    ['The first key says WHERE: on which machine.', 'a>m, b>m, c>k'],
    ['The second says IN WHICH ORDER within it.', 'a1:g, b1:g'],
    ['“Ana’s newest”: one machine, from the top. Very fast.', 'a:g, L0'],
    ['“Everything on 12-03”, without a customer? All machines.', 'a:b, b:b, c:b, C1, L0!'],
    ['So the question must be known beforehand.', '^m,k'],
  ], ['where customer = ? order by day desc limit 10', 'where day = ?   // no customer: ask everybody']),
  sc(`b ben /h || t tea /g || a ana /v || p pot /g
      _ || _ || _ || c cup /g`, [
    ['What did those buy who also bought what ben bought?', '-p,c, b~t bought, a~t bought'],
    ['Start at ben. Follow the line: tea.', 'b>t'],
    ['Who else? ana.', 't>a, ^a'],
    ['And what else does she have? pot and cup.', 'a>>p, a>>c'],
    ['Four steps along lines. In SQL each one would be a join of the table with itself.', 'p,c:h, L0'],
  ], '(:User {name:"ben"})-[:BOUGHT]->()<-[:BOUGHT]-(u)-[:BOUGHT]->(p)'),
  sc(`a facts /v || b tables /v || c any question /g
      x questions /h || y one shape each /h || z very fast /g`, [
    ['Relational: first the facts, each stored once.', '-x,y,z, a>b'],
    ['Questions come later. Any of them works.', 'b>c'],
    ['NoSQL runs the other way round: first list the questions.', '+x'],
    ['For each one the right shape, even if things are there twice.', 'x>>y'],
    ['A new question? Then often a new table.', 'y>>z, ^y'],
  ], 'access pattern → frequency → structure'),
  sc(`w write /v || a copy 1 || b copy 2 || c copy 3 || r read /h
      n $W + R > N=2 + 2 > 3`, [
    ['Three copies. How many must confirm?', '-n'],
    ['Write: two say yes. The third is lagging behind.', 'w>a new, w>b new, a,b:g, c:b'],
    ['Read from two.', 'r>b, r>c'],
    ['One of the two certainly has the new value: they must overlap.', '+n, n=2 + 2 > 3:g, ^b'],
    ['With 2 + 1 you could catch exactly the old one.', 'r>c!, n=2 + 1 = 3:b'],
  ]),
  sc(`u user /v || l %leader;address=old /g || r %copy;address=old /h`, [
    ['The user changes the address.', 'u>l new, l.address=new'],
    ['The page reloads, from the copy.', 'r>u! old'],
    ['The old one! Has it been lost?', 'r.address=old:b'],
    ['No. 200 ms later the copy has it too.', 'l>r new, r.address=new'],
    ['After your own change read from the leader for a moment.', 'l>u new, L0'],
  ], 'read-your-own-writes: after a change ask the leader'),
  sc(`a side A /v || x ✂ || b side B /h
      c CP: please wait /b || _ || d AP: here is an answer /g`, [
    ['The line between the two halves breaks.', '-c,d, a~x!, x~b!'],
    ['Somebody asks side B. What should it say?', '^b'],
    ['“I do not know whether I am up to date: no answer.” Consistent.', '+c'],
    ['“Here is what I know.” Available, but perhaps old.', '+d'],
    ['CAP is only about this moment. Nothing more.', '^x'],
    ['And without a fault? Then you choose between fast and certain.', 'x=—, a,b:g, L0'],
  ], 'PACELC: if P then A or C, else L or C'),
  sc(`a %server A;time=105;value=red /v || b %server B;time=104 (slow);value=blue /h
      w winner: ? /d`, [
    ['Two servers take in different values.', ''],
    ['B was later in reality. But its clock is slow!', '^b, b.time=104 (slow):b'],
    ['“The last one wins”: compare the times.', 'a>w 105, b>w 104'],
    ['red wins. The really newer value is gone, without a message.', 'w=winner: red:b'],
    ['For counters and stock this is dangerous. For “last seen” it does not matter.', 'L0'],
  ], 'last write wins … by the clock, not by reality'),
  sc(`o order /v || l lines ≤ 100 /g || _ || a article /v || c comments ∞ /b
      box x one document : o l`, [
    ['Put it inside or refer to it? Two questions.', '-x'],
    ['Does it belong to the whole, and is the number limited?', '^l'],
    ['Then inside.', '+x, l:g'],
    ['Comments can grow without an end: the document explodes.', 'a~c!, ^c'],
    ['Then outside, only with a reference.', 'c=comment → article:g, c>a'],
  ]),
  sc(`p PostgreSQL /g || m MongoDB || r Redis || e Elasticsearch || g graph
      n $to operate=1`, [
    ['The shop has one database.', '-m,r,e,g'],
    ['Attributes? MongoDB. Sessions? Redis. Search? Elasticsearch …', '+m,r,e,g, n=5:b'],
    ['Each needs backups, updates, monitoring, knowledge.', 'm,r,e,g:b'],
    ['And the same thing in two places drifts apart.', 'p>e! in step?'],
    ['PostgreSQL can do JSON, search and queues itself. Try that first.', '-m,e,g, r:g, n=2:g'],
  ]),
  qa('“SQL or NoSQL here?”', [['orders, payments', 'relational', 'Transactions.'], ['session, cache', 'Redis', 'Fast, may be lost.'], ['catalogue', 'jsonb / MongoDB', 'Changing attributes.'], ['billions of messages', 'Cassandra', 'By room.'], ['search', 'Elasticsearch', 'With typing errors.']], 'And always say what you give up for it.'),
  qa('On one page.', [['start with', 'the questions', 'Not with the product.'], ['default', 'relational', 'Answers new questions too.'], ['W + R > N', 'you see the last write', 'Overlap.'], ['copy lags behind', 'do not decide on it', 'It can be old.']], 'Next: Redis from Java.'),
];

const redis = [
  sc(`a server 1 /v || b server 2 /v || c server 3 /v
      r $visits=0`, [
    ['Three servers, each with a counter in its own memory.', '-r, a=visits 3, b=visits 5, c=visits 1'],
    ['How many visits? Each says something different.', 'a,b,c:b'],
    ['One place in common: Redis.', '+r, a,b,c:v'],
    ['They all add to the same number.', 'a>r +3, b>r +5, c>r +1, r=9:g'],
    ['Not only values: lists, sets, rankings, for everybody.', 'L0'],
  ], 'redis.incrBy("visits", 9)'),
  sc(`a INCR /v || b GET /v || c INCR /v || w one thread /h || n $n=0`, [
    ['Many clients, but only ONE worker.', ''],
    ['One after the other. Nobody gets in between.', 'a>w, w>n +1, n=1, a:d'],
    ['Next.', 'b>w, b:d'],
    ['Next. So INCR never loses anything, without any lock.', 'c>w, w>n +1, n=2:g, c:d'],
    ['But one slow command stops everybody: never KEYS *!', 'w=KEYS * …:b'],
    ['Many small ones? Send them in one packet.', 'w=one thread:h, L0'],
  ], 'try (var p = redis.pipelined()) { p.incr("a"); p.incr("b"); p.sync(); }'),
  sc(`a String || b Hash || c List || d Set || e Sorted set
      f "4711" /g || g {name: Ana} /g || h x → x → x /g || i {java jpa} /g || j ana 125 /g`, [
    ['The value can be more than text.', '-f,g,h,i,j'],
    ['Number or text. Counting.', 'a>>f'], ['An object with fields. Change just one.', 'b>>g'],
    ['In on the left, out on the right: a queue.', 'c>>h'], ['Each only once.', 'd>>i'],
    ['Sorted by points: a ranking.', 'e>>j'],
    ['The wrong command on the wrong type? WRONGTYPE.', 'L0!'],
  ], 'WRONGTYPE Operation against a key holding the wrong kind of value'),
  sc(`a cleo 140 /g || b ana 125 /v || c ben 90 /h`, [
    ['A ranking that is always sorted.', 'a=ana 125, a:v, b=cleo 110, b:g'],
    ['cleo gets 30 more.', 'b=cleo 140:h, L0'],
    ['And at once stands at the front.', 'a=cleo 140:g, b=ana 125:v'],
    ['“Which place is ana?” Second. Also with ten million players.', '^b, L1'],
    ['In SQL you would have to count all who are better.', 'a:d'],
    ['The same with times as points: “how many requests in the last minute?”', 'a=12:00:59:g, b=12:00:31:g, c=11:58:02:d'],
  ], 'ZINCRBY score 30 cleo\nZREVRANK score ana'),
  sc(`k code:ana = 4711 /g || t $ttl=300`, [
    ['A code that is only valid for five minutes.', 'L0'],
    ['The time runs.', 't=299'], ['…', 't=1:h'],
    ['Gone, by itself.', 'k:d, t=-2:b'],
    ['The trap: overwrite with a plain SET …', 'k=code:ana = 8156:g, t=-1:b, L1!'],
    ['… and it lives for ever: −1. Always give the time along.', '^t'],
  ], 'SETEX code:ana 300 4711\nSET code:ana 8156        // lifetime lost'),
  sc(`a app /v || r Redis /h || d database /g
      n $loads=0`, [
    ['First ask Redis.', 'a>r item 7?'],
    ['Nothing there: load from the database and put it in.', 'r>a! nil, a>d, d>a, a>r store 600 s, n=1'],
    ['The next 99 come from Redis.', 'a>r, r>a, n=1:g'],
    ['Something changes: first commit …', 'a>d update'],
    ['… then DELETE in Redis, not overwrite.', 'a>r! del'],
    ['The next one loads anew.', 'a>d, a>r, n=2'],
  ], 'redis.setex(key, 600, row);   …   redis.del(key);'),
  sc(`a 1000 requests /v || r Redis: empty /b || d database /g
      x one loads /g || y remember “nothing” /g || z scatter the times /g`, [
    ['A popular key expires. A thousand want it at the same time.', '-x,y,z, a>r'],
    ['All go to the database: stampede.', 'a>d! ×1000, d:b'],
    ['Only one may load, the others wait briefly.', '+x, d:g'],
    ['Somebody asks for a thousand things that do not exist: past the cache every time.', 'a>d!, +y'],
    ['A hundred thousand keys expire in the same second: avalanche.', 'd:b, +z'],
    ['600 seconds plus a bit of chance.', 'd:g, L0'],
  ], 'ttl = 600 + random(60)'),
  sc(`a server 1 /v || l lock:report /d || b server 2 /h`, [
    ['The nightly report should only run once.', ''],
    ['“Set it, but only if nobody has it.” With an end.', 'a>l NX token-A, l=lock: token-A:v, L0'],
    ['Server 2: already taken.', 'b>l! NX, b:d'],
    ['If server 1 dies, the lock ends by itself.', '^l'],
    ['When giving back: is it still MINE? Compare the token.', 'L1, a>l token-A?'],
    ['Only then delete. Both in one step, with Lua.', 'l=free:g, b:h'],
  ], 'SET lock:report token-A NX PX 30000\nif get(key) == token then del(key)'),
  sc(`a A: token 1 /v || l lock /h || b B: token 2 /g
      s $storage has seen=0`, [
    ['A has the lock and falls asleep: garbage collection.', 'a=A 💤 token 1:d'],
    ['The lock expires. B gets it, and writes.', 'b>l, b>s write 2, s=2'],
    ['A wakes up and believes it still has it.', 'a=A: token 1:b'],
    ['It writes too! Two owners.', 'a>s! write 1'],
    ['Only the storage can prevent that: 1 is older than 2, rejected.', 's=2:g, L0'],
    ['So a lock with an expiry is good for saving work, not for money.', '^l'],
  ], 'if (token < highest) return false;'),
  sc(`a INCR a || b INCR text /b || c INCR c
      box x MULTI … EXEC /v : a b c`, [
    ['Several commands in one go. Nobody gets in between.', '^a,b,c'],
    ['The first: works.', 'a:g'], ['The second: error, wrong type.', 'b:b'],
    ['The third: runs all the same! And the first is NOT taken back.', 'c:g'],
    ['So no rollback as in SQL.', 'L0!'],
    ['If you want to read AND decide: a small Lua script. It runs as one piece.', 'C1, L0'],
  ], ['tx.exec()   // no rollback', "if redis.call('get', k) == v then … end"]),
  sc(`a Jedis /v || b Lettuce /h || c Redisson /g
      x pool || y one shared line || z locks · maps · queues`, [
    ['Three clients for Java.', '-x,y,z'],
    ['Jedis: simple. A single connection may not be shared, so a pool.', 'a>>x'],
    ['Lettuce: one line for all threads. Default in Spring.', 'b>>y'],
    ['Redisson: looks like Java, with ready-made locks.', 'c>>z'],
    ['In every one set a time limit!', 'L0'],
  ], 'spring.data.redis.timeout=200ms'),
  sc(`m memory /v || r RDB: photo every 5 min /h || o AOF: diary /g
      e $lost=?`, [
    ['Everything is in memory. Power gone, what then?', 'm:b, -r,o,e'],
    ['The photo: up to several minutes are missing.', '+r, +e, m>r, e=minutes:b'],
    ['The diary: writes down every command, at most a second is missing.', '+o, m>o, e=1 s:g'],
    ['And when the memory is full?', 'm=memory 100 %:b'],
    ['By default writing fails! For a cache: throw out what was not used for long.', 'm=memory:g, L0'],
  ], 'maxmemory 2gb\nmaxmemory-policy allkeys-lru'),
  sc(`p sender /v || r radio (Pub/Sub) /h || a listens /g || b asleep /d
      s Stream: 1-1 1-2 1-3 /v || g group billing /g`, [
    ['Pub/Sub is a radio.', '-s,g'],
    ['Whoever is listening hears it. Whoever is not has missed it.', 'p>r, r>a, r>b! missed'],
    ['A Stream stores the messages.', '+s, p>s'],
    ['The group fetches them when it can …', 's>>g 1-1'],
    ['… and confirms. If it crashes before that, the message comes again.', 'g>s XACK'],
  ], 'XREADGROUP GROUP billing c1 COUNT 10 BLOCK 2000 STREAMS orders >'),
  qa('“How would you use Redis here?”', [['Why so fast?', 'memory, one thread', 'No locks.'], ['Is INCR safe?', 'yes', 'One command is one step.'], ['Does MULTI roll back?', 'no', 'Only nobody in between.'], ['KEYS or SCAN?', 'SCAN', 'KEYS stops everybody.']], 'Say: key, type, lifetime, and what happens if it is gone.'),
  qa('Redis without regret.', [['cache', 'EX, delete after commit', 'Never without an end.'], ['ranking', 'sorted set', 'Always sorted.'], ['lock', 'NX PX + token', 'Release with Lua.'], ['events', 'Stream + XACK', 'Not Pub/Sub.'], ['memory full', 'allkeys-lru', 'Set it.']], 'Next: MongoDB from Java.'),
];

const mongo = [
  sc(`o %Order;city=Pune;lines=[tea pot];address=… /v
      a orders || b lines || c address || d payments
      m %document;_id=1;city=Pune;lines=[tea pot] /g`, [
    ['In Java ONE object.', '-a,b,c,d,m'],
    ['Relational: four tables. Take apart and put together, every time.', 'o>>a, o>>b, o>>c, o>>d'],
    ['As a document: just as it is.', '-a,b,c,d, o>>m'],
    ['One read, everything there.', 'm>o, L0'],
  ], 'orders.find(eq("_id", 1)).first()'),
  sc(`a {v: 5} /g || b {v: "5"} /h
      q v = 5 ? /v || n $found=0`, [
    ['Like JSON, but with types: number, date, decimal.', ''],
    ['The type belongs to the VALUE. In the same collection both can occur.', '^a,b'],
    ['Search for the number 5.', 'q>a, n=1:g'],
    ['The text "5" is not found!', 'q>b!, b:b'],
    ['Money as decimal128. And no document larger than 16 MB.', 'L0'],
  ], 'new Decimal128(new BigDecimal("4.50"))'),
  sc(`a tea|2 /v || b pot|1 /h
      q tea and quantity 1? /v || r ? /d`, [
    ['One order: two teas, one pot. Is there a line “tea, 1 piece”?', ''],
    ['The simple filter asks: is there tea? Yes.', 'q>a, a0:g'],
    ['Is there a 1? Yes, with the pot!', 'q>b, b1:g'],
    ['Found. But that is wrong: two different lines.', 'r=found ✗:b, L0!'],
    ['elemMatch: both in the SAME line.', 'a:n, b:n, r=not found ✓:g, L1'],
  ], 'and(eq("lines.sku", "tea"), eq("lines.qty", 1))\nelemMatch("lines", and(eq("sku", "tea"), eq("qty", 1)))'),
  sc(`a click 1 /v || o %order 2;status=OPEN /h || b click 2 /v
      n $changed=0`, [
    ['Do not load, change and write back, but change over there.', ''],
    ['“Set to PAID, if it is OPEN.”', 'a>o, o.status=PAID, n=1:g, L0'],
    ['The user clicked twice.', 'b>o!'],
    ['Is it OPEN? No longer. 0 changed: paid only once.', 'n=0:h'],
    ['All changes in one document happen together. Without a transaction.', '^o'],
  ], 'updateOne(and(eq("_id", 2), eq("status", "OPEN")), set("status", "PAID"))'),
  sc(`d %document;name=Ana;phone=0123 /g || r %record Customer;name=?;phone=? /v
      e %old document;name=Ben /h`, [
    ['The driver fills a record directly.', '-e, d>r, r.name=Ana, r.phone=0123'],
    ['Now an old document comes, from before “phone”.', '+e'],
    ['The field is missing: null.', 'e>r, r.name=Ben, r.phone=null:b'],
    ['Nobody changes the old ones by itself. So your code must be able to read BOTH.', '^e'],
    ['Or write it anew on the next save.', 'L0'],
  ], 'db.getCollection("orders", Order.class)'),
  sc(`a 1000 /v || b $match /h || c $unwind /h || d $group /h || e $sort /h
      n $touched=0`, [
    ['Stages, as with a Java stream.', 'L0'],
    ['Filter first: 10 are left.', 'a>b 1000, b=$match → 10:g, n=1000'],
    ['Lines pulled apart: 20.', 'b>c 10, c=$unwind → 20:g'],
    ['Put together, sorted.', 'c>d 20, d:g, d>e, e:g, n=1040:g'],
    ['The same with $match at the end: 4,020 touched.', 'n=4020:b, L1!'],
    ['So filter as early as possible. Only there does an index help.', '^b'],
  ], 'match → unwind → group → sort\nunwind → group → match → sort'),
  sc(`o %order 3;customer=ana;c=– /v || k %customers;_id=ana;city=Pune /g`, [
    ['The order knows only “ana”. Where does she live?', ''],
    ['$lookup fetches the matching document.', 'o>k ana?, k>o'],
    ['And puts it into a LIST, even if it is only one.', 'o.c=[{ana Pune}]:h'],
    ['Nobody found? Empty list, like left join.', 'o.c=[ ]:b'],
    ['If you need it all the time, you probably need another shape. Or SQL.', 'L0'],
  ], 'lookup("customers", "customer", "_id", "c")'),
  sc(`a city~180 || b status~180 || c created~180 || d total~180
      e Equality /g || f Equality /g || g Sort /v || h Range /h`, [
    ['An index over four fields. In which order?', '-e,f,g,h'],
    ['First what is exactly equal: city and status.', 'a>>e, b>>f, a,b:g'],
    ['Then what you sort by.', 'c>>g, c:v'],
    ['The range last: total > 100.', 'd>>h, d:h'],
    ['E · S · R. Range before sort? Then it has to sort in memory.', 'L0'],
  ], 'compoundIndex(ascending("city", "status"), descending("created"), ascending("total"))'),
  sc(`a article~120 /v || c comments~90 /g || _
      n $size=2 KB`, [
    ['The comments are stored in the article. Ten of them: wonderful.', ''],
    ['A thousand …', 'c*150, n=200 KB:h'],
    ['… fifty thousand. Each read moves megabytes.', 'c*440, c:b, n=10 MB:b'],
    ['At 16 MB it is over.', 'n=16 MB ✗:b'],
    ['Comments of their own, and only the last ten in the article.', 'c*90, c=last 10:g, n=4 KB:g, L0'],
  ], 'pushEach("latest", List.of(c), new PushOptions().slice(-10))'),
  sc(`a A: v0 /v || o %order 3;version=0 /g || b B: v0 /h`, [
    ['Two people have the same form open.', ''],
    ['A saves: “replace number 3, version 0”.', 'a>o v0, o.version=1'],
    ['B too: “number 3, version 0”.', 'b>o! v0'],
    ['There is no such one any more. 0 found: conflict.', 'b:b, L0'],
    ['B loads again. Nothing was overwritten.', 'o>b v1, b=B: v1:g'],
  ], 'replaceOne(and(eq("_id", id), eq("version", v)), next).getMatchedCount() == 1'),
  sc(`a app /v || p primary /h || s secondary 1 || t secondary 2`, [
    ['Three machines. Only one takes writes.', ''],
    ['The others copy.', 'a>p write, p>s, p>t'],
    ['Two of three confirm: “majority”. Now it is certain.', 'p,s:g, p>a ok'],
    ['The primary fails!', 'p:b'],
    ['The others vote. Within seconds there is a new one, and the write is there.', 's=new primary:h, a>s'],
    ['Several documents together? There are transactions for that. Rarely needed.', 'L0'],
  ], 'session.withTransaction(() -> { … })'),
  sc(`r repository /v || t MongoTemplate /h || d MongoDB /g`, [
    ['Spring: a method name becomes a query.', 'r>d, L0'],
    ['Comfortable for simple things.', '^r'],
    ['save() replaces the WHOLE document though!', 'r>d! everything'],
    ['Change one field: with the template.', 't>d $set, L1'],
    ['Indexes by annotation are not created by default. Do it in a migration.', '^d'],
  ], 'List<Order> findByCityAndStatus(String city, String status);\ntemplate.updateFirst(query, update, Order.class);'),
  qa('“When MongoDB, when PostgreSQL?”', [['one thing, read as a whole', 'MongoDB', 'Aggregate.'], ['many connections', 'PostgreSQL', 'Joins.'], ['Atomic without a transaction?', 'one document', 'So cut it well.'], ['Two conditions, one line?', 'elemMatch', 'The classic mistake.']], 'And jsonb in PostgreSQL covers a lot.'),
  qa('Documents with discipline.', [['change a field', 'updateOne + set', 'Not replace.'], ['only once', 'state in the filter', '0 changed = already done.'], ['evaluate', '$match first', 'Then the index helps.'], ['index', 'E S R', 'Equal, sort, range.'], ['unlimited', 'not in an array', '16 MB.']], 'Next: Elasticsearch.'),
];

const elastic = [
  sc(`q runing shoe /v || t Red Running Shoes /g`, [
    ['This is what the customer types. This is what is in the shop.', ''],
    ['SQL compares letter by letter: 0 hits.', 'q>t!, q:b, L0!'],
    ['Wrong case, wrong form, a typing error.', '^q'],
    ['Make both sides similar …', 'q=run~ shoe:h, t=red run shoe:h'],
    ['… and it fits.', 'q>t, q,t:g'],
  ], "where name like '%runing shoe%'   -- reads everything, 0 rows"),
  sc(`a 0: red running shoes || b 1: road shoes || c 3: shoe polish
      r run|0 1 /v || s shoe|0 1 3 /h || p polish|3 /g`, [
    ['Normally: from the document to the words.', '-r,s,p'],
    ['Turn it round, as at the back of a book: from the word to the pages.', 'a>>r, b>>s, c>>p'],
    ['Look for shoe: one look, three hits.', 's:g, s>a, s>b, s>c'],
    ['run AND shoe: which are in both lists? 0 and 1.', 'r1:g, s1:g, a,b:g, c:d'],
    ['That is the whole secret: the inverted index.', '^r,s,p'],
  ]),
  sc(`t The Running Shoes /v
      a The || b Running || c Shoes
      d – /d || e run /g || f shoe /g`, [
    ['Before the index the text goes through a small mill.', '-a,b,c,d,e,f'],
    ['Cut up into words.', 't>>a, t>>b, t>>c'],
    ['Small letters.', 'a=the, b=running, c=shoes'],
    ['“the” says nothing: away.', 'a>>d, a:d'],
    ['Back to the stem.', 'b>>e, c>>f'],
    ['Only this goes into the index.', '^e,f'],
  ]),
  sc(`q running /v || m match /g || t term /b
      i index: run shoe /h`, [
    ['The index contains only “run”.', '^i'],
    ['match sends the search word through the same mill: run. Found.', 'q>m, m>i run'],
    ['term takes it as it is: running. Not in there!', 'q>t, t>i! running'],
    ['So text → match. Brand, status → term, on an unchanged field.', 'm:g'],
    ['Store both: once milled, once raw.', 'L0'],
  ], 'p.text(t -> t.analyzer("english").fields("raw", f -> f.keyword(k -> k)))'),
  sc(`a shoe: in 3 of 4 /d || b polish: in 1 of 4 /g
      x short text || y long text || z $score=0`, [
    ['Which hit comes first? Three questions.', '-x,y,z'],
    ['How rare is the word? “shoe” says little, “polish” a lot.', '^b, +z, b>z +++, a>z +'],
    ['How often does it occur? More is better, but less and less.', 'z=2.1'],
    ['How long is the text? A hit in a short one weighs more.', '+x,y, x>z ++, y>z +, z=3.4:g'],
    ['That is BM25.', 'L0'],
  ], 'idf * tf / (tf + 1.2 * (1 - 0.75 + 0.75 * length / average))'),
  sc(`q sheo /v || s shoe /g
      a red|running|shoes /h`, [
    ['A typing error: two letters swapped.', '-a'],
    ['How many changes to “shoe”? One. Close enough.', 'q>s ~1, s:g, L0'],
    ['AUTO: short words must be exact, longer ones may have errors.', '^q'],
    ['And a phrase: “running shoes” next to each other, in this order.', '+a, a1:g, a2:g, L1'],
    ['“shoes running” would not be a hit.', 'a1:b, a2:b'],
  ], 'm.match(t -> t.field("name").query(text).fuzziness("AUTO"))\nmatch_phrase: "running shoes"'),
  sc(`m must: shoe /g || s should: new /v || f filter: Acme /h || n must_not: sold out /b
      p $score=0 || h hits /g`, [
    ['The query you really write has four compartments.', ''],
    ['must: has to fit, and counts.', 'm>p, p=3.4'],
    ['should: may fit, then it moves up.', 's>p, p=4.1'],
    ['filter: has to fit, but gives no points. So it can be remembered.', 'f>h, ^f'],
    ['must_not: out.', 'n>h!'],
    ['Price and brand always go into filter.', 'f:g, L0'],
  ], '{"bool": {"must": […], "should": […], "filter": […], "must_not": […]}}'),
  sc(`a Java /v || c client /h || e Elasticsearch /g
      p Product[shoe 49.9] /v`, [
    ['The client speaks in builders.', '-p, L0'],
    ['Your lambdas become JSON.', 'a>c, c>e JSON'],
    ['The answer becomes a record.', 'e>c, c>>p'],
    ['Many documents: in one packet. And then LOOK whether there were errors!', 'L1!'],
    ['bulk does not throw if a single one fails.', '^c'],
  ], 'client.search(request, Product.class).hits().hits()\nif (bulkResponse.errors()) …'),
  sc(`a shoe Acme || b shoe Bolt || c shoe Acme || d boot Acme
      x $Acme=0 || y $Bolt=0`, [
    ['At the edge of the page: “Acme (3), Bolt (1)”.', ''],
    ['Put each hit into a compartment.', 'a>x, x=1, b>y, y=1'],
    ['And count.', 'c>x, x=2, d>x, x=3:g, y=1:g'],
    ['In the same request as the search itself.', 'L0'],
    ['With several shards the numbers are approximate.', '^x,y'],
  ], '.aggregations("brands", a -> a.terms(t -> t.field("brand").size(5)))'),
  sc(`a shard 1: 10 000 /b || b shard 2: 10 000 /b || c shard 3: 10 000 /b
      r result: 10 /g
      s search_after: 49.9 sku-77 /h`, [
    ['Page 1,000: ten hits.', '-a,b,c,s'],
    ['Each shard must deliver its best 10,000 …', '+a,b,c'],
    ['… to be sorted, and nearly all thrown away.', 'a>r!, b>r!, c>r!'],
    ['Above 10,000 it refuses.', 'r:b'],
    ['Better: “go on after this one”. Each shard: ten.', '+s, s>r, a=shard 1: 10:g, b=shard 2: 10:g, c=shard 3: 10:g, r:g, L0'],
  ], '"search_after": [49.9, "sku-77"]'),
  sc(`w new document /v || b buffer /h || s segment /d || q search /v`, [
    ['Save a document, search at once: nothing!', 'w>b, q>s!'],
    ['It is still in the buffer.', '^b'],
    ['Once a second the buffer becomes a searchable piece.', 'b>s refresh, s:g'],
    ['Now it is found.', 'q>s'],
    ['Must it be visible at once? Wait for the refresh.', 'L0'],
    ['The number of shards is fixed when you create the index. 10 to 50 GB each.', '^s'],
  ], 'index(i -> i.index("products").id(id).document(p).refresh(Refresh.WaitFor))'),
  sc(`a app /v || d database /g || e search /h
      o outbox /g || w worker /v`, [
    ['Save in both. Looks harmless.', '-o,w, a>d, a>e'],
    ['The second call fails …', 'a>e!, e:b'],
    ['… and both drift apart. Nobody notices. Swapping the lines does not help.', 'd:h'],
    ['So write the event into the SAME transaction.', '+o, d>o, d:g'],
    ['A worker carries it over, again and again until it works.', '+w, o>w, w>e, e:g'],
  ]),
  sc(`a app /v || p alias products /h || x products_v1 /g
      _ || _ || y products_v2 /d`, [
    ['The mill should work differently. Existing fields cannot be changed.', '-y, a>p, p~x'],
    ['The app only knows the alias. So build a new one beside it.', '+y'],
    ['Copy everything across.', 'x>y _reindex, y:g'],
    ['Move the sign, in one step.', 'p/x, p~y, x:d, L0'],
    ['The app has noticed nothing.', 'a>p, p>y'],
  ], 'POST _aliases {"actions": [{"remove": …}, {"add": …}]}'),
  qa('“Why not simply PostgreSQL?”', [['simple full text', 'PostgreSQL is enough', 'to_tsvector.'], ['typing errors, facets', 'Elasticsearch', 'Its strength.'], ['term finds nothing?', 'text was milled', 'Take match.'], ['must or filter?', 'points or not', 'Filter is faster.']], 'It is never the only truth: always rebuildable.'),
  qa('Search on one page.', [['search box', 'match + fuzziness', 'On text.'], ['brand, status', 'term in filter', 'On keyword.'], ['facets', 'terms aggregation', 'Along with it.'], ['next page', 'search_after', 'Not from.'], ['in step', 'outbox', 'Not two calls.']], 'Next: Cassandra and DynamoDB.'),
];

const cassandra = [
  sc(`c 12 000 messages per second /v || d one server /g`, [
    ['A billion messages a day.', ''],
    ['Everything on one server: every insert, every index.', 'c>d!, d:b'],
    ['And always only ONE question: the last 50 of a room.', '^d, L0'],
    ['One question, known beforehand, gigantic amount: this is what Cassandra is for.', 'd=many servers:g, c>d'],
  ], 'select … from messages where room = ? limit 50'),
  sc(`h room|sent_at|text /d
      a java|12:59|text 59 /v
      b java|12:58|text 58 /v
      c java|12:57|text 57 /v
      -
      m node 1 || n node 2 || o node 3`, [
    ['The key has two parts.', 'L0'],
    ['Part 1, room: on which machine? All of “java” together.', 'a0:h, b0:h, c0:h, c>n, n:h, L0'],
    ['Part 2, sent_at: in which order? Newest on top.', 'a1:g, b1:g, c1:g, L0'],
    ['The last three: go there, read from the top. Three rows read.', 'n>a, L1'],
    ['Not one too many.', 'a:g, b:g, c:g'],
  ], 'primary key ((room), sent_at) … order by (sent_at desc)\nselect … where room = ? limit 3'),
  sc(`q text = “hi”? /v
      a node 1 || b node 2 || c node 3
      n $rows read=0 || f $found=0`, [
    ['Search by text. That is not in the key.', '-n,f'],
    ['Where could it be? Nobody knows. So everywhere.', 'q>a!, q>b!, q>c!, a,b,c:b'],
    ['5,000 read for 100 hits.', '+n,f, n=5000:b, f=100'],
    ['Cassandra refuses: only with ALLOW FILTERING.', 'L0!'],
    ['This word is not a cure but a warning. Build a table for the question.', '^q'],
  ], '… where text = ? allow filtering'),
  sc(`a last messages of a room? || b rooms of a user? || c who mentioned me?
      x messages_by_room /g || y rooms_by_user /g || z mentions_by_user /g
      w new message /v`, [
    ['First write down the questions.', '-x,y,z,w'],
    ['Each question gets a table of its own.', 'a>>x, b>>y, c>>z'],
    ['The key of the table is what the question asks for.', '^x,y,z, L0'],
    ['A message is then written several times.', '+w, w>x, w>z'],
    ['Writing is cheap here. Reading must be quick.', 'w:g'],
  ], 'primary key ((user), sent_at, message_id)'),
  sc(`k hash(java) = 42 /h
      a 0–24 /v || b 25–49 /g || c 50–74 /v || d 75–99 /v
      n new node /g || m $moved=0 %`, [
    ['Which machine has the key? All numbers lie on a ring.', '-n,m'],
    ['42: belongs to the second one.', 'k>b, b:h'],
    ['The next two on the ring get copies.', 'b>c, b>d'],
    ['A fifth machine comes: it takes a piece from each.', '+n, +m, a>n, b>n, c>n, d>n, m=20 %:g'],
    ['With “hash % n” nearly everything would have to move.', 'm=80 %:b, L0!'],
  ], 'hash % 4  →  hash % 5   // 80 % land elsewhere'),
  sc(`k key = today /b
      a node 1 /d || b node 2 /d || c node 3 /d || d node 4 /d`, [
    ['“Reports go by day, so the key is the day.”', ''],
    ['100,000 requests today …', 'k>b!, k>b!'],
    ['… ALL to the same machine.', 'b=node 2: 100 %:b'],
    ['The other three are asleep. More machines do not help!', '^a,c,d'],
    ['A good key has many different values, evenly used.', 'L0'],
  ], 'key = today           1 node busy, 100 %'),
  sc(`k today#0 /v || l today#1 /v || m today#2 /v || o … #63 /v
      a node 1 || b node 2 || c node 3 || d node 4`, [
    ['Too much on one machine? Split the key.', '-k,l,m,o'],
    ['Attach a number from 0 to 63 by chance.', '+k,l,m,o'],
    ['Now it is spread.', 'k>a, l>b, m>c, o>d, a,b,c,d:g, L0'],
    ['The price: when reading ask all 64 and add up.', 'a>k, b>l, c>m, d>o'],
    ['If a room gets too large over time: the day into the key.', 'L1'],
  ], 'key = today + 0..63   4 nodes busy, the busiest 28 %\nprimary key ((room, day), sent_at)'),
  sc(`a insert ana Pune /v || t ana|– /g || b insert ana Delhi /h`, [
    ['INSERT does not look whether it is already there.', ''],
    ['Write.', 'a>t, t1=Pune'],
    ['Write again: simply overwritten. No error!', 'b>t, t1=Delhi, t:h'],
    ['That is why it is so fast: write without reading.', '^t'],
    ['Does the name have to be unique? Then ask explicitly. Four trips instead of one.', 'L0'],
  ], 'insert into users (name, …) values (?, …) if not exists'),
  sc(`a ✝ 12:59 /d || b ✝ 12:58 /d || c ✝ 12:57 /d || d … 40 ✝ /d || e 12:19 text /g
      n $rows read=0`, [
    ['Delete the newest 40 messages.', 'a=12:59 text:n, b=12:58 text:n, c=12:57 text:n, d=… 40 more:n'],
    ['Nothing is removed. A cross is WRITTEN.', 'a=✝ 12:59:b, b=✝ 12:58:b, c=✝ 12:57:b, d=… 40 ✝:b'],
    ['Because another copy might be offline and bring them back.', '^a,b,c,d'],
    ['Now “the newest one”: past 40 crosses.', 'n=41:b, ^e'],
    ['They disappear after ten days. So never use it as a queue!', 'a,b,c,d:d, e:g'],
  ]),
  sc(`w write /v || a copy 1 || b copy 2 || c copy 3 || r read /h
      n $level=ONE`, [
    ['For each request you say how many must answer.', ''],
    ['ONE: fast, but perhaps an old value.', 'w>a, a:g, r>c!, c:b'],
    ['QUORUM: two of three, for writing …', 'n=QUORUM:g, w>a, w>b, a,b:g, c:n'],
    ['… and for reading. One of them certainly has the new one.', 'r>b, r>c, ^b'],
    ['ALL: one machine down, nothing works any more.', 'n=ALL:b, c:b'],
  ], '.setConsistencyLevel(DefaultConsistencyLevel.LOCAL_QUORUM)'),
  sc(`s CqlSession: 1 × /g || p prepare: 1 × /v || b bind: each call /h
      a node 1 || c node 2 || d node 3`, [
    ['The session is expensive: one for the whole program.', '-p,b, ^s'],
    ['Prepare the question once at the start.', 's>>p'],
    ['Per call only fill in the values.', 'p>>b, L0'],
    ['The driver knows the key, so it goes straight to the right machine.', 'b>c, c:g'],
    ['Many rows come page by page, by themselves.', 'c>b'],
  ], 'session.execute(latest.bind(room, day, 50))'),
  sc(`h PK|SK /d
      a CUSTOMER#7|PROFILE /v
      b CUSTOMER#7|ORDER#2026-12-20#88 /g
      c CUSTOMER#7|ORDER#2026-12-22#91 /g
      d CUSTOMER#8|PROFILE /d`, [
    ['DynamoDB: the same idea, run by AWS. Everything in ONE table.', ''],
    ['PK: where. All of customer 7 together.', 'a0:h, b0:h, c0:h'],
    ['SK: sorted within. The beginning says what it is.', 'a1:h, b1:h, c1:h'],
    ['Only the orders: begins with ORDER#.', 'b:g, c:g, a:d, L0'],
    ['Without this condition: profile AND orders, in one question.', 'a:g, C1, L0'],
  ], ['PK = CUSTOMER#7 and begins_with(SK, "ORDER#")', 'PK = CUSTOMER#7']),
  sc(`c chat /v
      p PostgreSQL /g || k Cassandra /h || r Redis /v || e Elasticsearch /h
      a accounts || m messages || o online? || s search`, [
    ['In the end the chat has several stores.', '-a,m,o,s'],
    ['Money and accounts.', 'c>p, p>>a'], ['Masses of messages.', 'c>k, k>>m'], ['Who is there at the moment?', 'c>r, r>>o'], ['Full text.', 'c>e, e>>s'],
    ['For each thing exactly ONE is the truth. The others are copies.', 'p,k:g, r,e:d'],
    ['And behind an interface, so that Java does not notice.', 'L0'],
  ], 'interface MessageHistory { List<Message> latest(Room room, int n); }'),
  sc(`q question /v || p partition /h || c order /g || s size /v
      a last 50 of a room || b (room day) || d sent_at desc || e 50 MB ✓ /g`, [
    ['“Design the table for a chat.” Go on aloud:', '-a,b,d,e'],
    ['What is asked?', 'q>>a'], ['Where does it lie?', 'p>>b'], ['How is it sorted?', 'c>>d'],
    ['How big does it get? 50,000 a day × 1 KB. Below 100 MB: good.', 's>>e'],
    ['Done.', 'L0'],
  ], 'primary key ((room, day), sent_at, id) with clustering order by (sent_at desc)'),
  qa('The key decides everything.', [['question without the key', 'a table of its own', 'Or a search engine.'], ['partition too large', 'period in the key', '(room, day).'], ['partition too busy', 'number attached', 'Spread it.'], ['must be unique', 'if not exists', 'Costs more.'], ['old data', 'expiry (TTL)', 'Not deleting one by one.']], 'End of the module.'),
];

export default {
  'nosql-landscape': lesson([Qn, 'Key-value', 'Document', 'Wide column', 'Graph', 'Shape and question', 'Replication', 'Stale reads', 'CAP', 'Clocks', 'Embed or refer', 'One more database?', I, R], landscape),
  'redis-java': lesson([Qn, 'One thread', 'Data types', 'Sorted set', 'TTL', 'Cache-aside', 'Three accidents', 'A lock', 'Its limits', 'Atomic steps', 'Three clients', 'Loss and eviction', 'Streams, Pub/Sub', I, R], redis),
  'mongodb-java': lesson([Qn, 'BSON', 'Queries', 'Update operators', 'Records', 'Pipeline', '$lookup', 'Indexes', 'Growing arrays', 'Version', 'Replica set', 'Spring Data', I, R], mongo),
  'elasticsearch-java': lesson([Qn, 'Inverted index', 'Analyzer', 'Same on both sides', 'BM25', 'Phrase, fuzzy', 'bool query', 'Java client', 'Aggregations', 'Page 1,000', 'Shards, refresh', 'In step', 'Alias', I, R], elastic),
  'cassandra-dynamodb': lesson([Qn, 'Two keys', 'Wrong question', 'Query first', 'The ring', 'Hot partition', 'Splitting', 'Upsert', 'Tombstones', 'Consistency level', 'The Java driver', 'DynamoDB', 'Polyglot', I, R], cassandra),
};
