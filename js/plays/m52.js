import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const batch = [
  sc(`f products.csv: 2 million /v || l List: everything /b || h heap /b || d <db> database /g
      x 03:00 power failure /b || p $done=0`, [
    ['Read everything into a list, save it. Finished?', '-x, f>l'],
    ['Two million objects. Memory full.', 'l>h!, h=OutOfMemory:b'],
    ['Then line by line. At three the power goes.', 'l:d, h:d, f>d, p=1.3 million:h, +x'],
    ['Where were we?', 'p=?:b'],
    ['From the front? Then half of it is twice.', 'f>d!, d:b'],
    ['Read piece by piece AND remember how far.', '-x, d:g, p=1.3 million ✓:g, f>d'],
  ]),
  sc(`j Job: import /h || s1 step 1: unzip /v || s2 step 2: load /g || s3 step 3: move away /v
      t tasklet: one thing /v || c chunk: many things /g`, [
    ['A job is a chain of steps.', '-s1,s2,s3,t,c, ^j'],
    ['First unzip.', 'j>>s1'],
    ['Then load.', 's1>>s2'],
    ['Then clear away.', 's2>>s3'],
    ['Two kinds: do one thing.', '+t, s1~t, s3~t'],
    ['Or read, change, write, two million times.', '+c, s2~c, L0'],
  ], 'new JobBuilder("import", repository).start(unzip).next(load).next(moveAway).build()'),
  sc(`r reader: one by one /v || p processor: one by one /h || w writer: a LIST /g || c commit /g
      a 1 /v || b 2 /v || d 3 /v || n $position=0`, [
    ['chunk(3). Read one.', '-b,d, r>a'],
    ['Another, and another.', '+b, r>b, +d, r>d'],
    ['Each through the processor.', 'a>p, b>p, d>p, a,b,d:h'],
    ['Write ALL THREE at once.', 'p>w, a,b,d:g'],
    ['One commit: data and position together.', 'w>c, n=3:g, L0'],
    ['The next three.', 'a=4:v, b=5:v, d=6:v, r>a, r>b, r>d'],
  ], 'new StepBuilder("load", repository).<Row, Product>chunk(3).reader(…).processor(…).writer(…)'),
  sc(`a size 1: a million commits~600 /b
      b 100: 10 000 commits~260 /h
      c 1000: 1000 commits~200 /g
      d 100 000: 10 commits~190 /b
      x all in memory; much to do again /b`, [
    ['Each commit waits for the disk.', '-b,c,d,x, ^a'],
    ['A hundred: a huge step.', '+b'],
    ['A thousand: a little more.', '+c'],
    ['A hundred thousand? Hardly any gain.', '+d'],
    ['But if something goes wrong, 100,000 start again.', '+x, d>x!'],
    ['100 to 1,000. Then measure.', '^b,c'],
  ]),
  sc(`r read() /v || a item 1 /g || b item 2 /g || n null: the end /h
      f FlatFileItemReader /v || j JdbcCursorItemReader /v || p JdbcPagingItemReader /v
      m findAll().iterator() /b`, [
    ['A reader has one method.', '-a,b,n,f,j,p,m, ^r'],
    ['The next one. The next one.', 'r>>a, r>>b'],
    ['null: finished.', 'r>>n, L0'],
    ['For files. For tables with an open cursor. Or page by page.', '+f,j,p'],
    ['findAll? Everything in memory after all.', '+m, m:b'],
    ['Paging: ORDER BY something unique, otherwise rows are missing.', '^p'],
  ], 'interface ItemReader<T> { T read(); }'),
  sc(`i row: lamp 19.99 /v || p processor /h || o Product(lamp 1999) /g || x null: filtered /d
      w writer: [500 products] /g || e saveAll one by one /b`, [
    ['One becomes another.', '-o,x,w,e, i>p, p>>o'],
    ['Nothing to do? null: leave it out.', 'i=row: discontinued, i>p, p>>x'],
    ['Is counted as filtered, not as an error.', '^x'],
    ['The writer gets the whole list.', '+w, o>w, L0'],
    ['One JDBC batch, not 500 trips.', 'w:g'],
    ['Inserting twice does no harm? Then a restart is easy.', '^w, L1'],
  ], 'JdbcBatchItemWriter\ninsert … on conflict (sku) do update'),
  sc(`i %JobInstance;name=import;date=2026-12-01 /h
      a JobExecution 1: FAILED /b || b JobExecution 2: COMPLETED /g
      s StepExecution: read 1.3 m /v || t StepExecution: read 0.7 m /v`, [
    ['The import OF 1 December. Exists once.', '-a,b,s,t, ^i'],
    ['First attempt.', 'i>>a, a>>s'],
    ['Failed at three o’clock.', 'a:b'],
    ['Second attempt, the same instance.', 'i>>b, b>>t'],
    ['Finished. Now it may not be started again.', 'b:g, L0'],
    ['Task, attempt, part of an attempt.', '^i,a,s'],
  ], 'JobInstanceAlreadyCompleteException'),
  sc(`g date=2026-12-01 /g || b time=1764550923411 /b || i same instance /g || n always a new one /b || r restart /g`, [
    ['A good parameter says WHAT is processed.', '-b,i,n,r, ^g'],
    ['Failed? The same again: same instance.', 'g>>i, i>>r'],
    ['Goes on where it stopped.', 'r:g'],
    ['Many examples write the current time.', '+b'],
    ['Then each start is a new job. Never a restart.', 'b>>n!, n>r!'],
    ['And the import runs twice without anybody noticing.', 'n:b'],
  ], 'new JobParametersBuilder().addLocalDate("date", day)'),
  sc(`r JobRepository /h || i BATCH_JOB_INSTANCE /v || e BATCH_JOB_EXECUTION /v || p …_PARAMS /v
      s BATCH_STEP_EXECUTION /g || c %…_CONTEXT;read.count=1300000 /g`, [
    ['The memory. Six tables.', '-i,e,p,s,c, ^r'],
    ['What exists, which attempts, with what.', '+i,e,p, r~i, r~e, r~p'],
    ['Counters of each step.', '+s, r~s'],
    ['And how far the reader was.', '+c, s>c'],
    ['Look in here first when something is wrong.', '^s, L0'],
    ['Without a database: only in memory, no restart.', '^r'],
  ], 'select step_name, status, read_count, write_count, rollback_count from batch_step_execution;'),
  sc(`a application starts /v || j job runs AT ONCE /b || w with every web restart! /b
      p spring.batch.job.enabled=false /g || c controller or cron /h || o JobOperator.start(job params) /g`, [
    ['With Boot: a Job bean runs at the start.', '-w,p,c,o, a>j'],
    ['For a program that does only this: right.', 'j:g'],
    ['In a web application: at every deployment.', '+w, j:b'],
    ['Switch it off …', '+p, j,w:d'],
    ['… and start it when you want to.', '+c, c>>o, L0'],
  ], 'spring-boot-starter-batch-jdbc'),
  sc(`r reader ✓ /g || p processor: findByName per row /b || w writer: insert one by one /b
      t $duration=4 h || m categories in a map /g || b batch + rewrite /g`, [
    ['Two million products, four hours.', '-m,b, r>p, p>w, t=4 h:b'],
    ['The processor asks the database for EACH row.', '^p'],
    ['Two million SELECTs.', 'p:b'],
    ['Load the 300 categories once.', '+m, m>p, p:g, t=50 min:h'],
    ['The writer: really in packets.', '+b, b>w, w:g, t=6 min:g, L0'],
    ['Without a single thread more.', '^t'],
  ], 'jdbc:postgresql://…?reWriteBatchedInserts=true'),
  sc(`p processor /g || r reader /g || s whole step /g || j whole job /h
      a a function || b open; read until null || c H2 or container || d counters right? /g || e restart too! /h`, [
    ['The processor: an ordinary function.', '-a,b,c,d,e, p>>a'],
    ['The reader: open, read. Does the column fit?', 'r>>b'],
    ['A step.', 's>>c'],
    ['Look at the counters.', 'c>>d, L0'],
    ['And let it fail once, then go on. Hardly anybody tests that.', 'j>>e'],
  ], 'assertThat(step.getWriteCount()).isEqualTo(3);   JobOperatorTestUtils'),
  sc(`c COPY products FROM … /g || i INSERT … SELECT /g || b Spring Batch /h || q 20 rows from a queue /v
      s seconds || l logic per row; restart; counters`, [
    ['Do you need it at all?', '-s,l, ^b'],
    ['The database can load a CSV itself. In seconds.', 'c>>s, L0'],
    ['Rebuild everything within the database.', 'i>s'],
    ['Something new every few seconds: that is a queue.', '^q'],
    ['Only when each row needs logic and it must be able to go on.', 'b>>l'],
  ], 'COPY staging FROM STDIN WITH (FORMAT csv, HEADER)'),
  qa('What to remember.', [['chunk', 'one transaction', '100 to 1,000.'], ['null in the processor', 'left out', 'No error.'], ['parameter', 'what, not when', 'Otherwise no restart.'], ['writer', 'twice does no harm', 'on conflict.'], ['too slow?', 'queries per row', 'Threads later.']], 'start(job, parameters) → step → chunk → commit + position.'),
];

