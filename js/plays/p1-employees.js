// Hand-made scenes for project P1. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // The spreadsheet
  sc(`a Asha types /v || b Ravi types /v || x payroll: does not add up /b
      h0 name|department|salary
      r0 Asha Rao|Engineering|45000
      r1 Asha Rao|engineering |45k
      r2 Ravi Iyer|Eng.|52000`, [
    ['A staff list in a spreadsheet. Everybody can open it.', '-x,b,a, ^h0,r0,r1,r2'],
    ['Asha types “45k”. The cell takes anything.', '+a, a>r1, r12:b'],
    ['Ravi has another spelling for the department.', '+b, b>r2, r21:h, r11:h'],
    ['And one person is in there twice.', 'r00:b, r10:b'],
    ['Now add up the salaries, please.', '+x, r0>x, r1>x!, r2>x'],
    ['No rule stops any of this. That is what we repair.', '^x'],
  ]),
  // The target
  sc(`u you type /d
      c console: text in; text out /v
      s service: the rules of the company /g
      r repository: keeps the employees /h
      m two maps /v || d <db> database /v`, [
    ['Three layers. The console understands what is typed.', '-s,r,m,d, u>c'],
    ['It asks the service. Here are the rules.', '+s, c>s'],
    ['The service asks the repository. It only keeps.', '+r, s>r'],
    ['At first in maps.', '+m, r>m'],
    ['Later in a database. The two above notice nothing.', '+d, m:d, r>d'],
    ['The arrows only ever point downwards.', 'c~s, s~r, r~d'],
  ]),
  // Roadmap
  sc(`a requirements /v || b model /v || c storage in memory /v || d rules /v || e reports /v
      f CSV /h || g database /h || h console /h || i tests /g || j ship it /g
      p $it runs=yes || t ✎ your turn: try; hint; answer /v`, [
    ['Ten phases.', '-b,c,d,e,f,g,h,i,j,t,p, ^a'],
    ['After each one something runs.', '+b, +c, a>b, b>c, +p'],
    ['Rules, reports.', '+d, +e, c>d, d>e'],
    ['Files, a real database, a console.', '+f, +g, +h, f>g, g>h'],
    ['Tests, and out to HR.', '+i, +j, h>i, i>j'],
    ['And again and again it is your turn first.', '+t, ^t'],
  ]),
  // Ask first
  sc(`q1 Which colour? /d || q2 What identifies a person? /v || q3 What if one line is bad? /v
      a1 blue /d || a2 the work email /g || a3 import the rest /g
      c1 no code changes /d || c2 a rule: never two the same /h || c3 a report with line numbers /h`, [
    ['Before the first class: ask the people who will use it.', '-a1,a2,a3,c1,c2,c3, ^q1,q2,q3'],
    ['The colour? Whatever they say …', '+a1, q1>a1'],
    ['… the code stays the same. Not worth asking now.', '+c1, a1>c1'],
    ['This one: the answer becomes a rule in the code.', '+a2, q2>a2, +c2, a2>c2'],
    ['And “what if it goes wrong?” is where most of it hides.', '+a3, q3>a3, +c3, a3>c3'],
    ['Good questions are those whose answer changes the code.', '^c2,c3'],
  ]),
  // Core features (task)
  sc(`b the brief from HR /v || y version one /g || n not now /d
      a hire; raise; leave /v || c search; totals /v || d import CSV /v
      e database /v || f tax; payslips /v || g mobile app /v`, [
    ['Everybody has wishes.', '-b,y,n, ^a,c,d,e,f,g'],
    ['Only one thing counts: does the brief ask for it?', '+b, ^b'],
    ['Go through it sentence by sentence and look for the verbs.', 'b>a, b>c, b>d'],
    ['Has every wish a sentence behind it?', 'b>e, b>f, b>g'],
    ['Which ones go in, and which ones wait? Your turn.', '+y, +n, a,c,d,e,f,g:h'],
  ]),
  // Assumptions
  sc(`q no answer today /h || a assume something sensible /v || w write it down /g
      r one place in the code /g || c changed later: cheap /g || x hidden in twenty places: expensive /b
      m1 one currency /v || m2 two decimals /v || m3 round half up /v`, [
    ['Some answers you will not get today.', '-a,w,r,c,x,m1,m2,m3, ^q'],
    ['Then choose something sensible …', '+a, q>a'],
    ['… and write it down, so that somebody can object.', '+w, a>w'],
    ['For money we assume this.', '+m1, +m2, +m3'],
    ['In twenty places? Then changing it hurts.', '+x, ^x'],
    ['In one place it costs an hour.', '-x, +r, +c, w>r, r>c'],
  ]),
  // The key rule (task)
  sc(`e Meera leaves /h || d delete(7) /b || s status: LEFT /h
      m %employee 7;name=Meera /v || a Asha: my manager is 7 /v || p payroll of March: 7 /v || r report of last year: 7 /v`, [
    ['Meera leaves the company. HR wants her out of the lists.', '-d,s,a,p,r, e>m'],
    ['Who else mentions number 7?', '+a, +p, +r, a>m, p>m, r>m'],
    ['Simply delete her?', '+d, d>m!, m:b'],
    ['Look at the three others now.', '^a,p,r'],
    ['Or only mark her? What is the strongest reason? Your turn.', 'm:v, +s, s>m, d:d'],
  ]),
  // Build order (task)
  sc(`j database /v || r repository in memory /v || s service /v
      e Employee /v || c console /v || i reports; import /v
      t can I test it already? /h`, [
    ['Six parts. Where do you begin?', '-t, ^j,r,s,e,c,i'],
    ['The console first? It calls the service. That is not there.', 'c>s!, s:b'],
    ['The service first? It needs somebody who keeps things.', 's:v, s>r!, r:b'],
    ['The question for each part: can I test it right now?', 'r:v, +t, ^t'],
    ['Which one needs none of the others? Then which one? Your turn.', '^j,r,s,e,c,i'],
  ]),
  // Nouns
  sc(`t name; email; department; salary; manager; status /d
      e Employee /g || v value: only describes /v || i identity: a life of its own /g
      f1 name /v || f2 salary /v || f3 department /v || f4 status /v || f5 manager: another Employee /g`, [
    ['The nouns from HR’s sentences.', '-e,v,i,f1,f2,f3,f4,f5, ^t'],
    ['An employee is hired, moves, leaves. It has a life.', '+i, +e, t>e'],
    ['That becomes a class with an id.', 'i>e'],
    ['A salary has no life. 50,000 is 50,000.', '+v, +f1, +f2, +f3, +f4'],
    ['Those become fields.', 'f1>e, f2>e, f3>e, f4>e'],
    ['And the manager? Is an employee too. So we only note the id.', '+f5, f5>e'],
  ]),
  // Money
  sc(`a 0.1 + 0.2 in double /b || x 0.30000000000000004 /b
      p 1 000 salaries added up /h || w one paisa off /b
      b new BigDecimal("0.1") /g || c new BigDecimal(0.1) /b || y 0.1000000000000000055… /b
      d 0.1 + 0.2 = 0.3 /g`, [
    ['Ten cents plus twenty cents. In double.', '-x,p,w,b,c,y,d, ^a'],
    ['Not quite. 0.1 cannot be written exactly in binary.', '+x, a>x'],
    ['Small. But add up a thousand salaries.', '+p, +w, x>p, p>w'],
    ['Nobody trusts this payroll any more.', '^w'],
    ['BigDecimal keeps the digits as they are written.', '+b, +d, b>d'],
    ['But not from a double! Then the mistake is copied along.', '+c, +y, c>y'],
  ]),
  // Department (task)
  sc(`a Engineering /v || b engineering  /v || c Eng. /v || d Enginering /b
      p payroll per department /h || r $different ones=0
      f only four exist: ENGINEERING; SALES; HR; FINANCE /g`, [
    ['The department is free text today.', '-p,r,f, ^a,b,c,d'],
    ['Now count per department.', '+p, +r, a>p, b>p, c>p, d>p'],
    ['Four different ones. It is only one!', 'r=4:b'],
    ['And yet HR says: there are exactly four, and they are fixed.', '+f, ^f'],
    ['How do you write it so that nobody can mistype it? Your turn.', '^a,b,c,d'],
  ]),
  // Status (task)
  sc(`a ACTIVE /g || o ON_LEAVE /h || l LEFT /b
      q1 ACTIVE → ACTIVE? /v || q2 LEFT → ACTIVE? /v`, [
    ['Three states of an employee.', '-q1,q2, ^a,o,l'],
    ['Working, on leave, back again.', 'a>o, o>a'],
    ['From both one can leave.', 'a>l, o>l'],
    ['And from LEFT? Look: no arrow goes out.', '^l, +q2'],
    ['And to where one already is?', '+q1, ^q1'],
    ['canBecome answers yes or no for each pair. Write it.', '^a,o,l'],
  ]),
  // Valid by birth
  sc(`n name ""; salary −5 /b || k constructor: the only door /h || e %Employee;name=Asha;salary=50000.00 /g
      m1 payroll /v || m2 report /v || m3 raise /v || c check again everywhere? /b`, [
    ['Bad data arrives.', '-e,m1,m2,m3,c, ^n'],
    ['Check it where it is used? In ten places?', '+m1, +m2, +m3, +c, c>m1, c>m2, c>m3'],
    ['One of them is always forgotten.', 'm2:b'],
    ['Better: one door. Bad things do not get in.', '-c, m2:v, n>k!'],
    ['What comes through is valid. And can no longer change.', 'n=name Asha; salary 50000:g, n>k, k>>e'],
    ['So everybody else may simply trust it.', 'e>m1, e>m2, e>m3'],
  ]),
  // Employee (task)
  sc(`i %arrives;name=" Asha ";email=ASHA@Corp.in;salary=50000 /h || c compact constructor /v || o %Employee;name=?;email=?;salary=? /g
      x name blank? email without @? salary 0? /b || e IllegalArgumentException /b`, [
    ['Something arrives, a little untidy.', '-o,x,e, i>c'],
    ['First: is it nonsense?', '+x, ^x'],
    ['Then out, with a message.', '+e, x>e!'],
    ['Otherwise tidy up: spaces, capital letters, two decimals.', '-x,e, ^c'],
    ['What has to stand in the three fields? Write it.', '+o, c>o'],
  ]),
  // Same person? (task)
  sc(`b %before;id=7;name=Asha;salary=50000 /v || r raise /h || a %after;id=7;name=Asha;salary=55000 /g
      e $before.equals(after)=?`, [
    ['Asha, number 7.', '-a,e,r, ^b'],
    ['A raise. The old object stays, a new one appears.', '+r, b>r, r>>a'],
    ['A record compares ALL fields.', '+e, b.id=7:g, b.name=Asha:g, b.salary=50000:b'],
    ['The salary is different. So: not equal.', 'e=false:b, a.salary=55000:b'],
    ['But it is the same person! How do you ask that? Your turn.', '^b,a'],
  ]),
  // Repository
  sc(`s service /g || i %EmployeeRepository;save=;saveAll=;findById=Optional;findByEmail=Optional;findAll= /v
      m two maps /h || d <db> SQL /h
      n new: id 0 /v || o the same with id 7 /g`, [
    ['What does the service need? Five things.', '-m,d,n,o, s>i'],
    ['No map in there, no SQL. Only employees.', '^i'],
    ['How it is done stands behind it. One way …', '+m, i>m'],
    ['… or another.', '+d, i>d, m:d'],
    ['“Not there” is an ordinary answer: Optional.', 'i.findById=empty:h'],
    ['And save gives one back: only the stored one has a number.', '+n, n>i, +o, i>o'],
  ]),
  // Which map? (task)
  sc(`q findById(1503): all the time /v || l findAll: sorted by id /v
      k0 1|2|3|…|1503|…|3000
      n $steps=0`, [
    ['Three thousand employees.', '-q,l,n, ^k0'],
    ['The usual question: give me 1503.', '+q, q>k0, k04:g'],
    ['Walk through from the front? That takes a while.', '+n, k00:h, k01:h, k02:h, n=1 503:b'],
    ['And the second question: all of them, in order.', '+l, l>k0, n=0'],
    ['Every run in the same order. Which structure can do both? Your turn.', '^q,l'],
  ]),
  // Cost of a scan (task)
  sc(`n new one: is the email taken? /v
      k0 1|2|3|4|5|… 5000
      c $comparisons=0 || t $already in=0`, [
    ['Import: 5,000 people. Each one asks: is this address taken?', '^n'],
    ['The first has nobody to compare with.', 'k00:g, t=1'],
    ['The second looks at one.', 'n>k0, k01:g, t=2, c=1'],
    ['The third at two. Together three.', 'n>k0, k02:g, t=3, c=3'],
    ['The fourth at three. Six.', 'n>k0, k03:g, t=4, c=6:h'],
    ['And so on, up to number 5,000. How many altogether? Your turn.', 't=5 000, c=?:b'],
  ]),
  // In-memory version (task)
  sc(`e save(Asha) /v || s save: check; then change /h
      a0 id|7|8|9
      b0 Employee|Ravi|Meera|–
      c0 email|ravi@|meera@|–
      x1 unknown id? /b || x2 email of somebody else? /b`, [
    ['Two maps: by id, and email to id.', '-x1,x2, ^a0,b0,c0'],
    ['Asha is to be saved.', 'e>s'],
    ['Two reasons to refuse.', '+x1, +x2, s>x1, s>x2'],
    ['If one is found AFTER something has been changed …', 'b03=Asha:b, x2:b'],
    ['… the maps no longer fit together.', 'c03=missing:b'],
    ['So in which order? Write the four parts.', 'b03=–:n, c03=–:n, ^s'],
  ]),
  // All or nothing
  sc(`k $raised=0 || n number 43: refused /b
      a0 1–42|43|44–80
      c copy of the map from before /g || r put it back /g`, [
    ['A raise for 80 people.', '-n,c,r, ^a0'],
    ['42 go well.', 'a00:g, k=42'],
    ['Number 43 is refused.', '+n, n>a0, a01:b'],
    ['Now 42 have it and 38 do not. Again? Then 42 get it twice.', '^a0, k=42:b'],
    ['So keep the old map first.', '-n, +c, a00:n, a01:n, k=0, c>a0'],
    ['On failure put it back: as if nothing had happened.', '+r, r>c, k=0:g, L0'],
  ], 'try { … } catch (RuntimeException ex) { byId = idsBefore; … throw ex; }'),
  // Where rules live
  sc(`r1 salary above zero /v || r2 email only once /v || r3 a raise is at most 30 % /v
      w1 one employee /d || w2 everybody /d || w3 the old value; the request /d
      h1 record /g || h2 repository /g || h3 service /g`, [
    ['Three rules. Where does each one live?', '-w1,w2,w3,h1,h2,h3, ^r1,r2,r3'],
    ['Ask: what does the rule have to know?', '+w1, +w2, +w3'],
    ['Only itself: then it lives in the record.', 'r1>w1, +h1, w1>h1'],
    ['Everybody: where everybody is.', 'r2>w2, +h2, w2>h2'],
    ['An action: in the service.', 'r3>w3, +h3, w3>h3'],
    ['In the wrong place the rule would have to go and fetch what it needs.', '^h1,h2,h3'],
  ]),
  // Which exception? (task)
  sc(`u the person: raise 7 45 /v || c console /v || s service /g || r rule: at most 30 % /h
      m “a raise is at most 30 percent” /b || q how does it get back up? /h`, [
    ['45 percent for number 7.', '-m,q, u>c, c>s'],
    ['The rule says no. Down here.', 's>r, r:b, +m'],
    ['But the person sits up there.', '^u'],
    ['Return null? Then the message is lost. Print here? Then the service knows a console.', 'm:d, ^s'],
    ['How does the message travel up the calls? Your turn.', 'm:b, +q, ^q'],
  ]),
  // Hire (task)
  sc(`h hire(name; email; …) /v || s service /g || k Clock: today /v
      e %Employee;id=0;hiredOn=?;status=? /h || r repository /v || o with id 12 /g`, [
    ['A new colleague.', '-e,r,o, h>s'],
    ['What day is it? The service asks its clock.', 's>k, k>s'],
    ['Something becomes an Employee. It checks itself.', '+e, s>e'],
    ['The repository checks the email, and gives a number.', '+r, e>r, +o, r>o'],
    ['Then what is left for hire to do? Only little. Write it.', '^s'],
  ]),
  // Raise (task)
  sc(`s $salary=50 000 || p $percent=10 || n $new=?
      x1 0 percent /b || x2 31 percent /b || ok 30 percent /g
      d 33 333.33 plus 7.5 percent = 35 833.32975 /h`, [
    ['Salary and percent go in, a new salary comes out.', '-x1,x2,ok,d, s>n, p>n'],
    ['Not every percentage is allowed.', '+x1, +x2, x1>p!, x2>p!'],
    ['30 is just allowed.', '+ok, ok>p'],
    ['And what about this number?', '-x1,x2,ok, +d, s=33 333.33, p=7.5, d>n'],
    ['Two decimals. When do you round, and how often? Write it.', '^n'],
  ]),
  // Reporting lines (task)
  sc(`m Meera /g
      a Asha /v
      r Ravi /v
      x now Meera is to report to Ravi /h || l round and round /b`, [
    ['Asha reports to Meera.', '-r,x,l, a~m, a>m'],
    ['Ravi reports to Asha.', '+r, r~a, r>a'],
    ['Now this wish. Looks harmless.', '+x, ^x'],
    ['Follow the arrows upwards: Ravi, Asha, Meera …', 'r>a, a>m'],
    ['… Ravi. Nobody is at the top any more.', 'm~r!, m>r!, +l'],
    ['How do you notice that BEFORE it is saved? Write it.', 'm/r, -l, ^x'],
  ]),
  // The service
  sc(`l 1 load /v || c 2 check the rule /h || w 3 change a copy /v || s 4 save /g
      r repository /v || a %Asha;department=SALES /v || b %copy;department=HR /g
      x somebody still reports to her: no /b`, [
    ['Every method of the service has the same four steps.', '-b,x, ^l,c,w,s'],
    ['Load.', 'r>l, l>a'],
    ['Check. Here lives what HR said.', 'a>c'],
    ['A copy with the new value. The old one stays untouched.', 'c>w, w>>b'],
    ['Save.', 'w>s, b>r'],
    ['And leaving? One rule more: nobody may still report to her.', '+x, c>x!'],
  ]),
  // Why a Clock (task)
  sc(`t test: “six months ago” /v || s service /g
      n LocalDate.now() /b || c Clock /h
      d1 today: 24 Dec /d || d2 tomorrow: 25 Dec /d`, [
    ['The service needs the date.', '-n,c,d1,d2, t>s'],
    ['It could take it from anywhere.', '+n, s>n, +d1, n>d1'],
    ['The test is green today. Tomorrow?', '+d2, n>d2!, t:b'],
    ['We hand in a clock instead.', '-n,d1,d2, t:v, +c, c>s'],
    ['What has been won? Explain it to the colleague in three sentences.', '^c,s'],
  ]),
  // Questions
  sc(`r repository /v || l0 Rao|Iyer|Rao|Khan
      f Reports: a function /g || a who is called Rao? /v || b what does HR cost? /v
      o1 2 people /g || o2 98 000 /g || n nothing is changed /d`, [
    ['HR asks questions.', '-f,o1,o2,n, ^a,b'],
    ['The list goes into a function …', '+f, r>l0, l0>f'],
    ['… and an answer comes out.', 'a>f, l00:g, l02:g, +o1, f>o1'],
    ['Another question, the same list.', 'b>f, +o2, f>o2'],
    ['Nothing is changed. So it does not belong into the service.', '+n'],
    ['Easy to test: a list in, compare the answer.', '^l0,f'],
  ]),
  // Search (task)
  sc(`q search "ra" /v || s rule: highest salary first; the same? then by name /h
      h0 name|salary
      r0 Ravi|70 000
      r1 Meera|90 000
      r2 Asha Rao|70 000
      r3 Tom|80 000`, [
    ['Who has “ra” in the name or in the email?', '-s, q>h0'],
    ['Capital or small letters do not matter.', 'r00:g, r10:g, r20:g, r30:d, r31:d'],
    ['Now sort.', '+s, ^s'],
    ['The highest salary first.', 'r11:g'],
    ['Here two are the same! Who comes first? Write it.', 'r01:h, r21:h'],
  ]),
  // Payroll (task)
  sc(`a Asha: ENG 50 000 /v || b Ravi: ENG 40 000 /v || c Tom: HR 30 000 /v || d Meera: SALES; has left /d
      h0 ENGINEERING|SALES|HR|FINANCE
      r0 0.00|0.00|0.00|0.00`, [
    ['Four people, four departments.', '-h0,r0, ^a,b,c,d'],
    ['Each department has its drawer.', '+h0, +r0'],
    ['Asha, Ravi: the same drawer.', 'a>r0, b>r0, r00=90 000:g'],
    ['Tom.', 'c>r0, r02=30 000:g'],
    ['Meera has left. And nobody works in FINANCE.', 'd:b, r03:h, r01:h'],
    ['What must stand in these two drawers? Write payroll.', '^r0'],
  ]),
  // A printed report
  sc(`h hire four /v || r raise ENGINEERING /v || l let one go /v || p print /g
      o >report:4:420 || g headcount: groupingBy /h || y payroll: EnumMap /g`, [
    ['Everything so far, one after another.', '-o,g,y, ^h'],
    ['Four people come, a department gets more.', 'h>r'],
    ['One goes.', 'r>l'],
    ['And the report.', '+o, l>p, p>o, o+=headcount: ENGINEERING 2, o+=headcount: HR 1'],
    ['No FINANCE up here: groupingBy has never seen anybody from there.', '+g, ^g'],
    ['Down here it stands with 0.00. We asked for it on purpose.', '+y, y>o, o+=payroll: FINANCE 0.00'],
  ]),
  // The format
  sc(`l "Rao; Asha",asha@corp.in,HR,,  /v || s split(",") /b || p a parser /g
      a0 "Rao|Asha"|asha@…|HR
      b0 Rao Asha|asha@…|HR|–
      x cut in the middle; empty cells lost /b`, [
    ['One line from HR’s file. There is a comma in the name.', '-a0,b0,x,p,s, l=Rao with a comma inside the quotes'],
    ['Cut at every comma?', '+s, l>s'],
    ['The name is in two pieces.', '+a0, s>a0, a00:b, a01:b'],
    ['And empty cells at the end have simply gone.', '+x'],
    ['So read sign by sign, and remember: am I inside quotes?', '-a0,x, s:d, +p, l>p'],
    ['Four cells, the last one empty.', '+b0, p>b0, b03:g'],
  ]),
  // Parse a line (task)
  sc(`z0 "|a|,|b|"|,|c
      s $inside quotes=no || o $cell so far=– || r $done=–`, [
    ['Sign by sign.', '^z0'],
    ['A quote: now we are inside. The sign itself does not count.', 'z00:h, s=yes:h, o='],
    ['a.', 'z01:g, o=a'],
    ['A comma! But we are inside …', 'z02:h, ^s'],
    ['… and here is another one, outside.', 'z03:g, z04:h, z05:h, s=no'],
    ['What does each of the two do? And two quotes in a row? Write it.', '^z02,z05'],
  ]),
  // Bad lines (task)
  sc(`f0 1|2|…|213|214|215|…|500
      x salary: 45k /b || h HR: import the rest and list the bad ones /h || d $imported=0`, [
    ['500 lines.', '-x,h, ^f0'],
    ['One after another goes in.', 'f00:g, f01:g, f02:g, f03:g, d=213'],
    ['Line 214 has “45k”.', 'f04:b, +x, x>f0!'],
    ['Stop here? Then 286 people are missing.', 'f05:d, f06:d, f07:d'],
    ['HR has told us what they want.', '+h, ^h'],
    ['Which design follows from that? Your turn.', 'f05:n, f06:n, f07:n'],
  ]),
  // Importer (task)
  sc(`l0 1 header|2 Asha|3 (blank)|4 Ravi 45k|5 Tom
      i importLine /v || r repository /g || e >messages:2:380
      n line numbers as an editor counts them /h`, [
    ['Line 1 is the header: skip.', '-e,n, l00:d'],
    ['Asha: goes in.', 'l0>i, i>r, l01:g'],
    ['Blank: skip. But it still COUNTS as a line!', 'l02:d, +n'],
    ['Ravi has “45k”. A message, and go on.', 'l0>i!, l03:b, +e, e+=line 4: …'],
    ['Tom goes in all the same.', 'l0>i, i>r, l04:g'],
    ['Which exceptions do you catch here, and which not? Write run.', '^i'],
  ]),
  // Export (task)
  sc(`n name: =HYPERLINK("http://…") /b || c Csv.toLine /v || f <file> staff.csv /v || h HR opens it in a spreadsheet /v
      q the cell begins with an equals sign /h || w ? /b`, [
    ['Somebody has registered under a strange name.', '-q,w, ^n'],
    ['It is written into the file like any other.', 'n>c, c>f'],
    ['HR opens the file.', 'f>h'],
    ['What does a spreadsheet do with a cell like that?', '+q, ^q'],
    ['And what should toLine do about it? Your turn.', '+w, h>w, ^c'],
  ]),
  // Schema
  sc(`p our program: checks /g || s somebody with an SQL client /h || t another program /h
      d <db> employee /v
      c not null; unique; check; references /g || x salary −5 /b`, [
    ['Our Java checks are good. The message is friendly.', '-s,t,c,x, p>d'],
    ['But others write into this table too.', '+s, +t, s>d, t>d'],
    ['They have never heard of our record.', '+x, x>d!, d:b'],
    ['So the database gets the rules as well.', '-x, d:v, +c, c>d'],
    ['Now nobody gets past, whichever way they come.', 's>d!, t>d!, d:g'],
    ['Java explains. The database guarantees.', '^p,c, L0'],
  ], 'email varchar(200) not null unique,  salary numeric(12,2) check (salary > 0)'),
  // Parameters (task)
  sc(`i input: x' or '1'='1 /b || g glued together with + /b
      q where email = 'x' or '1'='1' /b || r $rows=? || a where email = ? /h`, [
    ['The first draft glues the text together.', '-q,r,a, i>g'],
    ['And this is what comes out.', '+q, g>q'],
    ['Read it: is one equal to one?', '^q'],
    ['Always. So for every row.', '+r, q>r, r=all of them:b'],
    ['The input has become part of the command. What helps? Your turn.', '+a, ^a'],
  ]),
  // Row to object (task)
  sc(`h0 id|name|hired_on|manager_id
      r0 7|Asha|2024-03-01|NULL
      e %Employee;id=;name=;hiredOn=;managerId= /g
      x getLong gives 0 /b`, [
    ['One row of the result.', '-e,x, ^h0,r0'],
    ['It becomes one object.', '+e, r0>e, e.id=7, e.name=Asha'],
    ['A date without a time.', 'r02:h, e.hiredOn=2024-03-01'],
    ['And the boss has no manager: NULL.', 'r03:h'],
    ['Read as a number? Then she suddenly reports to number 0.', '+x, x>e!, e.managerId=0:b'],
    ['How do you get a real null? Write it.', '-x, e.managerId=?:h'],
  ]),
  // Transaction order (task)
  sc(`a close() /v || b run every statement /v || c getConnection() /v || d commit() /v || e setAutoCommit(false) /v
      n $stored for good=0 || w 80 UPDATEs /h || x number 43 fails /b`, [
    ['80 changes. JDBC normally makes each one final at once.', '-a,b,c,d,e,x, ^w'],
    ['One, two, three …', 'w>n, n=42'],
    ['… and here it breaks. 42 stay.', '+x, x>n!, n=42:b'],
    ['All or nothing needs these five calls.', '-x, +a, +b, +c, +d, +e, n=0'],
    ['In which order? Your turn.', '^a,b,c,d,e'],
  ]),
  // Tx (task)
  sc(`t Tx.run(ds; work) /g || c <> connection /v || w work: your statements /h
      g it returns /g || b it throws /b
      z1 ? /g || z2 ? /b || e back to the pool: in every case /v`, [
    ['The pattern once, for everybody.', '-c,w,g,b,z1,z2,e, ^t'],
    ['It fetches a connection and hands it to the work.', '+c, t>c, +w, c>w'],
    ['The work can end in two ways.', '+g, +b, w>g, w>b!'],
    ['What has to happen in each case?', '+z1, +z2, g>z1, b>z2'],
    ['And afterwards: the connection must always go back.', '+e, z1>e, z2>e'],
    ['The caller must still see the original exception. Write it.', '^b'],
  ]),
  // JDBC repository
  sc(`s save(e) /v || a saveAll(list) /g || t Tx.run /v || i insert … ? ? ? /v || d <db> H2 /v
      k generated key: 12 /g || x SQL state 23505 /b || y DuplicateEmailException /h`, [
    ['One employee is a list with one in it.', '-k,x,y, s>a'],
    ['So there is only one way of writing, and it has a transaction.', 'a>t, t>i'],
    ['In.', 'i>d'],
    ['The database chooses the number and tells us.', '+k, d>k'],
    ['The email is already there? It answers with a code.', '+x, d>x!'],
    ['Translated once, here. The service above has long known this exception.', '+y, x>y'],
  ]),
  // Contract test
  sc(`t one set of checks /g
      m in memory /v || h H2 database /v
      r0 save gives an id|same email: refused|all or nothing
      a0 ✓|✓|✓
      b0 ✓|✓|✓
      g next id after a failure: 3 and 4 /h`, [
    ['Two implementations, one promise.', '-a0,b0,g, ^m,h'],
    ['So both get the same test.', 't>m, t>h'],
    ['The maps.', '+a0, a00:g, a01:g, a02:g'],
    ['The database.', '+b0, b00:g, b01:g, b02:g'],
    ['Why? All quick tests use the maps. If those lied, they would prove nothing.', '^m'],
    ['One difference is allowed: a database does not give a used number again.', '+g'],
  ]),
  // Two users (task)
  sc(`a colleague A: +10 % /v || t %Asha;salary=50000 /g || b colleague B: +5 % /v
      a1 $A has=– || b1 $B has=–`, [
    ['Both open Asha at the same time.', 't>a1, a1=50 000, t>b1, b1=50 000'],
    ['A calculates 10 percent.', 'a>a1, a1=55 000:h'],
    ['B calculates 5 percent. From the 50,000 on the screen.', 'b>b1, b1=52 500:h'],
    ['A saves.', 'a1>t'],
    ['B saves.', 'b1>t'],
    ['What stands in the table now? Your turn.', 't.salary=?:h'],
  ]),
  // Read a command (task)
  sc(`l hire "Asha Rao" asha@corp.in HR 50000 /v
      p Command.parse /h
      v verb: ? /g || a0 ?|?|?|?
      x two spaces in a row /h`, [
    ['Somebody types this.', '-v,a0,x, ^l'],
    ['A verb, and behind it four arguments.', 'l>p, +v, +a0, p>v, p>a0'],
    ['Asha Rao belongs together, though there is a space inside.', '^l'],
    ['And several spaces are only one gap.', '+x, x>l'],
    ['You wrote something very similar a while ago. Write parse.', '^p'],
  ]),
  // The app
  sc(`k Scanner /v || a ConsoleApp /g || o PrintStream /v
      s service /v || r Reports /v
      t test: five commands as text /h || b compare the output /g`, [
    ['A line comes in.', '-t,b, k>a'],
    ['It becomes ONE call.', 'a>s, a>r'],
    ['And a text goes out.', 's>a, a>o'],
    ['No rule in here. The class is boring, and that is good.', '^a'],
    ['Not System.in directly, but handed in: so a test can type too.', '+t, t>k'],
    ['And read what came out.', '+b, o>b'],
  ]),
  // Where to catch (task)
  sc(`h HrException: raise too large /h || n NullPointerException: our bug /b || d database gone /b
      c catch (Exception e) /v || p “please try again” /v || g and on to the next command /v`, [
    ['Three quite different things can go wrong.', '-c,p,g, ^h,n,d'],
    ['The reviewer says: simply catch everything.', '+c, h>c, n>c, d>c'],
    ['Then each of them ends like this.', '+p, +g, c>p, p>g'],
    ['For the first one that is right.', 'h:g'],
    ['And for the other two? What goes wrong? Your turn.', '^n,d'],
  ]),
  // Test plan
  sc(`u units: many; milliseconds~440 /g
      s service with maps: some~300 /v
      c contract: both repositories~200 /h
      e whole console: one~100 /b
      n names: “nobody leaves while others report to them” /d`, [
    ['The hidden tests, sorted.', '-s,c,e,n, ^u'],
    ['A large base: no database, no console.', '^u'],
    ['The rules, with the maps underneath.', '+s'],
    ['Few that need a database.', '+c'],
    ['One that goes all the way through.', '+e'],
    ['That works because the rules know nothing about storage. And the names are HR’s sentences.', '+n'],
  ]),
  // Ship it (task)
  sc(`d hand it to HR /v || c compile /v || s start the finished jar once /v || t run the tests /v || p pack into one jar /v
      l works on my laptop /h || h HR: java -jar hr.jar /g || x Main-Class is wrong /b`, [
    ['HR has no IDE. They have one file and one command.', '-l,x,d,c,s,t,p, ^h'],
    ['All tests green, and yet …', '+l, l>h'],
    ['… the jar does not start.', '+x, x>h!, h:b'],
    ['Five steps, on a server.', '-x,l, h:g, +d, +c, +s, +t, +p'],
    ['Which one after which? And which would have noticed it? Your turn.', '^d,c,s,t,p'],
  ]),
  // Check the promise (task)
  sc(`b the list from step 1 /b || p our program /g
      a email twice /v || c salary “45k” /v || d half a raise /v
      e raise of 80 % /v || f who changed it; and when? /v || g two at the same moment? /v`, [
    ['The complaints from the beginning.', '-e,f,g,p, ^b,a,c,d'],
    ['And what we have built.', '+p, ^p'],
    ['Try to break it. Once this way …', 'a>p, c>p, d>p'],
    ['… once that way.', '+e, +f, +g, e>p, f>p, g>p'],
    ['What does it really hold, and what not yet? Be honest. Your turn.', 'a,c,d,e,f,g:h'],
  ]),
  // Tell the story (task)
  sc(`x Java; JDBC; H2; CSV; JUnit … /b || i interviewer: two minutes /v
      a problem /g || b structure /g || c one decision; and why not the other /g || d what I would do differently /g`, [
    ['“Tell me about a project.”', '-a,b,c,d,x, ^i'],
    ['Reading out the technologies? Everybody does that.', '+x, x>i!'],
    ['First: who had which problem?', '-x, +a, a>i'],
    ['How is it built? In one sentence.', '+b, a>b'],
    ['One decision. This is where they listen.', '+c, b>c'],
    ['And what you know today. Now in your own words.', '+d, c>d'],
  ]),
  // What next
  sc(`c console /d || h HTTP /g
      m domain model; rules /g
      r repository by hand /d || j Spring Data JPA /g
      n P2 /v`, [
    ['What you have built.', '-h,j,n, ^c,m,r'],
    ['The most valuable part is in the middle.', '^m'],
    ['It does not know who calls it …', 'c>m'],
    ['… nor where things are stored.', 'm>r'],
    ['In P2 another front comes, and another back.', '+n, +h, +j, c:d, h>m, m>j'],
    ['The middle stays. That is why the effort was worth it.', '^m'],
  ]),
];

export default { 'p1-employees': lesson(['The spreadsheet', 'The target', 'Roadmap', 'Ask first', 'Core features', 'Assumptions', 'The key rule', 'Build order', 'Nouns', 'Money', 'Department', 'Status', 'Valid by birth', 'Employee', 'Same person?', 'Repository', 'Which map?', 'Cost of a scan', 'In-memory version', 'All or nothing', 'Where rules live', 'Which exception?', 'Hire', 'Raise', 'Reporting lines', 'The service', 'Why a Clock', 'Questions', 'Search', 'Payroll', 'A printed report', 'The format', 'Parse a line', 'Bad lines', 'Importer', 'Export', 'Schema', 'Parameters', 'Row to object', 'Transaction order', 'Tx', 'JDBC repository', 'Contract test', 'Two users', 'Read a command', 'The app', 'Where to catch', 'Test plan', 'Ship it', 'Check the promise', 'Tell the story', 'What next'], s) };
