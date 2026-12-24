import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', S = 'Scope', TQ = 'Tests, questions', R = 'Rules';

const stock = [
  sc(`c $cups=10 || b twelve press “buy” /v || o ten get one /g || x two: “sold out”, BEFORE paying /h || y paid and no cup /b`, [
    ['Ten cups.', '-b,o,x,y, ^c'],
    ['Twelve customers, the same second.', '+b, b>c'],
    ['Ten are happy.', '+o, c>o, c=0:h'],
    ['Two hear no, in time.', '+x, c>x!'],
    ['What must never happen.', '+y, y:b'],
    ['Not one too many. That is the whole question.', '-y, ^c, L0'],
  ], '10 cups, 12 buyers, 0 oversold'),
  sc(`a in the cart /v || b at checkout /v || c after paying /v
      a1 blocked for hours by people who only look /b || b1 15 minutes; then free again /g || c1 paid; but gone /b`, [
    ['WHEN do you put something aside?', '-a1,b1,c1, ^a,b,c'],
    ['Already in the cart?', 'a>>a1'],
    ['Only after paying?', 'c>>c1'],
    ['In between.', 'b>>b1'],
    ['One question, and half the design hangs on it.', '^b, L0'],
  ], 'checkout → reserve(15 min) → pay → commit | release'),
  sc(`h $on the shelf=10 || r $promised=0 || a $available=10
      m reserve(3) /h || s ship(3) /g || l release(3) /v`, [
    ['Three numbers.', '-m,s,l, ^h,r,a'],
    ['Somebody wants three.', '+m, m>r, r=3:h, a=7:h'],
    ['They are still on the shelf! Only promised.', '^h'],
    ['Sent: now they are gone.', '+s, s>h, h=7, r=0'],
    ['Or not paid: the promise is taken back.', '+l, l>r, h=10, r=0, a=10:g'],
    ['Available is calculated. Never stored.', '^a, L0'],
  ], 'int available() { return onHand - reserved; }'),
  sc(`a A /v || s $available=1 || b B /v || x −1: the eleventh cup /b || u condition IN the command /g || r A: 1 row /g || q B: 0 rows /h`, [
    ['The last one.', '-x,u,r,q, ^s'],
    ['A reads 1. B reads 1.', 'a>s, b>s, L0!'],
    ['Both take it.', 's=−1:b, +x'],
    ['Between looking and taking there was a gap.', '^x'],
    ['Put the question into the change.', '-x, s=1, +u, L1'],
    ['The row lets one through. The other hears 0.', '+r, s=0:g, +q'],
  ], 'if (stock.available() >= 1) stock.reserve(1);\nUPDATE stock SET reserved = reserved + 1 WHERE sku = ? AND on_hand - reserved >= 1'),
  sc(`o order: 2 cups; 1 kettle /v || c cup: 7 there /g || k kettle: 0 there /b
      p1 order 1: cup; then kettle /v || p2 order 2: kettle; then cup /v || s everybody sorted by name /g`, [
    ['The cups: put aside.', '-p1,p2,s, o>c, c=cup: 5 there:h'],
    ['The kettle: none.', 'o>k!'],
    ['Then the cups back. Nobody wants half.', 'c=cup: 7 there:g'],
    ['Two orders, the other way round?', '+p1,p2, p1>c, p2>k'],
    ['Each waits for the other.', 'p1>k!, p2>c!'],
    ['Always in the same order.', '+s, p2=order 2: cup; then kettle:g, L0'],
  ], 'new TreeMap<>(lines).forEach((sku, n) -> …);'),
  sc(`r %Reservation R1;order=O1;until=10:15;state=ACTIVE /h || p payment 10:14 /g || t timer 10:15 /v || x given back though paid /b`, [
    ['A raised number is not enough. For WHOM? Until when?', '-p,t,x, ^r'],
    ['Paid.', '+p, p>r, r.state=COMMITTED:g'],
    ['A moment later the timer comes.', '+t, t>r'],
    ['Give back? Then it is gone, though paid.', '+x, x:b'],
    ['Only whoever finds ACTIVE may do something.', '-x, t:d, L0'],
    ['Exactly one of the two wins.', '^r'],
  ], 'if (r.state != ACTIVE) return false; r.state = COMMITTED;'),
  sc(`n NEW /v || r RESERVED /h || p PAID /g || k PACKED /g || s SHIPPED /g || d DELIVERED /g
      c CANCELLED /b || b RETURNED /h || l %line;cup=300;quantity=2 /v`, [
    ['The way of an order.', '-c,b,l, n>r, r>p'],
    ['Packed, sent, there.', 'p>k, k>s, s>d'],
    ['Cancel? Until it is packed.', '+c, r>c, p>c'],
    ['Afterwards: no.', 's>c!'],
    ['Then only send back.', '+b, d>b'],
    ['The price stands in the line, as it was then.', '+l, L0'],
  ], 'record OrderLine(String sku, int quantity, long unitPrice) {}'),
  sc(`a reserve R1 /g || b pay P1 /g || c commit /g || d send ✗ /b
      u1 release R1 /h || u2 give money back P1 /h || s pile of ways back /v`, [
    ['Three systems. No common transaction.', '-b,c,d,u1,u2, ^a'],
    ['After each step put the way back on the pile.', '+u1, a>u1'],
    ['Next.', '+b, a>b, +u2, b>u2'],
    ['Something breaks.', '+d, b>d!'],
    ['Take from the top: money back.', 'd>u2, b:d, L0'],
    ['Then the cups. Clean again.', 'u2>u1, a:d'],
  ], 'undo.push(() -> inventory.release(r)); … catch → while (!undo.isEmpty()) undo.pop().run();'),
  sc(`y you /v || p payment service /g || t no answer /b
      a SUCCEEDED → commit /g || b DECLINED → give back /b || c UNKNOWN → ask again /h || x give back; and it was paid /b`, [
    ['Pay, please.', '-t,a,b,c,x, y>p'],
    ['Silence.', '+t, p>t!'],
    ['Then it did not work?', '+x, x:b'],
    ['Perhaps it did. There are THREE answers.', '-x, +a, +b, +c'],
    ['Ask again, with the same number.', 'y>p O1, L0'],
    ['It knows it already: paid. Only once.', 'p>a, t:d'],
  ], 'provider.charge(key = orderId, amount)'),
  sc(`o cup + kettle → Delhi area /v
      a Pune: 5 cups /v || b Delhi: 2 cups; 3 kettles /g || c Goa: 1 kettle /v
      p one parcel /g || q two parcels: dearer /h`, [
    ['Three stores.', '-p,q, ^a,b,c'],
    ['Who has EVERYTHING?', 'o>b, a,c:d'],
    ['One parcel.', 'b>>p'],
    ['Several have it? The nearest.', '^b, L0'],
    ['Nobody? Only then divide.', 'b:d, a,c:v, -p, a>>q, c>q'],
    ['The best division is difficult. Good enough is enough.', '^q'],
  ], 'warehouses.filter(hasAll).min(distance).or(this::greedySplit)'),
  sc(`s $shelf says=6 || c $computer says=7 || w why? /h
      m1 +10 RECEIVED /g || m2 −2 SHIPPED O1 /v || m3 −1 CORRECTION broken /b`, [
    ['They do not agree.', '-m1,m2,m3, ^s,c'],
    ['A bare number cannot explain itself.', '^w'],
    ['Write down each movement.', '-w, +m1, c=10'],
    ['With its reason.', '+m2, c=8'],
    ['Counted, one is broken: also a movement.', '+m3, c=7:g, s=7:g'],
    ['The sum must be the number. One can check that every night.', '^m1,m2,m3, L0'],
  ], 'onHand == movements.stream().mapToInt(Movement::delta).sum()'),
  sc(`b 50 000 buyers /v || r one row /b || n $per second=1 000 || q queue of waiting ones /b
      a 10 rows with a tenth each /g || c counter in front: sends most away early /h || e remainders are spread /d`, [
    ['Start of the sale.', '-q,a,c,e, b>r'],
    ['All want the same row. One after another.', '+q, r>q!'],
    ['The answer is right. But late.', '^n'],
    ['Divide the row into ten.', '-q, r:d, +a, b>a, n=10 000:g, L0'],
    ['In the end one here, one there is left.', '+e'],
    ['Or a counter in front. But the row decides.', '+c'],
  ], 'bucket = random(10); UPDATE … WHERE sku = ? AND bucket = ? AND …'),
  qa('How do you test, what is asked?', [['50 threads; 10 cups', '10 win; 0 left', 'Each time.'], ['another quantity', 'only the difference', 'Or anew.'], ['set of three', 'take it apart first', 'Then reserve.'], ['returned', 'a movement', 'After checking.']], 'Never less than 0, never more than there was.'),
  qa('What to remember.', [['numbers', 'shelf; promised', 'The rest is calculated.'], ['last one', 'condition in the UPDATE', 'No gap.'], ['several', 'sorted; all or nothing', 'No deadlock.'], ['promise', 'with an end', 'One wins.'], ['number wrong?', 'movements', 'They explain it.']], 'Reserve → charge → commit → send.'),
];