const advanced = [
  sc(`r row 1 300 412: “n/a” /b || s step /b || p shop: old prices /b || o 700 000 rows after it /d`, [
    ['The supplier writes n/a into the price.', '-p, r>s!'],
    ['NumberFormatException. End.', 's:b, L0!'],
    ['700,000 good rows after it: not loaded.', 'o:b'],
    ['In the morning the shop has old prices.', '+p'],
    ['Because of ONE row.', '^r'],
    ['Leave it out, count it, go on. But not without a limit.', 'r:d, s:g, o:g, p=shop: new prices:g'],
  ], 'NumberFormatException: For input string: "n/a"'),
  sc(`r reader /v || c %ExecutionContext;read.count=0 /g || f file: 2 million /v || x crash /b`, [
    ['open: is something noted? No. From the front.', '-x, r>c, r>f'],
    ['Before each commit: note how far.', 'c.read.count=1000, c.read.count=1300000'],
    ['Crash.', '+x, x>r!, r:b'],
    ['The same parameters again.', '-x, r:v, L0'],
    ['open: 1,300,000 is noted.', 'r>c, c>r 1300000'],
    ['Skip to there, and on.', 'r>f, r:g'],
  ], 'interface ItemStream { open(context); update(context); close(); }'),
  sc(`a file was changed /b || b other parameters /b || c reader unnamed or @StepScope as an interface /b || d several threads /b
      n $line=1 300 412 || w wrong line /b`, [
    ['When it does not work after all.', '-b,c,d,w, ^a'],
    ['A line deleted: everything slides up. 1,300,412 is another one now.', '+w, a>w!'],
    ['Current time as a parameter: a new job.', '+b'],
    ['The step does not recognise the reader as a stream: nothing noted.', '+c, L0'],
    ['Several threads: “line 1000” says nothing about 999.', '+d, n=?:b'],
    ['Correct the row, but do not remove it.', 'a:g, w:d'],
  ], '@StepScope FlatFileItemReader<Row> reader()   // not: ItemReader<Row>'),
  sc(`a ✓ /g || b ✗ /b || c ✓ /g || d ✗ /b || e ✓ /g
      k $skipped=0 || l limit 100 /h || r rejects.csv /g || s step: FAILED /b`, [
    ['Bad row: leave it out.', '-r,s, b:d, k=1'],
    ['Another.', 'd:d, k=2'],
    ['And write down WHICH.', '+r, b>r, d>r, L0'],
    ['The 101st: stop!', 'k=101:b, l:b, +s, k>s!'],
    ['A hundred bad ones are bad luck. A hundred thousand: wrong file.', '^l'],
    ['Only named exceptions. Never Exception.', 'L1'],
  ], 'SkipListener.onSkipInRead(Throwable t)\n.faultTolerant().skip(FlatFileParseException.class).skipLimit(100)'),
  sc(`d deadlock /g || l connection gone /g || s 503 /g || n “n/a” /b || u unique key violated /b
      r retry: 3 /h || k skip /v`, [
    ['What passes by itself?', '-r,k, ^d,l,s'],
    ['Again, a little later.', '+r, d>r, l>r, s>r, L0'],
    ['n/a stays n/a.', '^n, n>r!'],
    ['For that there is skip.', '+k, n>k, u>k'],
    ['Attention: a repeated processor runs TWICE.', 'r:h'],
    ['No mail in the processor.', '^r'],
  ], '.retry(TransientDataAccessException.class).retryLimit(3)'),
  sc(`c chunk: 1000 rows /h || w writer /v || x “unique constraint violated” /b || r rollback /b
      a 1 ✓ /g || b 2 ✓ /g || d 3 ✗ /b || e 4 ✓ /g || n $commits=1`, [
    ['1,000 at once. The database says: one of them is wrong.', '-r,a,b,d,e, c>w, w>x!'],
    ['Which one? It does not say.', '^x'],
    ['So everything back.', '+r, w>r!'],
    ['And once more, each by itself.', '+a, w>a, +b, w>b, n=3'],
    ['There it is. Leave it out.', '+d, w>d!, d:d, n=3'],
    ['A thousand commits instead of one. Many errors: slow!', '+e, w>e, n=1000:b'],
  ]),
  sc(`r reader: safe for threads? /b || t1 thread 1 /v || t2 thread 2 /v || t3 thread 3 /v || w writer /g
      s service: 100 ms per item /h || p position /b`, [
    ['The processor waits for a service.', '-t1,t2,t3,p, r>s, s>w'],
    ['Several at the same time.', '+t1,t2,t3, t1>s, t2>s, t3>s'],
    ['The reader has to be able to stand that.', 'r>t1, r>t2, r>t3'],
    ['And the position is worth nothing any more.', '+p, p:b'],
    ['The connection pool must be at least as large.', '^w, L0'],
    ['But first remove queries per row!', '^s'],
  ], '.taskExecutor(executor)   SynchronizedItemStreamReader'),
  sc(`m Partitioner /h
      a ids 1–25 /g || b 26–50 /g || c 51–75 /g || d 76–100 /g
      pa position A /v || pb position B /v || pc position C /b || pd position D /v`, [
    ['Do not divide the threads. Divide the DATA.', '-a,b,c,d,pa,pb,pc,pd, ^m'],
    ['Four ranges.', 'm>>a, m>>b, m>>c, m>>d'],
    ['Each its own reader, its own position.', 'a>>pa, b>>pb, c>>pc, d>>pd'],
    ['C fails.', 'c:b'],
    ['Restart: only C goes on.', 'a,b,d:d, c:h, c>pc, pc:g'],
    ['Ranges of equal size? By number of rows, not by ids.', '^m, L0'],
  ], 'Map<String, ExecutionContext> partition(int gridSize)'),
  sc(`c cron 0 0 3 /h || a <server> server 1 /g || b <server> server 2 /b || j job + date /v || r repository: runs already /g
      k Kubernetes CronJob: Forbid /g`, [
    ['Batch has no clock.', '-j,r,k, c>a'],
    ['Two servers: two starts.', 'c>b, +j, a>j, b>j!'],
    ['Same parameters: the repository refuses the second.', '+r, j>r, b:d, L0'],
    ['But only if the parameter is the DATE.', '^j'],
    ['Or somebody else keeps the time.', '+k, a,b,c:d, k>j, L1'],
    ['And an alarm when it has NOT run.', '^k'],
  ], 'JobExecutionAlreadyRunningException\nconcurrencyPolicy: Forbid'),
  sc(`a St▒hle /b || b Stühle /g || s ; instead of a comma /h || q "lamp; red" /h || p 19,99 /h || m BOM: ﻿sku /b`, [
    ['CSV from people.', '-b,s,q,p,m, ^a'],
    ['Wrong encoding: say which.', 'a>>b, L0'],
    ['Semicolon.', '+s'],
    ['And in quotes it is NOT a separator.', '+q, L1'],
    ['19,99: comma as a decimal point.', '+p'],
    ['An invisible character in front: “sku” is not “sku”.', '+m, m:b'],
    ['Never split(";").', '^q'],
  ], 'reader.setEncoding("windows-1252")\nDelimitedLineTokenizer(";")'),
  sc(`d date → 46357.0 /b || n sku 00123 → 123.0 /b || f formula → ? /h || e 1 million rows → heap /b
      o DateUtil.isCellDateFormatted /g || g DataFormatter /g || h cached value /g || s streaming: SAX /g`, [
    ['In Excel a date is a number.', '-n,f,e,o,g,h,s, ^d'],
    ['Only the format says so.', 'd>>o'],
    ['Leading zeros gone? Take what one SEES.', '+n, n>>g, L0'],
    ['Formula: the last result that was calculated.', '+f, f>>h'],
    ['Large files: the convenient way needs gigabytes.', '+e, e:b'],
    ['So piece by piece.', 'e>>s'],
  ], 'new DataFormatter().formatCellValue(cell)'),
  sc(`f file /v || s staging /h || c checks: 0 errors? /h || p products /g || u shop /v
      x half old; half new /b`, [
    ['Directly into the products?', '-s,c,x, f>p'],
    ['Halfway through the shop shows a mixture.', '+x, p>x!, x>u!, u:b'],
    ['First into a table beside it.', '-x, u:v, +s, f>s'],
    ['Check everything: number, duplicates, prices of 0?', '+c, s>c, L0'],
    ['Then change over in ONE statement.', 'c>p, p:g, p>u, L1'],
    ['Checks red? The shop keeps yesterday’s. That is good.', '^c'],
  ], 'select count(*) from staging where price <= 0\nmerge into products p using staging s on p.sku = s.sku …'),
  qa('Is asked with pleasure.', [['skip or retry?', 'bad · passing', 'Row or environment.'], ['processor twice?', 'yes', 'After a write error.'], ['threads or partitions?', 'partitions', 'Position stays.'], ['exactly once?', 'position + data', 'In one commit.']], 'At least once plus idempotent is effectively once.'),
  qa('What to remember.', [['restart', 'same parameters', 'Reader with a position.'], ['skip', 'limit + list', 'Named exceptions.'], ['retry', 'only what passes', 'A few times.'], ['more speed', 'queries first', 'Then partitions.'], ['change over', 'staging', 'All at once.']], 'Read = written + filtered + skipped. Check that.'),
];

