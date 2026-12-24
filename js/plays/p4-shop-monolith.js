// Hand-made scenes for project P4. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // Real money
  sc(`a Asha /v || l $lamps=1 || r Ravi /v
      s shop /g
      p payment provider /h || m $money taken=no || c double click /h`, [
    ['A product, a button, an order. Done on Friday.', '-p,m,c, a>s, s>l'],
    ['Saturday. The last lamp. Two people, one second.', 'a>s, r>s, s:h, l=1:h'],
    ['Both are sold one.', 's>a, s>r, l=−1:b'],
    ['The page is slow. Somebody clicks twice.', '+c, c>s, c>s'],
    ['The provider takes the money. Then the connection breaks.', '+p, +m, s>p, m=yes:b, p>s!'],
    ['None of this is rare. That is what this project is about.', '^l,c,m'],
  ]),
  // Three promises
  sc(`p1 never sell more than we have /g || p2 one click; one order /g || p3 nobody pays twice; or for nothing /g
      m1 a conditional update /v || m2 an idempotency key /v || m3 states; unique keys /v
      f1 a cart is lost /d || f2 a mail comes late /d || f3 a page is slow /d`, [
    ['Three sentences that must always be true.', '-m1,m2,m3,f1,f2,f3, ^p1,p2,p3'],
    ['Even the owner of the shop understands them.', '^p1'],
    ['Each has its means.', '+m1, p1>m1'],
    ['You will build them all.', '+m2, +m3, p2>m2, p3>m3'],
    ['And these may go wrong now and then.', '+f1, +f2, +f3'],
    ['Good to know what does not need protecting.', '^f1,f2,f3'],
  ]),
  // One or many (task)
  sc(`d four developers /v || n a few hundred orders a day /v
      o one application; modules inside /h
      s1 cart /v || s2 stock /v || s3 orders /v || s4 payments /v || s5 … eight /v
      x reserve + store: one transaction? /h`, [
    ['The situation.', '-o,s1,s2,s3,s4,s5,x, ^d,n'],
    ['Suggestion one: everything in one.', '+o, d>o'],
    ['Suggestion two: eight services.', '+s1, +s2, +s3, +s4, +s5'],
    ['Then every call goes over the network.', 's3>s2, s3>s4, s1>s3'],
    ['And something that belongs together lies apart.', '+x, s2>x, s3>x'],
    ['What do you recommend to these four? Your turn.', '^o,s1,s2,s3,s4,s5'],
  ]),
  // Roadmap
  sc(`a modules /v || b money; catalogue /v || c cart /v || d stock /h
      e orders /h || f payments /h || g run it /g
      p each phase makes one promise true /g
      t H2 and a small Redis: inside the test /d`, [
    ['First: where are the walls?', '-b,c,d,e,f,g,p,t, ^a'],
    ['Amounts that add up. A cart that expires.', '+b, +c, a>b, b>c'],
    ['Then the promises, one after another.', '+p, +d, c>d'],
    ['Never too many. Only once. Never paid twice.', '+e, +f, d>e, e>f'],
    ['And run it with the real things.', '+g, f>g'],
    ['Until then you need to install nothing.', '+t'],
  ]),
  // Six parts
  sc(`w orders /v
      i1 table order /v || i2 table order_line /v || i3 OrderRepository /v
      d Orders: public /g || c another module /h
      l by layers: controllers; services; … /b
      box m module orders /v : i1 i2 i3`, [
    ['A module owns its tables. Nobody else touches them.', '-l,c,w, ^i1,i2,i3'],
    ['It has a small door.', '^d'],
    ['Others go through the door.', '+c, c>d, d>i3'],
    ['Straight inside? Does not compile.', 'c>i3!'],
    ['Cut by business, not by layers.', '+l, l:b'],
    ['With layers everything would have to be public.', '^l'],
  ]),
  // The wrong arrow (task)
  sc(`o Orders /g
      m mailer /v || b accounting /v || s statistics /v
      p order 17 is paid /h
      q every month one more line in here? /b`, [
    ['An order has been paid.', '-b,s,q, p>o'],
    ['Orders calls the mailer.', 'o~m, o>m'],
    ['Next month accounting wants to know as well.', '+b, o~b, o>b'],
    ['Then statistics.', '+s, o~s, o>s'],
    ['Look at the arrows: who knows whom?', '+q, ^q,o'],
    ['How do you connect them so that Orders can stay as it is? Your turn.', 'o/m, o/b, o/s, ^m,b,s'],
  ]),
  // Borders with a test
  sc(`c catalog /v || o orders /v || n notifications /v
      m Spring Modulith: reads the classes /g
      t build /g || x circle: catalog → orders → catalog /b`, [
    ['The arrows as they should be.', '-x,m,t, o~c, n~o, o>c, n>o'],
    ['Orders is public. So tomorrow catalog could use it.', 'c>o!, ^c'],
    ['A circle. Now you can only understand both together.', '+x, c:b, o:b'],
    ['Something looks at the finished classes.', '+m, m>c, m>o, m>n'],
    ['And the build turns red.', '+t, m>t!, t:b'],
    ['Before anybody gets used to it.', '-x, c:v, o:v, t:g'],
  ]),
  // One join away (task)
  sc(`o module orders /v || s module stock /g
      q select … from orders join stock … /h
      t1 <db> orders /v || t2 <db> stock /g
      c stock renames a column /h || a Stock.available(skus) /v`, [
    ['The list should also show the number in stock.', '-q,c,a, ^o'],
    ['Quite simple: everything is in one database.', '+q, o>q, q>t1, q>t2'],
    ['No compiler complains.', '^q'],
    ['Later the stock team tidies up its table.', '+c, c>t2'],
    ['And over there something breaks.', 't2>q!, o:b'],
    ['What do you say in the review? Your turn.', 'o:v, +a, ^q,a'],
  ]),
  // No double (task)
  sc(`p ₹19.90 /v || t ten times /h
      d double /v || b BigDecimal /v || l long: 1990 paise /v || s String /v
      r 0.1 + 0.2 = 0.30000000000000004 /b
      e the customer adds up too /h`, [
    ['How do you store this price?', '-t,r,e, ^p'],
    ['Several ways.', 'p>d, p>b, p>l, p>s'],
    ['One of them writes the number down like this.', '+r, d>r'],
    ['Add up many small ones …', '+t, t>r'],
    ['… and the customer comes to another total.', '+e, ^e'],
    ['It must be exact, small and easy to add. Which one? Your turn.', '^d,b,l,s'],
  ]),
  // Share out (task)
  sc(`g $to share=₹100.00
      a0 line 1|line 2|line 3
      b0 0|0|0
      r $left over=100.00`, [
    ['A discount of 100 for three lines.', '^g, ^a0'],
    ['A third each. Rounded down.', 'g>b0, b00=33.33, b01=33.33, b02=33.33'],
    ['Together?', 'r=0.01:b'],
    ['One paisa belongs to nobody.', '^r'],
    ['With several lines there can be several. Who gets them, and in which order?', 'r>b0, b00:h, b01:h, b02:h'],
    ['The sum must always be right. Write split.', '^g,b0'],
  ]),
  // The catalogue
  sc(`r $reads=1000 || w $changes=1
      a0 …|sku 4000|4001|4002|… 4020
      s skip 4000 /b || k after sku 4000 /g
      f find(17 skus): one query /g || x active=false; never deleted /h`, [
    ['Read a thousand times, changed once.', '-s,k,f,x, ^r,w'],
    ['Page 200. Skip 4,000 first?', '+s, s>a0, a00:d'],
    ['Or begin right behind the last one. The index knows the place.', '-s, +k, k>a0, a01:g'],
    ['Page 200 as fast as page 1.', 'a02:g, a03:g, a04:g'],
    ['The cart needs many at once: ONE query.', '+f, f>a0'],
    ['And nothing is deleted. Old orders still refer to it.', '+x'],
  ]),
  // Would a cache help? (task)
  sc(`v 2 000 requests a second /v || c <db> Redis: cache /g || d <db> PostgreSQL /v
      a0 hit|hit|hit|hit|miss
      n $hits=97 % || m $at the database=?`, [
    ['A sale. Product pages without end.', '-c,a0,n,m, v>d, v>d, v>d, d:h'],
    ['A cache in front.', '+c, v>c'],
    ['Most of them find it here.', '+a0, a00:g, a01:g, a02:g, a03:g, d:v'],
    ['Some do not. Those go on.', 'a04:b, c>d'],
    ['97 out of 100 are hits.', '+n'],
    ['How many per second still get through? Your turn.', '+m, c>d, ^m'],
  ]),
  // An old price (task)
  sc(`d <db> database: ₹1 499 /v || c cache: ₹1 499; 60 seconds /g || p product page /v
      u customer sees ₹1 499 /v || o places the order /h
      q which price counts? /b`, [
    ['The page comes from the cache.', '-o,q, d>c, c>p, p>u'],
    ['The price is raised.', 'd=database: ₹1 799:h'],
    ['For up to a minute the cache knows nothing of it.', '^c, c>p, p>u'],
    ['In this minute somebody buys.', '+o, u>o'],
    ['1,499 or 1,799?', '+q, o>q'],
    ['Which rule keeps the shop correct all the same? Your turn.', '^c,d,q'],
  ]),
  // Where does it live? (task)
  sc(`c a cart: no login; two weeks /h
      m HashMap in the app /v || h HTTP session /v || r <db> Redis /v || p <db> PostgreSQL /v
      i1 instance 1 /g || i2 instance 2 /g
      e90 nine of ten never buy /d`, [
    ['A cart. Often changed, mostly never bought.', '-e90, ^c'],
    ['Four places.', 'c>m, c>h, c>r, c>p'],
    ['There are two instances. Today you reach this one, tomorrow that one.', '^i1,i2'],
    ['A new version: the memory of the app is empty.', 'i1:d, i2:d'],
    ['And who clears up what nobody wants any more?', 'i1:g, i2:g, +e90'],
    ['Which place fits best? Your turn.', '^m,h,r,p'],
  ]),
  // A hash
  sc(`k key: cart:7f3a /v || h %hash;pen=2;lamp=1;book=· /g
      t1 tab 1: pen=3 /v || t2 tab 2: book=1 /v
      j {"pen":2;"lamp":1} as one text /b
      x read; change; write back: the other one is lost /b`, [
    ['One key per cart.', '-t1,t2,j,x, k>h'],
    ['Behind it a small map. One field per product.', '^h'],
    ['Two tabs change something at the same time.', '+t1, +t2, t1>h, h.pen=3:h'],
    ['They do not get in each other’s way.', 't2>h, h.book=1:h'],
    ['As ONE text each would have to read and write everything.', '+j, ^j'],
    ['Then whoever writes last wins.', '+x, j>x'],
  ]),
  // Add or set (task)
  sc(`u click on + /v || n train; tunnel /d || s shop /g
      c %cart 7f3a;pen=2 /h
      a “one more” /v || b “it is 3 now” /v`, [
    ['Two pens. The customer presses plus.', '-a,b, u>n, n>s, s>c, c.pen=3:g'],
    ['The answer gets lost in the tunnel.', 's>n!, n:b'],
    ['The browser sends it again.', 'n:d, u>n, n>s'],
    ['One can write the request in two ways.', '+a, +b'],
    ['Play both: the same thing arrives twice.', 'a>c, a>c, b>c, b>c, c.pen=?:h'],
    ['Which one survives that? Your turn.', '^a,b'],
  ]),
  // Set a quantity (task)
  sc(`s set(cart; sku; quantity) /g || k %cart:7f3a;pen=2;lamp=1 /v
      z quantity 0 /h || h quantity 100 /b || n the 51st product /b || o one of the 50: other number /g
      t expires: in 14 days /h`, [
    ['A number for a product.', '-z,h,n,o,t, s>k, k.pen=3:g'],
    ['Zero?', '+z, z>s, k.pen=?:h'],
    ['A hundred? Too many.', '+h, h>s!'],
    ['Fifty different ones at most.', '+n, n>s!'],
    ['But changing one that is there must always work.', '+o, o>s'],
    ['And each change winds the clock up again. Write set.', '+t, t>k'],
  ]),
  // The cart at work
  sc(`b browser: keeps the cart id /v || c controller /g
      r <db> Redis: pen 3; lamp 1 /v || p <db> products: prices of today /v
      t $total=0
      n lamp: 1 499 → 1 799 /h`, [
    ['The browser knows the number of its cart.', '-n, b>c'],
    ['How many? From here.', 'c>r, r>c'],
    ['What do they cost? All with one query.', 'c>p, p>c'],
    ['Multiply, add up.', 't=1 619:g'],
    ['The price changes.', '+n, n>p, p:h'],
    ['The next look already shows the new one. No price is stored in the cart.', 'b>c, c>p, t=1 919:h'],
  ]),
  // Redis is full (task)
  sc(`r <db> Redis: one memory /v
      m full~60 /g
      a carts: 14 days /g || b product cache: 60 seconds /v
      p allkeys-lru: out with whatever was not used longest /h
      z cart from last weekend /h`, [
    ['One Redis. Two jobs.', '-p,z, a>r, b>r'],
    ['It keeps everything in memory. That fills up.', 'm*240, b>r, b>r, m*440, m:b'],
    ['Then a setting decides.', '+p, p>r'],
    ['Who has not been touched for the longest time?', '^a,b'],
    ['Somebody was going to buy on Monday.', '+z'],
    ['What does the setting mean for us? Your turn.', '^p,z'],
  ]),
  // The last lamp
  sc(`a Asha /v || l $available=1 || r Ravi /v
      a1 $read=– || r1 $read=–
      a2 1 ≥ 1: fine /g || r2 1 ≥ 1: fine /g
      e two orders; one lamp /b`, [
    ['The last lamp.', '-a2,r2,e, ^l'],
    ['Asha’s request reads.', 'l>a1, a1=1'],
    ['Ravi’s request reads. Nothing has been written yet.', 'l>r1, r1=1'],
    ['Both check. Both are satisfied.', '+a2, +r2'],
    ['Asha writes 0. Ravi writes 0.', 'a>l, l=0:h, r>l, l=0:b'],
    ['Two sold. A transaction alone changes nothing here: both may read.', '+e, ^e'],
  ]),
  // Ways out (task)
  sc(`l $available=1 || i1 instance 1 /g || i2 instance 2 /g
      a update … where available >= ? /v || b select … for update /v
      c a version column /v || d synchronized in Java /v || e look once more before writing /v`, [
    ['Two instances, one row.', '-a,b,c,d,e, i1>l, i2>l'],
    ['Suggestions from the team.', '+a, +b'],
    ['And three more.', '+c, +d, +e'],
    ['Play each one: both come at the same time.', 'i1>l, i2>l, l:h'],
    ['Who has to wait, and where? Is there still a gap?', '^a,b,c,d,e'],
    ['Which ones are reliable? Your turn.', '^i1,i2'],
  ]),
  // Reserve (task)
  sc(`o1 order 1: lamp; pen /v || o2 order 2: pen; lamp /v
      l lamp /g || p pen /g
      w both wait for each other /b
      n third line: not enough /h || r everything back /h`, [
    ['Two orders, the same products, another order.', '-w,n,r, ^o1,o2'],
    ['The first takes the lamp. The second the pen.', 'o1>l, o2>p, l:h, p:h'],
    ['Now the first wants the pen, the second the lamp.', 'o1>p!, o2>l!'],
    ['And there they stand.', '+w, l:b, p:b'],
    ['And if the third line fails? Then the first two must go back.', '-w, l:g, p:g, +n, +r, n>r'],
    ['How do you make the circle impossible? Write reserve.', '^l,p'],
  ]),
  // When to reserve (task)
  sc(`a into the cart /v || b order placed /v || c money has arrived /v
      s $lamps=1
      x1 a thousand carts; nobody buys /h || x2 paid; and nothing left /h || x3 ordered; never paid /h`, [
    ['Three moments at which the lamp could be taken.', '-x1,x2,x3, a>b, b>c'],
    ['Very early?', 'a>s, s=0:h, +x1, a>x1'],
    ['Very late?', 's=1, c>s, +x2, c>x2'],
    ['In the middle?', 'b>s, s=0:h, +x3, b>x3'],
    ['Each one costs something.', '^x1,x2,x3'],
    ['Which one, and what do you do about its cost? Your turn.', '^a,b,c'],
  ]),
  // States (task)
  sc(`p PENDING_PAYMENT /h || a PAID /g || s SHIPPED /g || d DELIVERED /g
      c CANCELLED /b || r REFUNDED /v
      q money comes; but it is cancelled /h`, [
    ['The life of an order.', '-c,r,q, p>a, a>s, s>d'],
    ['It can end in other ways as well.', '+c, +r'],
    ['Imagine an arrow, and tell its story.', '^p,c'],
    ['When an order is cancelled, the goods go back on the shelf.', '^c'],
    ['And then money arrives?', '+q, q>c'],
    ['Which steps do you allow? Your turn.', '^p,a,s,d,c,r'],
  ]),
  // A photograph (task)
  sc(`p %product;name=Lamp;price=1499 /v || l %order_line;name=Lamp;price=1499 /g
      c a colleague: that is stored twice! /h || i invoice of 3 March /v
      n in May: the price is 1 799 /h`, [
    ['The name and price are here, and here too.', '-c,i,n, ^p,l'],
    ['A colleague wants to tidy up.', '+c, c>l'],
    ['On 3 March somebody ordered.', '+i, l>i'],
    ['In May the price changes.', '+n, n>p, p.price=1799:h'],
    ['Take the invoice out again. What must be on it?', '^i'],
    ['What do you answer? Your turn.', '^p,l'],
  ]),
  // The invoice (task)
  sc(`l0 lamp 1 499|pen 120|book 399
      s $subtotal=0 || c coupon: “ welcome10 ” /h || d $discount=? || v $shipping=? || t $total=?
      x “FREE4ALL”: unknown /b || n no coupon /v`, [
    ['The lines.', '-x,n, ^l0'],
    ['Add up.', 'l0>s, s=2 018:g'],
    ['A coupon. With spaces and in small letters, as people type.', 'c>d'],
    ['Unknown? Refuse. None? That is fine too.', '+x, +n, x>d!, n>d'],
    ['A percentage, but only up to a maximum. And shared among the lines.', '-x,n, ^d, d>l0'],
    ['Then shipping, then the total. Write of.', 'd>v, v>t'],
  ]),
  // Placing the order
  sc(`a cart /v || b prices /v || c calculate /v || d compare: what you saw /h || e reserve /h || f store /g || g event /g
      t one transaction /g
      r <db> Redis /v || x something fails: all undone /b`, [
    ['Seven steps.', '-r,x,t, a>b, b>c, c>d'],
    ['Has the price changed meanwhile? Then ask first.', '^d'],
    ['Reserve, store, tell.', 'd>e, e>f, f>g'],
    ['All in one transaction.', '+t, ^t'],
    ['One goes wrong? As if nothing had happened. Even the reservation.', '+x, x>e!, x>f!'],
    ['Redis does not take part. So the cart is emptied only afterwards.', '-x, +r, g>r'],
  ]),
  // Clicked twice
  sc(`c customer /v || s shop /g
      a POST /orders /v || b POST /orders /v
      q double click? repeated? or two lamps? /h
      k browser: Idempotency-Key 5e2c… /g`, [
    ['The same request comes twice.', '-q,k, c>a, a>s, c>b, b>s'],
    ['Look for the difference. There is none.', '^a,b'],
    ['Three possible stories.', '+q, s>q'],
    ['Grey out the button? Helps against the finger, not the network.', 'c:d'],
    ['Only the client knows. So let it say so.', 'c:v, +k, c>k, a=POST + 5e2c…:g, b=POST + 5e2c…:g'],
    ['The same key: the same intention.', 'a>s, b>s, q=the same one again:g'],
  ]),
  // Once per key (task)
  sc(`r1 key 5e2c; two lamps /v || r2 key 5e2c; again /v || r3 key 5e2c; three pens! /b
      t0 key|hash of the request|answer
      a action: place the order /g
      o order 17 /g || x action throws /h`, [
    ['The first with this key.', '-r2,r3,o,x, r1>t0, t00:h, t01:h'],
    ['Do it. And keep the answer.', '+o, t0>a, a>o, o>t0, t02:g'],
    ['The same one comes again.', '+r2, r2>t0'],
    ['It gets the answer from here. The action does not run.', 't0>r2, a:d'],
    ['The same key, but something else in it?', '+r3, r3>t0!'],
    ['And if the action fails, is the key used up? Write run.', 'a:g, +x, x>t0'],
  ]),
  // Orders at work
  sc(`c 100 customers /v || t 16 threads /h || l $lamps=10
      o >measured:4:420`, [
    ['First everyday life. The price has changed: ask first.', '-t,o, +o, o+=changed price: 409'],
    ['The same request twice.', 'o+=repeated: order 1 again'],
    ['Now the rush. Ten lamps.', '+t, c>t, t>l'],
    ['All at once.', 'c>t, c>t, t>l, t>l, l=4'],
    ['Ten.', 'l=0:h, o+=orders: 10'],
    ['And ninety friendly refusals. Not one too many.', 't>c!, o+=refused: 90; left: 0'],
  ]),
  // Nobody paid (task)
  sc(`j1 job in instance 1 /g || j2 job in instance 2 /g
      o %order 17;state=PENDING_PAYMENT;pay_until=12:00 /h
      s $lamps=0
      p the customer pays at 12:00:01 /v`, [
    ['Twelve o’clock. Nobody has paid.', '-p, ^o'],
    ['The job comes round.', 'j1>o'],
    ['In the other instance as well.', 'j2>o'],
    ['Both give the lamp back? Then there are two.', 'j1>s, j2>s, s=2:b'],
    ['And at this very moment somebody pays.', 's=0, +p, p>o'],
    ['Exactly one of them may win. Write cancelUnpaid.', '^j1,j2,p'],
  ]),
  // Three outcomes
  sc(`s shop /g || n network /d || p provider /h
      a yes /g || b no /b || c no idea /h
      c1 never arrived /v || c2 still working /v || c3 taken; only the answer is lost /v
      x treat it as “no”: charged twice /b`, [
    ['Inside a program: works, or an exception.', '-a,b,c,c1,c2,c3,x, ^s'],
    ['Over the network there is a yes …', '+a, s>n, n>p, p>a'],
    ['… and a no.', '+b, p>b!'],
    ['And a third one.', '+c, n>c!, n:b'],
    ['Behind it can stand any of these.', '+c1, +c2, +c3, c>c1, c>c2, c>c3'],
    ['Who says “no” here and tries again takes the money twice.', '+x, c3>x'],
  ]),
  // No card numbers (task)
  sc(`k customer: card number /v || f form of the provider /h || p provider /h
      s our server /g || t cardToken: tok_… /v
      l our logs; backups; memory /d`, [
    ['The customer types a card number.', '-t, ^k'],
    ['Into a form that comes from the provider.', 'k>f, f>p'],
    ['Back comes a token.', '+t, p>t'],
    ['Only that reaches us.', 't>s'],
    ['Now imagine the number had come this way instead. Where would it lie everywhere?', 's>l, l:h'],
    ['Why this detour? Your turn.', '^s,l'],
  ]),
  // Ten connections (task)
  sc(`p0 1|2|3|4|5|6|7|8|9|10
      t begin … call … commit /v || g provider: 2 seconds /h
      c catalogue; carts /v
      n $payments a second=?`, [
    ['A pool of ten connections.', '-n, ^p0'],
    ['A payment takes one, and calls the provider.', 't>p0, p00:h, t>g'],
    ['For two seconds it holds the connection. And does nothing.', '^g'],
    ['More payments come.', 't>p0, t>p0, p01:h, p02:h, p03:h, p04:h, p05:h, p06:h, p07:h, p08:h, p09:h'],
    ['All taken. And now somebody only wants to look at a lamp.', 'c>p0!, c:b'],
    ['Ten places, two seconds each. How many payments a second? Your turn.', '+n, ^n'],
  ]),
  // The right order (task)
  sc(`a call the provider /v || b store as PENDING; commit /v || c store the result /v || d invent our payment id /v
      x the process dies here … or here … or here /b
      q what do we know afterwards? /h`, [
    ['Four steps, no transaction round them.', '-x,q, ^a,b,c,d'],
    ['The process can die between any two.', '+x, x>a, x>b, x>c'],
    ['Suppose: called, then dead. And nothing written down?', '^a'],
    ['The money is gone, and nobody here knows of it.', '+q, a>q!'],
    ['After each step enough must be there to clear things up.', '^q'],
    ['In which order? Your turn.', '^a,b,c,d'],
  ]),
  // Pay (task)
  sc(`b begin: PENDING /v || g gateway.charge /h || f finish(id; outcome) /g
      y captured /g || n declined /b || e exception /h
      z the same key again /v || q what do we know then? /h`, [
    ['Write down first. Then call.', '-y,n,e,z,q, b>g'],
    ['Yes.', '+y, g>y, y>f'],
    ['No.', '+n, g>n, n>f'],
    ['Or an exception.', '+e, g>e!'],
    ['Which state is the right one now?', '+q, e>q'],
    ['And the second click must not call again. Write pay.', '+z, z>b!'],
  ]),
  // Store the result (task)
  sc(`a answer to the call /v || w webhook /v || j job that asks /v
      p %payment;state=PENDING;active_order=17 /h
      o %order 17;state=PENDING_PAYMENT /v
      x cancelled meanwhile /b`, [
    ['The result can come in three ways.', '-x, ^a,w,j'],
    ['Sometimes all three come.', 'a>p, w>p, j>p'],
    ['Only the first may have an effect.', '^p'],
    ['Captured: the order is told.', 'p>o'],
    ['And if that one has been cancelled? The money is here.', '+x, x>o, o.state=CANCELLED:b'],
    ['What then? Write finish.', '^p,o'],
  ]),
  // A lost answer
  sc(`c customer /v || s shop /g || p provider: money taken /h
      y %payment;state=PENDING /h
      j one minute later: the job asks /v
      n $charges=0`, [
    ['Pay.', '-j, c>s, s>p, n=1'],
    ['The answer gets lost.', 'p>s!'],
    ['“We are checking your payment.” That is the truth.', 's>c, ^y'],
    ['Impatient: again. The same key.', 'c>s, s>c, ^n'],
    ['No second call. Another card? Not while this one is open.', 'c>s!'],
    ['The job asks. Yes, it was paid.', '+j, j>p, p>j, j>y, y.state=CAPTURED:g, n=1:g'],
  ]),
  // The webhook (task)
  sc(`p provider /h || w POST /payments/webhook /g
      x anybody /b
      m1 captured /v || m2 captured; once more /v || m3 an older one; too late /v
      o %payment;state=PENDING /v`, [
    ['Do not ask: be called.', '-x,m1,m2,m3, p>w, w>o'],
    ['The address is public.', '+x, x>w'],
    ['Messages come.', '+m1, m1>w'],
    ['Some twice.', '+m2, m2>w'],
    ['Some in the wrong order. Some never.', '+m3, m3>w'],
    ['What must the endpoint take care of? Your turn.', '^w'],
  ]),
  // The signature (task)
  sc(`h0 time: 1775023200|signature: 9f2c…
      b body: exactly these bytes /v || s secret /h || m HMAC-SHA-256 /g
      q the same? /h || c now: at most 5 minutes apart? /h
      x yesterday’s message; sent again /b`, [
    ['A time and a signature stand in the header.', '-q,c,x, ^h0'],
    ['Time, dot, body: calculate it yourself.', 'h0>m, b>m, s>m'],
    ['Compare.', '+q, m>q, h0>q'],
    ['Somebody recorded a genuine message yesterday.', '+x, x>h0'],
    ['The signature is right! Only the time gives it away.', '+c, x>c!'],
    ['And whatever arrives, never an exception. Write valid.', '^q,c'],
  ]),
  // Everything at once
  sc(`f <file> compose.yaml /v
      a app /g || d <db> PostgreSQL /v || r <db> Redis /v
      w1 wait until it is healthy /h || w2 volume: keeps the data /g
      l1 your laptop /v || l2 the new colleague: ten minutes /g`, [
    ['One file describes everything.', '-a,d,r,w1,w2,l1,l2, ^f'],
    ['Up. Three containers.', '+d, +r, f>d, f>r'],
    ['The app waits until the database answers. Started is not ready.', '+w1, +a, d>w1, w1>a'],
    ['And then it connects.', 'a>d, a>r'],
    ['Throw the container away: the data stays.', '+w2, w2>d'],
    ['The same on every laptop.', '+l1, +l2, f>l1, f>l2'],
  ]),
  // Connection refused (task)
  sc(`l laptop: psql -h localhost /v
      a container app /g || d container db: PostgreSQL /v
      u localhost:5432 /h
      x connection refused /b`, [
    ['The database runs in a container. From the laptop it can be reached.', '-u,x, l>d'],
    ['The app also runs in a container.', '^a'],
    ['Its setting says this.', '+u, u>a'],
    ['It looks for the database. Where?', 'a>u'],
    ['Refused.', '+x, u>x!'],
    ['Each container is a small computer of its own. So why? Your turn.', '^a,u'],
  ]),
  // Which tests
  sc(`p prices: pure functions~420 /g
      m the promises: the real application; several threads~420 /v
      a0 200 buyers; 30 pieces|8 threads
      b0 8 requests; one key|1 order
      c0 16 requests; 4 keys|1 charge
      d real PostgreSQL /h`, [
    ['Prices: a hundred cases in a millisecond.', '-m,a0,b0,c0,d, ^p'],
    ['The promises need more.', '+m'],
    ['Never sell too many.', '+a0, a00:g, a01:g'],
    ['One click, one order.', '+b0, b00:g, b01:g'],
    ['Never charge twice.', '+c0, c00:g, c01:g'],
    ['Locks and conditional updates are the database’s job. So use the real one.', '+d'],
  ]),
  // What to watch (task)
  sc(`y you; at three in the morning /h
      a PENDING for over 15 minutes /v || b CPU above 70 percent /v || c no order for 30 minutes at noon /v
      d answers with 5xx above 2 % /v || e one refused card /v
      q does a customer feel it? /g`, [
    ['The telephone may ring for three reasons.', '-q, ^y'],
    ['Five suggestions.', '^a,b,c,d,e'],
    ['Imagine each one at night.', 'a>y, b>y, c>y, d>y, e>y'],
    ['Do you have to get up for it?', '+q, ^q'],
    ['Or is it only a number that looks unusual?', 'a>q, b>q, c>q, d>q, e>q'],
    ['Which three? Your turn.', '^a,b,c,d,e'],
  ]),
  // Deploy at noon (task)
  sc(`l load balancer /v || i1 old instance /h || i2 new instance /g
      p provider /v || y %payment;state=PENDING /h
      t signal: please stop /b || k … or simply killed /b`, [
    ['Noon. A payment is running.', '-t,k,i2, l>i1, i1>y, i1>p'],
    ['A new version is coming.', '+i2'],
    ['The old one gets the signal. In the middle of waiting.', '+t, t>i1'],
    ['Should new requests still go there?', 'l>i1, l>i2'],
    ['And what if it just goes out?', '+k, k>i1!, i1:d'],
    ['Look at what is already written down. What should happen? Your turn.', '^y'],
  ]),
  // What is missing (task)
  sc(`s our shop /g || o opening day /h
      a GET /orders/{id}: whoever knows the id /v || b commit; then the process dies; no mail /v
      c prices without tax /v || d one database per module /v || e PostgreSQL instead of Redis /v`, [
    ['Small, and some things were left out on purpose.', '-a,b,c,d,e, ^s'],
    ['An order has an address in it. Who may read it?', '+a, a>s'],
    ['Paid, stored. And the mail?', '+b, b>s'],
    ['And more suggestions from the team.', '+c, +d, +e'],
    ['Imagine the opening day.', '^o'],
    ['What do you close before that? Your turn.', '^a,b,c,d,e'],
  ]),
  // When to split (task)
  sc(`t 40 developers /h || q “when do you take a module out?” /b
      c catalog: read a lot /v || n notifications: hears events /v || p payments /v || o orders /v || s stock /v
      x order + reservation: one transaction /g`, [
    ['Two years later. The question in the interview.', '-x, ^t,q'],
    ['Look at the arrows. Who needs whom?', 'o>c, o>s, p>o, n>o'],
    ['Whom does nobody miss if it goes?', '^c,n'],
    ['And what is held together by one transaction?', '+x, o>x, s>x'],
    ['Because it is large? Or for a real reason?', '^t'],
    ['When, which one first, and what would you lose? Your turn.', '^c,n,p,o,s'],
  ]),
  // What next
  sc(`a unique keys /g || b conditional updates /g || c states written down /g || d the right order of steps /g
      p the three promises hold /g
      s1 stock /h || k Kafka /h || s2 payments /h
      q and the one transaction? /b`, [
    ['The means were simple.', '-p,s1,k,s2,q, ^a,b,c,d'],
    ['A hundred people, one lamp. It holds.', '+p, a>p, b>p, c>p, d>p'],
    ['P5 takes the shop apart.', '+s1, +s2'],
    ['Kafka carries the news.', '+k, s1>k, k>s2'],
    ['And then one thing is missing that was so convenient here.', '+q, ^q'],
    ['Now you know what you would be giving up.', '^p,q'],
  ]),
];

export default { 'p4-shop-monolith': lesson(['Real money', 'Three promises', 'One or many', 'Roadmap', 'Six parts', 'The wrong arrow', 'Borders with a test', 'One join away', 'No double', 'Share out', 'The catalogue', 'Would a cache help?', 'An old price', 'Where does it live?', 'A hash', 'Add or set', 'Set a quantity', 'The cart at work', 'Redis is full', 'The last lamp', 'Ways out', 'Reserve', 'When to reserve', 'States', 'A photograph', 'The invoice', 'Placing the order', 'Clicked twice', 'Once per key', 'Orders at work', 'Nobody paid', 'Three outcomes', 'No card numbers', 'Ten connections', 'The right order', 'Pay', 'Store the result', 'A lost answer', 'The webhook', 'The signature', 'Everything at once', 'Connection refused', 'Which tests', 'What to watch', 'Deploy at noon', 'What is missing', 'When to split', 'What next'], s) };