const meet = [
  sc(`q six people; Tuesday 10–11 /v || a Elm: 4 /d || b Oak: 8 /g || c Hall: 80 /h || i six invitations /v || w Bob already has something /h`, [
    ['A room, please.', '-i,w, ^q'],
    ['Too small.', 'q>a!'],
    ['Fits.', 'q>b, a:d'],
    ['Invite.', 'b>>i'],
    ['And say who already has something.', '+w, i>w'],
    ['Rooms, people, time. Three things.', '^b,i, L0'],
  ], 'scheduler.book("Review", 10:00, 11:00, guests, needs: 6 seats)'),
  sc(`r Oak 10–11 /g || r2 second meeting in Oak /b || p Bob 10–11 /v || p2 second invitation for Bob /h
      n not possible: hard /b || h a note: soft /h`, [
    ['Not everything is the same.', '-n,h, ^r,p'],
    ['Two meetings in one room?', 'r2>r!'],
    ['Never.', 'r2>>n'],
    ['Two invitations for one person?', 'p2>p'],
    ['Happens every day. They decide themselves.', 'p2>>h'],
    ['So: the room says yes or no, the person only gets a list.', '^n,h, L0'],
  ], 'room.calendar.tryBook(range) → boolean   ·   person.calendar.conflicts(range) → List'),
  sc(`_~350 || m meeting 10–11~300 /g
      _~50 || a 9–10~296 /v || _~308 || c 11–12~296 /v
      _~200 || b 9:30–10:15~225 /h
      _~50 || d 9–12~900 /h
      r starts before the other ends; BOTH ways round /g`, [
    ['When do two collide?', '-a,b,c,d,r, ^m'],
    ['Only touches: no.', '+a,c'],
    ['Partly.', '+b, b:b'],
    ['All round it. This one gets forgotten.', '+d, d:b'],
    ['One sentence for all cases.', '+r, L0'],
    ['The end does not belong to it. So 9–10 and 10–11 are friends.', '^a,m'],
  ], 'return start < o.end && o.start < end;'),
  sc(`t0 09:00–10:00|10:00–11:30|14:00–15:00
      n new: 11:30–12:30 /h || q the last one that starts before 12:30 /v || y ends 11:30: fits /g || x look at all /b`, [
    ['The calendar of one room, sorted.', '-q,y,x, ^t0'],
    ['A new one.', '^n'],
    ['Compare with all?', '+x, n>x'],
    ['Not needed. Only ONE can be in the way.', '-x, +q, n>q, q>t0'],
    ['The one just before.', 't01:h'],
    ['Finished in time? Then all earlier ones too.', '+y, t01:g, L0'],
  ], 'var e = byStart.lowerEntry(end); return e == null || e.getValue() <= start;'),
  sc(`q six people; projector /v || a Elm 4~60 /v || b Oak 8; projector~120 /v || c Pine 10; no projector~150 /v || d Hall 80; projector~440 /v`, [
    ['Which room?', '^q'],
    ['Too small. No projector.', 'a:d, c:d'],
    ['Two are left.', 'b:h, d:h'],
    ['The hall? Then the next eighty have none.', 'd:b'],
    ['The smallest that fits.', 'd:v, b:g, L0'],
    ['Taken? Try the next one.', '^d'],
  ], 'filter(fits).sorted(comparingInt(Room::capacity)).filter(r -> r.tryBook(range)).findFirst()'),
  sc(`a Ana: Oak 10–11 /v || o Oak: free /g || b Ben: Oak 10:30–11:30 /v || x both in it /b || l tryBook: check + write in; locked /g || n next room /h`, [
    ['Both see: free.', '-x,l,n, a>o, b>o'],
    ['Both click.', '+x, o:b'],
    ['Asking and writing in as one piece.', '-x, +l, a>l, l>o, o=Oak: Ana:g, L0'],
    ['Ben: no.', 'b>l, l>b!'],
    ['Then the next room.', '+n, b>n'],
    ['One lock per ROOM. The others go on.', '^l'],
  ], 'synchronized boolean tryBook(Range r) { … }'),
  sc(`_~50 || a Ana 9–12~540 /v || _~45 || c Cem 12:15–13~135 /v
      _~140 || b Bob~90 /h
      f $free from=09:00 || r 13:00 /g || x after Bob: 10:00? Ana is still busy /b`, [
    ['When does everybody have an hour?', '-r,x, ^a,b,c'],
    ['Go through, sorted by start.', 'f=12:00, ^a'],
    ['Bob, inside Ana’s. Free from 10?', '+x, f=10:00:b'],
    ['No! Ana lasts longer. Take the LATER one.', '-x, f=12:00:g, L0'],
    ['12 to 12:15: too short.', '^c'],
    ['13:00.', 'f=13:00:g, +r'],
  ], 'if (r.start() - freeFrom >= duration) return freeFrom; freeFrom = Math.max(freeFrom, r.end());'),
  sc(`e0 09:00|09:30|10:00|10:00|11:00
      e1 +1|+1|−1|+1|−1
      n $at once=0 || m $rooms needed=0`, [
    ['How many rooms does a day need?', '^e0'],
    ['Start: plus one.', 'e10:g, n=1, m=1'],
    ['Another one starts.', 'e11:g, n=2:h, m=2:h'],
    ['One ends. First the end …', 'e12:v, n=1'],
    ['… then the start at the same time. Otherwise one room too many.', 'e13:g, n=2'],
    ['The highest number is the answer.', 'e14:v, n=1, m=2:g, L0'],
  ], 'if (!ends.isEmpty() && ends.peek() <= start) ends.poll(); ends.add(end);'),
  sc(`o old: 10–11 /g || n new: 10:30–11:30 /h || x first delete; then the new one is taken: both gone /b || y first book: collides with ITSELF /b || l under the lock: out; try; otherwise back in /g`, [
    ['Move by half an hour.', '-x,y,l, ^o,n'],
    ['Delete, then book?', '+x, x:b'],
    ['Book, then delete?', '-x, +y, n>o!'],
    ['In one piece, and nobody looks on.', '-y, +l, L0'],
    ['Old one out, new one in.', 'o:d, n:g'],
    ['Does not work? Then the old one is back.', 'o:g, n:b, L1'],
  ], 'remove(old);\nif (!tryBook(next)) { add(old); return false; }'),
  sc(`r %rule;every=Monday 09:00;end=never;except=28 Dec /g
      d0 7 Dec|14 Dec|21 Dec|28 Dec|4 Jan|… || x ten thousand rows /b || m moved once: a meeting of its own /h`, [
    ['Every Monday. For ever.', '-r,m,d0, ^x'],
    ['Store them all?', 'x:b'],
    ['Store the RULE.', '-x, +r, L0'],
    ['And calculate the dates that somebody wants to see.', '+d0, r>d0'],
    ['Between the years: not.', 'd03:b'],
    ['Once at another time? An exception, plus one of its own.', '+m, d03>m'],
  ], 'record Weekly(LocalDate first, int everyWeeks, LocalDate last, Set<LocalDate> except) {}'),
  sc(`b Berlin: 09:00 /g || u $UTC=08:00 || d $Delhi=13:30 || s 29 March: the clock is changed /h || x stored as UTC: suddenly 10:00 /b`, [
    ['Every Monday at nine, in Berlin.', '-s,x, ^b'],
    ['In UTC that is eight, in Delhi half past one.', '^u,d'],
    ['Then summer time comes.', '+s'],
    ['Stored as a fixed moment? Everybody comes at ten.', '+x, x:b'],
    ['Store “nine o’clock” AND “Berlin”.', '-x, u=07:00:h, d=12:30:h, L0'],
    ['Nine stays nine. The others move.', '^b'],
  ], 'date.atTime(LocalTime.of(9, 0)).atZone(ZoneId.of("Europe/Berlin")).toInstant()'),
  sc(`m meeting /g || a Ana: YES /g || b Bob: NO /b || c Cem: OPEN /h
      i %Invitation;person=Bob;answer=NO;version=1 /v || f nobody comes: room free after 10 min /g`, [
    ['Bob says no. Where do you write that?', '-i,f, m~a, m~b, m~c'],
    ['To Bob? He only refuses THIS one.', '^b'],
    ['Between meeting and person there is something.', '+i, b>i, L0'],
    ['Moved? A new version, all answers open again.', 'i.version=2:h, i.answer=OPEN:h, a=Ana: OPEN:h'],
    ['Nobody comes?', 'm:b'],
    ['Then give the room back by itself.', '+f'],
  ], 'record Invitation(String meeting, String person, boolean required, Answer answer, int version) {}'),
  qa('How do you test, what is asked?', [['by chance', 'against the simple way', 'The same yes and no?'], ['10 min for cleaning', 'longer in the room', 'Not in the meeting.'], ['all full', 'waiting list', 'A cancellation wakes it.'], ['the boss', 'priority', 'Move, and tell them.']], 'The slow, clear solution checks the quick one.'),
  qa('What to remember.', [['collide?', 'one sentence', 'End does not count.'], ['room', 'sorted by start', 'One neighbour.'], ['choose', 'smallest that fits', 'And try to book.'], ['all free?', 'take the later end', 'max.'], ['every Monday', 'rule + place', 'Not UTC.']], 'Filter → smallest first → try → invite.'),
];

