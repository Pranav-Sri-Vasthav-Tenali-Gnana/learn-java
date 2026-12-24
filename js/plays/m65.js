import { sc, qa, lesson } from './sc.js';
import second from './m65b.js';
const M = 'The method';

const core = [
  sc(`q What is a record? /v || a1 X is … /g || a2 because … /g || a3 for example … /g
      t $seconds=0 || x two minutes about everything /b`, [
    ['A question comes. 30 seconds.', '-a1,a2,a3,x, ^q'],
    ['First what it IS. One sentence.', '+a1, q>a1, t=5'],
    ['Then why.', '+a2, a1>a2, t=15'],
    ['Then an example. Stop.', '+a3, a2>a3, t=30:g'],
    ['Tell everything you know? Then they stop listening.', '+x, t=120:b'],
    ['Short and certain. They ask on if they want more.', '-x, t=30:g, ^a1,a2,a3, L0'],
  ], '“What is X?”  →  X is …  because …  for example …'),
  sc(`j Order.java /v || c javac /h || b Order.class /g
      w JVM on Windows /v || l JVM on Linux /v || m JVM on a Mac /v
      k JDK = tools + libraries + JVM /h`, [
    ['You write this.', '-w,l,m,k,b, ^j'],
    ['Compiled ONCE.', 'j>c, c>>b, L0'],
    ['Here it runs.', '+w, b>w'],
    ['And here, the same file.', '+l, +m, b>l, b>m'],
    ['So the bytecode is the same everywhere, the JVM is not.', '^b'],
    ['javac is in the JDK. The JVM alone only runs things.', '+k, k>c'],
  ], '.java —javac→ .class —JVM→ machine code'),
  sc(`c0 cache|…|126|127
      a $a=127 || b $b=127 || r a == b: true /g || o1 new Integer 128 /h || o2 another 128 /h`, [
    ['Small numbers lie ready.', '-o1,o2,r, ^c0'],
    ['127: a gets the ready one.', 'a>c0, c03:g'],
    ['b too. The same object.', 'b>c0, +r, L0'],
    ['128 is not there. So a new one is made.', '-r, a=128:h, +o1, a>o1, c03:n'],
    ['And for b another new one.', 'b=128:h, +o2, b>o2'],
    ['== compares objects: false. Always use equals.', '+r, r=a == b: false:b, L1!'],
  ], 'Integer a = 127, b = 127;   a == b → true\nInteger a = 128, b = 128;   a == b → false'),
  sc(`v %Payment p;calls=pay() /v || u UpiPayment.pay() /g || c CardPayment.pay() /g
      e encapsulation: private /h || a abstraction: only what is needed /h || i inheritance: extends /h || p polymorphism /h`, [
    ['The variable only says: some payment.', '-e,a,i,p, ^v'],
    ['There is a UPI object in it. So this one runs.', 'v>u, L0'],
    ['A card in it: that one.', 'v>c'],
    ['The OBJECT decides, while running. That is number four.', '+p, p:g'],
    ['The other three: hide, simplify, take over.', '+e, +a, +i'],
    ['Say each of them with an example, not as a list.', '^e,a,i,p'],
  ], 'Payment p = new UpiPayment();   p.pay();'),
  sc(`k abstract class: fields; constructor /v || i interface: an ability; as many as you like /h
      a A: hi() /h || b B: hi() /h
      c class C: which hi()? /b`, [
    ['One parent only. But it can hold state.', '-a,b,c, ^k'],
    ['Many of these. Without state.', '^i'],
    ['Now two bring the same method along.', '+a, +b, +c, a>c, b>c'],
    ['Which one? The compiler refuses to guess.', 'a>c!, b>c!'],
    ['C has to say it itself.', 'c=class C: A.super.hi():g, L0'],
    ['Then it is clear.', 'c>a'],
  ], 'class C implements A, B { public void hi() { A.super.hi(); } }'),
  sc(`s %Order class;count=0 /h || o1 %order 1;id=1 /v || o2 %order 2;id=2 /v
      l list from outside /b || y %immutable Order;items=own copy /g`, [
    ['static: exists once, at the class.', '-l,y,o1,o2, ^s'],
    ['Two objects. One counter for both.', '+o1, +o2, s.count=2'],
    ['Each has its own id.', '^o1,o2'],
    ['Now one that never changes. final alone is not enough.', '-o1,o2, +y, +l, y.items=your list:b, l>y'],
    ['Somebody changes the list outside: yours changes too!', 'l>y!, l=list: one more:b'],
    ['So copy it on the way in.', 'y.items=own copy:g, L0'],
  ], 'Order { items = List.copyOf(items); }   // compact constructor'),
  sc(`a %a;name=Ana;hash=7 /v || b %b;name=Ana;hash=3 /v
      k0 0|1|2|3|4|5|6|7
      r contains(b)? false /b`, [
    ['Two equal ones, says equals.', '-r, ^a,b'],
    ['But hashCode was forgotten.', 'a.hash=7:h, b.hash=3:b'],
    ['a goes into bucket 7.', 'a>k0, k07:g'],
    ['Looking for b: bucket 3.', 'b>k0, k03:b'],
    ['Empty. Not found, though it is equal.', '+r'],
    ['Equal means: the same hash code. Always both.', 'b.hash=7:g, b>k0, k03:n, r=contains(b)? true:g, L0'],
  ], 'a.equals(b)  ⇒  a.hashCode() == b.hashCode()'),
  sc(`a $a=→ x || b $b=→ x || p pool: "x" /g
      c $c=→ x || n new String: "x" /h || r ? /v`, [
    ['The text is in the pool, once.', '-c,n,r, a>p'],
    ['The same text again: the same object.', 'b>p, +r, r=a == b: true:g, L0'],
    ['new makes another one.', '+c, +n, c>n'],
    ['Same letters, another object.', 'c~a, r=a == c: false:b, L1'],
    ['So compare the letters.', 'r=a.equals(c): true:g'],
    ['Sharing is only safe because nobody can change a String.', '^p'],
  ], 'String a = "x", b = "x";   a == b → true\nString c = new String("x");   a == c → false'),
  sc(`s stack: main() /v || r static field /v
      a order /g || b item /g || c old order /g || d old item /g
      g garbage collector /h`, [
    ['On the stack stand variables. The objects lie in the heap.', '-g, s~a, a~b'],
    ['These too can be reached.', 'r~c, c~d'],
    ['The field lets go.', 'r/c, r=static field: null:d'],
    ['The collector starts at the roots and walks.', '+g, g>s, s>a, a>b'],
    ['Whoever it did not reach …', 'c,d:b, L0'],
    ['… is gone. Even though they still hold each other.', '-c,d'],
  ], 'reachable from a GC root = alive'),
  sc(`c controller /v || s service /v || r repository /v || x SQLException /b || o OrderException: load 42 /h
      p pool of connections /g || y without cause: nobody knows why /b`, [
    ['Three on top of each other.', '-x,o,y, c>s, s>r'],
    ['Down there something goes wrong.', '+x, r>x!'],
    ['The service catches it and says what it was doing.', '+o, x>o, L0'],
    ['The first one is put INSIDE.', 'x>o, ^o'],
    ['Forget it? Then the trace ends here.', '+y, x:d'],
    ['The connection goes back in any case: try-with-resources.', '-y, x:b, r>p'],
  ], 'catch (SQLException e) { throw new OrderException("load " + id, e); }'),
  sc(`k key “ana” /v || h $hash=1 507 || i $index=–
      b0 0|1|2|3|4|5|6|7
      n key “ben” /v || t equals decides /g`, [
    ['How does a HashMap find something? First the hash.', '-n,t, k>h'],
    ['Mix it, cut it down to the number of buckets.', 'h>i, i=3, L0'],
    ['Straight there.', 'i>b0, b03:g'],
    ['Another key, the same bucket.', '+n, n>b0, b03:h'],
    ['Then equals looks which one it is.', '+t, t>b0'],
    ['More than three quarters full: twice as many buckets.', '^b0'],
  ], 'index = (n - 1) & (h ^ (h >>> 16))'),
  sc(`a0 open 20|closed 9|open 12
      f filter /h || m map /h || r reduce /h
      b0 20|·|12 || s $sum=0`, [
    ['Three orders.', '-f,m,r,b0,s, ^a0'],
    ['Only a plan at first. Nothing runs yet.', '+f, +m, a0>f, f>m'],
    ['The end sets it going.', '+r, m>r, L0'],
    ['The first one goes all the way through.', '+b0, b01:d, b02:d, a00:g, b00:g, +s, s=20'],
    ['The second one stops at the filter.', 'a01:b'],
    ['The third one.', 'a02:g, b02:g, s=32:g'],
  ], 'orders.stream().filter(Order::open).map(Order::total).reduce(ZERO, BigDecimal::add)'),
  sc(`s sealed Shape /v || c record Circle(r) /g || q record Square(s) /g || w switch /h || a result /g || t record Triangle /b`, [
    ['A closed family.', '-w,a,t, s~c, s~q'],
    ['switch looks which one it is, and takes it apart.', '+w, c>w, L0'],
    ['r is there at once.', 'w>>a'],
    ['The other one.', 'q>w, w>a'],
    ['No default! The compiler knows all of them.', '^w'],
    ['A new one? Then it shows you every place that is missing it.', '+t, s~t, t>w!'],
  ], 'switch (shape) { case Circle(var r) -> …; case Square(var s) -> …; }'),
  sc(`m0 orders|customers|stock || o one program /g
      a orders /v || b customers /v || c stock /v || n network: may fail /b
      q something you do not know /h || k what I know nearby /g || f how I would find out /g`, [
    ['Start like this: one program, clean parts.', '-a,b,c,n,q,k,f, ^m0,o'],
    ['Many teams, other loads? Then divide.', '+a, +b, +c, m0>a, m0>b, m0>c'],
    ['Now there is a network in between.', '+n, a>b!'],
    ['And if you do not know an answer?', '-a,b,c,n, +q'],
    ['Say what you know nearby.', '+k, q>k'],
    ['And how you would find out. That counts too.', '+f, k>f, L0'],
  ], 'unknown → what I know nearby → how I would find out'),
  sc(`d0 12|13|25|60|72|93
      g ✓ knows /g || w ~ hesitates /h || x ✗ no idea /b || l the lesson /v || r in two days again /v`, [
    ['150 questions. Not all every day.', '-g,w,x,l,r, ^d0'],
    ['Answer aloud, then look.', 'd00:g, d01:g, +g'],
    ['Hesitated.', 'd02:h, d03:h, +w'],
    ['Did not know.', 'd04:b, +x'],
    ['Back to the lesson that explains it.', '+l, x>l'],
    ['Only repeat the yellow and red ones.', '+r, l>r, w>r, ^d02,d03,d04, L0'],
  ], '✓ knows   ~ hesitates   ✗ back to the lesson'),
];