const eip = [
  sc(`s shop: JSON /v
      b Berlin: XML in a folder /h || l Lyon: REST /h || k bookkeeping: CSV daily /h || c customer: one mail /g
      m integration /g`, [
    ['The shop has an order.', '-b,l,k,c,m, ^s'],
    ['Berlin wants a file.', '+b, s>b'],
    ['Lyon has REST.', '+l, s>l'],
    ['Bookkeeping once a day.', '+k, s>k'],
    ['And the customer ONE mail, when everything is there.', '+c, b>c, l>c'],
    ['The shop should not know any of this.', '+m, s>m, m>b, m>l, m>k, s:g'],
  ]),
  sc(`m %Message;id=8f3a;type=order;body=17 lamp 2 /g
      c1 channel /h || f check /v || c2 channel /h || t translate /v || c3 channel /h`, [
  ['Head: for the transport. Body: for the business.', '-c1,f,c2,t,c3, ^m'],
  ['A pipe.', 'm>>c1'],
  ['A step.', 'c1>>f'],
  ['Next pipe, next step.', 'f>>c2, c2>>t'],
  ['Nobody knows the neighbour.', 't>>c3'],
  ['So you can put one in between, without touching the others.', '^c2'],
  ]),
  sc(`o order: country DE /v || r router /h || b Berlin /g || l Lyon /g || x everything else /b
      f filter: total > 0 /h || d discard channel /d`, [
    ['Look inside, choose a channel.', '-f,d, o>r, r>b'],
    ['France.', 'o=order: country FR, o>r, r>l'],
    ['Austria? Nobody thought of it.', 'o=order: country AT:h, o>r, r>x'],
    ['Without this line it vanishes. Without a word.', '^x'],
    ['Filter: lets through or not.', '+f,d, o=order: total 0:b, o>f, f>d!'],
    ['What is sorted out goes somewhere where one can see it.', '^d'],
  ]),
  sc(`o our order /v || t translator /h || x their XML /g
      e enricher /h || c customer data /v || k claim check /h || p PDF: 40 MB → store /b || n number A-7 /g`, [
    ['Our format becomes theirs.', '-e,c,k,p,n, o>t, t>x'],
    ['Something is missing: fetch it.', '+e,c, o>e, c>e, e>t'],
    ['A huge attachment through every pipe?', '+p, p:b'],
    ['Leave it in the cloakroom …', '+k, p>k, p:d'],
    ['… and pass on only the number.', 'k>>n'],
    ['Six systems: a format of your own in the middle saves 30 translators.', '^t, L0'],
  ], 'canonical data model: 2 × 6 instead of 6 × 5'),
  sc(`o order 17: lamp · pen /v || s splitter /h
      a %part 1;of=17;number=1;size=2 /g || b %part 2;of=17;number=2;size=2 /g || x Berlin /v || y Lyon /v`, [
    ['Two lines, two warehouses.', '-a,b,x,y, o>s'],
    ['One becomes two.', 's>>a, s>>b'],
    ['Each knows: which whole …', 'a.of=17:h, b.of=17:h'],
    ['… which number, of how many.', 'a.size=2:h, b.size=2:h'],
    ['Each goes its own way.', '+x,y, a>x, b>y'],
    ['Without these three nobody can put them together again.', '^a,b'],
  ]),
  sc(`a part 1 of 2 /g || b part 2 of 2 /g || g %aggregator;17=–;18=– /h || r 17 complete: one mail /g`, [
    ['The only one with a memory.', '-a,b,r, ^g'],
    ['Part 1. What does it belong to? 17.', '+a, a>g, g.17=1 of 2'],
    ['Something of 18 in between.', 'g.18=1 of 3'],
    ['Part 2.', '+b, b>g, g.17=2 of 2:g'],
    ['Complete! Make one of them.', 'g>>r'],
    ['And forget the group.', 'g.17=–, L0'],
    ['Three decisions: what belongs together, when is it complete, how does one put it together.', '^g'],
  ], 'correlation · completeness · aggregation'),
  sc(`g %aggregator;D=2 of 3;E=2 of 3;F=1 of 2 /h || l Lyon: silent /b || m $groups=3
      t after 10 min /g || p what we have + remark /g || z late part /b`, [
    ['The third part does not come.', '-t,p,z, l>g!'],
    ['D waits. For ever.', 'g.D=2 of 3:b'],
    ['After months: 80,000 groups in memory.', 'm=80 000:b'],
    ['A time limit.', '+t, t>g'],
    ['Send on what is there, and SAY that something is missing.', 'g>>p, g.D=–, m=3:g'],
    ['Comes after all? It must not open a new group.', '+z, z>g!, L0'],
  ], 'groupTimeout(600_000)  sendPartialResultOnExpiry(true)'),
  sc(`q who delivers the sofa? /v
      a A: 40 € /h || b B: 35 € /h || c C: silent /b
      g best answer: 35 € /g || r routing slip: check → pack → send /v`, [
    ['The same question to several.', '-g,r, q>a, q>b, q>c'],
    ['Collect.', '+g, a>g, b>g'],
    ['Not wait for ever: two are enough.', 'c:d'],
    ['The best.', 'g:g'],
    ['The other large pattern: a note with the stations.', '+r'],
    ['Each station crosses itself off and passes it on.', 'r=routing slip: ✓ → pack → send, r=routing slip: ✓ → ✓ → send'],
  ]),
  sc(`a asker 1 /v || q queue questions /h || s service /g || r queue answers 1 /h || b asker 2 /v
      m %question;replyTo=answers 1;correlation=c7 /g`, [
    ['A queue is a one-way street.', '-r,m, a>q, q>s'],
    ['Where to with the answer?', 's:h'],
    ['Write it on: replyTo.', '+m, a>m, m>q, q>s'],
    ['And back.', '+r, s>r, r>a'],
    ['Which of my ten questions is it for?', 'm.correlation=c7:h'],
    ['c7: that one. And a time limit, in case nobody answers.', 'a:g, L0'],
  ], 'JMSReplyTo · JMSCorrelationID'),
  sc(`b broker /h || r receiver /v || i %already seen;8f3a= /g || w work /g || n $done=0`, [
    ['Stored, then delivered.', 'b>r 8f3a'],
    ['Known? No.', 'r>i, i.8f3a=✓'],
    ['Do it.', 'r>w, n=1'],
    ['The confirmation gets lost. So again.', 'r>b!, b>r 8f3a'],
    ['Known!', 'r>i, i>r! known, n=1:g'],
    ['Noting and working: in one transaction.', '^i,w'],
  ]),
  sc(`a step 1 /v || w wire tap /h || b step 2 /v || c step 3 ✗ /b
      l log /g || h history: 1 → 2 → 3 /g || d dead letter channel /b`, [
    ['Eight channels. Where is my message?', '-w,l,h,d, a>b, b>c'],
    ['Take a copy on the side.', '+w,l, a>w, w>b, w>l'],
    ['Asynchronously, otherwise a full log disk stops the flow.', '^l, L0'],
    ['Each step writes itself down.', '+h, c>h'],
    ['And what fails: there, with the reason.', '+d, c>d!'],
  ], '.wireTap("audit")'),
  sc(`o order 17: 3 lines /v || a line 1 ✓ /g || b line 2 ✓ /g || c line 3: deleted article → null /b
      g %aggregator;17=2 of 3 /h || k customer: no mail /b || d discard: counted /g`, [
    ['Some orders never get a confirmation.', '-k,d, o>a, o>b, o>c'],
    ['Three lines.', 'a>g, b>g'],
    ['Line 3: article deleted. The step returns null.', 'c:b'],
    ['null means: no message. The flow ends there.', 'c>g!'],
    ['2 of 3. For ever.', 'g.17=2 of 3:b, +k'],
    ['Pass on a “not available” instead of silence.', 'c=line 3: not available:h, c>g, g.17=3 of 3:g, k=customer: mail:g'],
    ['And a time limit all the same.', '+d'],
  ]),
  sc(`e ESB: everything in the middle /b || a system /v || b system /v || c system /v || t one team for all /b
      p broker: only transports /g`, [
    ['The 2000s: one product in the middle.', '-p, a>e, b>e, c>e'],
    ['Routing, translating, rules: all inside.', 'e:b'],
    ['It belonged to nobody, and everybody had to queue.', '^t'],
    ['Turn it round: pipes dumb, ends clever.', '-e,t, +p, a>p, p>b, p>c'],
    ['Each service translates for itself.', 'a,b,c:g'],
    ['The patterns stayed. Only their place changed.', '^a,b,c'],
  ]),
  qa('What to remember.', [['router', 'line for the rest', 'Otherwise gone.'], ['filter', 'discard channel', 'Visible.'], ['splitter', 'key; number; size', 'All three.'], ['aggregator', 'time limit + store', 'And late ones.'], ['answer', 'replyTo + correlation', 'And a limit.']], 'Channel → filter → split → route → translate → aggregate.'),
];