const library = [
  sc(`q “A book is borrowed.” /v || c class Book { boolean borrowed } /b || e0 1|2|3|4|5 || w which of the five? /h`, [
    ['The easiest question of all.', '-e0,w, ^q'],
    ['A yes-or-no in Book.', 'q>c, L0!'],
    ['But there are five of them on the shelf.', '+e0'],
    ['The third one is out.', 'e02:b'],
    ['What is “borrowed” now?', '+w, c>w!'],
    ['That is the trap. Everybody runs into it who begins at once.', '^c'],
  ], 'class Book { boolean borrowed; }   // which of the five?'),
  sc(`a borrow: a COPY (barcode) /g || b reserve: a TITLE (ISBN) /h
      c search /v || d give back /v || e longer please /v || f fine /v`, [
    ['What can one do?', '-a,b, ^c,d,e,f'],
    ['Borrow: this one, in my hand.', '+a, L0'],
    ['Wait: for ANY of them.', '+b, L1'],
    ['Two different things.', '^a,b'],
    ['Whoever reserves a copy waits for number 3 while number 5 is lying there.', 'b:g'],
  ], 'checkout(member, barcode)\nhold(member, isbn)'),
  sc(`b %Book;isbn=978…;title=Java /v || c %Copy;barcode=C3;state=ON LOAN /h || m %Member;kind=STUDENT /v || l %Loan;copy=C3;member=Ana;due=14 May /g`, [
    ['The title. Never changes.', '-c,m,l, ^b'],
    ['The thing. Gets old, gets lost.', '+c, b~c'],
    ['The person.', '+m'],
    ['And who has what since when?', '+l, c~l, m~l'],
    ['Student: 3 books, 14 days. Teacher: 10, 30. Numbers, not classes.', '^m, L0'],
    ['Five copies of one title: one Book, five Copies.', '^b,c'],
  ], 'enum MemberType { STUDENT(3, 14), TEACHER(10, 30); … }'),
  sc(`a AVAILABLE /g || o ON LOAN /h || h ON HOLD SHELF /v || l LOST /b || r REPAIR /d`, [
    ['On the shelf.', '^a'],
    ['Borrowed.', 'a>o'],
    ['Back. Nobody waiting: shelf.', 'o>a'],
    ['Somebody waiting: put aside for them.', 'o>h'],
    ['Collected. Or not collected: the next one.', 'h>o, h>a'],
    ['Lost, broken: not available.', 'o>l, a>r, L0'],
  ], 'loan open ⇔ state == ON_LOAN'),
  sc(`m member active? /h || n fewer than 3? /h || f fine below the limit? /h || c copy free; or put aside for her? /h
      l Loan; due in 14 days /g || r Refused: “fine open” /b`, [
    ['Ana wants to borrow. Four questions.', '-l,r, ^m,n,f,c'],
    ['All right.', 'm>n, m,n:g'],
    ['Good.', 'n>f, f>c, f,c:g'],
    ['Only NOW change something.', 'c>>l'],
    ['One no? Say why.', '-l, f:b, f>>r!'],
    ['Not an exception. A no is an ordinary answer.', '^r, L0'],
  ], 'sealed interface Checkout { record Ok(Loan l)…; record Refused(String why)…; }'),
  sc(`c C3 comes back /v || a 1 close the loan; fine? /h || b 2 is somebody waiting? /h || d 3 tell them /h
      q0 Bob|Cem|Dia || s shelf /d || h put aside for Bob: 3 days /g`, [
    ['On the counter.', '-h, ^c'],
    ['Finish this loan, calculate.', 'c>a, L0'],
    ['Simply onto the shelf?', '^s'],
    ['First ask: is somebody waiting?', 'a>b, b>q0, q00:h'],
    ['Bob. Put aside.', 'q0>h, +h'],
    ['And write to him.', 'b>d'],
  ], 'Loan l = openLoans.remove(barcode); fine = policy.fine(l.due(), today);'),
  sc(`q0 Bob|Cem|Dia || c C3: put aside for Bob until Friday /g || n $today=Wednesday || x Cem gives up /h`, [
    ['Whoever came first gets it.', '-x, ^q0'],
    ['Bob has three days.', 'q00:g'],
    ['Saturday. He has not come.', 'n=Saturday:h, c:b'],
    ['Then the next one.', 'q00=–:d, q01:g, c=C3: put aside for Cem:g'],
    ['In between somebody no longer wants to.', '+x, q01=–:d, q02:g, c=C3: put aside for Dia:g'],
    ['One per person, in turn, and removable in the middle.', '^q0, L0'],
  ], 'Map<String, LinkedHashMap<String, Hold>> holds;   // ISBN → member → hold'),
  sc(`d $due=14 May || a longer: 28 May /g || b longer: 11 June /g || c a third time: no /b || w somebody waiting: no /b || x a new loan? counted twice /b`, [
    ['Not finished reading.', '-a,b,c,w,x, ^d'],
    ['Longer. The SAME loan, a new date.', '+a, d=28 May:g'],
    ['Again.', '+b, d=11 June:h'],
    ['Enough.', '+c'],
    ['Does somebody else want it?', '+w, L0'],
    ['Making a new loan? Then the statistics lie.', '+x'],
  ], 'if (hasWaiting(isbn) || loan.renewals() == 2 || today.isAfter(loan.due())) refuse'),
  sc(`a 14 May~60 /g || a1 0 /g
      b 15 May~90 /h || b1 5 /h
      c 20 May~180 /h || c1 30 /h
      d 30 June~440 /b || d1 100: not more /b`, [
    ['Due on 14 May. On the day itself: nothing.', '-b,c,d,b1,c1,d1, ^a1'],
    ['One day late.', '+b, +b1'],
    ['Six days.', '+c, +c1'],
    ['47 days: would be 235. But there is a limit.', '+d, +d1'],
    ['Two dates in, a number out. Three borders to test.', '^a1,b1,d1, L0'],
  ], 'Math.min(cap, rate * Math.max(0, DAYS.between(due, returned)))'),
  sc(`x go through 200 000 titles /b || q “java concurrency” /v
      j0 java|1|2|4
      c0 concurrency|2|3|
      r 2 /g`, [
    ['Look through each title?', '-j0,c0,r, q>x!'],
    ['Turn it round: from the WORD to the books.', '-x, +j0, +c0, L0'],
    ['Java: 1, 2, 4.', 'q>j0, j01:h, j02:h, j03:h'],
    ['Concurrency: 2, 3.', 'q>c0, c01:h, c02:h'],
    ['Which one is in both?', 'j02:g, c01:g'],
    ['That is how every search engine works.', '+r, c0>r, L1'],
  ], 'Map<String, Set<String>> index;\nresult.retainAll(index.getOrDefault(word, Set.of()))'),
  sc(`a machine 1 /v || m $open loans=2 || b machine 2 /v || x 4 books; 3 allowed /b || u count + condition in ONE command /g`, [
    ['Ana has two, three are allowed. Two machines.', '-x,u, ^m'],
    ['Both read 2.', 'a>m, b>m'],
    ['Both say yes.', 'm=4:b, +x'],
    ['Different copies! A lock per copy would not have helped.', '^x'],
    ['The limit belongs to the PERSON.', '-x, m=2, +u, L0'],
    ['The second one changes 0 rows: no.', 'a>u, u>m, m=3:g, b>u, u>b!'],
  ], 'UPDATE member SET open_loans = open_loans + 1 WHERE id = ? AND open_loans < 3'),
  sc(`j every morning: one job /g || a due the day after tomorrow: note /h || b too late: warning /b || c not collected: next one /v || t a timer per loan /d || x runs twice: two letters? /b`, [
    ['A timer for each book?', '-j,a,b,c,x, ^t'],
    ['One job in the morning is enough.', '-t, +j'],
    ['Only what is due soon. Sorted by date.', '+a, j>a, L0'],
    ['Too late.', '+b, j>b'],
    ['Lying there too long.', '+c, j>c'],
    ['Runs twice? Note that the letter has gone out.', '+x, x:d'],
  ], 'dueIndex.headMap(today.plusDays(2), true)'),
  qa('How do you test, what is asked?', [['by chance', 'free AND waiting?', 'Must never be.'], ['several houses', 'place at the copy', 'Pick-up place.'], ['lost', 'close; pay', 'State LOST.'], ['e-books', 'n licences', 'End by themselves.']], 'Never: one on the shelf, and somebody waiting for it.'),
  qa('What to remember.', [['Book; Copy', 'two things', 'Title and thing.'], ['who has it?', 'Loan', 'A thing of its own.'], ['waiting', 'for the title', 'Any one will do.'], ['back', 'first ask the list', 'Then shelf.'], ['limit', 'at the person', 'One command.']], 'Borrow → back → fine → the next one.'),
];