const coll = [
  sc(`q A or B? /v || l “A is faster” /b || m built like this /g || c therefore costs this /h || w so I take it when … /g`, [
    ['Nearly every question here: what is the difference?', '-l,m,c,w, ^q'],
    ['A weak answer.', '+l, q>l!'],
    ['A strong one begins with how it is BUILT.', '-l, +m, q>m'],
    ['The costs follow from that. No need to learn them.', '+c, m>c'],
    ['And in the end you choose.', '+w, c>w, L0'],
  ], 'A is built as … → therefore … costs … → I take it when …'),
  sc(`a0 A|B|C|D|
      n1 A /v || n2 B /v || n3 C /v || n4 D /v
      x X /h || i $index 2=?`, [
    ['ArrayList: next to each other. LinkedList: linked.', '-x, n1~n2, n2~n3, n3~n4'],
    ['Index 2? Straight there.', 'i>a0, a02:g'],
    ['Here: hop. Hop.', 'n1>n2, n2>n3, n3:h'],
    ['Put something in the middle? Everybody moves up.', '+x, a02=X:h, a03=C, a04=D'],
    ['Linked: only two hooks. But finding the place was walking too.', 'x>n3, n1>n2'],
    ['So nearly always the array. To remove: like this.', '^a0, L0'],
  ], 'list.removeIf(x -> x < 0);'),
  sc(`a "Aa" /v || b "BB" /v || h $hash=2 112
      k0 …|bucket|…
      e1 Aa /g || e2 BB /g || t tree: from 8 on /h`, [
    ['Two quite different texts.', '-e1,e2,t, ^a,b'],
    ['The same hash!', 'a>h, b>h'],
    ['So the same bucket.', 'h>k0, k01:h'],
    ['They hang one behind the other.', '+e1, +e2, k0~e1, e1~e2'],
    ['equals finds the right one.', 'b>e1!, b>e2, e2:g, L0'],
    ['Very many in one bucket? Then it becomes a tree.', '+t, e2>t'],
  ], 'hash("Aa") == hash("BB")   → same bucket, equals separates them'),
  sc(`i0 7|3|9|1
      h HashSet /v || l LinkedHashSet /v || t TreeSet /v
      h0 1|3|7|9 || l0 7|3|9|1 || t0 1|3|7|9
      r headSet(7) /h`, [
    ['Four numbers, in this order.', '-h0,l0,t0,r, ^i0'],
    ['HashSet promises NO order. That it looks sorted is chance.', '+h0, i0>h, h>h0, h00:h, h01:h, h02:h, h03:h'],
    ['Keeps the order of arrival.', '+l0, i0>l, l>l0'],
    ['Always sorted.', '+t0, i0>t, t>t0'],
    ['Only this one can answer: all below 7.', '+r, r>t0, t00:g, t01:g'],
    ['Three needs, three sets.', '^h,l,t, L0'],
  ], 'no order → Hash   insertion → LinkedHash   sorted, ranges → Tree'),
  sc(`a0 A|B|C || m $modCount=3 || e $expected=3 || i iterator /v || x ConcurrentModificationException /b || g iterator.remove() /g`, [
    ['The iterator remembers how often the list was changed.', '-x,g, i>e'],
    ['A.', 'i>a0, a00:g'],
    ['In the loop somebody removes B.', 'a01=C:h, a02=·:d, m=4:b'],
    ['Next step: compare. 4 is not 3.', 'i>m, e:b'],
    ['Stop at once, instead of going on wrongly. One thread is enough!', '+x, i>x!, L0'],
    ['Let the iterator do it, then it knows.', '-x, +g, e=4:g, m:g'],
  ], 'expectedModCount != modCount → ConcurrentModificationException'),
  sc(`m main /v || r run(): main does it itself /b || s start(): a new thread /g || w worker /g
      n NEW /d || a RUNNABLE /g || b BLOCKED; WAITING /h || t TERMINATED /d`, [
    ['The favourite trap.', '-r,s,w,n,a,b,t, ^m'],
    ['run: an ordinary call. Nobody new.', '+r, m>r, L0!'],
    ['start: now there are two.', '+s, m>s, +w, s>w, L1'],
    ['Its life.', '+n, +a, n>a'],
    ['Waits for a lock or a signal, and comes back.', '+b, a>b, b>a'],
    ['The end. It cannot be started a second time.', '+t, a>t'],
  ], 'new Thread(task).run()     // no new thread!\nnew Thread(task).start()'),
  sc(`t1 thread 1: a() /v || t2 thread 2: a() /v || t3 thread 3: b() static /v
      o <key> lock: this /g || c <key> lock: X.class /h`, [
    ['Every object has a lock. The class too.', '^o,c'],
    ['a() wants the one of the object.', 't1>o, t1:g'],
    ['The second one wants the same: wait.', 't2>o!, t2:b'],
    ['static: this one wants the lock of the CLASS.', 't3>c, t3:g, L0'],
    ['Another lock. So both run at the same time!', '^t1,t3'],
    ['The first is done. Now the second.', 't1:d, t2>o, t2:g'],
  ], 'synchronized void a() → this      static synchronized void b() → X.class'),
  sc(`s sleep /h || w wait /g || k <key> lock /v || p producer /v
      q0 ·|·|· || x sleeps WITH the lock: nobody gets in /b`, [
    ['The queue is empty. Wait for something.', '-x, ^q0'],
    ['With sleep: keeps the lock in its hand.', 's>k, s:b'],
    ['The producer does not get in.', 'p>k!, +x'],
    ['With wait: gives it back.', '-x, s:d, w>k, w:d'],
    ['Now it can put something in, and calls.', 'p>k, p>q0, q00=1:g, p>w notify'],
    ['Awake: check AGAIN. Hence while, not if.', 'w:g, w>q0, L0'],
  ], 'synchronized (q) { while (q.isEmpty()) q.wait(); … }'),
  sc(`a thread 1 /v || c $count=5 || b thread 2 /v
      v volatile: everybody sees it at once /h || x one is missing /b || g AtomicInteger: in one step /g`, [
    ['count++ looks like one step. It is three.', '-v,x,g, ^c'],
    ['Read.', 'c>a 5'],
    ['The other one reads too.', 'c>b 5'],
    ['Both write 6.', 'a>c 6, b>c 6, c=6:b, +x, L0'],
    ['volatile? Both see the 5 for certain. It does not help.', '-x, +v'],
    ['Read, add, write as ONE step.', '-v, +g, g>c, c=7:g'],
  ], 'T1 reads 5 · T2 reads 5 · T1 writes 6 · T2 writes 6   → one is missing'),
  sc(`n tasks /v || w0 4 workers /g || q queue: 0 of 100~260 /h || e 4 extra workers /h || r CallerRunsPolicy /b`, [
    ['The first four: each a worker.', '-q,e,r, n>w0'],
    ['The fifth? Into the queue. NOT a new worker!', '+q, n>q'],
    ['It fills up.', 'q=queue: 100 of 100:b'],
    ['Only NOW are more workers made.', '+e, n>e'],
    ['8 busy, 100 waiting. One more?', 'n>q!'],
    ['The caller does it itself. That slows it down by itself.', '+r, n>r, L0'],
  ], 'new ThreadPoolExecutor(4, 8, 60, SECONDS, new ArrayBlockingQueue<>(100), new CallerRunsPolicy())'),
  sc(`a thread 1 /v || b thread 2 /v
      m0 0|1|2|3 || l list of k /g
      x get; null; put: two lists /b || d latch: 3 → 0 /h`, [
    ['Both want the list for k. There is none yet.', '-l,x,d, a>m0, b>m0'],
    ['Ask first, then put in? Both do it.', '+x, m02:b'],
    ['One of the lists is lost.', '^x'],
    ['Ask the map to do both in one go.', '-x, a>m0, m02:h, L0'],
    ['The second one finds it there. Only this bucket was locked.', '+l, m02:g, b>l, a>l'],
    ['And to wait until three are finished: a latch.', '+d'],
  ], 'map.computeIfAbsent(k, x -> new ArrayList<>())   // one atomic step'),
  sc(`t1 1 to 2 /v || t2 2 to 1 /v
      a <key> account 1 /g || b <key> account 2 /g
      x each waits for the other. For ever /b || o always the smaller number first /g`, [
    ['Two transfers, in opposite directions.', '-x,o, ^t1,t2'],
    ['One takes account 1.', 't1>a, a:h'],
    ['The other one account 2.', 't2>b, b:h'],
    ['Now each wants the second.', 't1>b!, t2>a!, +x'],
    ['Agree on an order.', '-x, a:g, b:g, +o, L0'],
    ['Both begin with 1. One waits, the other finishes.', 't1>a, t2>a!, t1>b'],
  ], 'Account first = a.id() < b.id() ? a : b;'),
  sc(`s many threads count /v || a AtomicLong: one cell /b || l LongAdder: many cells /g
      l0 12|9|14|11 || r $sum=–
      c choice + reason + why not the other /h`, [
    ['A counter for page views. Which one?', '-l,l0,r,c, ^s'],
    ['Everybody fights for this one cell.', 's>a!, s>a!'],
    ['Here each has its own.', '+l, +l0, s>l, l>l0, a:d'],
    ['Reading adds them up.', '+r, l0>r, r=46:g'],
    ['Answer like this: what, why, and why not the obvious one.', '+c, L0'],
    ['Something is missing? Ask: how many threads? Must anything be exact?', '^c'],
  ], 'choice + reason + why not the other one'),
  qa('Ten you must not get wrong.', [['HashMap', 'mix; index; equals', 'Tree from 8.'], ['equal objects', 'equal hash codes', 'Never only one.'], ['fail-fast', 'modCount', 'One thread is enough.'], ['wait', 'gives the lock back', 'In while.'], ['volatile', 'see; not count', 'No ++.'], ['deadlock', 'fixed order', 'By number.']], 'Mechanism → cost → choice.'),
];