const sic = [
  sc(`p partner: FTP /v || n %every few minutes;complete=;had it=;split=;error= /h || y 300 lines of your own /b
      l library /g`, [
    ['A new file, at some time or other.', '-y,l, p>n'],
    ['Is it finished being written?', 'n.complete=hm:h'],
    ['Have I had it already?', 'n.had it=hm:h'],
    ['Split, distribute. And if something breaks?', 'n.split=…:h, n.error=…:h'],
    ['All by hand: 300 lines, with every classic mistake.', '+y, n>y!'],
    ['These building blocks exist ready-made.', '-y, +l, n>l, l:g'],
  ]),
  sc(`f filter /v || s split /v || r route /h || t transform /v || h handle /g || a aggregate /h
      b @Bean IntegrationFlow /g`, [
    ['A flow is a bean.', '-f,s,r,t,h,a, ^b, L0'],
    ['Written like a chain.', 'b>>f, f>>s'],
    ['Each call one building block.', 's>>r, r>>t'],
    ['And between two of them a channel, without saying so.', 't>>h'],
    ['Up to the end.', 'h>>a, L1'],
    ['At the start Spring makes real objects of it.', '^b'],
  ], 'IntegrationFlow.from("orders.input")\n  .filter(…).split(…).route(…).transform(…).handle(…).aggregate().get()'),
  sc(`a caller: main /v || d DirectChannel /g || b next step: main /g
      q QueueChannel /h || e ExecutorChannel /h || c other thread /h || t transaction /g`, [
    ['The default: sending is simply a call.', '-q,e,c, a>d, d>b'],
    ['Same thread. The exception comes back.', 'b>a!, a:h'],
    ['One transaction round everything.', 't~a, t~b'],
    ['Now a queue in between.', '+q, d:d, a>q, a:g'],
    ['Another thread goes on.', '+c, q>c'],
    ['Transaction? Ends here. Exception? Nobody hears it.', 't/b, t:b, +e, L0'],
  ], '.channel(c -> c.queue(100))     .channel(c -> c.executor(pool))'),
  sc(`s your service /v || g interface OrderGateway /g || p proxy /h || m Message<Order> /h || f flow /v || r answer /g`, [
    ['Your code should know nothing of messages.', '-p,m,f,r, s>g, L0'],
    ['Spring builds the class.', 'g>>p'],
    ['It packs up.', 'p>>m'],
    ['Off into the flow.', 'm>>f'],
    ['And unpacks the answer.', 'f>>r, r>s'],
    ['No answer? It waits for ever. Set a limit.', 's:b, L1'],
  ], '@MessagingGateway interface OrderGateway { String place(Order order); }\n@Gateway(replyTimeout = 2000)'),
  sc(`i inbox/ /v || p poller: every 5 s /h || a a.csv: finished /g || w b.csv: still growing /b
      n a.csv: had already /d || m memory: gone at a restart /b || d metadata store /g`, [
    ['Look in regularly.', '-n,m,d, p>i, L0'],
    ['A new one.', 'i>a'],
    ['This one is still being written. Half an order!', 'i>w!, w:b'],
    ['The partner writes b.csv.tmp and renames. Or wait until it stops growing.', 'w=b.csv.tmp:d, L1'],
    ['Next round: had that one.', '+n, a>n'],
    ['Remembered only in memory? After the restart all come again.', '+m, m:b'],
    ['Into a table.', '-m, +d, n>d'],
  ], 'Files.inboundAdapter(inbox).patternFilter("*.csv"), e -> e.poller(fixedDelay(5000))\nLastModifiedFileListFilter'),
  sc(`a synchronous /v || b step ✗ /b || c caller /v || q asynchronous /h || d step ✗ /b
      e errorChannel /h || l only a log line /b || h your handler /g`, [
    ['In the same thread: back to the caller.', '-q,d,e,l,h, a>b, b>c!'],
    ['In another there is nobody.', '+q,d, q>d'],
    ['So: to the error channel.', '+e, d>e!'],
    ['Nobody listens there except the log.', '+l, e>l, l:b'],
    ['Listen yourself: put aside, alarm.', 'l:d, +h, e>h, L0'],
    ['The original message is inside.', '^h'],
  ], '@ServiceActivator(inputChannel = "errorChannel") void on(ErrorMessage e)'),
  sc(`f from("file:inbox?move=done") /v || u unmarshal().csv() /v || s split(body()) /v || c choice().when(…) /h || t to("kafka:orders") /g
      k 300 components /g`, [
    ['The other library. One start …', '-u,s,c,t,k, ^f, L0'],
    ['… steps …', 'f>>u, u>>s'],
    ['… choices …', 's>>c'],
    ['… and a destination.', 'c>>t, L1'],
    ['Everything stands in the address. Also: move away when finished.', '^f'],
    ['For nearly every system there is a component.', '+k'],
  ], 'from("file:inbox?move=done").unmarshal().csv().split(body())\n  .choice().when(…).to("direct:berlin").otherwise().to("kafka:orders");'),
  sc(`r route /v || b bean(PriceService "calculate") /g || p process(exchange -> …) /h || s simple("\${header.country}") /g
      x 60 lines of logic in the route /b || e %Exchange;in=body + headers;out= /v`, [
    ['Logic does not belong here.', '-b,p,s,e, ^x'],
    ['Call an ordinary method.', 'x:d, +b, r>b, L0'],
    ['Body and headers become parameters.', '^b'],
    ['Need everything? The Exchange.', '+p,e, r>p, p>e'],
    ['For short things a small language.', '+s, r>s, L1'],
    ['The bean can be tested without Camel.', '^b'],
  ], '.bean(PriceService.class, "calculate")\n.when(simple("${header.country} == \'DE\'"))'),
  sc(`a step 1 ✓ /g || b step 2 ✗ /b || c step 3 /d || n $attempts=1 || p pause 1 s 2 s 4 s /h || d jms:dead /b`, [
    ['Step 2 fails.', '-p,d, a>b'],
    ['Repeated is only THIS step, not the whole route.', '^b, a:g'],
    ['With pauses.', '+p, n=2, p>b, n=3'],
    ['Used up: to one side.', '+d, b>d!, L0'],
    ['For the source the message is thereby DONE.', 'd:h'],
    ['For special errors: onException, with handled(true).', 'L1'],
  ], 'errorHandler(deadLetterChannel("jms:dead").maximumRedeliveries(3).redeliveryDelay(1000).backOffMultiplier(2))\nonException(ValidationException.class).handled(true).to("direct:reject")'),
  sc(`a %aggregator in memory;17=2 of 3;18=1 of 2 /b || d deployment /b || t %table;17=2 of 3;18=1 of 2 /g || l lock across servers /g`, [
    ['In the test all is well.', '-d,t,l, ^a'],
    ['A new version.', '+d, d>a!'],
    ['Half-finished groups: gone.', 'a.17=–, a.18=–:b'],
    ['Files already seen? Forgotten too.', 'a:b'],
    ['State belongs in a store.', '-d, +t, a:d, t:g, L0'],
    ['And with two servers: a lock as well.', '+l, l~t'],
  ], 'JdbcMessageStore     JdbcIdempotentRepository'),
  sc(`r route /v || f file: in the test direct: /g || m mock:stock /g || e expected: 1 message /g || s SAP /d`, [
    ['No FTP, no SAP.', '-m,e, s:d, f>r'],
    ['The beginning: you send yourself.', '^f'],
    ['The end: something that writes down what comes.', '+m, r>m'],
    ['Say what you expect.', '+e, L0'],
    ['Does it fit?', 'm>e, L1'],
    ['Test the error case as well!', '^r'],
  ], 'mock.expectedBodiesReceived("lamp@Berlin");\nmock.assertIsSatisfied();'),
  sc(`a out2 /b || b tmpChannel /b || c x-flag /b || d 40 flows; 300 steps /b
      n orders.validated /g || t one flow = one task /g || p picture in the documentation /g`, [
    ['40 flows.', '-n,t,p, ^d'],
    ['Channels with such names.', '^a,b'],
    ['A header set here and read 20 classes further on.', '^c'],
    ['Nobody dares to change anything.', 'a,b,c,d:b'],
    ['Names that say what lies in it. Small flows. Logic into classes.', '+n,t, a,b,c:d'],
    ['And let it draw a picture of itself.', '+p, d:h, L0'],
  ], '/actuator/integrationgraph'),
  sc(`a one queue; one HTTP call /v || b Spring application; files; FTP; splitting /v || c many foreign systems /v
      x neither /g || y Spring Integration /g || z Camel /g`, [
    ['Which one?', '-x,y,z'],
    ['A listener and a RestClient. Finished.', 'a>>x'],
    ['Lies close at hand, no new world.', 'b>>y'],
    ['300 finished connections.', 'c>>z'],
    ['Only ONE of them. And only for the integration, not for the business.', '^x,y,z'],
  ]),
  qa('The same, twice.', [['start', 'from(adapter) · from(uri)', 'Almost the same.'], ['choose', '.route · .choice().when()', 'With a rest.'], ['other thread', 'transaction ends', 'Error channel.'], ['state', 'in a table', 'Not in memory.'], ['test', 'replace the ends', 'direct: and mock:.']], 'Source → channel → steps → target. And one channel for errors.'),
];

export default {
  'spring-batch': lesson([Qn, 'Job, step', 'The chunk', 'Chunk size', 'Reader', 'Processor, writer', 'Three terms', 'Parameters', 'JobRepository', 'With Boot', 'Case', 'Tests', 'Alternatives', R], batch),
  'batch-advanced': lesson([Qn, 'Restart', 'Restart traps', 'Skip', 'Retry', 'If the writer fails', 'More threads', 'Partitions', 'Schedule', 'CSV', 'Excel', 'Staging', 'Questions', R], advanced),
  'eip-patterns': lesson([Qn, 'Message, channel', 'Router, filter', 'Translator', 'Splitter', 'Aggregator', 'Time limit', 'Scatter-gather', 'Request-reply', 'Duplicates', 'Observing', 'Case', 'When?', R], eip),
  'spring-integration-camel': lesson([Qn, 'IntegrationFlow', 'Channels, threads', 'Gateway', 'Files, polling', 'Errors in SI', 'Camel', 'Camel expressions', 'Errors in Camel', 'State', 'Tests', 'Case', 'Which one?', R], sic),
};