const atm = [
  sc(`c card /v || p PIN /v || a 800 /v || b <db> account: a number /g || k <box> cassette: paper /h
      x debited; but jammed /b || y paid out; but not debited /b`, [
    ['Card, PIN, amount.', '-x,y, c>p, p>a'],
    ['Two worlds: a number far away …', 'a>b'],
    ['… and paper in a box.', 'a>k'],
    ['The one has happened, the other has not?', '+x, b>x!'],
    ['Or the other way round.', '+y, k>y!'],
    ['Both must agree in the end. That is the question.', '^b,k'],
  ]),
  sc(`a Atm: the course /g || b interface Bank /v || d interface Dispenser /v || j interface Journal /v || c Clock /d
      t in the test: false ones /g`, [
    ['Withdraw, look at the balance. No more today.', '-t, ^a'],
    ['Verify, hold, commit, release.', 'a>b'],
    ['Give out notes. Says how many REALLY.', 'a>d'],
    ['Write down what you are about to do.', 'a>j'],
    ['Handed in, all of them.', '^b,d,j,c, L0'],
    ['So a jam can be tested without a machine.', '+t'],
  ], 'new Atm(bank, dispenser, journal, clock)'),
  sc(`i IDLE /d || p PIN ENTRY /h || m MENU /v || d DISPENSING /g || w “withdraw” without a card /b`, [
    ['Waiting.', '-w, ^i'],
    ['Card.', 'i>p'],
    ['PIN right.', 'p>m'],
    ['Amount.', 'm>d'],
    ['Finished, card out.', 'd>i'],
    ['Something at the wrong time? The first line says no.', '+w, w>d!, L0'],
  ], 'expect(State.MENU);   // first line of withdraw()'),
  sc(`k keypad: encrypts /g || a machine A /v || a2 machine B /v || b bank: checks and COUNTS /g || n $wrong=0 || x each counts itself: 3 per machine /b`, [
    ['The machine never knows the right PIN.', '-x, k>a'],
    ['The bank only says yes or no.', 'a>b, b>a'],
    ['Wrong.', 'n=1:h'],
    ['Off to the next machine. Wrong.', 'a2>b, n=2:h'],
    ['If each one counted itself, a thief would have three at EVERY one.', '+x, x:b'],
    ['Third time: blocked. Everywhere.', '-x, n=3:b, b:b, L0'],
  ], "try { bank.verify(card, pin); } finally { Arrays.fill(pin, '0'); }"),
  sc(`a 800 please /v || r $rest=800
      h0 note|500|200|100
      n0 there|1|4|0
      g largest first: does not work /b || y 200 + 200 + 200 + 200 /g`, [
    ['The largest first, as always.', '-g,y, ^n0'],
    ['One of 500.', 'n01=0:h, r=300'],
    ['One of 200. 100 are missing.', 'n02=3:h, r=100:b'],
    ['There are none.', 'n03:b, +g'],
    ['But it does work!', 'n01=1:n, n02=0:g, r=0:g, -g, +y'],
    ['Whoever takes greedily tells customers no without need.', '^y'],
  ]),
  sc(`h0 amount|0|100|200|300|400|500|600|700|800
      a0 only 500|0|–|–|–|–|1|–|–|–
      b0 and 200|0|–|1|–|2|1|3|2|4
      n at most as many as are there /h`, [
    ['For EACH amount: how few notes?', '-b0,n, ^h0'],
    ['Only the one of 500.', 'a06:g'],
    ['Now the four of 200 as well.', '+b0, b03:h, b05:h, b07:h'],
    ['700 is one of 500 and one of 200.', 'b08:h'],
    ['800: four.', 'b09:g'],
    ['And count how many are left. Otherwise it gives out what is not there.', '+n, L0'],
  ], 'best[a] = min over k ≤ count of best[a - k * note] + k'),
  sc(`a 1 plan the notes /v || b 2 hold at the bank /h || c 3 give out /g || d 4 commit /g
      a1 nothing happened /g || b1 hold ends by itself /g || c1 give free again /h || d1 repeat later /h`, [
    ['Debit first? Give out first? Neither.', '-a1,b1,c1,d1, a>b'],
    ['Only HOLD it. Then the paper. Then really debit.', 'b>c, c>d, L0'],
    ['Breaks after 1?', 'a>>a1'],
    ['After 2: nobody loses anything.', 'b>>b1'],
    ['A jam.', 'c>>c1'],
    ['Network gone at the end: the money is out, so debit until it works.', 'd>>d1'],
  ], 'String id = bank.hold(card, amount); int given = dispenser.dispense(plan); bank.commit(id, given);'),
  sc(`j >journal:4:420 || x lights out /b
      a last line HELD: release /g || b last line DISPENSING: count by hand /h || c last line DISPENSED: commit again /g`, [
    ['Write BEFORE you do it.', '-x,a,b,c, j+=HELD 17 800'],
    ['And after.', 'j+=DISPENSING 17, L0'],
    ['Darkness.', '+x, x:b'],
    ['Light again. What was the last thing? Did the notes come out?', '+b, x:d'],
    ['Unclear: a person counts. Rare, but honest.', '^b'],
    ['The other two cases are clear.', '+a, +c'],
  ], 'journal.append("DISPENSING " + id); dispenser.dispense(plan); journal.append("DISPENSED " + id);'),
  sc(`p 200|200|200|200 || s sensor counts /v || g $given=0 || b bank: commit 600 /g || x yes or no? /b || o OUT OF SERVICE /h`, [
    ['Four notes, please.', '-b,x,o, ^p'],
    ['One, two, three.', 'p0:g, p1:g, p2:g, g=600:h'],
    ['Jam.', 'p3:b'],
    ['Did it work? Neither yes nor no.', '+x, x:b'],
    ['So the answer is a NUMBER. Debit exactly that.', '-x, +b, g>b, L0'],
    ['And close the machine.', '+o'],
  ], 'long given = dispenser.dispense(plan);   // 0 … amount'),
  sc(`a machine A: 800 /v || k %account;balance=1 000;held=0;limit today=1 000 /g || b machine B: 800 /v || x each machine counts: 1 600 /b`, [
    ['One card, limit 1,000. Two machines.', '-x, ^k'],
    ['Each checks only for itself?', '+x, a>x, b>x!'],
    ['The limit belongs to the card. So the bank checks.', '-x, a>k, k.held=800:h'],
    ['B: 1,000 minus 800 is not enough.', 'b>k, k>b!, b:b'],
    ['Balance, limit and hold in ONE command.', '^k, L0'],
  ], 'UPDATE … SET held = held + ? WHERE id = ? AND balance - held >= ? AND today + ? <= limit'),
  sc(`a State: the course /g || b Strategy: which notes /g || c Adapter: hardware /g || d Command: transactions /h
      e chain per note /b || f Singleton Atm /b
      e1 cannot go back: like greedy /b || f1 no test with two /b`, [
    ['Which patterns? Only with a reason.', '-e1,f1, ^a,b,c'],
    ['An enum is enough for the course.', '^a'],
    ['Few notes, or small ones: exchangeable.', '^b'],
    ['From the second kind of transaction on.', '^d, L0'],
    ['Often heard: a chain, one link per note.', 'e>>e1'],
    ['And “there is only one machine”.', 'f>>f1'],
  ], 'sealed interface Transaction permits Withdraw, Balance, Transfer {}'),
  qa('How do you test, what is asked?', [['pull the plug', 'after EVERY step', 'Given = debited?'], ['network gone', 'no money', 'Or a small limit.'], ['refill', 'MAINTENANCE', 'Count; note.'], ['by phone', 'another card reader', 'Rest the same.']], 'For each step: stop there, start again, compare.'),
  qa('What to remember.', [['order', 'hold; give; debit', 'Nobody loses.'], ['notes', 'table, not greedy', 'With a number each.'], ['how much?', 'a number', 'Not yes or no.'], ['crash', 'journal', 'Before the act.'], ['PIN; limit', 'at the bank', 'Not per machine.']], 'Given = debited, whatever happens.'),
];

