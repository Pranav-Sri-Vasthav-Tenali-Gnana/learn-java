// Hand-made scenes for project P5. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // Success
  sc(`t1 team 1 /v || t2 team 2 /v || t3 team 3 /v || t4 team 4 /v
      a one application /g
      s search pages /v || y pay /h
      c0 con 1|con 2|con 3|con 4|con 5
      r release: every second Thursday /b`, [
    ['The shop runs. 40,000 orders a day.', '-r,s,y,c0, t1>a, t2>a, t3>a, t4>a'],
    ['A release needs everybody’s yes. So: every second Thursday.', '+r, ^r,t1,t2,t3,t4'],
    ['Then a sale. The search pages want connections.', '+s, +y, +c0, s>c0, c00:b, c01:b, c02:b'],
    ['And take all of them.', 's>c0, c03:b, c04:b'],
    ['Somebody wants to pay. That has nothing to do with search!', 'y>c0!, y:b'],
    ['Four teams, one boat. That is the reason, not the number of lines.', '^t1,t2,t3,t4,a'],
  ]),
  // Good reasons (task)
  sc(`t1 release payments every day /v || t2 search down: paying must still work /v
      t3 our code is a mess /v || t4 auditors should see only payments /v || t5 HTTP is faster than a method call /v
      s a service: its own process /g || n a network in between /h`, [
    ['The teams tell you why they want a service.', '-s,n, ^t1,t2,t3'],
    ['And two more.', '^t4,t5'],
    ['What do you really get? A process of your own.', '+s, ^s'],
    ['And a network. Whether you like it or not.', '+n, s>n'],
    ['Hold each argument against it.', 't1>s, t2>s, t3>s, t4>s, t5>n'],
    ['Which ones are convincing? Your turn.', '^t1,t2,t3,t4,t5'],
  ]),
  // The price
  sc(`p price /v || r reserve /v || o order /v || x something fails /b
      t one transaction: all undone /g
      d1 <db> orders /v || d2 <db> stock /g || d3 <db> payments /h
      n each can only promise something about its own /h`, [
    ['In P4. Three steps, one transaction.', '-x,d1,d2,d3,n, p>r, r>o, ^t'],
    ['Something fails: everything back. For free.', '+x, x>t, p:d, r:d, o:d'],
    ['Now there are three databases.', '-x,t, p:v, r:v, o:v, +d1, +d2, +d3'],
    ['Stored here, reserved there …', 'o>d1, r>d2'],
    ['… and here it goes wrong. Who takes back the first two?', 'o>d3!, d3:b'],
    ['Nobody, unless we build it. That is the price.', '+n, ^n'],
  ]),
  // A chain (task)
  sc(`o order /v || c catalogue /v || s stock /v || p payment /v || m mail /v
      a0 99.9 %|99.9 %|99.9 %|99.9 %|99.9 %
      q all five have to work at the same time /h || n $minutes a month=43 200`, [
    ['To place an order, one calls the other. And waits.', '-a0,q,n, o>c, c>s, s>p, p>m'],
    ['Each one is there 99.9 percent of the time. That sounds good.', '+a0, ^a0'],
    ['The mail service has a hiccup.', 'm:b, p>m!'],
    ['And nobody can order any more.', 'o:b'],
    ['Any one of the five is enough for that.', 'm:v, o:v, +q, ^q'],
    ['How many minutes a month is nothing possible? Your turn.', '+n, ^n'],
  ]),
  // Roadmap
  sc(`a cut /v || b messages /v || c saga /v || d Kafka /h
      e failures /h || f see it /h || g run it /g
      w outbox; inbox; saga; undoing; breaker; trace /g
      t the tests start three real applications /d`, [
    ['First: where to cut?', '-b,c,d,e,f,g,w,t, ^a'],
    ['Then the messages between the parts.', '+b, a>b'],
    ['An order over three databases.', '+c, b>c'],
    ['A real broker, and everything that can go wrong.', '+d, +e, c>d, d>e'],
    ['Seeing what is going on. Running it.', '+f, +g, e>f, f>g'],
    ['The six parts that carry everything you write yourself.', '+w, +t, ^w'],
  ]),
  // Where to cut (task)
  sc(`c catalog /v || k cart /v || s stock /v || o orders /v || p payments /v || n notifications /v
      t1 team orders /h || t2 team stock /h || t3 team payments /h
      w1 by layer: database; logic; pages /v || w2 one per table /v || w3 all six at once /v || w4 a few first /v`, [
    ['The modules of P4.', '-t1,t2,t3,w1,w2,w3,w4, ^c,k,s,o,p,n'],
    ['And the teams there are.', '+t1, +t2, +t3, t1>o, t2>s, t3>p'],
    ['Four proposals where to cut.', '+w1, +w2, +w3, +w4'],
    ['Imagine an order. How many calls does it need then?', 'o>s, s>p, p>o'],
    ['And one part is away for a while. Can the others go on?', 's:b, ^o,p'],
    ['How do you begin? Your turn.', 's:v, ^w1,w2,w3,w4'],
  ]),
  // Three databases
  sc(`o order service /v || s stock service /g || p payment service /h
      d1 <db> orders /v || d2 <db> stock /g || d3 <db> payments /h
      j quick join /b
      k %product (copy);sku=lamp;price=1499;version=7 /v`, [
    ['Each service has its own. With its own user.', '-j,k, o>d1, s>d2, p>d3'],
    ['The others do not know the password.', '^d1,d2,d3'],
    ['A quick join over there? Not forbidden. Impossible.', '+j, j>d2!'],
    ['But the order service needs prices.', '-j, ^o'],
    ['So it has a copy. Only the columns it needs.', '+k, k>d1'],
    ['It does not own them. It has only written them down.', '^k'],
  ]),
  // Without a big bang (task)
  sc(`m the monolith: open day and night /v || i stock /h || s new stock service /g
      a switch over; step by step /v || b hide the stock behind an interface /v || c both calculate; compare /v || d remove the old code /v || e build the service; keep its data fresh /v`, [
    ['The stock lives in the monolith.', '-s,a,b,c,d,e, m~i, ^i'],
    ['It is to move out.', '+s, i>s'],
    ['Close the shop for a weekend and hope? No.', 'm:b, m>s!'],
    ['In small steps. After each one the shop is open, and one can go back.', 'm:v, +a, +b, +c, +d, +e'],
    ['One of them finds the rules that nobody remembered.', '^i,s'],
    ['In which order? Your turn.', '^a,b,c,d,e'],
  ]),
  // A shared class (task)
  sc(`l <file> shop-events.jar /h
      o order service /v || s stock service /g || p payment service /h
      n one more field: for stock only /v
      r release: today; all three; together /b
      j {"order":17;"lines":…} /g`, [
    ['All need the same message class. So: one library?', '-n,r,j, l>o, l>s, l>p'],
    ['Practical. No duplicated code.', '^l'],
    ['Stock needs one more field.', '+n, n>l, l:b'],
    ['A new version for everybody.', 'l>o, l>s, l>p, +r'],
    ['And what actually travels between them?', '-r, l:h, +j, o>j, j>s'],
    ['What do you say to the colleague? Your turn.', '^l,j'],
  ]),
  // The price of a lamp (task)
  sc(`c catalogue: in the monolith; sale! /b || o order service /g || u customer: price ₹1 499 /v
      w1 call it each time /v || w2 read its table /v || w3 a copy of our own /v || w4 take what the customer says /v
      q catalogue down: can we still sell? /h`, [
    ['An order comes in. What does the lamp cost?', '-w1,w2,w3,w4,q, u>o'],
    ['The catalogue knows. It is under the greatest load just now.', 'o>c, ^c'],
    ['Four ways.', '+w1, +w2, +w3, +w4'],
    ['Imagine for each: the catalogue is away.', '+q, c:d, w1>q, w2>q'],
    ['And: who could cheat?', 'w4>q, w3>q'],
    ['How does the order service get the price? Your turn.', '^w1,w2,w3,w4'],
  ]),
  // Old news (task)
  sc(`m1 v7: ₹1 499 /v || m2 v8: ₹1 799 /v || m3 v7: ₹1 499; again /h
      p %our copy;version=–;price=– /g
      t1 thread A /v || t2 thread B: the same product /v
      z number of versions only goes up /d`, [
    ['News about the lamp. The first.', '-m2,m3,t1,t2, m1>p, p.version=7, p.price=1499'],
    ['The next.', '+m2, m2>p, p.version=8, p.price=1799:g'],
    ['Then somebody replays the whole topic. The old one comes again.', '+m3, m3>p'],
    ['If one simply stores it now …', 'p.version=7:b, p.price=1499:b'],
    ['What tells you that it is old?', 'p.version=8, p.price=1799, ^z,m3'],
    ['And two threads bring the same product at once. Write store.', '+t1, +t2, t1>p, t2>p'],
  ]),
  // Two writes
  sc(`a commit: order 17 /v || x power cut /b || b send: “order 17” /h
      d <db> database /v || k <server> Kafka /h
      r1 stored; but nobody ever works on it /b
      r2 told; but the order does not exist /b`, [
    ['Two systems, two lines of code.', '-x,r1,r2, a>d, b>k'],
    ['First store.', 'a>d, d:g'],
    ['Between the two lines the power fails.', '+x, x>b!, b:d'],
    ['An order that nobody ever hears of.', '+r1, k>r1'],
    ['Then the other way round? First tell.', '-x,r1, b:h, d:v, b>k, k:g'],
    ['Then the power fails again. Goods for an order that does not exist.', '+x, x>a!, +r2, d>r2'],
  ]),
  // Ways out (task)
  sc(`o order: stored /g || k <server> Kafka /h || x power cut /b
      a message in a table; same transaction /v || b repeat three times /v || c read the log of the database /v
      d send after the commit /v || e write “failed” into the log file /v`, [
    ['Stored, and it must be told as well.', '-x,a,b,c,d,e, o>k'],
    ['But at the worst moment the power fails.', '+x, x>k!'],
    ['What was only in memory is gone.', '^x'],
    ['Five proposals.', '+a, +b, +c, +d, +e'],
    ['For each: where is the message while the light is out?', '^a,b,c,d,e'],
    ['Which ones close the gap? Your turn.', '^o,k'],
  ]),
  // The outbox
  sc(`t one transaction /g
      a insert order 17 /v || b outbox.add(ReserveStock) /h
      h0 seq|type|key|sent_at
      r0 101|ReserveStock|17|–
      n both; or none /g || m without a transaction: refused /b`, [
    ['The message becomes a row.', '-h0,r0,n,m, ^b'],
    ['The order is stored …', 't>a, a:g'],
    ['… and in the same transaction this row.', '+h0, +r0, b>r0, r01:g'],
    ['Power cut? Then either both are there, or neither.', '+n, ^n'],
    ['The type is a word from the contract, not the name of a Java class.', 'r01:h'],
    ['And whoever forgets the transaction gets an exception.', '+m, m>b!'],
  ]),
  // The relay (task)
  sc(`h0 seq|message|sent
      r0 101|order 17|–
      r1 102|order 18|–
      r2 103|order 17: again|–
      p relay: publish() /g || k <server> Kafka /h
      q relay in the other instance /v || x sending fails /b`, [
    ['Three letters lie in the outbox.', '-q,x, ^r0,r1,r2'],
    ['The relay takes them in turn and hands them over.', 'r0>p, p>k, r02=✓:g'],
    ['The next one fails!', '+x, r1>p, p>k!, r12:b'],
    ['Go on with number 103? It might overtake something.', '^r1,r2'],
    ['And in the other instance a relay wakes up as well.', '-x, r12:n, +q, q>r1'],
    ['Write publish. One works, in order, and stops when something fails.', '^p'],
  ]),
  // Four relays (task)
  sc(`h0 101: order 7|102: order 9|103: order 7|104: order 8
      a relay A /v || b relay B /v || c relay C /v || d relay D /v
      l lock what is free; skip the rest /h
      k0 –|–|–|–`, [
    ['One relay is too slow. Then four.', '-k0, a>h0, b>h0, c>h0, d>h0'],
    ['Each takes what nobody else has.', '^l, h00:h, h01:h, h02:h, h03:h'],
    ['Four times as fast!', '+k0'],
    ['C happens to be quicker than A.', 'c>k0, k00=103: order 7'],
    ['Then B, then A.', 'b>k0, k01=102: order 9, a>k0, k02=101: order 7'],
    ['Look at order 7. What is wrong with this? Your turn.', 'k00:h, k02:h, d>k0, k03=104: order 8'],
  ]),
  // The inbox (task)
  sc(`m1 message a1: reserve 2 /v || m2 message a1; again /h
      i0 inbox|–|–
      a action: 2 lamps away /g || s $lamps=10
      x action throws /b || t two threads; same message /h`, [
    ['A message comes.', '-m2,x,t, m1>i0'],
    ['New. Write down its number, and do it.', 'i01=a1:g, i0>a, a>s, s=8:g'],
    ['The same one comes again. That happens.', '+m2, m2>i0'],
    ['Without a memory four would be gone now.', 'a>s!, s=6:b'],
    ['But the number is there already.', 's=8:g, i01:h'],
    ['If the action fails? If two come at once? Write once.', '+x, +t, x>i0, t>i0'],
  ]),
  // It keeps growing (task)
  sc(`o 40 000 orders a day /v || r 2 answers for each /v || b 100 bytes a row /v
      d0 day 1|2|3|4|5|6|7|8
      k Kafka: keeps 7 days /h || x older than 8 days: delete /b
      n $megabytes=?`, [
    ['The inbox writes everything down.', '-n,k,x, o>r'],
    ['Day after day.', 'r>d0, d00:g, d01:g, d02:g'],
    ['It grows.', 'd03:g, d04:g, d05:g, d06:g'],
    ['After 7 days an old message can no longer come back.', '+k, k>d0'],
    ['So from here it may go.', '+x, d07:h, x>d0'],
    ['How large does it get at most? Your turn.', '+n, b>n, d0>n'],
  ]),
  // Who leads?
  sc(`o order /v || s stock /g || p payment /h
      q where is my order? /b
      l order service leads /v || t %order 17;step=NEW /g`, [
    ['Dancing: each hears something and does its part.', '-l,t,q, o>s placed, s>p reserved'],
    ['Nice. But somebody asks:', '+q, q>s, q>p'],
    ['Nobody knows. There is no centre.', 'q>s!, q>p!'],
    ['Or somebody conducts.', '-q, +l, +t, l>s reserve, t.step=RESERVING:h'],
    ['Answer, next step.', 's>l reserved, l>p charge, t.step=PAYING:h'],
    ['And the question has an answer. In one table.', 'p>l paid, t.step=CONFIRMED:g, ^t'],
  ]),
  // Which first? (task)
  sc(`a reserve the lamp /g || b take the money /h
      x1 sold out /b || x2 card declined /b
      u1 undo: put it back /v || u2 undo: refund; the customer sees it /v`, [
    ['Two steps. Both can fail.', '-x1,x2,u1,u2, ^a,b'],
    ['Sold out.', '+x1, a>x1!'],
    ['Declined.', '+x2, b>x2!'],
    ['What has already been done must then be undone.', '+u1, +u2, a>u1, b>u2'],
    ['Play both orders. What does the customer notice?', 'a>b, b>a, ^u1,u2'],
    ['Which one first, or both at once? Your turn.', '^a,b'],
  ]),
  // The conductor (task)
  sc(`s state /v || e event /h || n next(state; event) /g || r new state + commands /g
      a RESERVING /v || b PAYING /v || c CONFIRMED /g || d REJECTED /b || f CANCELLED /b
      t no answer: two minutes /h || q was money taken? /h`, [
    ['The heart is a function. No database, no clock.', '-t,q, s>n, e>n, n>r'],
    ['The good way.', 'a>b, b>c'],
    ['Sold out.', 'a>d!'],
    ['Card declined.', 'b>f!'],
    ['And no answer at all? While paying?', '+t, t>b, +q, b>q'],
    ['What may have happened must be undone. And in which order? Write next.', '^b,f'],
  ]),
  // Four customers
  sc(`a tok_ok /v || b tok_no /v || c tok_lost /v || d tok_dead /v
      s ReserveStock /g || p TakePayment /h || u RefundPayment; ReleaseStock /b
      a1 $order 1=– || b1 $order 2=– || c1 $order 3=– || d1 $order 4=–`, [
    ['Four customers. Each message comes twice.', '-u, a>s, a>s, ^a,b,c,d'],
    ['The first: everything works.', 'a>s, s>p, p>a1, a1=CONFIRMED:g'],
    ['The second: declined. The lamp goes back.', '+u, b>s, s>p, p>u!, b1=CANCELLED:b'],
    ['The third: an answer got lost, the message comes again.', 'c>s, s>p, p>c1, c1=CONFIRMED:g'],
    ['The fourth: the money is taken, and nobody answers.', 'd>s, s>p, d1=PAYING:h'],
    ['After two minutes: refund, just in case. And the books are right.', 'p>u, u>d1, d1=CANCELLED:b'],
  ]),
  // Reserve and release (task)
  sc(`r ReserveStock 17: lamp; pen /v || l ReleaseStock 17 /h || z ReserveStock 17: too late /b
      t %reservation 17;state=– /g || a $lamps=5 || b $pens=0
      o StockReserved /g || n StockRejected /b`, [
    ['Reserve: all lines or none.', '-l,z,o,n, r>t'],
    ['No pens left. Then the lamp may not go either.', 'r>a, r>b!, b:b, +n, t>n'],
    ['Enough of both?', '-n, b=9:g, r>t, a=4:h, b=8:h, t.state=RESERVED:g, +o, t>o'],
    ['Release. If it comes twice: only once back.', '+l, l>t, a=5:g, b=9:g, t.state=RELEASED:h'],
    ['And if the release comes BEFORE the reservation?', '-r, t.state=–, l>t, +z, z>t'],
    ['Nobody would ever give it back again. Write both.', '^z,t'],
  ]),
  // Take the money (task)
  sc(`m TakePayment 17 /v || y payment service /g || p provider: id 17 /h
      t %payment 17;state=– /g || n $charged=0
      x dies here /b || r RefundPayment 17: comes first! /h`, [
    ['Take the money.', '-x,r, m>y, y>p, n=1'],
    ['Then the process dies. Nothing is written down.', '+x, x>t!, y:b'],
    ['The message comes again. The inbox knows nothing of it.', '-x, y:g, m>y, y>p'],
    ['The provider knows the id: not a second time.', 'p>y, n=1:g, t.state=TAKEN:g'],
    ['And the other way round: the refund overtakes the payment.', 't.state=–, n=0, +r, r>y'],
    ['Then the payment arrives after all. Write take and refund.', 'm>y, ^t'],
  ]),
  // Too late (task)
  sc(`j1 job A /g || j2 job B /g
      o %order 17;step=PAYING;deadline=12:02 /h
      a answer: PaymentTaken /v
      q 12:02: who is first? /h || n order 18; order 19 … /d`, [
    ['An order is waiting. It has a deadline.', '-a,q,n, ^o'],
    ['Twelve-oh-two. Job A finds it.', '+q, j1>o'],
    ['Job B as well.', 'j2>o'],
    ['And at this moment the answer comes.', '+a, a>o'],
    ['Exactly one of the three may move it.', '^j1,j2,a'],
    ['And if one goes wrong, the others must go on. Write expire.', '+n, j1>n'],
  ]),
  // What does the page say? (task)
  sc(`c customer: click /v || o order service /g || d <db> one row: RESERVING /v
      s stock /g || p payment /h
      q half a second later /d
      a what do we answer now? /h`, [
    ['Click.', '-q,a,s,p, c>o, o>d'],
    ['One row in our database. More does not exist yet.', '^d'],
    ['The others start only now.', '+s, +p, o>s, s>p'],
    ['Whether it works out will be known in half a second.', '+q, p>o'],
    ['But the customer is looking at the page NOW.', '+a, o>a'],
    ['What do we say that is true? Your turn.', '^a,c'],
  ]),
  // In between (task)
  sc(`t0 NEW|reserved|paying|declined|given back
      l $lamps in the shop=1
      a Asha: buying /v || r Ravi: looking /v
      s report for the boss /h || q what does each of them see? /h`, [
    ['The last lamp. Asha is buying it.', '-s,q, a>t0, t00:g'],
    ['Reserved.', 't01:h, l=0:h'],
    ['Ravi looks at this moment. Sold out!', 'r>l, l>r'],
    ['Asha’s card is declined. The lamp is back.', 't02:h, t03:b, t04:g, l=1:g'],
    ['Ravi has gone. And the report counted at the wrong moment too.', 'r:d, +s, s>t0'],
    ['Where else does somebody see such a half state? Is it bad? Your turn.', '+q'],
  ]),
  // The key (task)
  sc(`m1 17: reserve /v || m2 17: release /v || m3 18: reserve /h || m4 19: reserve /g
      p0 partition 0 /v || p1 partition 1 /v || p2 partition 2 /v
      c0 consumer /g || c1 consumer /g || c2 consumer /g
      k the key decides which partition /h`, [
    ['Kafka keeps the order. But only within one partition.', '-k, p0>c0, p1>c1, p2>c2'],
    ['Without a key they go anywhere.', 'm1>p0, m2>p2, m3>p1'],
    ['Release overtakes reserve.', 'p2>c2, p0>c0, m1:b, m2:b'],
    ['The same key: always the same partition.', '+k, m1:v, m2:v, ^k'],
    ['What has to stay in sequence here? And do they spread well?', '^m1,m2,m3,m4'],
    ['Order, sku, date, none: which key? Your turn.', '^k'],
  ]),
  // How many partitions? (task)
  sc(`i 300 commands a second /v
      p0 1|2|3|4|…|?
      c0 consumer|consumer|consumer|consumer|…|?
      t 80 ms for each /h || r reserve: twice as many /g`, [
    ['The sale. 300 a second.', '-r, i>p0'],
    ['One consumer per partition. One message at a time.', 'p0>c0, c00:h'],
    ['80 milliseconds it stands there waiting for the provider.', '^t'],
    ['How many does ONE manage in a second?', '^c00'],
    ['How many have to work at the same time?', 'i>p0, i>p0, c01:h, c02:h, c03:h'],
    ['And double that, for safety. How many partitions? Your turn.', '+r, p05:h'],
  ]),
  // One class knows it
  sc(`o our code: Publisher; Handler /g
      f a fake one in the test /d || k <server> KafkaMessaging /h
      b1 broker 1 /v || b2 broker 2 /v || b3 broker 3 /v
      h %headers;id=a1;type=ReserveStock;trace=4bf9… /v || x no answer in 10 s: exception /b`, [
    ['The services know only two interfaces.', '-k,b1,b2,b3,h,x, ^o'],
    ['Until now something simple stood behind them.', 'o>f'],
    ['Now the real thing. Our code notices nothing.', 'f:d, +k, o>k'],
    ['Sent only counts when all replicas in sync have it.', '+b1, +b2, +b3, k>b1, k>b2, k>b3, b1:g, b2:g, b3:g'],
    ['No answer? An exception. Then the relay does not tick it off.', '+x, k>x!'],
    ['Id, type and trace travel outside on the envelope.', '-x, +h, h>k'],
  ]),
  // For real
  sc(`a customer 1 /v || g gateway /h || b customer 2 /v
      o order /v || k <server> Kafka /h || s stock: 1 lamp /g || p payment /h
      z >answers:4:420`, [
    ['Everything is real. One lamp.', '-z, ^s'],
    ['The first one orders.', '+z, a>g, g>o, z+=202 RESERVING'],
    ['It travels.', 'o>k, k>s, k>p, p>k, k>o, s=stock: 0:b, z+=… CONFIRMED'],
    ['The second one orders.', 'b>g, g>o, z+=202 RESERVING'],
    ['It travels too. But there is none left.', 'o>k, k>s, s>k!, k>o, z+=… REJECTED'],
    ['No lamp too many, over three databases.', '^s,z'],
  ]),
  // A poisoned message (task)
  sc(`q0 "149.90"|ok|ok|ok|ok
      c consumer /g || x exception: not a number /b
      w1 repeat until it works /v || w2 put it aside; carry on; alarm /v || w3 catch; log; carry on /v || w4 stop the service /v
      o customers waiting behind it /h`, [
    ['A message with a wrong amount.', '-x,w1,w2,w3,w4,o, q00:b'],
    ['It is read. Bang.', 'q0>c, +x, c>x!'],
    ['Once more. Bang.', 'q0>c, c>x!, q0>c, c>x!'],
    ['Will it ever get better? And who is standing behind it?', '+o, q01:h, q02:h, q03:h, q04:h'],
    ['Four suggestions.', '-x, +w1, +w2, +w3, +w4'],
    ['What should happen? Your turn.', '^w1,w2,w3,w4'],
  ]),
  // A dead refund (task)
  sc(`t0 TakePayment: order 7|TakePayment: order 8|RefundPayment: order 9
      n Saturday night: provider away for 40 minutes /b
      s the saga waits two minutes; then it undoes /h
      a0 order 7: ?|order 8: ?|order 9: ?
      q who has lost money? /h`, [
    ['Monday morning. Three messages lie here.', '-n,s,a0,q, ^t0'],
    ['What happened? The provider was gone for a long time.', '+n, n>t0!'],
    ['Did the orders wait that long?', '+s, ^s'],
    ['What has become of the three meanwhile?', '+a0, s>a0, a00:h, a01:h, a02:h'],
    ['Two are of one kind, one is of the other.', 't00:v, t01:v, t02:h, +q'],
    ['What do you do with each kind? Your turn.', '^q,t0'],
  ]),
  // Rename a field (task)
  sc(`o order: writes /v || k <server> old messages still lie here /h || p payment: reads /g
      f0 amount|amountMinor|currency
      a order sends the old and the new /v || b order sends only the new /v || c payment reads both /v || d payment forgets the old /v`, [
    ['One writes, the other reads.', '-a,b,c,d, o>k, k>p, f00:g'],
    ['The field is to be called something else.', 'f00:d, f01:h, f02:h'],
    ['Both released at the same second? There is no such thing.', 'o>k, k>p!, p:b'],
    ['And old messages are still lying in the topic.', '^k'],
    ['Four small steps.', 'p:g, +a, +b, +c, +d'],
    ['In which order does nothing ever break? Your turn.', '^a,b,c,d'],
  ]),
  // The front door
  sc(`b browser /v || g gateway /g
      o order service /v || m monolith: everything else /v || n catalogue: next year /d
      h X-User-Id: 1 (forged) /b || t token: checked here and there /h || w 503; try again in 5 s /h`, [
    ['The browser knows ONE address.', '-n,h,t,w, b>g'],
    ['Orders go here. All else goes there.', 'g>o, g>m'],
    ['Next year one more route. No client notices.', '+n, n:g, g>n'],
    ['Somebody sends a header along that only we may set.', '-n, +h, h>g!'],
    ['It is thrown away. Who you are stands only in the token.', '-h, +t, t>g, t>o'],
    ['And if one is down: a clear answer after a short time.', 'm:b, g>m!, +w, g>w'],
  ]),
  // What belongs there (task)
  sc(`g gateway /g
      a check the token /v || b so many requests per customer /v || c over ₹50 000: approval /v
      d TLS; security headers /v || e calculate the discount /v
      q half a year later: a new monolith? /b`, [
    ['Everything passes through here. How practical!', '-q, ^g'],
    ['Every team brings something.', 'a>g, b>g'],
    ['And more.', 'c>g, d>g, e>g'],
    ['Then every change has to go through here.', '+q, g:b, g>q'],
    ['Ask each time: does it hold for EVERY request? Or is it business?', 'g:g, ^a,b,c,d,e'],
    ['What belongs there? Your turn.', '^g'],
  ]),
  // Try again (task)
  sc(`c 500 clients /v || p provider /h
      a0 now|100 ms|200 ms|400 ms|…
      b0 500|500|500|500|…
      r random: 0 … ceiling /g || m Retry-After: 2 s /h || g budget: 10 s /b`, [
    ['The connection breaks. For all 500.', '-a0,b0,r,m,g, c>p!, p:b'],
    ['All try again after exactly the same pauses.', '+a0, +b0, b00:b, b01:b'],
    ['Each time all at once. The provider never gets up again.', 'c>p!, b02:b, b03:b'],
    ['Better: longer pauses, and a random one for each.', '+r, r>b0, b00:n, b01:g, b02:g, b03:g'],
    ['Does the provider say when? And how long does the customer wait at all?', '+m, +g'],
    ['Write pause.', '^r,m,g'],
  ]),
  // Everybody helps (task)
  sc(`k one click /v || g gateway: 3 times /h || o order service: 3 times /h || s service: 3 times /h || p provider: down /b
      n $calls at the provider=0`, [
    ['One click. The provider is down.', '-n, k>g, g>o, o>s, s>p!'],
    ['The last one tries three times.', '+n, s>p!, s>p!, n=3:h'],
    ['Then it says: did not work. And the one before it?', 's>o!, ^o'],
    ['Tries again. So does the one below. Again and again.', 'o>s, s>p!, s>p!, s>p!, n=6:h'],
    ['And in front of that stands somebody who also tries three times.', 'o>g!, g>o, n=…:b'],
    ['How many calls for ONE click? Your turn.', '^n'],
  ]),
  // The breaker (task)
  sc(`c payments /v || b circuit breaker: closed /g || p provider /h
      w0 ·|·|·|·|·|·|·|·|·|·
      t waits 3 seconds each time /b || q “card declined”: does that count? /h`, [
    ['Closed: everything goes through.', '-t,q, c>b, b>p, w00:g, w01:g'],
    ['The provider goes down. Each call waits three seconds.', '+t, p:b, b>p!, w02:b, w03:b, w04:b'],
    ['More than half went wrong. Open!', 'b=circuit breaker: open:b, ^b'],
    ['Now it says no at once. The provider can recover.', '-t, c>b, b>c!, p:d'],
    ['After a while two test calls. Good? Closed again.', 'b=circuit breaker: half open:h, p:h, b>p, b>p, b=circuit breaker: closed:g'],
    ['And what counts as a failure? Write it.', '+q, ^q'],
  ]),
  // Over the wire
  sc(`y HttpPaymentProvider /g || p a provider on a bad day /h
      t connect 1 s; answer 2 s; four attempts~440 /v
      o >calls:4:420
      x no time limit: waits for minutes /b`, [
    ['The real thing. Over HTTP.', '-o,x, y>p'],
    ['Without a time limit a call can hang for minutes.', '+x, y>p, ^x'],
    ['That is the most frequent cause of a standstill. So: limits.', '-x, ^t'],
    ['503. Wait a little, again.', '+o, y>p, p>y!, o+=503'],
    ['No answer at all. After two seconds: enough, again.', 'y>p, o+=time out'],
    ['And the third time it works. With the same id, so only once.', 'y>p, p>y, o+=200 paid'],
  ]),
  // Twenty minutes (task)
  sc(`k0 pay 1|pay 2|pay 3|pay 4|pay 5|…
      c payment service /g || b breaker: open /b || p provider: back in 20 minutes /d
      w1 stop fetching for now /v || w2 all into the dead letters /v
      w3 answer “declined” /v || w4 keep them in a list in memory /v`, [
    ['The provider has announced it: twenty minutes.', '-w1,w2,w3,w4, ^p'],
    ['The breaker is open. Rightly.', 'c>b!, ^b'],
    ['And more and more payments arrive.', 'k00:h, k01:h, k02:h, k03:h, k04:h, k05:h'],
    ['They lie in Kafka. Safe, for days.', '^k0'],
    ['Four suggestions.', '+w1, +w2, +w3, +w4'],
    ['What should the service do for twenty minutes? Your turn.', '^c,w1,w2,w3,w4'],
  ]),
  // A service is gone
  sc(`c customers /v || o order service /g || x outbox: 0 /v || k <server> Kafka /h || s stock: down /b
      a0 RESERVING|RESERVING|RESERVING|–`, [
    ['Stock is switched off. Three customers order all the same.', '-a0, c>o, c>o, c>o, +a0'],
    ['Kafka keeps the messages.', 'o>k, a00:h, a01:h, a02:h'],
    ['Then the connection to the broker breaks too. A fourth orders.', 'k:b, c>o, a03=RESERVING:h, o>x, x=outbox: 1:h'],
    ['Nobody got an error.', '^c'],
    ['Everything comes back.', 'k:h, s=stock: up:g, x>k, x=outbox: 0:v, k>s'],
    ['The work simply goes on, in the right order.', 'a00=CONFIRMED:g, a01=CONFIRMED:g, a02=CONFIRMED:g, a03=REJECTED:b'],
  ]),
  // One journey (task)
  sc(`h %traceparent;trace id=4bf92f35…;span id=00f067aa…;sampled=01 /h
      a order /v || b stock /g || c payment /h
      a1 $span=? || b1 $span=? || c1 $span=?
      x header full of zeros /b || t thread goes back to the pool: clean up /h`, [
    ['“My order is stuck.” Four services, thousands of lines.', '-x,t,h,a1,b1,c1, a>b, b>c'],
    ['One number has to travel along.', '+h, h>a'],
    ['The trace id stays the same everywhere.', 'h>b, h>c, h.trace id=4bf92f35…:g'],
    ['Each section gets one of its own.', '+a1, +b1, +c1, a1=new:h, b1=new:h, c1=new:h'],
    ['Nonsense may arrive as well.', '+x, x>h!'],
    ['And afterwards the thread must forget it. Write the three methods.', '+t, ^t'],
  ]),
  // Following an order
  sc(`i 4bf92f35… /h
      a ReserveStock /v || b StockReserved /g || c TakePayment /v || d PaymentTaken /g || e OrderFinished /g
      m between them: a database; a relay; a broker; another thread /d
      s search in the log: 4bf92f35… /v || f five lines; one story /g`, [
    ['The number is stored with the message.', '-m,s,f,b,c,d,e, i>a'],
    ['On the other side it is taken out again.', '+b, a>b, i>b'],
    ['And again. And again.', '+c, +d, +e, b>c, c>d, d>e'],
    ['Perhaps an hour lies between them. The number is still the same.', '+m, ^m,i'],
    ['One search …', '-m, +s'],
    ['… and the whole story of one order lies there.', '+f, s>f, ^a,b,c,d,e'],
  ]),
  // Which alarm? (task)
  sc(`l0 cpu ok|memory ok|errors 0
      q0 waiting|waiting|waiting|waiting
      c consumer: stuck /b || n $orders confirmed=0
      a age of the oldest message /v || b orders per minute /v || d processor above 80 % /v
      e oldest unsent outbox row /v || f a pod was restarted /v`, [
    ['All lights are green.', '-q0,c,n,a,b,d,e,f, l00:g, l01:g, l02:g'],
    ['And for ten minutes no order has been confirmed.', '+n, n:b'],
    ['A consumer hangs. It uses no processor, and reports no error.', '+c, ^c'],
    ['Behind it they are waiting.', '+q0, q00:h, q01:h, q02:h, q03:h'],
    ['Five possible alarms.', '+a, +b, +d, +e, +f'],
    ['Which ones would have noticed THIS? Your turn.', '^a,b,d,e,f'],
  ]),
  // One file per service
  sc(`f <file> order.yaml: I want 3 /v || k Kubernetes /g
      p1 pod /g || p2 pod /g || p3 pod /g
      r requests: for finding a place /v || l limits: not more than that /h
      n new version: one after another /h`, [
    ['The file says what we WANT.', '-p1,p2,p3,r,l,n, f>k'],
    ['Kubernetes makes it so.', '+p1, +p2, +p3, k>p1, k>p2, k>p3'],
    ['One crashes.', 'p2:b'],
    ['Three are wanted, two are there. So: a new one.', 'k>p2, p2:g'],
    ['How much does one need, how much may it take?', '+r, +l'],
    ['A new version: only when the new one is ready does an old one go.', '+n, p1=pod v2:h, k>p1, p1:g'],
  ]),
  // Am I alive? (task)
  sc(`k Kubernetes: are you alive? /g
      a order /v || b stock /v || c payment /v || d gateway /v
      m <server> Kafka /h
      n a check: is Kafka there? /h`, [
    ['Kubernetes asks each one regularly.', '-n, k>a, k>b, k>c, k>d'],
    ['“No” or no answer means: restart.', '^k'],
    ['A colleague means well and extends the question.', '+n, a>m, b>m, c>m'],
    ['Kafka is gone for a minute.', 'm:b, a>m!, b>m!, c>m!'],
    ['Now Kubernetes asks again.', 'k>a, k>b, k>c, k>d'],
    ['What do they all answer, and what follows? Your turn.', 'a:h, b:h, c:h, d:h'],
  ]),
  // More pods (task)
  sc(`t0 part. 0|part. 1|part. 2|part. 3|part. 4|part. 5
      a0 pod 1|pod 2|pod 3|pod 4|pod 5
      b0 pod 6|pod 7|pod 8|pod 9|pod 10
      s autoscaler: more! /h || r one partition; exactly one consumer /g`, [
    ['Six partitions. Two pods.', '-b0,s,r, a02:d, a03:d, a04:d, t0>a0, a00:g, a01:g'],
    ['The sale: it piles up.', 't00:h, t01:h, t02:h, t03:h, t04:h, t05:h'],
    ['The autoscaler starts more.', '+s, +b0, s>b0, a02:n, a03:n, a04:n'],
    ['Now there are ten.', '^a0,b0'],
    ['But remember this rule.', '+r, ^r'],
    ['How many of the ten have something to do? Your turn.', '^t0,a0,b0'],
  ]),
  // Leaving politely (task)
  sc(`s SIGTERM: you have 60 seconds /b || p old pod /h || g gateway /v
      a finish the current message /v || b close pool; the end /v || c “not ready”; wait a moment /v || d running requests; no new ones /v || e give back the partitions /v
      r three requests are running /d`, [
    ['A new version is coming. The old pod must go.', '-a,b,c,d,e,r, s>p'],
    ['But it is in the middle of its work.', '+r, r>p'],
    ['And the gateway still sends it new ones.', 'g>p, g>p'],
    ['Simply off? Then three customers get an error.', 'p:b, p>g!'],
    ['There are 60 seconds for five steps.', 'p:h, +a, +b, +c, +d, +e'],
    ['In which order? Your turn.', '^a,b,c,d,e'],
  ]),
  // Was it worth it? (task)
  sc(`g payments: released daily /g || h search down; paying works /g
      b three databases; Kafka; Kubernetes /b || c a bug hunt over four logs /b
      f a friend: 5 people; 300 orders a day /v
      q the same for them? /h`, [
    ['Half a year later. What has been won …', '-b,c,f,q, ^g,h'],
    ['… and what it costs. Every day.', '+b, +c, ^b,c'],
    ['40,000 orders, four teams. For us it was worth it.', 'g>b, h>c'],
    ['Then a friend calls.', '+f, ^f'],
    ['Five people, one table, one coffee machine.', 'f>g, f>b!'],
    ['What do you advise? And which three ideas help even them? Your turn.', '+q, ^q'],
  ]),
  // What next
  sc(`a a message is a row /g || b a repetition is recognised /g
      c every step has a way back /g || d every wait has an end /g
      o order /v || s stock /v || p payment /v || n shipping: your turn /h
      x pull any plug /b`, [
    ['Four small ideas. No clever framework.', '-o,s,p,n,x, ^a,b,c,d'],
    ['An order travels through three databases.', '+o, +s, +p, o>s, s>p'],
    ['Pull a plug. Whichever you like.', '+x, x>s!, s:b'],
    ['It waits, or it is undone. Never half.', 's:v, -x, p>s, s>o, ^c,d'],
    ['Now a new one: shipping.', '+n, p>n'],
    ['Which of the four ideas does it need? All of them.', 'a>n, b>n, c>n, d>n'],
  ]),
];

export default { 'p5-shop-microservices': lesson(['Success', 'Good reasons', 'The price', 'A chain', 'Roadmap', 'Where to cut', 'Three databases', 'Without a big bang', 'A shared class', 'The price of a lamp', 'Old news', 'Two writes', 'Ways out', 'The outbox', 'The relay', 'Four relays', 'The inbox', 'It keeps growing', 'Who leads?', 'Which first?', 'The conductor', 'Four customers', 'Reserve and release', 'Take the money', 'Too late', 'What does the page say?', 'In between', 'The key', 'How many partitions?', 'One class knows it', 'For real', 'A poisoned message', 'A dead refund', 'Rename a field', 'The front door', 'What belongs there', 'Try again', 'Everybody helps', 'The breaker', 'Over the wire', 'Twenty minutes', 'A service is gone', 'One journey', 'Following an order', 'Which alarm?', 'One file per service', 'Am I alive?', 'More pods', 'Leaving politely', 'Was it worth it?', 'What next'], s) };
