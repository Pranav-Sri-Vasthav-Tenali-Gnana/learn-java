// Hand-made scenes for project P2. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // From one to many
  sc(`u one person /v || p P1 program /g
      b browser /v || y payroll program /v
      a our service /g || d <db> database /v
      t several requests at the same moment /h || c a program cannot read a sentence: it needs a number /h`, [
    ['P1: one person, one program.', '-b,y,a,d,t,c, u>p'],
    ['Now many want in. People in a browser …', '+b, +a, +d, p:d, u:d, b>a, a>d'],
    ['… and another program.', '+y, y>a, a>d'],
    ['Something goes wrong? A person reads the message.', 'a>b sorry …'],
    ['A program needs a number it can act on.', 'a>y 409, +c'],
    ['And they all come at the same time, onto one database.', '+t, b>a, y>a, a>d'],
  ]),
  // What changes
  sc(`a1 SalaryRules /g || a2 ConsoleApp /v || a3 JDBC repository /v || a4 Employee record /v || a5 Department enum /v
      b1 SalaryRules /g || b2 Controller /h || b3 Spring Data /h || b4 entity + records /h || b5 table /h`, [
    ['The parts of P1. What stays?', '-b1,b2,b3,b4,b5, ^a1,a2,a3,a4,a5'],
    ['The rules move over, not one character changed.', 'a1>>b1'],
    ['They never knew about a console. That pays off now.', '^b1'],
    ['A new front.', 'a2>>b2, a2:d'],
    ['The repository is written for us.', 'a3>>b3, a3:d'],
    ['And two decisions are turned round, for good reasons.', 'a4>>b4, a5>>b5, a4,a5:d'],
  ]),
  // Roadmap
  sc(`a API design /v || b skeleton /v || c persistence /v || d service /v || e web /v
      f lists /h || g concurrency /h || h documentation /h || i tests /g || j ship it /g
      t1 plain Java: runs in the browser /g || t2 needs Spring Boot: on your JDK /v`, [
    ['First the design. No code.', '-b,c,d,e,f,g,h,i,j,t1,t2, ^a'],
    ['Then from the database upwards.', '+b, +c, +d, a>b, b>c, c>d'],
    ['Until HTTP comes in at the front.', '+e, d>e'],
    ['Then the hard parts.', '+f, +g, +h, f>g, g>h'],
    ['Tests, and out.', '+i, +j, h>i, i>j'],
    ['Some tasks run right here, some on your computer.', '+t1, +t2'],
  ]),
  // Resources
  sc(`g GET: only look /g || p POST: something new /h || h PATCH: change a part /v
      c /employees /v || e /employees/7 /v
      x /getEmployee?id=7 /b || y /createEmployee /b
      r GET again: no harm /g || s POST again: a second one /b`, [
    ['Two addresses: all of them, and one.', '-g,p,h,x,y,r,s, ^c,e'],
    ['The verb in the address?', '+x, +y'],
    ['Not needed. HTTP already has verbs.', '-x,y, +g, +p, +h'],
    ['Look. Create. Change.', 'g>e, p>c, h>e'],
    ['Everybody in between knows: GET changes nothing. Do it again, no harm.', '+r, g>e, g>e'],
    ['With POST that is different.', '+s, p>c, p>c'],
  ]),
  // A raise (task)
  sc(`c client /v || e %employee 7;salary=50000 /g || r rule: at most 30 % /h
      w1 “10 percent” /v || w2 “salary = 55000” /v
      l later: when? why? who? /h`, [
    ['Employee 7 is to get 10 percent.', '-r,w1,w2,l, c>e'],
    ['The client could say what it WANTS …', '+w1, c>w1'],
    ['… or send the finished result.', '+w2, c>w2'],
    ['Who then checks the rule, and who calculates?', '+r, w1>r, w2>r'],
    ['And later somebody asks: when was that, and why?', '+l'],
    ['Which request says it best? Your turn.', '^w1,w2'],
  ]),
  // PUT or PATCH (task)
  sc(`f form: only a new email /v || q the request /h
      e %employee 7;name=Asha;email=old@corp.in;department=HR;managerId=3 /g
      p here is the WHOLE new state /v || t here is a PART of it /v`, [
    ['A small form. One field.', '-p,t, ^f'],
    ['That goes to the server.', 'f>q, q>e, e.email=new@corp.in:g'],
    ['And the other three? They are not in the request.', 'e.name=?:h, e.department=?:h, e.managerId=?:h'],
    ['One method means: this is everything now.', '+p, p>e, e.name=:b, e.department=:b, e.managerId=:b'],
    ['The other means: this is only a part.', 'p:d, +t, t>e, e.name=Asha, e.department=HR, e.managerId=3'],
    ['Which is which? And which one fits the form? Your turn.', '^p,t'],
  ]),
  // Status codes (task)
  sc(`p payroll program /v || a our service /g || d <db> asha@corp.in is already there /h
      n $answer=?
      f 4xx: change your request /h || v 5xx: not your fault /b || z 2xx: all good /g`, [
    ['Somebody is hired. The JSON is flawless.', '-f,v,z,n, p>a'],
    ['But the email belongs to somebody else.', 'a>d, d>a!'],
    ['The program reads only the number.', '+n, a>p'],
    ['The first digit says whose turn it is.', '+z, +f, +v'],
    ['“Try again later” or “change something”? What do we answer? Your turn.', '^n'],
  ]),
  // Error format
  sc(`a {"error":"…"} /b || b {"message":…} /b || c an HTML page /b || k client: three pieces of code /b
      p %ProblemDetail;status=409;title=Conflict;detail=email already in use;instance=/employees /g
      m a person reads detail /v || r a program looks at status /v`, [
    ['Every error looks different?', '-p,m,r, a>k, b>k, c>k'],
    ['Then the client needs code for each of them.', '^k'],
    ['There is a common shape. A standard.', '-a,b,c, +p, k=client: one piece of code:g, p>k'],
    ['A person reads this.', '+m, p>m, p.detail=email already in use:h'],
    ['A program looks at this.', '+r, p>r, p.status=409:h'],
    ['And your own fields fit in as well.', 'p.instance=/employees:h'],
  ]),
  // The contract
  sc(`h0 request|good|not good
      r0 POST /employees|201 + Location|400; 409; 422
      r1 GET /employees/7|200 + ETag|404
      r2 GET /employees?page=|200; one page|400
      r3 PATCH /employees/7|200|404; 412; 428
      n no DELETE: whoever leaves keeps a record /h || t an hour now /g || x a change later: every client /b`, [
    ['The whole API on one page. Before the code.', '-r0,r1,r2,r3,n,t,x, ^h0'],
    ['Create.', '+r0'],
    ['Look at one, look at many.', '+r1, +r2'],
    ['Change.', '+r3'],
    ['Something is missing on purpose.', '+n'],
    ['Talk about it with the others now. Later it gets expensive.', '+t, +x'],
  ]),
  // Dependencies
  sc(`p <file> pom.xml /v
      w starter-web /g || j starter-data-jpa /g || v starter-validation /g
      w1 Tomcat; Spring MVC; Jackson /v || j1 Hibernate; pool /v || v1 Hibernate Validator /v
      b Boot looks: what is there? /h || o server starts; connection pool ready /g`, [
    ['One line for each ability.', '-w1,j1,v1,b,o, p>w, p>j, p>v'],
    ['Each pulls in what belongs together.', 'w>>w1, j>>j1, v>>v1'],
    ['Without versions: the parent knows which ones fit.', '^p'],
    ['When starting, Boot looks at what is there.', '+b, w1>b, j1>b'],
    ['Tomcat? Then you probably want a server.', 'b>>o'],
  ]),
  // Main class (task)
  sc(`m hr.HrApplication: @SpringBootApplication /g
      a hr.EmployeeService /v || b hr.web.Something /v || c com.other.EmployeeController /h
      s scanning /h || g GET /employees /v || q ? /b`, [
    ['The main class stands in the package hr.', '-s,g,q, ^m'],
    ['A colleague puts the controller somewhere else.', '^c'],
    ['When starting, Spring looks for beans.', '+s, m>s, s>a, s>b'],
    ['From where does it look, and how far?', '^s,c'],
    ['A request comes. What does it get, and why? Your turn.', '+g, +q, g>q'],
  ]),
  // Configuration (task)
  sc(`e %entity;fullName=new name! /v || h Hibernate at the start /g || t %table employee;name=300 names /h
      u ddl-auto: update /v || v ddl-auto: validate /v
      p password: from the environment /g`, [
    ['The class and the table belong together.', '-u,v,p, e~h, h~t'],
    ['Somebody renames a field in the class.', 'e.fullName=new name!:h'],
    ['The start. Now they do not fit any more.', 'h>e, h>t, h:b'],
    ['One setting repairs it “by itself”. How, with 300 names in there?', '+u, u>h'],
    ['The other only says no.', '+v, v>h'],
    ['Why do we want the strict one? Your turn.', '^v'],
  ]),
  // First migration
  sc(`v1 V1__create_tables.sql /v
      f Flyway /g
      a <db> laptop /v || b <db> test /v || c <db> production /v
      h0 flyway_schema_history|–|–
      n departments are rows now; employee has a version /h`, [
    ['The schema is a file. With a number.', '-h0,n, ^v1'],
    ['Flyway runs it. Everywhere the same way.', 'v1>f, f>a, f>b, f>c'],
    ['All three look the same.', 'a,b,c:g'],
    ['And it writes down what it has done.', '+h0, f>h0, h01=V1 ✓:g'],
    ['Next start: V1 is done. Skip.', 'f>h0, ^h01'],
    ['Two things are different from P1.', '+n'],
  ]),
  // A mistake in V1 (task)
  sc(`v V1: name varchar(100) /v || n a name with 140 letters /b
      p <db> production: V1 done a month ago /g || t <db> your laptop: new /d
      f Flyway remembers: V1 + checksum /h`, [
    ['V1 has been running for a month.', '-n, v>p'],
    ['Then this name comes.', '+n, n>p!'],
    ['It has to be 200.', '^v'],
    ['Simply correct the number in V1?', 'v=V1: name varchar(200)?:h, v>t'],
    ['Flyway looks: has this one already run? And is it still the same?', 'f>p, f>v, ^f'],
    ['What do you do? Your turn.', '^v,p'],
  ]),
  // Entities
  sc(`d <db> /v || p %remembered;salary=50000 /d || e %Employee (entity);salary=50000 /g
      m e.raise(10) /v || c commit: compare /h || u UPDATE employee … /g || x no save() /d`, [
    ['Loaded. Hibernate keeps the object …', '-m,c,u,x,p, d>e'],
    ['… and remembers how it looked.', '+p, d>p'],
    ['You change the object. That is all.', '+m, m>e, e.salary=55000:h'],
    ['At commit it compares.', '+c, e>c, p>c'],
    ['Different! So it writes that.', 'c>>u, u>d'],
    ['Nobody called save. That is why an entity can change, and a record cannot be one.', '+x'],
  ]),
  // Map Employee (task)
  sc(`t %table employee;id=;hired_on=;department_id=;version= /v || e %class Employee;id=;hiredOn=;department=;version= /g
      h Hibernate creates an empty one first /h || r raise; moveTo: somebody has left? /b`, [
    ['A table and a class.', '-h,r, ^t,e'],
    ['hiredOn becomes hired_on. By itself.', 't.hired_on=✓:g, e.hiredOn=✓:g, t~e'],
    ['But some need a word from you. Who assigns the number?', 't.id=?:h, e.id=?:h'],
    ['And here: a number there, a whole object here.', 't.department_id=?:h, e.department=?:h'],
    ['Which one counts the changes?', 't.version=?:h, e.version=?:h'],
    ['And what does Hibernate need to make one? Write the entity.', '+h, +r'],
  ]),
  // Queries
  sc(`i interface EmployeeRepository /v || s Spring Data at the start /g || c the class /h
      a existsByEmail /v || b @Query("select e from Employee e …") /v
      q select … where email = ? /d || g Pageable: sort; limit; offset /h || o Page: 20 rows + total /g`, [
    ['You write only the interface.', '-c,q,g,o, ^i'],
    ['At the start Spring makes a class from it.', 'i>s, s>>c'],
    ['The name is the query: exists, by, email.', 'a>c, c>>q'],
    ['Too long for a name? Then write it down. With entities, not tables.', '^b, b>c'],
    ['One more parameter for pages.', '+g, g>b'],
    ['Back come the rows, and how many there are.', '+o, c>o'],
  ]),
  // Count the queries (task)
  sc(`l list: 100 employees /v || d <db> /v || n $SELECTs=0
      a0 Asha: HR|Ravi: IT|Tom: HR|Mia: Sales|… 100
      k0 already known|–|–|–`, [
    ['One query fetches 100 employees.', 'l>d, n=1:g'],
    ['The departments are not there yet. Only when asked.', '^a0'],
    ['Asha: which department? A query.', 'a00:h, a0>d, n=2, k01=HR'],
    ['Ravi: another one.', 'a01:h, a0>d, n=3, k02=IT'],
    ['Tom: HR. We know that one already!', 'a02:g, k01:g'],
    ['100 employees, 12 different departments. How many in the end? Your turn.', 'n=?:h, a03:h, a04:h'],
  ]),
  // Measured
  sc(`p 100 employees; 4 departments /v || h Hibernate counts /g
      a plain query /v || a1 $statements=0
      b ours: join fetch /g || b1 $statements=0
      t test: at most 2 /g`, [
    ['Do not guess. Count.', '-a,a1,b,b1,t, p>h'],
    ['Read the page with the plain query.', '+a, +a1, a>a1, a1=1'],
    ['Four departments, each fetched on its own.', 'a>a1, a>a1, a>a1, a>a1, a1=5:b'],
    ['Now ours: rows and departments in one go.', '+b, +b1, b>b1, b1=1'],
    ['And one that counts for the total.', 'b>b1, b1=2:g'],
    ['Write that as a test. Then nobody makes it worse unnoticed.', '+t, t>b1'],
  ]),
  // Why DTOs (task)
  sc(`c client /v || j {"name":"Asha","status":"LEFT","version":99} /h
      k controller: takes the entity /v
      e %Employee (entity);name=;status=ACTIVE;version=3 /g || s saved /v`, [
    ['The quickest way: accept the entity itself.', '-j, c>k, k>e, e>s'],
    ['The form has only a name …', 'e.name=Asha:g'],
    ['… but a client can send whatever it likes.', '+j, c>j'],
    ['Jackson fills in everything it finds.', 'j>k, k>e, e.status=LEFT:b, e.version=99:b'],
    ['And it is saved.', 'e>s, s:b'],
    ['What exactly is the danger? Your turn.', '^e'],
  ]),
  // The DTOs
  sc(`i %NewEmployee;name=@NotBlank;email=@Email;salary=@Positive /h || e %Employee;name=;email=;salary=;version= /g || o %EmployeeView;id=;name=;department= /v
      x status: no such field /b || q email already there? /v || s service: must ask the database /v`, [
    ['Two records at the border. One for in, one for out.', '-x,q,s, ^i,o'],
    ['Only what is listed gets in.', '+x, x>i!'],
    ['What the request alone can tell is checked here.', '-x, i.name=✓:g, i.email=✓:g, i.salary=✓:g'],
    ['What needs the database is not.', '+q, +s, q>s'],
    ['Inside it is an entity.', 'i>e'],
    ['And only a view goes out.', 'e>o'],
  ]),
  // Transactions (task)
  sc(`c controller /v || p proxy: begin … commit /h || s raiseAll(ids): this.raise(…) /g
      r raise: @Transactional /v
      a0 id 1|id 2|id 3: does not exist`, [
    ['The annotation works through a wrapper.', '-a0, c>p, p>s'],
    ['raiseAll itself has no annotation. So: just through.', '^s'],
    ['Then it calls raise. On itself.', 's>r'],
    ['Did that go through the wrapper?', '^p'],
    ['Three ids. Two go well, the third does not exist.', '+a0, a00:g, a01:g, a02:b'],
    ['What happens to the first two? Your turn.', 'a00:h, a01:h'],
  ]),
  // Hire and raise (task)
  sc(`a hire /v || b raise /v
      q1 manager there? /h || q2 email free? /h || q3 department known? /h
      f flush: now ask the database /g || v view out /v || t one transaction round everything /g`, [
    ['Two use cases.', '-q1,q2,q3,f,v,t, ^a,b'],
    ['Hire has three questions first.', '+q1, +q2, +q3, a>q1, q1>q2, q2>q3'],
    ['Each of them has its own exception.', '^q1,q2,q3'],
    ['Then store, and have the version counted at once.', '+f, q3>f'],
    ['Only a view leaves the house.', '+v, f>v'],
    ['Raise: load, act, flush, map. Write both.', '+t, ^b,t'],
  ]),
  // The race (task)
  sc(`a request 1: asha@ /v || d <db> unique (email) /g || b request 2: asha@ /v
      a1 free? /h || b1 free? /h
      i1 insert /v || i2 insert /v || q ? /b`, [
    ['Two requests in the same millisecond. The same address.', '-a1,b1,i1,i2,q, ^a,b'],
    ['Both ask: is it free?', '+a1, +b1, a1>d, b1>d'],
    ['Both hear: yes.', 'd>a1 free, d>b1 free, a1,b1:g'],
    ['Both insert.', '+i1, +i2, i1>d, i2>d'],
    ['The first is in.', 'i1:g'],
    ['And the second? What does the client see, and what should we do? Your turn.', '+q, i2>q'],
  ]),
  // The service
  sc(`c controller /v || r get; search: readOnly /v || w hire; raise; change /g
      x comparing at the end: left out /d || y perhaps from a copy of the database /d
      e %entity;department=lazy /h || v %view;department=HR /g || z entity outside: lazy fails /b`, [
    ['Each use case one method, one transaction.', '-x,y,e,v,z, c>r, c>w'],
    ['Reading only? Then say so.', '^r'],
    ['Hibernate need not compare anything. And it could even come from a copy.', '+x, +y, r>x'],
    ['Inside there are entities.', '-x,y, +e, w>e'],
    ['Hand one out? The transaction is over, and lazy no longer works.', '+z, e>z!'],
    ['So only views leave the class.', '-z, +v, e>v, v>c'],
  ]),
  // One request (task)
  sc(`j POST /employees {"name": …} /v
      a validation /v || b your method /v || c Tomcat; filters /v || d answer as JSON /v || e Jackson: JSON → record /v || f DispatcherServlet /v
      x broken JSON /b || y name is blank /b`, [
    ['A request is on its way to your method.', '-x,y, ^j,b'],
    ['But others have their turn first.', '^a,c,e,f'],
    ['The JSON is broken? Who notices that?', '+x, x>j!'],
    ['The name is blank? Can that be seen before the JSON has been read?', 'x:d, +y, y>j!'],
    ['Put the stations in order. Your turn.', '^a,b,c,d,e,f'],
  ]),
  // Controller (task)
  sc(`c client /v || k EmployeeController /g || s service /v
      r %201 Created;Location=?;ETag=?;body=EmployeeView /g
      x without @Valid nobody checks /b || g GET /employees/7 /v || r2 %200 OK;ETag=? /g`, [
    ['POST: one new employee.', '-r,x,g,r2, c>k'],
    ['The rules stand on the record. But who sets them going?', '+x, ^x'],
    ['Then one call.', 'x:d, k>s, s>k'],
    ['201, and two headers.', '+r, k>r, r>c'],
    ['And reading one of them.', '+g, c>g, g>k, +r2, k>r2'],
    ['No if, no try. Write both methods.', '^k'],
  ]),
  // Errors (task)
  sc(`e1 DuplicateEmail /b || e2 NotFound /b || e3 BadParameter /b || e4 StaleVersion /b || e5 HrException /b
      a one class: @RestControllerAdvice /g
      n $status=? || p ProblemDetail /v || x without it: always 500 /b`, [
    ['Exceptions fly out of the service.', '-a,n,p, ^e1,e2,e3,e4,e5'],
    ['Without help each one ends as 500. “Not your fault”? That is wrong.', '^x'],
    ['One class catches them for all controllers.', '-x, +a, e1>a, e2>a, e3>a, e4>a, e5>a'],
    ['Each gets a number …', '+n, a>n'],
    ['… and the common shape.', '+p, n>p'],
    ['Which one gets which? You have the contract. Write it.', '^e1,e2,e3,e4,e5'],
  ]),
  // See it work
  sc(`c a client from outside /v || a the real application; free port /g
      o >what comes back:5:420`, [
    ['No mocks. The application really starts.', '-o, c>a'],
    ['Hire somebody.', '+o, c>a, a>o, o+=201 /employees/1'],
    ['A blank name.', 'c>a, a>c!, o+=400 name: must not be blank'],
    ['The same email again.', 'c>a, a>c!, o+=409 email already in use'],
    ['A number that does not exist.', 'c>a, a>c!, o+=404 no employee with id 99'],
    ['A raise of 80 percent. Always the same shape, always a number to act on.', 'c>a, a>c!, o+=422 at most 30 percent'],
  ]),
  // Never everything
  sc(`g GET /employees /v || d <db> /v
      m memory~40 /g
      n $employees=300 || p ?page=0&size=20 /g || o 20 rows + total /g`, [
    ['300 people. All of them, please. Works.', '-p,o, g>d, m*90'],
    ['In a few years it is 30,000.', 'n=30 000:h, g>d, m*420, m:b'],
    ['Each time somebody opens the page.', 'g>d, g>d, g>d'],
    ['Add a limit then? Then programs break that expect everything.', '^m'],
    ['So from the beginning: a page.', '+p, p>g, m*60, m:g'],
    ['And say how many there are.', '+o, d>o'],
  ]),
  // Deep pages (task)
  sc(`q page=5000; size=20 /v || s limit 20 offset ? /h
      a0 1–20|21–40|41–60|…|page 5000|…
      w $rows walked through=0`, [
    ['Twenty rows, far at the back.', 'q>s'],
    ['Can a database jump there? It does not know where the row lies.', '^a0'],
    ['It begins in front, and counts.', 'a00:d, w=20'],
    ['Throws away. Throws away.', 'a01:d, a02:d, w=60'],
    ['On and on …', 'a03:d, w=…'],
    ['How many rows until the last of our twenty is there? Your turn.', 'a04:g, w=?:h'],
  ]),
  // Paging (task)
  sc(`a page=−1 /b || b size=0 /b || c size=5000 /h || d page=200 000 000; size=20 /h
      p record Paging /g
      x BadParameterException /b || y 100 /g || o $offset()=?
      n 45 employees; size 20: how many pages? /v`, [
    ['What people send.', '-x,y,o,n, ^a,b,c,d'],
    ['Nonsense: refuse.', '+x, a>p, b>p, p>x!'],
    ['Too much: quietly make it smaller.', '-x, +y, c>p, p>y'],
    ['This one is allowed. But calculate it in int …', '+o, d>p, p>o, o=negative:b'],
    ['And the last page is not full. Does it count?', 'o=?:h, +n'],
    ['Write the record.', '^p'],
  ]),
  // Sorting (task)
  sc(`q ?sort=-salary,name /v || b0 -salary|name || a allowed: name; salary; hiredOn /g
      x sort=drop table /b || y sort=password /b
      o order by ? /h || n two with the same salary: always the same order? /h`, [
    ['The client wishes for an order.', '-x,y,o,n,b0, ^q', ],
    ['In parts. A minus in front means: from the top down.', '+b0, q>b0, b00:h'],
    ['A column name cannot be a parameter. So it goes into the SQL text.', '+o, b0>o'],
    ['Then anybody could write something in there!', '+x, +y, x>o!, y>o!'],
    ['What is not on the list does not get in.', 'a>x!, a>y!, x,y:d'],
    ['And if two are equal? Write parse.', '+n'],
  ]),
  // Lists at work
  sc(`a0 Mia 90|Asha 70|Tom 70|Ravi 50|HR: Eva 60
      f department=ENG /h || s sort=-salary /h || p size=2 /h
      o0 Mia|Asha || t $total=4
      e page 9: an empty list; 200 /v || x sort=shoeSize: 400; allowed are … /b`, [
    ['Five people.', '-o0,t,e,x, ^a0'],
    ['Only engineering: four.', 'f>a0, a04:d, +t'],
    ['Highest salary first. Two are equal: then by id.', 's>a0, a00:g, a01:h, a02:h'],
    ['And two of them.', 'p>a0, +o0, a0>o0, a01:g, a02:n'],
    ['Page 9? Empty. That is not an error.', '+e'],
    ['A field that is not allowed: say which ones are.', '+x'],
  ]),
  // Lost update
  sc(`a Asha /v || d %employee 7;name=Meera Rao;dept=HR /g || r Ravi /v
      a1 %on her screen;name=Meera Rao;dept=HR /d || r1 %on his screen;name=Meera Rao;dept=HR /d
      x nobody gets a message /b`, [
    ['Both open number 7.', '-x, d>a1, d>r1'],
    ['Asha corrects the name.', 'a>a1, a1.name=Meera Roy:h'],
    ['Saves.', 'a1>d, d.name=Meera Roy:g'],
    ['Ravi still sees the old one. He changes the department.', 'r>r1, r1.dept=SALES:h'],
    ['Saves. His old name goes along.', 'r1>d, d.dept=SALES:g, d.name=Meera Rao:b'],
    ['Asha’s correction is gone. There are minutes in between: a lock is no help.', '+x'],
  ]),
  // The dance (task)
  sc(`a Asha /v || s %server: employee 7;ETag="3" /g || r Ravi /v
      e1 PATCH If-Match "3" /v || e2 412: too late /b || e3 both read; get "3" /v || e4 stores; answers with "4" /v || e5 reads again; decides /v`, [
    ['The server puts a label on what it gives out.', '-e1,e2,e3,e4,e5, s>a 3, s>r 3'],
    ['Whoever changes something sends the label along.', 'a>s 3'],
    ['After a change there is a new label.', 's.ETag="4":h'],
    ['And Ravi still has the old one in his hand.', 'r>s 3, ^r'],
    ['Five events. In which order? Your turn.', '+e1, +e2, +e3, +e4, +e5'],
  ]),
  // Compare tags (task)
  sc(`h0 If-Match|version 3: does it fit?
      r0 "3"|?
      r1 "1", "3", "7"|?
      r2 *|?
      r3 "13"|?
      r4 3|?
      n quotes belong to it /h`, [
    ['The label of version 3 is "3". With quotes.', '-n, ^h0'],
    ['One label. Several labels.', 'r00:h, r10:h'],
    ['A star: any version.', 'r20:h'],
    ['Does this one contain a 3? Is it the same?', 'r30:h'],
    ['And without quotes?', 'r40:h, +n'],
    ['Write of and matches.', 'r01:h, r11:h, r21:h, r31:h, r41:h'],
  ]),
  // Two safety nets
  sc(`a request A: "0" /v || b request B: "0" /v
      n1 net 1: header = version? /h
      n2 net 2: update … where version = 0 /g
      d %employee 7;version=0 /g || x 0 rows: exception; 412 /b`, [
    ['Two requests. Both have seen version 0.', '-x,n2, ^a,b'],
    ['The first net compares the header.', 'a>n1, b>n1'],
    ['In the same moment! Both get through.', 'n1>d, n1>d, n1:b'],
    ['The second net is in the UPDATE itself.', '+n2, n1:h, n1>n2, n2>d, d.version=1:g'],
    ['For the second one there is no version 0 any more.', 'b>n2, n2>d!, +x'],
    ['For the client it looks the same: read again.', 'x>b'],
  ]),
  // A lost answer (task)
  sc(`p payroll program /v || n network /d || s POST /employees/7/raises /g
      e %employee 7;salary=50000 /v || q nothing came back … /h`, [
    ['10 percent, please.', '-q, p>n, n>s'],
    ['Stored.', 's>e, e.salary=55000:g'],
    ['On the way back the network breaks.', 's>n!, n:b'],
    ['The program knows nothing. So it does what programs do.', '+q, ^p'],
    ['It asks once more.', 'n:d, p>n, n>s, s>e'],
    ['What stands there now? And how could the server have noticed? Your turn.', 'e.salary=?:h'],
  ]),
  // OpenAPI
  sc(`c controller + records /g || w <file> a document written by hand /b
      o /v3/api-docs /h
      a client code in any language /v || b Swagger UI: try it out /v || d compare: something broken? /v`, [
    ['Write the description by hand?', '-o,a,b,d, c>w'],
    ['Two weeks later it is wrong.', 'w:b, c>w!'],
    ['Let the application describe itself.', '-w, +o, c>o'],
    ['Even “not blank” and “at most two decimals” are in there.', '^c'],
    ['From that other programs make code. Or a page to try it.', '+a, +b, o>a, o>b'],
    ['And the pipeline compares: old and new.', '+d, o>d'],
  ]),
  // Breaking changes (task)
  sc(`p payroll program: you cannot change it /h
      a rename hiredOn /v || b managerId: now required /v || c salary as a text /v || d one more optional field /v || e one more endpoint /v
      o %what it reads;hiredOn=2024-03-01;salary=55000 /g`, [
    ['Somebody has been using your API for months.', '-a,b,c,d,e, p>o'],
    ['It looks for exactly these names, and calculates with this number.', 'o.hiredOn=2024-03-01:h, o.salary=55000:h'],
    ['Now you have wishes.', '+a, +b, +c, +d, +e'],
    ['Imagine for each one: what does it read then? What does it send?', 'a>o, b>p, c>o, d>o, e>p'],
    ['Which ones break it? Your turn.', '^a,b,c,d,e'],
  ]),
  // Operations (task)
  sc(`p platform /v || a actuator /g || o anybody who reaches the port /b
      h health /g || m metrics /v || e env /v || l loggers /v || d heapdump /v
      x exposure: * /h`, [
    ['The platform asks: are you alive? Are you ready?', '-o,m,e,l,d,x, p>a, a>h'],
    ['Monitoring wants the numbers as well.', '+m, a>m'],
    ['Somebody writes a star. “Then it works.”', '+x, x>a'],
    ['It does. And what else is there now?', '+e, +l, +d, a>e, a>l, a>d'],
    ['And who can look at it? What is the danger? Your turn.', '+o, o>a'],
  ]),
  // Test levels
  sc(`a JUnit alone: is the rounding right?~420 /g
      b @DataJpaTest: is the query right?~320 /v
      c @WebMvcTest: blank name → 400?~240 /h
      d everything~120 /b
      x everything for everything: slow /b || y only mocks: proves little /b`, [
    ['Which test? Ask for the question.', '-a,b,c,d, ^x,y'],
    ['Is the rounding right? No Spring for that.', '-x,y, +a'],
    ['Is the query right? A database, but no HTTP.', '+b'],
    ['Is a blank name a 400? Only the web layer.', '+c'],
    ['And a few go all the way through.', '+d'],
    ['The smallest one that can find the mistake.', '^a'],
  ]),
  // A web slice
  sc(`t test /v || c controller; advice; JSON /g || m service: only a mock /d || d <db> not there /d
      r1 201 + headers /g || r2 blank name: 400 /g || r3 404 in the common shape /g`, [
    ['Only this slice starts.', '-r1,r2,r3, ^c'],
    ['Behind it stands somebody who only pretends.', 'c>m, d:d'],
    ['Good request: number and headers right?', 't>c, c>m, m>c, +r1'],
    ['Blank name: refused …', 't>c, c>t!, +r2'],
    ['… and the service was never even asked. That is checked too.', '^m'],
    ['The mock throws “not found”: does the advice translate it?', 'm>c!, +r3'],
  ]),
  // Which database? (task)
  sc(`t all tests green /g || h <db> H2: in the tests /v || p <db> PostgreSQL: in production /h
      m migration V1; V2 /v || q our JPQL and SQL /v
      x works on both? /h`, [
    ['The examples run on H2. Nothing to install.', '-p,x, t>h, h:g'],
    ['Production is another product.', '+p, ^p'],
    ['The migrations have only ever run here …', 'm>h, q>h'],
    ['… and there it happens for the first time, with real data.', 'm>p, q>p'],
    ['What does “all green” prove then? What do you do? Your turn.', '+x, ^t'],
  ]),
  // Container
  sc(`j <file> app.jar /v
      l1 Java~420 /d
      l2 libraries: 50 MB~420 /v
      l3 your classes: 300 KB~420 /g
      t test /v || p production /v || e environment: address; password /h`, [
    ['One jar. If one line changes, is everything new?', '-l1,l2,l3,t,p,e, ^j'],
    ['Better in layers.', '+l1, +l2, +l3, j>l3'],
    ['You change something: only this small one is new.', 'l3:h, l1:d, l2:d'],
    ['The large ones are already there.', '^l2'],
    ['The SAME image runs here and there.', '+t, +p, l3>t, l3>p'],
    ['Only what is outside is different.', '+e, e>t, e>p'],
  ]),
  // Release order (task)
  sc(`a deploy; old and new side by side /v || b compile; unit tests /v || c tests with PostgreSQL /v || d build the image /v || e compare the API description /v || f test environment /v
      m merged: with a new column /h || t two minutes … twenty minutes /d`, [
    ['A pull request is merged. It has a migration with it.', '-t, ^m'],
    ['Six steps to production.', '^a,b,c,d,e,f'],
    ['Some take seconds, some take minutes. What first?', '+t'],
    ['What is tested must also be what is delivered.', '^d'],
    ['And at the end old and new run at the same time on ONE schema.', '^a'],
    ['Put them in order. Your turn.', '^a,b,c,d,e,f'],
  ]),
  // What is missing (task)
  sc(`i the internet /b || s our service: tested /g
      g1 GET /employees/7 /v || g2 salary=90000 /v || g3 PATCH … /v
      q1 who was that? /h || q2 and who reads along on the way? /h || q3 more services? XML? /d`, [
    ['Everything works, everything is tested.', '-i,g1,g2,g3,q1,q2,q3, ^s'],
    ['Now imagine it outside.', '+i, i>s'],
    ['Somebody asks for number 7. And gets it.', '+g1, i>g1, g1>s, +g2, s>g2'],
    ['Somebody changes something.', '+g3, i>g3, g3>s'],
    ['Ask uncomfortable questions.', '+q1, +q2, +q3'],
    ['What has to be done first, and what is a luxury? Your turn.', '^q1,q2,q3'],
  ]),
  // Design review (task)
  sc(`u user reads: version 3~150 /v || _~360 || w sends the change~160 /v || _~60 || c commit~110 /g || _~60
      a If-Match /h || b @Version /h
      q isn’t one of them superfluous? /b`, [
    ['The question in the interview.', '-u,w,c,a,b, ^q'],
    ['Look at the time. The user reads.', 'q:d, +u'],
    ['Minutes later the change comes.', '+w, u>w'],
    ['Milliseconds later it is stored.', '+c, w>c'],
    ['Two checks, two periods. Which one guards which?', '+a, +b'],
    ['Answer in three or four sentences. Your turn.', 'q:b, ^a,b'],
  ]),
  // What next
  sc(`a contract /g || b schema with a history /g || c rules in transactions /g || d lists with limits /g || e nothing overwritten /g
      w who is calling? /h || p P3: auth service /v`, [
    ['What you have built. First the contract.', '-b,c,d,e,w,p, ^a'],
    ['Then upwards from below.', '+b, +c, a>b, b>c'],
    ['And the hard parts.', '+d, +e, c>d, d>e'],
    ['Many small classes of your own. The framework connects them.', '^a,b,c,d,e'],
    ['One question is still open.', '+w'],
    ['That is what P3 is about.', '+p, w>p'],
  ]),
];

export default { 'p2-employee-api': lesson(['From one to many', 'What changes', 'Roadmap', 'Resources', 'A raise', 'PUT or PATCH', 'Status codes', 'Error format', 'The contract', 'Dependencies', 'Main class', 'Configuration', 'First migration', 'A mistake in V1', 'Entities', 'Map Employee', 'Queries', 'Count the queries', 'Measured', 'Why DTOs', 'The DTOs', 'Transactions', 'Hire and raise', 'The race', 'The service', 'One request', 'Controller', 'Errors', 'See it work', 'Never everything', 'Deep pages', 'Paging', 'Sorting', 'Lists at work', 'Lost update', 'The dance', 'Compare tags', 'Two safety nets', 'A lost answer', 'OpenAPI', 'Breaking changes', 'Operations', 'Test levels', 'A web slice', 'Which database?', 'Container', 'Release order', 'What is missing', 'Design review', 'What next'], s) };