const vend = [
  sc(`c coin 100 /v || c2 coin 50 /v || v machine /g || a A3: 130 /h || p bar /g || r change 20 /g || w what if it gets stuck? /b`, [
    ['Coins.', '-p,r,w, c>v, c2>v'],
    ['A3.', 'a>v'],
    ['Falls.', 'v>>p'],
    ['20 back.', 'v>>r, L0'],
    ['Everybody has used one.', '^v'],
    ['So the interviewer has time for the difficult cases.', '+w'],
  ], 'coin(100) → coin(50) → select("A3") → product + change 20'),
  sc(`a coin /v || b choose /v || c cancel /v || d dropped /h || e stuck /h || f door open /d
      k customer /v || s sensor /h || o operator /d || t between choosing and falling: 2 seconds /b`, [
    ['What can happen? Events.', '-d,e,f,s,o,t, k>a, k>b, k>c'],
    ['Not only fingers.', '+s, +d, +e, s>d, s>e'],
    ['And a key.', '+o, +f, o>f'],
    ['Six. Every one can come at ANY time.', '^a,b,c,d,e,f'],
    ['Even a coin while something is falling.', '+t, L0'],
  ], 'select → motor.start()  …  2 s …  dropped()'),
  sc(`h0 |coin|choose|cancel
      i0 IDLE|credit|show price|—
      c0 CREDIT|more|motor|coins back
      v0 VENDING|falls through|ignore|ignore
      s0 SERVICE|falls through|ignore|ignore
      x state “sold out”? A3 empty; B1 not /b`, [
    ['Four states, all events.', '-x, ^i0,c0,v0,s0'],
    ['Go through each cell.', 'i01:g'],
    ['More coins. The motor.', 'c01:g, c02:g'],
    ['A coin during the fall? Falls through.', 'v01:h'],
    ['Each cell has an answer. Even “ignore” is one.', 'v02:h, v03:h, s02:h, s03:h'],
    ['Sold out is not a state of the MACHINE.', '+x'],
  ]),
  sc(`a enum + switch /g || b one class per state /h || c sealed + records /g
      a1 short; all together /g || b1 much code; good for many /h || c1 the state carries its data /g`, [
    ['Three ways to write it.', '-a1,b1,c1, ^a,b,c'],
    ['For four states: often the best.', 'a>>a1'],
    ['The one from the book.', 'b>>b1'],
    ['Credit only exists where there is one.', 'c>>c1, L0'],
    ['Say all three, take one, and why.', '^a,b,c'],
  ], 'record Idle()   record Credit(int cents)   record Vending(String slot, int change)'),
  sc(`h0 slot|product|price|there
      a0 A1|water|100|5
      b0 A2|water|100|0
      c0 A3|bar|130|2
      x price at the product? /b`, [
    ['What lies where?', '-x, ^a0,b0,c0'],
    ['Water in two slots.', 'a01:h, b01:h'],
    ['The price at the product?', '+x'],
    ['At the airport it costs more. So it belongs to the slot.', '-x, a02:g, b02:g, c02:g, L0'],
    ['Sold: one less. But only when it has FALLEN.', 'c03=1:h'],
    ['A2 is empty. The machine goes on.', 'b03:b'],
  ], 'record Slot(String code, String product, int price, int count) {}'),
  sc(`p change 60 /v
      h0 coin|50|20|10
      n0 there|1|3|0
      g 50 … 10 is missing /b || y 20 + 20 + 20 /g || i the coins just inserted count too /h`, [
    ['60 back.', '-g,y,i, ^n0'],
    ['Largest first: 50.', 'n01:h, +g'],
    ['10: none there. Stuck.', 'n03:b, g:b'],
    ['Three times 20!', '-g, n01:n, n02:g, +y, L0'],
    ['And what has just been put in may be given out as well.', '+i'],
    ['Does not work at all? Say so BEFORE the motor.', '^y'],
  ], 'change.plan(credit - price, store.plus(inserted))'),
  sc(`a slot known? /h || b something in it? /h || c enough credit? /h || d change possible? /h || m motor /g || x bar falling; no change there /b`, [
    ['Chosen.', '-m,x, ^a'],
    ['Is there such a one? Is there anything in it?', 'a>b, a,b:g'],
    ['Enough?', 'b>c, c:g'],
    ['Can I give back?', 'c>d, d:g'],
    ['Only now.', 'd>>m, L0'],
    ['Ask that when the bar is already falling?', '+x, m>x!'],
  ], 'state = new Vending(slot, plan);  motor.start(slot);'),
  sc(`m motor /g || s light barrier /v || t $seconds=0 || n once more /h || e stuck(17) /b || r all money back; A3 closed /g || o old event: “dropped 16” /d`, [
    ['It turns.', '-n,e,r,o, m>s'],
    ['Three seconds, nothing.', 't=3:h, ^s'],
    ['Turn again.', '+n, n>m'],
    ['Six.', 't=6:b, +e, s>e!'],
    ['Money back, close this slot.', 'e>>r'],
    ['A late message about an earlier sale? Has another number: ignore.', '+o, o:d, L0'],
  ], 'if (!(state instanceof Vending v) || v.sale() != sale) return;   // outdated event'),
  sc(`a $start=500 || b $sold=0 || c $credit=0 || s $in the box=500
      x somewhere 20 are missing /b`, [
    ['The box in the morning.', '-x, ^a,s'],
    ['200 in.', 'c=200:h, s=700'],
    ['Bar 130, 70 back.', 'c=0, b=130:g, s=630:g'],
    ['Start + sold + credit = box. ALWAYS.', '^a,b,c,s, L0'],
    ['Check it after each event, thousands by chance.', '^s'],
    ['Then you see at once which one makes the mistake.', '+x'],
  ], 'checkEq(start + sales + credit, box.total())'),
  sc(`f fingers /v || s light barrier /v || t timer /v || q queue /h || o ONE thread /g || m machine /g || x “dropped” and “too late” at once: bar AND money /b`, [
    ['Three who report, whenever they like.', '-q,o,x, f>m, s>m, t>m'],
    ['Two at the same moment?', '+x, x:b'],
    ['Everything into a queue.', '-x, +q, f>q, s>q, t>q'],
    ['One takes them out.', '+o, q>o, o>m, L0'],
    ['Whoever comes second finds another state, and is ignored.', '^m'],
    ['No lock at all.', '^o'],
  ], 'var r = next(state, queue.take()); state = r.state(); r.actions().forEach(this::run);'),
  sc(`d door + key /v || s SERVICE /h || a refill /g || b prices /g || c empty the box /g || p ServicePanel /v || k customer: does not even see it /d || w somebody has credit /b`, [
    ['The operator.', '-w, d>s'],
    ['Refill, prices, takings.', 's>a, s>b, s>c'],
    ['Only with an open door.', '^s'],
    ['Somebody still has credit?', '+w, w>s!'],
    ['First give it back.', 'w:d'],
    ['An interface of its own. The customer’s one cannot do that.', '^p,k, L0'],
  ], 'interface ServicePanel { void refill(String slot, int n); void price(String slot, int p); int collect(); }'),
  sc(`k card /v || r reserve 130 /h || m motor /v || d dropped: really charge /g || s stuck: release /b
      c coins: change; money back /v || i interface Payment: complete; undo /g`, [
    ['No coins, no credit.', '-d,s,i,c, k>r'],
    ['Only reserve. Then the motor.', 'r>m'],
    ['Fallen: now charge.', 'm>>d'],
    ['Stuck: let go. Nothing happened.', 'm>>s!'],
    ['With coins the same: finish, or undo.', '+c'],
    ['Two words, and the machine need not know how one pays.', '+i, i>c, i>k, L0'],
  ], 'interface Payment { void complete(); void undo(); }'),
  qa('How do you test, what is asked?', [['the table', 'each cell', 'Two loops.'], ['two items', 'credit remains', 'Back to CREDIT.'], ['two for one', 'price rule', 'Not in the slot.'], ['tell the centre', 'events', 'Sold; empty; stuck.']], 'And after each event: does the box agree?'),
  qa('What to remember.', [['states', 'four', 'Sold out is none.'], ['table', 'each cell', 'Ignore is an answer.'], ['before the motor', 'check everything', 'Change too.'], ['less by one', 'when it has fallen', 'Not before.'], ['together', 'one thread', 'A queue.']], 'Coin → choose → motor → fallen → change.'),
];

