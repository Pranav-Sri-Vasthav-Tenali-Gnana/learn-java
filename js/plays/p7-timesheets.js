// Hand-made scenes for project P7. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // Friday, 6 p.m.
  sc(`p 3 000 people /v || t timesheets /g
      s salaries of all of them /g || i invoices to 40 clients /g
      w one percent wrong or missing /b || c costs more than the team that builds this /b
      f Friday; 6 p.m. /d`, [
    ['Friday evening. Nobody likes it.', '-s,i,w,c, ^f,p'],
    ['Three thousand people fill in their week.', 'p>t, p>t'],
    ['And from it come the salaries.', '+s, t>s'],
    ['And the invoices.', '+i, t>i'],
    ['One hour in a hundred is wrong. Sounds small.', '+w, t:h, t>w!'],
    ['It is not. So: a dull form that has to be right.', '+c, w>c'],
  ]),
  // Five promises
  sc(`a team in New York /v || b clients /v || c finance /v || d auditor /v
      p1 a day is the day where you are /g || p2 nobody decides about their own hours /g
      p3 a closed month never changes /g || p4 every rupee can be explained /g || p5 nobody changes the past unnoticed /g
      n a nice calendar; an app; a chat /d`, [
    ['People tell stories of what went wrong with the spreadsheets.', '-p1,p2,p3,p4,p5,n, ^a,b,c,d'],
    ['Five sentences come out of them.', '+p1, a>p1'],
    ['Each one a test can check.', '+p2, d>p2'],
    ['Finance has one, and the clients too.', '+p3, +p4, c>p3, b>p4'],
    ['And the auditor one more.', '+p5, d>p5'],
    ['What is not in there? Nice things. They can wait.', '+n, ^n'],
  ]),
  // Which wish is dangerous? (task)
  sc(`a correct hours after the month is closed /v || b the rate changes mid-month /v
      c the auditor sees who changed what /v || d a list for Excel /v || e the button should be green /v
      t %tables;what is now=✓;what was then=? /h
      l two years later /d`, [
    ['Five wishes.', '-t,l, ^a,b,c,d,e'],
    ['Some can be added in an afternoon, whenever you like.', '^a,b,c,d,e'],
    ['Others reach down into the tables. Try each one.', '+t, a>t, b>t, c>t, d>t, e>t'],
    ['Suppose only the present is stored.', 't.what was then=–:b'],
    ['And two years later somebody asks about the past.', '+l, l>t!'],
    ['Which ones must you know today? Your turn.', '^a,b,c,d,e'],
  ]),
  // Monday morning (task)
  sc(`t0 9 h|10 h|11 h|12 h
      p 2 400 people in one hour /v || k each of them 12 requests /v
      i one instance /g
      n $requests a second=? || x ten times as many at the peak /h
      q shards? cache? microservices? /b`, [
    ['The deadline is Monday, 12 o’clock.', '-p,k,n,x,q, ^t0, t03:h'],
    ['And everybody comes in the last hour.', '+p, t02:b, p>i'],
    ['Each one opens, saves, submits …', '+k, k>i, k>i, k>i'],
    ['It sounds like a lot. Is it?', '+q, ^q'],
    ['An hour has 3,600 seconds.', '+n, ^n'],
    ['Calculate. And what if it is ten times that? Your turn.', '+x, q:d'],
  ]),
  // Roadmap
  sc(`a design /v || b time /v || c sheets /v || d approval /v || e ledger; money /v
      f assistants /h || g to production /h || h watching /h || i bad days /h
      x1 build it /g || x2 run it /g
      n shown and explained; not run on a cluster here /d`, [
    ['First you build it.', '-b,c,d,e,f,g,h,i,x2,n, ^x1,a'],
    ['What is a day? What is a week?', '+b, +c, a>b, b>c'],
    ['Who may say yes? And where does the money come from?', '+d, +e, c>d, d>e'],
    ['Then you run it.', '+x2, +f, +g, f>g'],
    ['Watch it. And survive the bad days.', '+h, +i, g>h, h>i'],
    ['The files for the cluster are here to read.', '+n'],
  ]),
  // Nine modules
  sc(`a assist /h || r reminders /h || f finance /h
      s sheets /v || v approvals /v || _
      j projects /g || e people /g || l ledger /g || p audit /g
      n changes often /d || m hardly ever changes /d`, [
    ['One application, nine parts.', '-n,m, ^a,r,p,s,v,f,j,e,l'],
    ['Above, what changes all the time. Below, what stays.', '+n, +m'],
    ['The arrows point only downwards.', 'a~s, s~j, v~s, v~l, l~p, a>s, s>j'],
    ['Projects knows nobody.', '^j'],
    ['Now look at finance. Whom does it ask?', 'f~l, f>l'],
    ['The ledger, not the sheets. A sheet is what somebody says. The ledger is what counts.', '^l'],
  ]),
  // What do we store? (task)
  sc(`a start 9:07; end 16:52 /v || b 450 minutes on APOLLO /v || c 7.5 as a double /v || d “7:30” as text /v
      p Asha: “about seven and a half hours; with a break” /h
      u salary: hours a day /g || i invoice: hours per project /g`, [
    ['Four ways to write down a working day.', '-p,u,i, ^a,b,c,d'],
    ['What does a person really know on Friday?', '+p, ^p'],
    ['Exact to the minute? Then people start making things up.', 'p>a!'],
    ['And what is it needed for?', '+u, +i'],
    ['One of them has to be exact and easy to add.', '^b,c,d'],
    ['What does the sheet store? Your turn.', '^a,b,c,d'],
  ]),
  // The tables
  sc(`r %rate;APOLLO from 1 Jan=2000;APOLLO from 1 Apr=2200 /h || s %sheet;week=30 Mar;version=3 /v
      p0 work_day|minutes|booked_in
      p1 31 Mar|480|2026-03
      p2 31 Mar|-180|2026-04
      n added; never changed /g || q 14 April: why? /v`, [
    ['The old price stays when a new one comes.', '-p1,p2,n,q, ^r'],
    ['So yesterday can still be answered.', 'r.APOLLO from 1 Jan=2000:g'],
    ['The sheet has a version. Against two tabs.', '^s, s.version=3:h'],
    ['And the ledger: a line comes in.', '+p1, s>p1'],
    ['A correction is a second line. Even a negative one.', '+p2, p21:b, +n'],
    ['When was it worked, and in which month does it count? Two columns.', '+q, p10:h, p20:h, p12:g, p22:g'],
  ]),
  // The life of a week (task)
  sc(`d DRAFT /v || s SUBMITTED /h || a APPROVED /g || r REJECTED /b
      e employee /v || m manager /h
      q approved; and then somebody notices a mistake /b || x in a hurry … /h`, [
    ['A week begins here.', '-q,x, ^d'],
    ['Asha writes and hands in.', 'e>d, d>s'],
    ['Ravi decides.', 'm>s, s>a'],
    ['Then a mistake turns up. What now?', '+q, q>a'],
    ['And somebody would like to save a step.', '+x, x>d'],
    ['Which steps do you allow? Tell each one as a story. Your turn.', '^d,s,a,r'],
  ]),
  // Write it down (task)
  sc(`n you; in two years: gone /d || q “why on earth a separate ledger?” /b
      a %ADR 7;context=?;decision=?;consequences=?;disadvantage=? /v
      s sheets: can be corrected /v || i invoice: already sent /h || l ledger: only added to /g`, [
    ['Two years later somebody asks.', '-a,s,i,l, ^q'],
    ['You are not there any more.', 'q>n!'],
    ['A page would have been enough.', '+a, q>a'],
    ['What was the problem?', '+s, +i, s>i, a.context=?:h'],
    ['What did you decide, and what follows from it?', '+l, a.decision=?:h, a.consequences=?:h'],
    ['And be honest: what does it cost? Write it. Your turn.', 'a.disadvantage=?:h, ^a'],
  ]),
  // What day is it?
  sc(`i one moment: Instant /g
      h Hyderabad: Tuesday 01:30 /v || n New York: Monday afternoon /v || f server; UTC: Monday evening /h
      a Asha: my Tuesday /v || x “this day has not come yet” /b
      d LocalDate: the day where SHE is /g`, [
    ['One moment.', '-a,x,d, ^i'],
    ['Three places, two different days.', 'i>h, i>n, i>f'],
    ['Asha enters her work.', '+a, a>f'],
    ['The server asks its own clock.', '+x, f>x!'],
    ['Wrong question. Not “what day is it here?”', 'f:d, x:d'],
    ['But: what day is it where Asha is?', '+d, i>d, d>a'],
  ]),
  // The night shift (task)
  sc(`t0 22:00|23:00|00:00|01:00|02:00|03:00|04:00|05:00|06:00
      a $first day=0 || b $second day=0
      z one night in March: 02:00 → 03:00 /h || w and one in October: twice 02:00 /h`, [
    ['The stopwatch runs from 22 to 6 o’clock.', '-z,w, t00:g'],
    ['Until midnight it belongs to the first day.', 't01:g, t0>a, a=120:g'],
    ['From then on to the second.', 't02:h, t03:h, t04:h, t05:h, t06:h, t07:h, t0>b, b=360:h'],
    ['Always? On one night in March an hour is missing.', '+z, z>t0, t04:d, b=?:b'],
    ['And on one in October there is one too many.', '+w, t04:h, w>t0'],
    ['How long was it really? Write minutes.', '^t0,a,b'],
  ]),
  // Which offset? (task)
  sc(`a +02:00 /v || b CEST /v || c Europe/Berlin /v || d nothing; the browser says it /v
      s summer: +02:00 /h || w winter: +01:00 /g
      p last March: which rule applied? /v || n a government changes it /b`, [
    ['Dev works in Berlin. What do we write down?', '-s,w,p,n, ^a,b,c,d'],
    ['In summer it is this.', '+s, ^s'],
    ['In winter something else.', '+w, s>w'],
    ['Somebody asks about a day in the past.', '+p, p>w'],
    ['And next year perhaps everything is different.', '+n, n>s!'],
    ['Which entry survives all that? Your turn.', '^a,b,c,d'],
  ]),
  // A week in two months (task)
  sc(`w0 Mo 30|Tu 31|We 1|Th 2|Fr 3|Sa 4|Su 5
      m March /v || a April /h
      p people think in weeks /g || f finance thinks in months /g
      q to whom does this week belong? /b`, [
    ['A quite ordinary week.', '-m,a,p,f,q, ^w0'],
    ['Two days in March, five in April.', '+m, +a, w0>m, w0>a, w00:h, w01:h, w02:g, w03:g, w04:g, w05:g, w06:g'],
    ['Asha wants ONE sheet.', '+p, p>w0'],
    ['Finance wants to close March.', '+f, f>m'],
    ['Then who gets the week?', '+q, ^q'],
    ['Is it really the week that has to belong somewhere? Your turn.', '^w0'],
  ]),
  // Can this be true? (task)
  sc(`e0 Th 9 Apr|APOLLO|480
      e1 Fr 10 Apr|GAIA|50
      e2 Fr 10 Apr|APOLLO|1440
      e3 Mo 20 Apr|APOLLO|60
      c problems(week; entries; assignments; today) /g
      o >all at once:4:420`, [
    ['A week is handed in.', '-o, ^e0,e1,e2,e3'],
    ['The first line is all right.', 'e0>c, e00:g, e01:g, e02:g'],
    ['50 minutes? And is she on this project at all?', 'e1>c, e11:h, e12:h'],
    ['Twenty-four hours on top of it?', 'e2>c, e22:h'],
    ['And this day is not even in the week.', 'e3>c, e30:h'],
    ['Not one mistake per attempt. All of them, in order. Write problems.', '+o, c>o'],
  ]),
  // Two tabs
  sc(`l %laptop;version=3;days=Mo Tu We /v || d %in the database;version=3;days=Mo Tu We /g || p %phone;version=3;days=Mo Tu We /h
      x Thursday is gone /b || r somebody was quicker: read again /g`, [
    ['The week lies on the laptop, and on the phone.', '-x,r, d>l, d>p'],
    ['In the train she adds Thursday.', 'p.days=Mo Tu We Th:h, p>d, d.days=Mo Tu We Th:g, d.version=4:g'],
    ['On Friday she presses Save on the laptop. The old page.', 'l.days=Mo Tu We Fr:h, l>d'],
    ['Without a version it is simply overwritten.', 'd.days=Mo Tu We Fr:b, +x'],
    ['With a version: “where version = 3”. It is 4. Nothing happens.', '-x, d.days=Mo Tu We Th:g, l>d!, l.version=3:b'],
    ['And she hears it now, not when the salary comes.', '+r, d>r, r>l'],
  ]),
  // Save (task)
  sc(`s save(who; week; version; entries) /v || c check /h
      a version 0: insert /v || b else: update … where version = ? /v
      n no row changed /b || r refusal(…) /b
      e replace the entries /g || t two at the same time with version 0 /h`, [
    ['A week comes in.', '-n,r,e,t, s>c'],
    ['New?', 'c>a'],
    ['Or known already? Then only if the version still fits.', 'c>b'],
    ['Nothing changed? Then say why.', '+n, b>n!, +r, n>r'],
    ['Changed? Now the row is ours until the commit. Replace the entries.', '+e, b>e, a>e'],
    ['And two tabs that both create the first one? Write save.', '+t, t>a'],
  ]),
  // My week (task)
  sc(`t tester: token of Asha /v || p PUT /employees/17/weeks/2026-04-06 /v
      c controller: is the token valid? /g
      w17 week of Asha /g || w18 week of Tom /h
      q 17 → 18 /b`, [
    ['The first draft.', '-q, t>p, p>c, c>w17'],
    ['Is there a valid token? Yes.', '^c'],
    ['The tester changes one number.', '+q, q>p, p=PUT /employees/18/weeks/2026-04-06:h'],
    ['Is there a valid token? Yes.', 'p>c, ^c'],
    ['And has written in somebody else’s week.', 'c>w18, w18:b'],
    ['What do we change so that this cannot happen? Your turn.', '^p'],
  ]),
  // Sheets at work
  sc(`a Asha; token /v || p People.byLogin /g || s sheets /g
      o >answers:5:560`, [
    ['The token says only: this is Asha.', '-o, a>p, p>s'],
    ['She saves.', '+o, a>s, s>a, o+=200 version 1'],
    ['Mistakes in it? She is told all of them, and where. This is one.', 'a>s, s>a!, o+=422 2026-04-09 APOLLO: not assigned to this project'],
    ['Imagine you only got “422”.', '^o'],
    ['An old page.', 'a>s, s>a!, o+=409 somebody has changed this week: it is now version 1'],
    ['Handed in.', 'a>s, s>a, o+=200 SUBMITTED'],
  ]),
  // Tests for tokens (task)
  sc(`d Dev: left on Friday /b || k access token: valid for 11 more minutes /h
      a auth service: locked /g
      p our platform /g || t %employee;login=dev;active=no /v
      q ? /h`, [
    ['Dev has left the company.', '-k,q, ^d'],
    ['His account was locked at once.', 'a>d!, ^a'],
    ['But on the laptop lies a token. The signature is right.', '+k, d>k'],
    ['He sends a request.', 'k>p'],
    ['For every request the platform reads this row.', 'p>t, ^t'],
    ['What does it do? Your turn.', '+q, p>q'],
  ]),
  // Who decides? (task)
  sc(`g Meera: his manager /g
      r Ravi: manager /v || v deputy of Ravi: 6 to 10 April /h
      a Asha /v || b Tom: reports to Asha /v || x Lena: manager of others /d
      y Asha herself /b`, [
    ['Asha’s week. Ravi decides.', '-v,x,y,b,g, r~a, r>a'],
    ['Ravi is on holiday. He has named somebody.', '+v, r:d, v>a'],
    ['On the eleventh as well? And for somebody further down?', '+b, a~b, v>b!'],
    ['Nobody there? One level higher.', '+g, g~r, g>a'],
    ['Another manager may not. And least of all she herself.', '+x, +y, x>a!, y>a!'],
    ['Who may? Write mayDecide.', '^r,v,g'],
  ]),
  // Four consequences
  sc(`k Ravi: approve /v
      a sheet: APPROVED /g || b posting: hours /g || c outbox: message /g || d audit: entry /g
      x1 approved twice /b || x2 no salary /b || x3 old numbers elsewhere /b || x4 nobody knows who /b
      t one transaction /g`, [
    ['One click.', '-a,b,c,d,x1,x2,x3,x4,t, ^k'],
    ['Four things must happen.', '+a, +b, +c, +d, k>a, k>b, k>c, k>d'],
    ['The second one fails? Approved, but never paid.', 'b:b, +x2, b>x2!'],
    ['Each missing one hurts in its own way.', '+x1, +x3, +x4, b:g'],
    ['Four rows in one database. So one transaction.', '-x1,x2,x3,x4, +t, a>t, b>t, c>t, d>t'],
    ['That is why this is ONE application.', '^t'],
  ]),
  // Approve (task)
  sc(`a requireRight /v || b sheets.move /v || c read the sheet /v || d ledger.book /v || e outbox.send /v || f audit /v
      r Ravi has seen version 3 /v || s %sheet;version=3;minutes=2400 /g
      x Asha saves: version 4; 9600 /b`, [
    ['The parts are there.', '-r,x, ^a,b,c,d,e,f'],
    ['Ravi has looked at version 3, and says yes.', '+r, r>s'],
    ['Suppose we read the sheet first …', 'c>s, ^c'],
    ['… and before the move Asha quickly saves.', '+x, x>s, s.version=4:b, s.minutes=9600:b'],
    ['Then hours are booked that Ravi has never seen.', 's>d!, d:b'],
    ['Which order, then? Write approve.', 'd:v, ^a,b,c,d,e,f'],
  ]),
  // A chain of fingerprints
  sc(`h0 entry|content|hash before|own hash
      r0 16|Ravi: APPROVED|c0d1|a3f2
      r1 17|Asha: SUBMITTED|a3f2|7b90
      r2 18|Ravi: REJECTED|7b90|e41c
      n the last hash; noted outside /g || x somebody edits entry 17 /b`, [
    ['Each entry holds the hash of the one before.', '-n,x,r1,r2, ^r0'],
    ['So one hangs on the other.', '+r1, r03:g, r12:g'],
    ['And so on.', '+r2, r13:g, r22:g'],
    ['Somebody with the password of the database changes 17.', '+x, x>r1, r11:b'],
    ['Its hash no longer fits. Corrected as well? Then 18 does not.', 'r13:b, r22:b'],
    ['So the whole end would have to be redone. And outside stands a note.', '+n, n>r2, r23:b'],
  ]),
  // Check the chain (task)
  sc(`e0 5310|5311|5312|5313
      h0 ok|ok|7f1e|…
      n the auditor’s note: 5312 has 7f1e /h
      x1 an entry is missing /b || x2 a hash is wrong /b || x3 everything recalculated from the start /b
      c firstBroken /g`, [
    ['The export. And a slip of paper from last night.', '-x1,x2,x3, ^e0,h0,n'],
    ['From the front: does each one fit the one before?', 'e0>c, e00:g, h00:g, e01:g, h01:g'],
    ['Something can be missing.', '+x1, x1>e0!'],
    ['Something can be changed.', '+x2, x2>h0!'],
    ['Or somebody forges it so well that everything fits together.', '+x3, h00:h, h01:h, h02:h, h03:h'],
    ['Then only the note helps. Write firstBroken.', 'n>h0, ^n'],
  ]),
  // One queue for all (task)
  sc(`a Ravi /v || b Tom /v || c Meera /v || d Lena /v
      l one row: audit_head /h
      t 5 ms until the commit /v
      m more instances? /d || n $a second=?`, [
    ['Each entry needs the hash of the one before.', '-m,n, ^l'],
    ['So one after another. Ravi holds the row.', 'a>l, l:b, ^t'],
    ['The others wait.', 'b>l!, c>l!, d>l!'],
    ['Done. The next one.', 'a:d, l:h, b>l, l:b'],
    ['More servers? They all stand at the same row.', '+m, m>l!'],
    ['How many in a second at most? Your turn.', '+n, ^n'],
  ]),
  // The month that moved
  sc(`h0 worked on|minutes|counts in
      r0 31 Mar|480|2026-03
      r1 1 Apr|480|2026-04
      r2 31 Mar|-180|2026-04
      i invoice March: 960 h /g || q June: “please show us” /h`, [
    ['March is still open. Approved.', '-r1,r2,i,q, r02:g'],
    ['The same week, the next month.', '+r1, r12:v'],
    ['3 April: finance sends the invoice.', '+i, r0>i'],
    ['10 April: 8 hours become 5. Erase? Then the invoice is wrong.', 'r01:b, r0>i!'],
    ['Bookkeepers never erase. A new line, in the month that is open.', 'r01:n, +r2, r21:b, r22:h'],
    ['In June the March invoice comes out exactly the same.', '+q, q>r0, r0>i, r02:g'],
  ]),
  // What is missing? (task)
  sc(`h0 slot|booked|wanted|to add
      r0 Mo APOLLO|480|480|?
      r1 Tu APOLLO|480|300|?
      r2 We GAIA|0|240|?
      r3 Th APOLLO|60|–|?
      f first time; third time; withdrawn: all the same /g`, [
    ['What is in the ledger, and what should be in it?', '-f, ^h0,r0,r1,r2,r3'],
    ['The same?', 'r01:h, r02:h, ^r03'],
    ['Less than before?', 'r11:h, r12:h, ^r13'],
    ['New?', 'r21:h, r22:h, ^r23'],
    ['No longer there?', 'r31:h, r32:h, ^r33'],
    ['One calculation for all cases. Write between.', '+f, ^f'],
  ]),
  // Close the door (task)
  sc(`f finance: close March /h || m <> March: open /g || r Ravi: approve; days in March /v
      a1 $finance sees=– || b1 $Ravi sees=–
      l0 ledger|March: 960
      i invoice: 960 /g`, [
    ['In the same second.', '-i, ^f,r'],
    ['Ravi asks: is March open?', 'r>m, m>b1, b1=yes:g'],
    ['Finance closes.', 'f>m, m=March: closed:b, l0>a1, a1=960:g'],
    ['And calculates.', '+i, a1>i'],
    ['Ravi still writes. He has heard “yes”.', 'r>l0, l01=March: 968:b'],
    ['Each on its own did everything right. Who has to wait for whom? Write lockAndAsk.', 'i:b, ^m'],
  ]),
  // The price on that day (task)
  sc(`t0 30 Mar|31 Mar|1 Apr|2 Apr
      p0 2000|2000|2200|2200
      c 10 April: a correction for 31 March /h
      a rate as one column in project /v || b a row per price; from when /v || d copied into each entry /v || e old_rate; new_rate /v
      q next year a third one? /b`, [
    ['From 1 April the hour costs more.', '-c,a,b,d,e,q, t02:h, p02:h, p03:h'],
    ['On 10 April somebody corrects a day in March.', '+c, c>t0, t01:g'],
    ['Which price?', 'c>p0, p01:g'],
    ['Four ways to store it.', '+a, +b, +d, +e'],
    ['And someday there is another new one.', '+q, ^q'],
    ['Which one still works then? Your turn.', '^a,b,d,e'],
  ]),
  // The invoice (task)
  sc(`h0 project|minutes|rate|amount
      r0 APOLLO|20|1999.99|666.6633…
      r1 APOLLO|60|2200.00|2200.00
      r2 GAIA|0|1500.00|–
      r3 GAIA|-20|1999.99|-666.6633…
      s $total=? || q round: when; and how for negative ones? /h`, [
    ['One line per project and rate.', '-q, ^h0,r0,r1,r2,r3'],
    ['Minutes times rate by sixty.', 'r01:h, r02:h, r03:h'],
    ['That does not come out even.', '^r03'],
    ['Nothing worked: no line.', 'r20:d, r21:d, r22:d, r23:d'],
    ['The same back again: does it add up to zero?', 'r33:h, r03:h'],
    ['And is the total the sum of what is printed? Write of and amount.', '+q, ^q,s'],
  ]),
  // The payroll file (task)
  sc(`r0 1003|1001|1002: 0 min|1004
      f of(month; rows) /g
      o >payroll file:4:360
      a yesterday’s file /g || b today’s; rows in another order /v || q the same bytes? /h`, [
    ['Rows arrive. In any order.', '-o,a,b,q, r0>f'],
    ['Header. Then the people.', '+o, f>o, o+=H;tempo;2026-04'],
    ['By number. Who has zero minutes does not appear.', 'r02:d, o+=R;1001;9600'],
    ['At the end how many, how much, and a checksum.', 'o+=…, o+=T;3;28800;sha256'],
    ['Made a second time.', '+a, +b'],
    ['Must be the same, sign by sign. Write of.', '+q, a>q, b>q'],
  ]),
  // Sent twice? (task)
  sc(`f finance: click; click /v || a file 1 /v || b file 2 /v
      p payroll provider /h
      s0 Asha|Ravi|Tom
      m $paid=0
      q where can “once” be decided? /h`, [
    ['The browser hangs. Click again.', '-q,m, f>a, f>b'],
    ['Both lie in the folder. Both are uploaded.', 'a>p, b>p'],
    ['The first one is paid.', '+m, p>s0, s00:g, s01:g, s02:g, m=1:g'],
    ['And the second?', 'p>s0, s00:b, s01:b, s02:b, m=2:b'],
    ['Forbid the second download? The file may already be lying there.', 'f>b!'],
    ['Who can recognise it for certain, and by what? Your turn.', '+q, ^q'],
  ]),
  // A month end
  sc(`w week 30 Mar to 5 Apr /v || l ledger /g || c March: open /g
      i1 $invoice March=– || i2 $invoice April=–
      k correction: -180 min on 31 March /h || r rate: 2000 until March; 2200 from April /d`, [
    ['A week that lies in two months. Approved.', '-k, w>l'],
    ['March is closed, and the invoice goes out.', 'c=March: closed:b, l>i1, i1=sent:g'],
    ['Then the correction.', '+k, k>l'],
    ['Print March again: not one paisa different.', 'l>i1, i1=the same:g'],
    ['April takes the 180 minutes. At the old price.', 'l>i2, r>i2, i2=− 3 h × 2000:h'],
    ['Nothing vanished, and everything can be explained.', '^l,i1,i2'],
  ]),
  // Nine o’clock, where? (task)
  sc(`j job: every 15 minutes; everywhere /g
      h Hyderabad: Mo 09:00 /g || b Berlin: Mo 05:30 /v || n New York: Su 23:30 /v
      a Asha: week is missing /h || d Dev: week is missing /h || t Tom /h
      x restarted at exactly 9:00 /b || y two instances /b`, [
    ['The same moment, three clocks.', '-x,y,a,d,t, j>h, j>b, j>n'],
    ['Nine o’clock here. Remind.', '+a, h>a'],
    ['Hours later here.', 'b=Berlin: Mo 09:00:g, +d, b>d'],
    ['And later still here.', 'n=New York: Mo 09:00:g, +t, n>t'],
    ['But at nine the application was just restarting.', '+x, x>j!'],
    ['And two are running. Nobody missing, nobody twice. Write run.', '+y, y>j'],
  ]),
  // A crowded topic (task)
  sc(`a approvals /g || k timesheets.approved /h
      p project tool: chart /v || d data team /v || n tomorrow: who knows? /d
      m0 ids|week|minutes|name|note|salary
      z cannot be taken back /b`, [
    ['A week was approved. Told once.', '-d,n,m0,z, a>k'],
    ['The project tool listens.', 'k>p'],
    ['The data team too. “Put a bit more in!”', '+d, k>d'],
    ['What may go in?', '+m0, ^m0'],
    ['Others will listen. We do not know them.', '+n, k>n'],
    ['And what is out is out. What do you put in? Your turn.', '+z, ^z'],
  ]),
  // “Three hours on Apollo”
  sc(`p “Thursday 3 hours support for Gaia” /v || m model: proposes /h || c our rules: check /g || u the person: Save /g
      d <db> database /v
      x “the usual” → nonsense; quite sure of itself /b
      r Th; GAIA; 180 min /h`, [
    ['Nobody likes forms. Everybody can write a sentence.', '-x,r, ^p'],
    ['A model makes rows out of it.', 'p>m, +r, m>r'],
    ['And “the usual”? It makes something of that too.', '+x, m>x!'],
    ['So our rules look at it. The same as always.', '-x, r>c'],
    ['And a person presses Save.', 'c>u, u>d'],
    ['The model has no way to the database.', 'm>d!, ^m'],
  ]),
  // Trust nothing (task)
  sc(`g0 day|project|hours
      g1 2026-04-09|APOLLO|3.0
      g2 “Thursday”|GAIA|7.5
      g3 null|APOLLO|1e9
      g4 2026-04-10|SECRET|2.0
      c check /g
      a rows /g || b problems /h`, [
    ['What a model sends.', '-a,b, ^g0'],
    ['A good one.', 'g1>c, +a, c>a, g10:g, g11:g, g12:g'],
    ['A day that is no date.', 'g2>c, +b, c>b, g20:h'],
    ['Nothing at all, and a billion hours.', 'g3>c, g30:b, g32:b'],
    ['A project she does not belong to.', 'g4>c, g41:h'],
    ['Never an exception, and everything through the known rules. Write check.', '^c'],
  ]),
  // The way to production (task)
  sc(`m merged /g || u 3 000 people /h
      a ten percent; watch; then all /v || b one image: scan; sign /v || c unit tests: seconds /v || d the test environment /v || e tests with PostgreSQL: minutes /v
      f <file> copied by hand /b`, [
    ['Something was merged. Over there are 3,000 people.', '-f,a,b,c,d,e, ^m,u'],
    ['Copy it over by hand? Sometime something is forgotten.', '+f, m>f, f>u!'],
    ['So a pipeline.', '-f, +a, +b, +c, +d, +e'],
    ['A mistake should be found as early and cheaply as possible.', '^c,e'],
    ['And what was tested is what must run.', '^b'],
    ['What is the right sequence? Your turn.', '^a,b,c,d,e'],
  ]),
  // The pipeline
  sc(`f <file> pipeline.yml /v
      a test /v || b integration /v || c image /v || d staging /v || e production /g
      k password in the settings /b || t identity: valid for minutes /g
      p a second person says yes /h`, [
    ['The same thing as a file.', '-k,t,p, f>a'],
    ['Step by step.', 'a>b, b>c, a:g, b:g'],
    ['One fails: everything after it stands still.', 'b:b, b>c!, c:d, d:d, e:d'],
    ['Good again.', 'b:g, c:g, b>c, c>d, d:g'],
    ['To log in: no password lying around, but an identity for a few minutes.', '+t, t>c'],
    ['And before production a person looks.', '+p, e:g, d>p, p>e'],
  ]),
  // Two versions at once (task)
  sc(`v41 version 41 /v || v42 version 42 /g
      t %sheet;week=30 Mar;total_minutes=? /h
      a fill in the old rows /v || b migration: column; may be empty /v || c 42 reads it /v || d wait until no 41 is left /v || e 42 writes it /v`, [
    ['During the rollout both are running. On one table.', '-a,b,c,d,e, v41>t, v42>t'],
    ['42 knows the new column.', '^v42, t.total_minutes=2400:g'],
    ['41 has never heard of it. It writes, and leaves it out.', 'v41>t, t.total_minutes=wrong:b'],
    ['So small steps.', '+a, +b, +c, +d, +e, t.total_minutes=?:h'],
    ['When may one rely on the column?', '^c,d'],
    ['In which order does nothing go wrong? Your turn.', '^a,b,c,d,e'],
  ]),
  // The backfill (task)
  sc(`h0 2 000 000 rows|·|·|·|·|·
      a all at once: minutes; all locked /b || p Asha wants to save /v
      r run(size) /g || w pause /h
      x crash in the middle /b || n where was I? /h`, [
    ['Two million old rows. All empty.', '-a,r,w,x,n,p, ^h0'],
    ['All at once?', '+a, a>h0, h01:b, h02:b, h03:b, h04:b, h05:b'],
    ['Then nobody can save for minutes.', '+p, p>h0!'],
    ['Better a small piece. Then a breath.', '-a, +r, +w, h01:g, h02:n, h03:n, h04:n, h05:n, r>h0, r>w'],
    ['Another piece. In between Asha gets her turn.', 'r>h0, h02:g, p>h0'],
    ['And after a crash? How does it know how far it was? Write run.', '+x, +n, x>r!'],
  ]),
  // Ten percent first (task)
  sc(`p0 Asha|Ravi|Tom|Meera|Dev|Lena|Mia|Ben|Eva|Kim
      f flag: AI helper /g
      n $percent=0
      r thrown afresh each time? /b || q nothing may be stored /h || o another flag: other people /v`, [
    ['The helper is ready. First only for a few.', '-r,q,o, ^p0'],
    ['Ten percent.', 'n=10:h, f>p0, p02:g'],
    ['Throw dice for each request? Then it is there, then gone, then there.', '+r, p02:n, p06:g'],
    ['Fifty. Whoever had it keeps it.', '-r, p06:n, n=50:h, f>p0, p02:g, p00:g, p04:g, p07:g, p08:g'],
    ['And without a list of names.', '+q, ^q'],
    ['The same person, the same answer. Write on.', '+o, ^p0'],
  ]),
  // Where is the password? (task)
  sc(`f <file> application-prod.yaml: password; key /b || g <file> repository: “it is private” /v
      k1 clone /d || k2 clone /d || k3 clone /d
      a secret store /v || b different ones for test and production /v || c can be exchanged; tried out /v
      d Base64 is enough /v || e delete the line; done /v`, [
    ['A colleague puts both into the file.', '-k1,k2,k3,a,b,c,d,e, f>g'],
    ['“The repository is private after all.”', '^g'],
    ['Everybody has copies of it.', '+k1, +k2, +k3, g>k1, g>k2, g>k3'],
    ['The team discusses.', '+a, +d, +b'],
    ['And goes on discussing.', '+e, +c'],
    ['What is right? Your turn.', '^a,b,c,d,e'],
  ]),
  // Good enough (task)
  sc(`w “it must always work” /b || z 99.9 % /g
      m 30 days: 43 200 minutes~700 /g
      b allowed to fail~120 /h
      r release /v || e experiment /v || o outage /b
      n $minutes=?`, [
    ['Nobody can keep that.', '-z,b,r,e,o,n, ^w'],
    ['So agree on something.', '+z, w:d, z>m'],
    ['A small rest is left over.', '+b, ^b'],
    ['It is there to be used.', '+r, +e, r>b, e>b'],
    ['Used up? Then rather repair than release.', '+o, o>b!, b:b'],
    ['How many minutes in 30 days? Your turn.', 'b:h, +n, ^n'],
  ]),
  // When to wake somebody (task)
  sc(`b error budget of 30 days /g
      f burning~60 /h
      l last hour: ? /v || s last 5 minutes: ? /v
      a one hiccup /h || c long over /d || d serious and still going on /b
      p telephone at night /b`, [
    ['The goal leaves a budget. How fast does it burn?', '-a,c,d,p, ^b,f'],
    ['A hiccup. Get up for that?', '+a, f*160, a>s'],
    ['An hour ago it was bad. Now all is well again.', '+c, f*60, c>l'],
    ['It burns, and it does not stop.', '+d, f*400, f:b, d>l, d>s'],
    ['Then the telephone may ring.', '+p, d>p'],
    ['Two windows together decide. Write of and wakeSomebody.', '^l,s'],
  ]),
  // All green, all wrong (task)
  sc(`g0 cpu ok|memory ok|errors 0|fast
      r outbox relay: stuck /b || m0 reminder|reminder|reminder
      e nobody complains: nothing arrives /h
      a age of the oldest message /v || b sheets by Monday 11:00 /v || c ledger = sheets? each night /v
      d threads in the JVM /v || f size of the image /v`, [
    ['Everything is green.', '-r,m0,e,a,b,c,d,f, g00:g, g01:g, g02:g, g03:g'],
    ['And on this Monday no reminder went out.', '+r, +m0, m0>r!'],
    ['What does not happen makes no error.', '+e, ^e'],
    ['Five figures one could watch.', '+a, +d, +b'],
    ['For each: what would it have shown on that Monday?', '+f, +c'],
    ['Which figures would have shown it? Your turn.', '^a,b,c,d,f'],
  ]),
  // A runbook
  sc(`t 3 in the morning /d || p somebody who did not build it /v
      a alarm + link /b
      s1 how do I recognise it? /v || s2 what do I look at? /v || s3 what may I do? /g || s4 whom do I call? /h
      c a command to copy; and what should come out /g || x written tonight? /b`, [
    ['Three in the morning. Nobody is clever now.', '-s1,s2,s3,s4,c,x,a, ^t,p'],
    ['The alarm carries the link.', '+a, a>p'],
    ['How do I recognise it? What do I look at first?', '+s1, +s2, s1>s2'],
    ['What may I do? And whom do I call?', '+s3, +s4, s2>s3, s3>s4'],
    ['Each step is a command to copy.', '+c, s3>c'],
    ['Written on a quiet day. And tried out.', '+x, x:d, t:g, ^c'],
  ]),
  // Monday, 11:40 (task)
  sc(`t0 11:15|11:40|12:00
      e 6 percent of the submissions fail /b || p telephone; chat; three managers /h
      f “I have a fix; two lines!” /h
      a roll back to 41 /v || b “I am taking over” /v || c look for the cause; in peace /v || d check: is it good again? /v || g tell people: what; and until when /v`, [
    ['11:15: version 42 is out.', '-e,p,f,a,b,c,d,g, t00:g'],
    ['11:40: the alarm.', '+e, t01:b'],
    ['Twenty minutes to the deadline. Everybody is talking.', '+p, t02:h'],
    ['And somebody has an idea. Quick, untested.', '+f, ^f'],
    ['Breathe. Five things.', 'f:d, +a, +b, +c, +d, +g'],
    ['In which order? Your turn.', '^a,b,c,d,g'],
  ]),
  // The day the disk died (task)
  sc(`x <db> database: gone /b
      b <db> backup of 03:00: 40 GB /v || l log since then /h || n <db> new database /g
      r1 restore: 100 MB a second~260 /v
      r2 replay the log~560 /h
      t $minutes=? || q how much data is lost? how long are we away? /h`, [
    ['The disk is dead.', '-r1,r2,t,q,n, ^x'],
    ['There is a backup. From last night.', '^b'],
    ['Copy it. That takes a while.', '+n, +r1, b>n'],
    ['And everything since three o’clock?', '^l'],
    ['Is written down here, and is replayed.', '+r2, l>n'],
    ['Two times, one after the other. How many minutes? Your turn.', '+t, +q'],
  ]),
  // Schrödinger’s backup (task)
  sc(`j job: every night /v || o0 success|success|success|success|success
      b <disk> backup /h
      q what is in it? /b
      a restore it each week; check it /v || c read the log each morning /v || d look at the size /v || e two backups a night /v`, [
    ['Two years long: “success”.', '-q,a,c,d,e, j>o0, o00:g, o01:g, o02:g, o03:g, o04:g'],
    ['And nobody has ever opened it.', '^b'],
    ['It may be good. It may be empty.', '+q, b>q'],
    ['You only find out when you look. When will that be?', '^q'],
    ['Four suggestions.', '+a, +c, +d, +e'],
    ['What do we do? Your turn.', '^a,c,d,e'],
  ]),
  // What we learned (task)
  sc(`v 42: a query for each entry /b || t tests: a week with two entries /g || m Monday: weeks with forty /h
      d <db> connections used up /b
      p whose fault was it? /d || w how could it get so far? /g
      a what happened /v || b causes; more than one /v || c what went well /v || e three measures /v`, [
    ['The cause: for each entry it asked anew.', '-t,m,d,p,w,a,b,c,e, ^v'],
    ['In the tests nobody noticed.', '+t, t>v'],
    ['On Monday real weeks came. All at once.', '+m, m>v, +d, v>d!'],
    ['“Whose fault was it?” Then next time nobody says anything.', '+p, p:d'],
    ['Ask differently.', '+w, ^w'],
    ['Write the postmortem in your own words. Your turn.', '+a, +b, +c, +e'],
  ]),
  // What is missing (task)
  sc(`s our platform /g || k second company /h || o data protection officer /h
      a both in one database /v || b delete after some years; but never delete /v
      c holidays; sickness; part-time /v || d nine services first /v || e ledger with doubles; faster /v`, [
    ['It runs. Then a second company calls.', '-o,a,b,c,d,e, k>s'],
    ['And somebody has read our schema.', '+o, o>s'],
    ['Two companies, the same tables?', '+a, k>a'],
    ['Never delete. And must delete. Both at once?', '+b, o>b'],
    ['There are more points on the list.', '+c, +d, +e'],
    ['Which gaps are real? Your turn.', '^a,b,c,d,e'],
  ]),
  // The interview (task)
  sc(`i “design a timesheet system” /h || t 45 minutes /d
      a questions /v || b size /v || c data /v || d the hardest problem /v || e failures /v || f operation /v
      q “and what happens if …?” /b
      y you have built one /g`, [
    ['A whiteboard, a friendly person.', '-a,b,c,d,e,f,q,y, ^i,t'],
    ['Do not draw at once. Ask first.', '+a, i>a'],
    ['Then calculate how big it is. And what is stored.', '+b, +c, a>b, b>c'],
    ['Where is it really difficult?', '+d, c>d'],
    ['And the question that always comes.', '+q, +e, +f, q>e, e>f'],
    ['You have everything you need. Sketch it. Your turn.', '+y, ^y'],
  ]),
  // Show it (task)
  sc(`r recruiter: two minutes /v || e engineer: twenty /v
      g <file> your repository /g
      a README: what; why; how to start /v || b decisions and a runbook /v || c tests that name the promises /v
      d seven half-finished ones /v || f “uses 24 technologies” /v`, [
    ['Two people look at it.', '-a,b,c,d,f, r>g, e>g'],
    ['One has two minutes. What do they see first?', '^r'],
    ['The other looks more closely.', '^e'],
    ['What you could show.', '+a, +d, +b'],
    ['And this as well.', '+f, +c'],
    ['What helps these two? Your turn.', '^a,b,c,d,f'],
  ]),
  // The end, and a start
  sc(`p1 P1 staff list /v || p2 P2 API /v || p3 P3 login /v || p4 P4 shop /v || p5 P5 services /v || p6 P6 assistant /v || p7 P7 hours /g
      a valid from birth /g || b the expected state in the where /g || c who is not what may /g || d write down first; then act /g
      f frameworks: change /d || i ideas: stay /g
      n now: run one of them for real /h`, [
    ['Seven projects.', '-a,b,c,d,f,i,n, p1>p2, p2>p3, p3>p4'],
    ['From a staff list to a platform.', 'p4>p5, p5>p6, p6>p7'],
    ['Look for what comes back again and again.', '+a, +b, p1>a, p4>b, p7>b'],
    ['Here too.', '+c, +d, p3>c, p5>d'],
    ['The frameworks will change. The ideas will not.', '+f, +i, ^i'],
    ['And now one of them on a real server. With an alarm, and a backup you have restored.', '+n, p7>n'],
  ]),
];

export default { 'p7-timesheets': lesson(['Friday, 6 p.m.', 'Five promises', 'Which wish is dangerous?', 'Monday morning', 'Roadmap', 'Nine modules', 'What do we store?', 'The tables', 'The life of a week', 'Write it down', 'What day is it?', 'The night shift', 'Which offset?', 'A week in two months', 'Can this be true?', 'Two tabs', 'Save', 'My week', 'Sheets at work', 'Tests for tokens', 'Who decides?', 'Four consequences', 'Approve', 'A chain of fingerprints', 'Check the chain', 'One queue for all', 'The month that moved', 'What is missing?', 'Close the door', 'The price on that day', 'The invoice', 'The payroll file', 'Sent twice?', 'A month end', 'Nine o’clock, where?', 'A crowded topic', '“Three hours on Apollo”', 'Trust nothing', 'The way to production', 'The pipeline', 'Two versions at once', 'The backfill', 'Ten percent first', 'Where is the password?', 'Good enough', 'When to wake somebody', 'All green, all wrong', 'A runbook', 'Monday, 11:40', 'The day the disk died', 'Schrödinger’s backup', 'What we learned', 'What is missing', 'The interview', 'Show it', 'The end, and a start'], s) };