const jvm = [
  sc(`o memory rises /h || h perhaps a cache? /v || t tool: histogram /v || c confirmed /g || f fix /g || x “I would increase -Xmx” /b`, [
    ['The question is a situation.', '-h,t,c,f,x, ^o'],
    ['A quick remedy? They wait for something else.', '+x, o>x!'],
    ['First a guess that can be checked.', '-x, +h, o>h'],
    ['Then the tool that checks it.', '+t, h>t'],
    ['Right or wrong? If wrong: next guess.', '+c, t>c, t>h'],
    ['Only then repair.', '+f, c>f, L0'],
  ], 'observe → hypothesis → tool → confirm → fix'),
  sc(`h heap 2 000 MB~420 /g
      m metaspace 150~110 /h || c code 100~80 /h || s 300 stacks: 300~130 /v || d direct 200~110 /v || g GC 150~90 /d
      l container: 2 500 MB~480 /b`, [
    ['-Xmx2g. So the process needs 2 GB?', '-m,c,s,d,g,l, ^h'],
    ['Classes. Compiled code.', '+m, +c'],
    ['Each thread has a stack.', '+s'],
    ['Buffers outside. The collector itself.', '+d, +g'],
    ['2,900 altogether. The container allows 2,500.', '+l'],
    ['Killed, without any Java exception.', 'h:b, l>h!, L0'],
  ], 'RSS = heap + metaspace + code cache + threads × stack + direct + GC'),
  sc(`r root /v || a a /g || b b /g || c c /g
      d d /g || e e /g || n reference counting: both have 1. Never gone /b`, [
    ['a holds b, b and c hold each other.', '-n, r~a, a~b, b~c'],
    ['d and e hold each other too. But nobody holds them.', 'd~e'],
    ['If one only counted: each has one. They would stay for ever.', '+n, ^d,e'],
    ['Java walks from the root instead.', '-n, r>a, a>b, b>c'],
    ['Not reached.', 'd,e:b, L0'],
    ['Gone.', '-d,e'],
  ], 'root → a → b ↔ c      d ↔ e  (cycle without root = garbage)'),
  sc(`s Serial: small~100 /d || p Parallel: pauses long; most work done~230 /h || g G1: default; about 200 ms~170 /g || z ZGC: under 1 ms~150 /v
      b batch at night /v || w web service /v || t trading; huge heap /v`, [
    ['Four collectors.', '-b,w,t, ^s,p,g,z'],
    ['At night nobody waits. The work must get done.', '+b, b>p, p:g'],
    ['The usual case: leave the default.', '+w, w>g'],
    ['Nobody may wait, the heap is huge.', '+t, t>z, z:g'],
    ['That costs a bit of computing time.', '^z'],
    ['Switch the log on. It costs nearly nothing.', '^g, L0'],
  ], '-XX:+UseZGC      -XX:+UseParallelGC      -Xlog:gc*:file=gc.log'),
  sc(`s static CACHE~150 /v || u users log in /v
      c 1 000 sessions~120 /h
      g garbage collector /d || l Caffeine: at most 1 000; 30 min /g`, [
    ['A map for sessions. static.', '-g,l, s~c'],
    ['In they go. Nobody takes any out.', 'u>s, c=5 000 sessions:h, c*200'],
    ['And on.', 'u>s, c=40 000 sessions:b, c*400'],
    ['The collector? It may not. They can all be reached.', '+g, g>c!, L0!'],
    ['A leak in Java: somebody forgot to let go.', '^s'],
    ['A limit and a time.', '+l, l>s, c=1 000 sessions:g, c*120, g:g'],
  ], 'static final Map<String, Session> CACHE = new HashMap<>();   // nobody removes'),
  sc(`l load /v || v verify /v || p prepare: 0; null /v || r resolve /v || i initialise: static {} /g
      a application /h || t platform /h || b bootstrap: java.lang /h || x your own java.lang.String /b`, [
    ['Read the bytes. Is that proper bytecode?', '-a,t,b,x, l>v'],
    ['Room for static fields, still empty.', 'v>p'],
    ['Names become real references.', 'p>r'],
    ['Only NOW do your static blocks run. Once.', 'r>i, L0'],
    ['Who loads? Always ask the parent first.', '+a, +t, +b, a>t, t>b'],
    ['So nobody can slip in a false String.', '+x, x>a, b>a!'],
  ], 'load → verify → prepare → resolve → initialise'),
  sc(`m method~300 /v
      i interpreter~120 /h
      c C1: quick; counts~230 /v
      d C2: excellent~420 /g
      x assumption wrong: back /b`, [
    ['At first it is read line by line.', '-c,d,x, ^i'],
    ['Called often?', 'm=method: 200 calls:h, +c, i>c'],
    ['Compiled quickly. It counts and watches.', '^c'],
    ['Really hot: now properly.', 'm=method: 5 000 calls:g, +d, c>d, L0'],
    ['Small methods are put straight in. Objects sometimes not even made.', '^d'],
    ['An assumption no longer holds? Back, and again.', '+x, d>x, x>i'],
  ], 'interpreter → C1 (tier 3, counters) → C2 (tier 4)'),
  sc(`c container: 1 000 MB~450 /v
      a default: 250 MB~112 /h
      b 70 percent: 700 MB~315 /g
      r the rest: stacks; metaspace …~135 /d
      j jcmd /g || f VM.flags /v || h GC.heap_info /v || t Thread.print /v`, [
    ['A container with 1 GB.', '-a,b,r,j,f,h,t, ^c'],
    ['Say nothing: Java takes a quarter.', '+a'],
    ['Better: 70 percent. It grows along with the container.', '-a, +b'],
    ['Leave the rest. It is needed.', '+r'],
    ['And how do you see what really applies?', '+j'],
    ['One tool, many questions.', '+f, +h, +t, j>f, j>h, j>t, L0'],
  ], 'jcmd <pid> VM.flags      jcmd <pid> GC.heap_info      jcmd <pid> Thread.print'),
  sc(`g0 300|420|610|900 || w after each GC: the lower edge climbs /h
      h1 histogram 10:00: Session 5 000 /v || h2 histogram 10:30: Session 90 000 /b
      d heap dump; MAT /v || k CACHE holds 80 % /b`, [
    ['What remains after each collection?', '-w,h1,h2,d,k, ^g0'],
    ['It climbs. So it is a leak in the heap.', '+w, g00:g, g01:h, g02:h, g03:b'],
    ['Look at what is growing. Once.', '+h1'],
    ['And again half an hour later.', '+h2, h1>h2, L0'],
    ['Then WHO holds it? A dump.', '+d, h2>d'],
    ['The dominator tree points to it.', '+k, d>k'],
  ], 'jcmd <pid> GC.class_histogram | head      jcmd <pid> GC.heap_dump /tmp/h.hprof'),
  sc(`t top -H: thread 4711 /b || h hex: 0x1267 /v || d thread dump: nid=0x1267 /v
      g GC thread: heap is full /h || a worker: Pattern.match /b || j JFR: 60 s /g`, [
    ['100 percent. WHICH thread?', '-h,d,g,a,j, ^t'],
    ['The dump writes the number in hexadecimal.', '+h, t>h'],
    ['There it is.', '+d, h>d'],
    ['It is the collector? Then it is really a memory problem.', '+g, d>g'],
    ['It is yours? Three dumps, 10 seconds apart: always the same place.', '-g, +a, d>a, d>a, d>a'],
    ['Or record a minute.', '+j, L0'],
  ], 'jcmd <pid> JFR.start duration=60s filename=/tmp/cpu.jfr'),
  sc(`e OutOfMemoryError: … /b
      a Java heap space /h || b Metaspace /h || c native thread /h || d GC overhead limit /h
      a1 leak; or one huge result /v || b1 class loaders; proxies /v || c1 threads without limit /v || d1 98 % GC; nothing freed /v
      f dump by itself /g`, [
    ['Do not stop reading here!', '-a,b,c,d,a1,b1,c1,d1,f, ^e'],
    ['What stands behind it?', '+a, +b, +c, +d'],
    ['The usual one.', 'a>>a1, b>>b1'],
    ['This one has nothing to do with the heap at all.', 'c>>c1'],
    ['Nearly full, for a long time.', 'd>>d1'],
    ['Switch this on BEFORE it happens.', '+f, L0'],
  ], '-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps'),
  sc(`n new version /v || w classes; connections; cache; JIT: all cold /h || r readiness: after 200 warm-up calls /g || l traffic: 1 % … 100 % /g
      p Pause Full 1 843 ms /b || o the one slow request /b`, [
    ['Slow only after a deployment.', '-w,r,l,p,o, ^n'],
    ['Everything is still cold.', '+w, n>w'],
    ['Say “ready” only when it is warm.', '+r, w>r'],
    ['And turn it up gradually.', '+l, r>l'],
    ['Something else: single requests hang for two seconds.', '+o'],
    ['Same time in the GC log: that was it.', '+p, p>o!, L0'],
  ], '[12.345s][info][gc] GC(87) Pause Full (G1 Compaction Pause) 3980M->3702M(4096M) 1843.221ms'),
  sc(`a “System.gc() frees memory” /b || b “set to null; then it is gone” /b || c “more heap is always better” /b
      a1 a request; often a full pause /g || b1 local variables: not necessary /g || c1 only delays a leak /g`, [
    ['Sentences one often hears.', '-a1,b1,c1, ^a,b,c'],
    ['It is a request. And it can hurt.', 'a>>a1, L0'],
    ['The method ends anyway.', 'b>>b1'],
    ['A leak fills a large heap too. Only later.', 'c>>c1'],
    ['They ask “is it true that …?” Then this is your chance.', '^a1,b1,c1'],
  ], '-XX:+DisableExplicitGC   // ignores calls from libraries'),
  qa('Symptom, then tool.', [['heap after GC rises', 'two histograms; dump', 'Who holds it?'], ['process grows', 'native_memory', 'Heap is flat.'], ['CPU 100 %', 'three dumps', 'Which thread?'], ['hangs; no CPU', 'thread dump', 'Deadlock; pool empty.'], ['slow at first', 'warm-up', 'Readiness later.']], 'jcmd can do nearly all of it.'),
];

export default {
  'interview-core-java': lesson([M, 'Platform', 'Types', 'OOP', 'Interfaces', 'static, final', 'Object', 'Strings', 'Memory', 'Exceptions', 'Collections', 'Java 8', 'Newer Java', 'Architecture', 'Drill'], core),
  'interview-collections-concurrency': lesson([M, 'Lists', 'HashMap', 'Sets, sorted', 'Iterators', 'Threads', 'synchronized', 'sleep, wait', 'Visibility', 'Executors', 'Helpers', 'Problems', 'Scenarios', 'Drill'], coll),
  'interview-jvm': lesson([M, 'Areas', 'GC basics', 'Collectors', 'References', 'Class loading', 'JIT', 'Settings', 'Memory rises', 'CPU spike', 'OutOfMemoryError', 'Slow after deploy', 'Wrong beliefs', 'Rules'], jvm),
  ...second,
};