const cart = [
  sc(`a cart /v || q price /h || o order /g || p payment /h || d confirmed /g
      x everything from this module comes together /v`, [
    ['The last one. Put in.', '-x, ^a'],
    ['What does it cost?', 'a>q'],
    ['Order.', 'q>o'],
    ['Pay. By card, by phone.', 'o>p'],
    ['Done.', 'p>d'],
    ['Rules, states, twice arriving messages: you know all of it.', '+x'],
  ], 'cart → quote → order → payment → confirmed'),
  sc(`q1 several discounts at once? /v || a1 a chain of rules /g
      q2 guests without a login? /v || a2 join carts /g
      q3 card; UPI; wallet? /v || a3 one interface /g
      q4 part back? /v || a4 refund: a thing of its own /g`, [
    ['Ask about money.', '-a1,a2,a3,a4, ^q1,q2,q3,q4'],
    ['Rules, one after another.', 'q1>>a1, L0'],
    ['That happens more often than one thinks.', 'q2>>a2'],
    ['They behave quite differently.', 'q3>>a3'],
    ['And more than once.', 'q4>>a4'],
  ], 'interface PriceRule { void apply(Draft d); }'),
  sc(`c %cart;cup=2;kettle=1 /v || a add(cup 1): twice clicked → 4 /b || s set(cup 3): twice sent → 3 /g || p price? not in here /h`, [
    ['What lies in it?', '-a,s,p, ^c'],
    ['“One more.” The network repeats it.', '+a, a>c!, c.cup=4:b'],
    ['Better: “let it be 3”.', '-a, +s, s>c, c.cup=3:g, L0'],
    ['Sent twice? Still 3.', 's>c, ^c'],
    ['And the price? It changes. Always look it up fresh.', '+p'],
  ], 'if (n == 0) lines.remove(sku); else lines.put(sku, n);'),
  sc(`h0 |guest|account|together
      a0 cup|2|3|
      b0 kettle|1|–|
      c0 lamp|–|1|
      x add up: 5 cups? /b || y the larger one /g`, [
    ['As a guest: two cups. In the account three from last week.', '-x,y, a01:h, a02:h'],
    ['Signed in. And now?', '^a0'],
    ['Add up? Nobody wanted five.', '+x, a03=5:b'],
    ['The larger one.', '-x, +y, a03=3:g, L0'],
    ['What is only on one side stays.', 'b03=1:g, c03=1:g'],
    ['And doing it twice changes nothing.', '^a0,b0,c0'],
  ], 'guest.forEach((sku, n) -> account.merge(sku, n, Math::max));'),
  sc(`a cup 3 × 300 = 900 /v || b kettle 600 /v
      r1 3 for 2: −300 /g || r2 SAVE10: −120 /g || r3 delivery: +50 /h
      s $total=1 500`, [
    ['The goods.', '-r1,r2,r3, ^a,b'],
    ['First rule. Looks at the cups.', '+r1, r1>s, s=1 200'],
    ['Second. 10 percent of what is left.', '+r2, r2>s, s=1 080'],
    ['Third.', '+r3, r3>s, s=1 130:g'],
    ['Each rule only adds a line. One sees why.', '^r1,r2,r3, L0'],
    ['A new campaign: one new class.', '^s'],
  ], 'for (PriceRule r : rules) r.apply(draft);'),
  sc(`t 1 000 /v
      a −10 %: 900 /h || a2 −100: 800 /g
      b −100: 900 /h || b2 −10 %: 810 /b
      p PRODUCT → PERCENT → FIXED → DELIVERY → TAX /g`, [
    ['Two discounts.', '-a,a2,b,b2,p, ^t'],
    ['First percent.', 't>>a, a>>a2'],
    ['First the 100.', 't>>b, b>>b2'],
    ['Ten apart! Which is right?', '^a2,b2'],
    ['The business decides. Not chance.', '+p'],
    ['Write the order down, in the code.', '^p, L0'],
  ], 'enum Phase { PRODUCT, PERCENT, FIXED, DELIVERY, TAX }'),
  sc(`d discount 100 over three lines /v
      a 333 → 33 /v || b 333 → 33 /v || c 334 → 33 /v || s $sum=99
      r cup comes back: how much? 300 /b || r2 300 − its share: 270 /g`, [
    ['One discount for all.', '-r,r2, d>a, d>b, d>c'],
    ['A cent is missing.', 's=99:b'],
    ['To whoever lost most. You know that from Splitwise.', 'c=334 → 34:g, s=100:g, L0'],
    ['Why do that at all? One cup comes back.', '+r'],
    ['The full price? Then it was cheaper to return than to keep.', 'r:b'],
    ['Only what was really paid for it.', '-r, +r2'],
  ], 'long[] share = Split.weighted(discount, lineTotals);'),
  sc(`v seen: 1 130 /v || n price raised /b || p pays: 1 170? /b || q %Quote;total=1 130;valid until=10:15 /g || e 10:16: a new one; agree again /h`, [
    ['The customer sees 1,130.', '-n,p,q,e, ^v'],
    ['Somebody raises a price.', '+n'],
    ['And 1,170 is debited?', '+p, n>p!'],
    ['They never come back.', 'p:b'],
    ['Write the offer down, with an end. It applies.', '-p, n:d, +q, v>q, L0'],
    ['Too late? A new one, and ask.', '+e, q>e'],
  ], 'record Quote(String id, List<Line> lines, long total, long validUntil) {}'),
  sc(`i interface: charge → Result /g
      a wallet /v || b card /v || c UPI /v || d cash at the door /v
      a1 Succeeded; Declined /g || b1 ActionNeeded: confirm in the app /h || c1 Pending: a minute /h || d1 Pending: days /d
      x boolean pay() /b`, [
    ['Yes or no?', '-a1,b1,c1,d1,i, ^x'],
    ['Only the wallet is like that.', '-x, +i, i~a, i~b, i~c, i~d, a>>a1'],
    ['The card wants something first.', 'b>>b1'],
    ['By phone: answer comes later.', 'c>>c1'],
    ['At the door: in days.', 'd>>d1'],
    ['Four possible answers. The compiler asks for all.', '^i, L0'],
  ], 'sealed interface Result permits Succeeded, Declined, ActionNeeded, Pending {}'),
  sc(`o %Order;state=AWAITING PAYMENT /h
      p1 P1 card: PENDING /h || p2 P2 UPI: SUCCEEDED /g || r P1: refund /b`, [
    ['Card. Hangs.', '-p2,r, o~p1'],
    ['The customer is impatient, and takes the phone.', '+p2, o~p2'],
    ['Worked. The order is paid.', 'p2>o, o.state=PAID:g'],
    ['And then the card goes through after all!', 'p1=P1 card: SUCCEEDED:b, p1>o!'],
    ['Already paid. Give this one back.', 'p1>>r, L0'],
    ['One order, several payments. Two state machines.', '^o,p1,p2'],
  ], 'if (order.state != AWAITING_PAYMENT) provider.refund(payment);'),
  sc(`w payment service /v || a e1: succeeded /g || b e1 again /h || c e0: pending (late) /h || d forged /b || s %Payment P2;state=PENDING /g || g signature right? /g`, [
    ['The result comes by a call to you.', '-b,c,d,g, w>a, a>s, s.state=SUCCEEDED:g'],
    ['Again. Already seen: nothing.', '+b, b>s, L0'],
    ['An older one comes later. “Pending”?', '+c, c>s!, L1'],
    ['Never backwards.', 'c:d, ^s'],
    ['And this one is from somebody quite different!', '+d, d>s!'],
    ['First the signature. Then everything else.', '+g, d:d, L2'],
  ], 'if (!seen.add(event.id())) return;\nif (payment.rank() >= event.rank()) return;\nif (!signatureOk(body, header)) return 400;'),
  sc(`p %Payment;amount=1 130;refunded=0 /g || a cup 270 /v || b kettle 600 /v || c 300 /b`, [
    ['Paid once. Back in parts.', '-a,b,c, ^p'],
    ['The cup.', '+a, a>p, p.refunded=270:h'],
    ['The kettle.', '+b, b>p, p.refunded=870:h'],
    ['And another 300?', '+c, c>p!'],
    ['870 + 300 is more than was paid. No.', 'c:b, L0'],
    ['The condition stands in the command. Two at once do not get past either.', '^p'],
  ], 'UPDATE payment SET refunded = refunded + ? WHERE id = ? AND refunded + ? <= amount'),
  qa('How do you test, what is asked?', [['shuffle the messages', 'always the same end', 'Twice too.'], ['only new customers', 'rule gets the customer', 'One class.'], ['best combination', 'calculate each', 'Take the smallest.'], ['subscription', 'timer makes orders', 'Stored token.']], 'Mix them, double them: the end must be the same.'),
  qa('What to remember, from the whole module.', [['title; thing; event', 'three classes', 'Library; hotel.'], ['hold', 'with an end', 'Cinema; cab; ATM.'], ['last one', 'condition in the command', 'Stock; refund.'], ['states', 'a table', 'Lift; order.'], ['cents', 'divide exactly', 'Splitwise; discount.']], 'Cart → rules → offer → order → payments → refunds.'),
];

export default {
  'lld-order-and-inventory-management': lesson([Qn, S, 'Three numbers', 'Overselling', 'All or nothing', 'Reservation', 'Order states', 'Placing it', 'Unknown result', 'Warehouses', 'Movements', 'A hot product', TQ, R], stock),
  'lld-meeting-scheduler': lesson([Qn, S, 'Overlap', 'Calendar', 'Which room?', 'Double booking', 'Common slot', 'How many rooms?', 'Moving', 'Repetition', 'Time zones', 'Guests', TQ, R], meet),
  'lld-library': lesson([Qn, S, 'Four entities', 'State of a copy', 'Borrowing', 'Returning', 'Waiting list', 'Extending', 'Fine', 'Search', 'Two counters', 'Reminders', TQ, R], library),
  'lld-atm': lesson([Qn, S, 'States', 'PIN', 'Greedy fails', 'Notes', 'The order', 'Power cut', 'Part of it', 'Limits', 'Patterns', TQ, R], atm),
  'lld-vending-machine': lesson([Qn, S, 'States', 'Three ways', 'Slots', 'Change', 'Check before', 'Stuck', 'Money', 'At the same time', 'Service', 'Paying by card', TQ, R], vend),
  'lld-shopping-cart': lesson([Qn, S, 'Cart', 'Guest cart', 'Price pipeline', 'The order', 'Spreading', 'Quote', 'Payment methods', 'States', 'Webhooks', 'Refund', TQ, R], cart),
};
