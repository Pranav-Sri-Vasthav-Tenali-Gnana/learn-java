import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const msg = [
  sc(`o order /v || s save 40 ms /g || m mail 1.9 s /b || w warehouse 0.4 s /h || t statistics 0.2 s /h || r $answer=2.5 s
      q note in the queue: 5 ms /g`, [
    ['All in one request.', '-q, o>s, s>m, m>w, w>t'],
    ['2.5 seconds.', 'r=2.5 s:b'],
    ['The mail server hangs. Nobody can order!', 'm:b, s>m!'],
    ['Save, leave a note, finished.', '+q, s>q, r=45 ms:g'],
    ['The rest happens afterwards.', 'q>m, q>w, q>t'],
    ['Mail broken? It waits in the queue. The order is there.', '^s,q'],
  ]),
  sc(`p shop /v || q queue: 0 /h || w worker /g || d deleted ✓ /g || c copy: invisible /d`, [
    ['Put in.', '-c,d, p>q, q=queue: 1:h'],
    ['The worker asks: anything there?', 'w>q, L0'],
    ['Gets it. It is only INVISIBLE, not gone.', 'q>w, +c, q=queue: 0'],
    ['Work.', '^w'],
    ['Finished: now delete it yourself.', 'w>>d, -c, L1'],
    ['Never deleted? Then it comes back.', '^d'],
  ], 'sqs.receiveMessage(r -> r.queueUrl(url).maxNumberOfMessages(10).waitTimeSeconds(20))\nsqs.deleteMessage(r -> r.queueUrl(url).receiptHandle(m.receiptHandle()))'),
  sc(`v invisible: 30 s~300 /g
      a worker A: 45 s~450 /h
      _~300 || b worker B begins too /b
      x done twice /b`, [
    ['A takes it. The clock runs: 30 seconds.', '-b,x, ^v'],
    ['A needs 45.', '^a'],
    ['At 30: visible again. B takes it.', 'v:d, +b, b:b'],
    ['Done twice.', '+x'],
    ['Clock longer than the slowest work. Six times as a rule.', '-b,x, v*560, v=invisible: 180 s:g, a:g'],
    ['Or extend it while working.', 'L0'],
  ], 'changeMessageVisibility(…, 60)'),
  sc(`q queue /v || m broken JSON /b || w worker /g || n $received=1 || d dead-letter queue /h || a alarm /b`, [
    ['One message is broken.', '-d,a, m>q, q>w'],
    ['Fails. Comes back.', 'w>q!, n=2'],
    ['Again. And again. For four days.', 'q>w, w>q!, n=3:h'],
    ['After five attempts: aside.', 'n=5:b, +d, q>d, L0'],
    ['The others get through again.', 'm:d, q>w, w:g'],
    ['And somebody has to look into it.', '+a, d>a'],
  ], 'RedrivePolicy: { deadLetterTargetArn, maxReceiveCount: 5 }'),
  sc(`m message 7 /v || a “status = PAID” /g || b “balance + 10” /b || k %processed;7=– /g || r result /v`, [
    ['May come twice. Always reckon with that.', '-r, m>a, m>a'],
    ['PAID twice: still paid.', '^a'],
    ['Plus ten twice: wrong.', 'm>b, m>b!, b:b'],
    ['So write down that 7 was done.', 'm>k, k.7=done:g, L0'],
    ['In ONE transaction with the change.', 'k>b, b:g'],
    ['Second time: known already, away.', 'm>k!, ^k'],
  ], 'INSERT INTO processed(message_id) VALUES (?)   -- primary key'),
  sc(`a order-42: created /v || b order-42: paid /v || c order-7: created /h || q orders.fifo /g
      g1 group 42 /v || g2 group 7 /h || x group = “all”: one after another /b`, [
    ['Ordinary ones promise no order.', '-g1,g2,x, ^q'],
    ['FIFO does, but only within a group.', 'a>q, b>q, c>q, L0'],
    ['42: one after another.', '+g1, q>g1, a>g1, b>g1'],
    ['7: at the same time beside it.', '+g2, c>g2'],
    ['Everything in one group? Then only one worker ever has work.', '+x, x:b'],
    ['And one broken one holds up its whole group.', 'a:b, b:d'],
  ], 'messageGroupId("order-42").messageDeduplicationId("order-42-paid")'),
  sc(`p shop: “order paid” /v || t topic /h
      a queue mail /g || b queue warehouse /g || c queue statistics /g || n nobody subscribed: gone /b
      wa mail /v || wb warehouse /v || wc statistics /v`, [
    ['Say it once.', '-n,wa,wb,wc, p>t'],
    ['Each subscriber gets a copy.', 't>a, t>b, t>c'],
    ['A topic keeps nothing.', '+n'],
    ['So a queue for each behind it.', '-n, +wa,wb,wc, a>wa, b>wb, c>wc'],
    ['Statistics sleeps? It waits in ITS queue. The others notice nothing.', 'wc:d, c:h'],
    ['A new one? Hang it on. The shop does not know.', '^t, L0'],
  ], 'FilterPolicy: { "type": ["order.paid"] }'),
  sc(`e %event;source=shop.orders;type=OrderPaid;total=420 /v || r1 rule: total > 100 /h || r2 rule: OrderPaid /h || a Lambda: check /g || b queue: invoice /g || s Stripe; S3; schedule /v`, [
    ['An envelope with fixed fields.', '-a,b,s, ^e'],
    ['The rules look INSIDE.', 'e>r1, e>r2'],
    ['Over 100? There.', 'r1>>a, L0'],
    ['All paid ones? There.', 'r2>>b'],
    ['Others also send into it: AWS services, partners, clocks.', '+s, s>r1'],
    ['Few and important: this. Very many: SNS or Kinesis.', '^e'],
  ], '{ "source": ["shop.orders"], "detail": { "total": [{ "numeric": [">", 100] }] } }'),
  sc(`q queue /h || a worker: gone after the work /v
      l0 e1 /g || l1 e2 /g || l2 e3 /g || l3 e4 /g || l4 e5 /g
      r1 statistics: at 5 /v || r2 search: at 2 /h || r3 new: from the front /g`, [
    ['Queue: done, gone.', '-l0,l1,l2,l3,l4,r1,r2,r3, q>a, q:d'],
    ['A log keeps everything for days.', '+l0, +l1, +l2, +l3, +l4'],
    ['Each reader has its own place.', '+r1, r1~l4, +r2, r2~l1'],
    ['Somebody new can begin at the front.', '+r3, r3~l0, r3>l0'],
    ['Kinesis: Amazon’s own. MSK: real Kafka.', 'L0'],
    ['Tasks: queue. Facts that many read: log.', '^q,l0'],
  ], 'Kinesis: shards · MSK: partitions'),
  sc(`w while (running) /g || q queue /v || m1 1 ✓ /g || m2 2 ✓ /g || m3 3 ✗ /b || d delete 1 + 2 /g || f failed: look at it! /h || s SIGTERM: finish; stop /h`, [
    ['Fetch up to ten. Waits up to 20 seconds.', '-m1,m2,m3,d,f,s, w>q, L0'],
    ['Each one on its own.', '+m1, +m2'],
    ['One fails. The others are not to blame.', '+m3, m3:b'],
    ['Delete the good ones, in one go.', '+d, m1>d, m2>d, L1'],
    ['200 OK, and yet one could not be deleted. Read the answer.', '+f, d>f, L2'],
    ['Asked to stop? Finish these first.', '+s, s>w'],
  ], 'receiveMessage(… maxNumberOfMessages(10).waitTimeSeconds(20))\nvar answer = sqs.deleteMessageBatch(…);\nif (answer.hasFailed()) …'),
  sc(`q queue: 50 000 /h || a $oldest waits=2 min || w workers: 4 /v || d <db> database /b || n workers: 40 /h`, [
    ['50,000. Is that bad?', '-n, ^q'],
    ['Look at how long the oldest has been waiting.', '^a'],
    ['Two minutes: fine.', 'a=2 min:g'],
    ['Three hours: not.', 'a=3 h:b'],
    ['More workers? If they all go to the same database …', '-w, +n, n>d!, d:b'],
    ['First ask why it is slow.', '^d, L0'],
  ], 'alarm: ApproximateAgeOfOldestMessage > 900'),
  sc(`v visibility 30 s~200 /h
      w PDF: 50 s~330 /b
      m mail ✉ /g || m2 mail ✉ again /b || c $customers=4 000
      l 5 min /g || k unique (invoice) /g`, [
    ['Normally five seconds.', '-m2,l,k, w=PDF: 5 s:g, w*40, w>m'],
    ['On the first of the month: 50.', 'w=PDF: 50 s:b, w*330'],
    ['At 30 seconds it comes a second time.', '+m2, v>m2!'],
    ['4,000 customers, two invoices each.', 'c=4 000 × 2:b'],
    ['Clock longer.', '+l, v=visibility 300 s:g, v*560'],
    ['And above all: remember that it has been sent.', '+k, m2:d, c=4 000:g, L0'],
  ], 'INSERT INTO sent(invoice_id) …  → duplicate? then delete the message only'),
  sc(`s save(order) /g || p publish(event) /h || x crash /b || d %one transaction;orders=42;outbox=paid 42 /g || r relay /v || t topic /g`, [
    ['Save, then report.', '-x,d,r,t, s>p, L0'],
    ['Dies in between.', '+x, x>p!, p:b'],
    ['The order is there, nobody knows about it.', '^s'],
    ['Both into the database, together.', '-x, +d, s>d, p:d'],
    ['Somebody reads the notes and sends them.', '+r, d>r, +t, r>t'],
    ['Possibly twice. Then the receivers must cope with it.', 'd.outbox=sent:g'],
  ], 'repository.save(order); sns.publish(event);'),
  qa('Before the first message.', [['invisible', 'longer than the work', 'Times six.'], ['broken', 'after 5: aside', 'With an alarm.'], ['twice', 'harmless', 'Unique key.'], ['many recipients', 'SNS + queue each', ''], ['reporting', 'outbox', 'One transaction.']].map((r) => [r[0], r[1], r[2] || 'Each its own.']), 'Topic → queue → worker that copes with twice.'),
];

const ops = [
  sc(`n 3 a.m. /b || a what is happening? /h || b who changed something? /h || c who got at the keys? /h
      a1 CloudWatch /g || b1 CloudTrail /g || c1 KMS; Secrets Manager /g`, [
    ['Orders fail.', '-a,b,c,a1,b1,c1, ^n'],
    ['First question.', '+a, a>>a1'],
    ['Second.', '+b, b>>b1'],
    ['Third.', '+c, c>>c1'],
    ['All three have to be on BEFORE.', '^a1,b1,c1'],
  ]),
  sc(`c container: stdout /v || g log group: shop /h || q Logs Insights /g || j {"level":"ERROR" "order":4711} /g
      r retention: never /b || m $per GB=0.50`, [
    ['Simply out.', '-q,j,r,m, c>g'],
    ['One JSON per line.', '+j, j>g'],
    ['Then you can ask.', '+q, q>g, L0'],
    ['How long is it kept? By default: for ever.', '+r, r:b'],
    ['Set it.', 'r=retention: 30 days:g'],
    ['Taking in is what costs most.', '+m, ^m'],
  ], 'filter level = "ERROR" | stats count(*) by bin(5m)'),
  sc(`s namespace: AWS/ApplicationELB /v || n name: TargetResponseTime /g || d dimension: LoadBalancer=shop /h
      e your own: from a log line /g || x userId as a dimension: each one costs /b || v average hides; p99 /g`, [
    ['Drawer.', '-n,d,e,x,v, ^s'],
    ['Name.', 's>>n'],
    ['And split by.', 'n>>d'],
    ['Your own: write it into the log, CloudWatch makes a number of it.', '+e, L0'],
    ['A user as a dimension? Each is a metric of its own, and paid for.', '+x, x:b'],
    ['And always ask for p99, not the average.', '+v'],
  ], '{"_aws":{"CloudWatchMetrics":[{"Namespace":"Shop","Metrics":[{"Name":"OrdersPaid"}]}]},"OrdersPaid":1}'),
  sc(`m1 0.4 s /g || m2 1.3 s /b || m3 0.5 s /g || m4 1.2 s /b || m5 1.4 s /b
      l limit 1 s /h || s OK /g || i INSUFFICIENT_DATA /h || a alarm → phone /b`, [
    ['One value per minute.', '-m2,m3,m4,m5,i,a, ^m1,l'],
    ['Above it! Ring at once? No.', '+m2'],
    ['3 out of 5.', '+m3, +m4, L0'],
    ['Now.', '+m5, s=ALARM:b, +a, s>a'],
    ['And if no values arrive at all?', '-a, m1,m2,m3,m4,m5:d, s=?:h, +i'],
    ['Say what that means. Silence is not always good.', 'L1'],
  ], 'DatapointsToAlarm: 3   EvaluationPeriods: 5   Threshold: 1\nTreatMissingData: breaching'),
  sc(`g gateway 20~40 /v || d database 300~170 /h || p payment 900~420 /b
      o OpenTelemetry /g || x X-Ray SDK: ends /d || c CloudWatch /v || s 5 % + all errors /h`, [
    ['Where does the time go?', '-o,x,c,s, ^g,d,p'],
    ['Payment. Seen at a glance.', '^p'],
    ['The old way: a library of Amazon’s.', '+x'],
    ['Now the common standard.', '+o, x:d, +c, o>c, L0'],
    ['Another place later? The code stays.', '^o'],
    ['Not all of them. Five percent, and the bad ones.', '+s'],
  ], '-javaagent:aws-opentelemetry-agent.jar'),
  sc(`c every call /v || t %CloudTrail;who=ana;what=ModifyDBInstance;when=02:47;from=203.0.113.7 /g || e event history: 90 days /h || a separate account; S3 /g || d data in S3: extra /b`, [
    ['Who has changed the database?', '-e,a,d, c>t'],
    ['It stands there.', '^t, L0'],
    ['90 days, without doing anything.', '+e'],
    ['Longer: a trail, into an account nobody else gets into.', '+a, t>a'],
    ['Who READ which file? Not in there, unless switched on.', '+d'],
    ['Takes a few minutes until it appears.', '^t'],
  ], 'aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=ModifyDBInstance'),
  sc(`p %Parameter Store;/shop/prod/db/url=jdbc … /v || s %Secrets Manager;shop/db=•••• /g
      p1 free up to 4 KB /g || s1 $0.40 per month /h || s2 changes by itself /g || a service /v`, [
    ['Settings, like a tree.', '-p1,s,s1,s2,a, ^p'],
    ['Costs nothing.', '+p1'],
    ['Passwords: here.', '+s'],
    ['40 cents. In exchange it can change them itself.', '+s1,s2'],
    ['The service fetches both when it starts.', '+a, p>a, s>a, L0'],
    ['Cache them: not at each request.', '^a'],
  ], 'spring.config.import=aws-parameterstore:/shop/prod/,aws-secretsmanager:shop/db'),
  sc(`c AWSCURRENT: alt-1 /g || n AWSPENDING: neu-2 /h || d <db> database /v || j service: 100 connections /v || r pool: fetches it anew /g`, [
    ['The present one.', '-n,r, j~d, ^c'],
    ['1. Think of a new one.', '+n'],
    ['2. Set it in the database. 3. Try it.', 'n>d'],
    ['4. Move the label.', 'c=AWSCURRENT: neu-2:g, n=AWSPREVIOUS: alt-1:d'],
    ['Open connections go on living. New ones need the new one!', 'j>d!, j:h'],
    ['So on a refusal: fetch again. Or two users that take turns.', '+r, r>c, j>d, j:g'],
  ]),
  sc(`k <key> key: never comes out /g || s service /v || e “encrypt this” /h || c ciphertext /v || p policy: who may? /h || t CloudTrail /g`, [
    ['A key in a safe that never opens.', '-c,p,t, ^k'],
    ['You do not get it. You send something in.', 's>e, e>k'],
    ['And get it back encrypted.', 'k>>c, L0'],
    ['Who may do that stands on the key itself.', '+p, p~k'],
    ['Each use is written down.', '+t, k>t'],
  ], 'kms.encrypt(r -> r.keyId("alias/shop").plaintext(bytes))'),
  sc(`m <key> KMS key /g || d <key> data key /h || dc data key; encrypted /g || f file: 1 GB /v || fc file encrypted /g || s S3 /v`, [
    ['KMS takes 4 KB. The file has a gigabyte.', '-d,dc,fc,s, ^f'],
    ['Ask for a small key: open and wrapped.', 'm>>d, m>>dc, L0'],
    ['Encrypt with the open one, here, quickly.', 'd>f, f:d, +fc, f>fc'],
    ['Throw the open one away.', '-d'],
    ['Put file and wrapped key down together.', '+s, fc>s, dc>s'],
    ['Reading: KMS unwraps the small one, that opens the large one.', 'dc>m, m>fc'],
  ], 'kms.generateDataKey(r -> r.keyId("alias/shop").keySpec("AES_256"))'),
  sc(`k <key> old-shop-key /h || b backup /g || d <disk> disk /g || o objects /g || w waiting: 7–30 days /h || a alarm: somebody still uses it! /g || x disable first /g`, [
    ['Clear up: this one is surely old.', '-w,a,x, k~b, k~d, k~o'],
    ['Key gone: everything gone. For ever.', 'k:b, b,d,o:b'],
    ['Nobody can help. Not even Amazon.', '^b,d,o'],
    ['So there is a waiting time.', 'k:h, b,d,o:g, +w, L0'],
    ['Somebody uses it in the meantime? Ring.', '+a, a>k'],
    ['Even better: first only switch it off.', '+x'],
  ], 'aws kms schedule-key-deletion --pending-window-in-days 30'),
  sc(`g GuardDuty: strange behaviour /g || i Inspector: holes in images /g || c Config: how was it set? /v || s Security Hub: all together /h
      a role used from abroad /b || b bucket open /b || p person /v`, [
    ['One reads along: does anybody behave oddly?', '-i,c,s,a,b,p, ^g'],
    ['Key of the server used from abroad?', '+a, g>a!'],
    ['One looks for known holes.', '+i'],
    ['One remembers each setting.', '+c, +b, c>b!'],
    ['All in one list.', '+s, g>s, i>s, c>s'],
    ['And somebody has to read it.', '+p, s>p'],
  ]),
  sc(`t $bill=9 000 /h || l $of it logs=6 200 /b || a service A: DEBUG since March /b || b service B: every body /b
      i INFO /g || r 30 days /g`, [
    ['9,000 a month for a small team.', '-a,b,i,r, ^t'],
    ['Two thirds: logs!', 'l=6 200:b'],
    ['Somebody was looking for a mistake in March.', '+a, a>l'],
    ['And one writes down every answer in full.', '+b, b>l'],
    ['INFO, and only the number of the order.', '+i, a,b:g, l=900:h'],
    ['And not for ever.', '+r, l=600:g, t=3 400:g, L0'],
  ], 'aws logs put-retention-policy --log-group-name shop --retention-in-days 30'),
  qa('On the first day.', [['logs', 'JSON; 30–90 days', 'Not for ever.'], ['alarms', 'errors; p99; oldest message', ''], ['traces', '5 % + errors', 'OpenTelemetry.'], ['diary', 'separate account', 'Nobody changes it.'], ['passwords', 'Secrets Manager', 'Change themselves.']].map((r) => [r[0], r[1], r[2] || 'Three are enough.']), 'Observe, record, encrypt, change.'),
];

const sdk = [
  sc(`c s3.getObject(…) /v
      a credentials /h || b sign /h || d connection /h || e send /h || f repeat? /h || g answer → object /g`, [
    ['One line.', '-a,b,d,e,f,g, ^c, L0'],
    ['Who am I?', 'c>>a'],
    ['Sign the request with it.', 'a>>b'],
    ['Take a connection from the pool. Off.', 'b>>d, d>>e'],
    ['Failed? Wait, once more.', 'e>>f, f>e'],
    ['And at each of these places something can go wrong.', 'e>>g'],
  ], 's3.getObject(r -> r.bucket("invoices").key("7.pdf"))'),
  sc(`a com.amazonaws: AmazonS3Client /b || b software.amazon.awssdk: S3Client /g
      e end: 31 Dec 2025 /b || w old answers on the net /h || o OpenRewrite /g`, [
    ['Two generations.', '-e,w,o, ^a,b'],
    ['The old one: over.', '+e, e>a!'],
    ['Many examples on the net still have it.', '+w, w>a, L0!'],
    ['This one: builders, immutable.', 'a:d, ^b, L1'],
    ['A recipe rewrites most of it.', '+o, o>b'],
  ], 'import com.amazonaws.services.s3.AmazonS3Client;\nimport software.amazon.awssdk.services.s3.S3Client;'),
  sc(`r1 request /v || r2 request /v || r3 request /v
      x new client; new client … /b || c ONE S3Client bean /g || p pool: 50 connections /g || z close at the end /v`, [
    ['A new one for each request?', '-c,p,z, r1>x!, r2>x!, r3>x!'],
    ['Each time a new pool, new threads, a new TLS handshake.', 'x:b'],
    ['One, for the whole life.', '-x, +c, L0'],
    ['All share it. It is made for that.', '+p, c~p, r1>c, r2>c, r3>c'],
    ['Closed when the program ends.', '+z, c>z'],
  ], '@Bean(destroyMethod = "close") S3Client s3() { return S3Client.create(); }'),
  sc(`q who am I? /h
      a 1 -D /v || b 2 environment /v || c 3 web identity (EKS) /v || d 4 profile ~/.aws /v || e 5 container (ECS) /g || f 6 instance (EC2) /v`, [
    ['Six places, always in this order.', '-b,c,d,e,f, q>a!'],
    ['Nothing. Next.', '+b, q>b!, +c, q>c!'],
    ['On the laptop: here.', '+d, q>d, d:g'],
    ['On ECS: here. The same code!', 'd:v, q>d!, +e, q>e, e:h'],
    ['On EC2 last.', '+f, e:v, q>f'],
    ['A forgotten variable at 2 beats them all. A classic.', 'b:b, q>b!, L0'],
  ], 'aws sts get-caller-identity'),
  sc(`a attempt 1: 2 s~120 /b || w1 wait~30 /d || b attempt 2: 2 s~120 /b || w2 wait~40 /d || c attempt 3~120 /g
      t total: 6 s~470 /h
      n default: no limit at all /b`, [
    ['What if nobody answers?', '-a,w1,b,w2,c,t, ^n'],
    ['By default the whole call has no end.', 'n:b'],
    ['A limit for ONE attempt.', '-n, +a, L0'],
    ['Then again.', '+w1, +b, +w2, +c'],
    ['And one for ALL together.', '+t, L1'],
    ['That one must be shorter than your user’s patience.', '^t'],
  ], 'apiCallAttemptTimeout(Duration.ofSeconds(2))\napiCallTimeout(Duration.ofSeconds(6))'),
  sc(`s 429; 503; network /h || r1 ✗ /b || w1 80 ms /d || r2 ✗ /b || w2 210 ms /d || r3 ✓ /g
      n 403; 404: never again /b || m your own loop × 3 = 9 /b`, [
    ['The SDK repeats by itself.', '-r1,w1,r2,w2,r3,n,m, ^s'],
    ['Pause, with chance.', '+r1, +w1, +r2'],
    ['Longer pause.', '+w2, +r3'],
    ['Three attempts.', 'L0'],
    ['Not allowed, not there: repeating is pointless.', '+n'],
    ['Your own loop around it? Then nine.', '+m, m:b'],
  ], 'retryStrategy(RetryMode.STANDARD)'),
  sc(`c call /v || a AWS says no /h || b nobody answered /b
      a1 S3Exception: 403; request ID /h || b1 SdkClientException: timeout; no credentials /b || n NoSuchKeyException /g`, [
    ['Two families.', '-a1,b1,n, c>a, c>b!'],
    ['An answer with a number.', 'a>>a1, L0'],
    ['The request ID into the log: support asks for it.', '^a1'],
    ['Nothing came at all. Did it work? Nobody knows!', 'b>>b1'],
    ['And special ones you can catch by name.', '+n, a1>n, L1'],
  ], 'catch (S3Exception e) { log.error("{} {}", e.statusCode(), e.requestId()); }\ncatch (NoSuchKeyException e) { return Optional.empty(); }'),
  sc(`l listObjectsV2 /v || p1 1 000 /g || p2 1 000 /g || p3 371 /g || x the rest: missing /b
      g paginator /g || t %table;status=CREATING /h || w waiter /g`, [
    ['All files, please.', '-p2,p3,x,g,t,w, l>p1'],
    ['Only 1,000. In the test there were 12, nobody noticed.', '+x, x:b, L0!'],
    ['The paginator fetches page after page.', '-x, +g, l>g, +p2, +p3, L1'],
    ['Create a table: it is not there at once.', '+t'],
    ['A waiter asks until it is finished.', '+w, w>t, t.status=ACTIVE:g, L2'],
  ], 's3.listObjectsV2(r -> r.bucket("invoices")).contents()\ns3.listObjectsV2Paginator(r -> r.bucket("invoices")).contents().stream()\ndynamo.waiter().waitUntilTableExists(r -> r.tableName("carts"))'),
  sc(`y %application.yml;region=eu-central-1;sqs=on /v || a Spring Cloud AWS /g
      s S3Template /g || q SqsTemplate /g || p parameters as properties /g || c @ServiceConnection: LocalStack /h || v version must match Boot /b`, [
    ['Clients as beans, ready.', '-s,q,p,c,v, y>a'],
    ['Files.', 'a>>s, L0'],
    ['Messages.', 'a>>q'],
    ['Settings from the store, as if they stood in the YAML.', 'a>>p'],
    ['And in the test everything points to a container.', 'a>>c'],
    ['By the community: look which version suits your Boot.', '+v'],
  ], 's3Template.store("invoices", "7.json", invoice);'),
  sc(`q queue /v || c container: long polling /g || m @SqsListener /g || d deleted ✓ /g || b back into the queue /b || n maxConcurrentMessages: 10 /h`, [
    ['The loop you no longer write.', '-d,b,n, c>q'],
    ['Fetches, makes an object of it, calls you.', 'q>c, c>m, L0'],
    ['Without an exception: deleted.', 'm>>d'],
    ['With one: comes back.', 'm>>b!'],
    ['How many at once? Must suit the connection pool.', '+n, L1'],
    ['When stopping it finishes what it has begun.', '^c'],
  ], '@SqsListener("orders") void on(OrderPaid event) { … }\nspring.cloud.aws.sqs.listener.max-concurrent-messages=10'),
  sc(`a unit: your own fake /g || b LocalStack in a container /h || c real AWS: test account /b
      a1 1 ms || b1 5 s; no IAM || c1 rights; limits; reality
      i interface S3Client: every method has a default /v`, [
    ['The client is an interface.', '-a1,b1,c1,b,c, i>a'],
    ['Write only the two methods you need.', '+a1, L0'],
    ['Do the calls really fit? A copy of AWS in a container.', '+b,b1, L1'],
    ['It does not check rights!', '^b1'],
    ['So a few, at night, against the real one.', '+c,c1'],
    ['Many small, some medium, few real.', '^a,b,c'],
  ], 'class FakeS3 implements S3Client { … }\n@Container @ServiceConnection static LocalStackContainer aws = …'),
  sc(`r request /v || s ResponseInputStream /h || p $pool free=50 || x Timeout waiting for connection from pool /b || t try (…) /g`, [
    ['getObject gives a stream. The connection hangs on it.', '-x,t, r>s, p=49'],
    ['Nobody closes it.', 'L0!, p=30:h'],
    ['After an hour: nothing free.', 'p=0:b'],
    ['Every call fails. AWS is well.', '+x, r>x!'],
    ['Close it. Always.', '-x, +t, t>s, p=50:g, L1'],
    ['A larger pool only postpones it.', '^p'],
  ], 'var in = s3.getObject(…); if (!in.response().contentType().equals("image/png")) return;\ntry (var in = s3.getObject(…)) { … }'),
  sc(`d business code /g || i interface InvoiceStore /g || s S3InvoiceStore /v || a AWS /h
      x own “CloudFramework” /b || y AttributeValue everywhere /b`, [
    ['Hide everything? A framework of your own that can do nothing.', '-i,s,y, d>x, x:b'],
    ['Hide nothing? AWS in every class.', '-x, +y, y>d!, d:b'],
    ['In between.', '-y, d:g, +i, d>i, L0'],
    ['One class knows S3.', '+s, i>s, s>a'],
    ['Named after what the BUSINESS wants, not “BlobStorage”.', '^i'],
    ['And inside use everything AWS can do.', '^s'],
  ], 'interface InvoiceStore { void save(Invoice i); URI downloadLink(InvoiceId id); }'),
  qa('Fit for production.', [['client', 'one bean', 'Close at the end.'], ['who?', 'default chain', 'No key in the code.'], ['limits', 'attempt + total', 'Both.'], ['lists', 'paginator', '1,001.'], ['streams', 'try (…)', 'Otherwise pool empty.']], 'The defaults are a beginning, not a setting.'),
];

const multi = [
  sc(`y you: AWS /g || n new job: Azure /h
      a machine · container · function · bucket /v || b VM · Container Apps · Functions · Blob /h
      s the same ideas /g || i identity; network: look exactly /b`, [
    ['Begin at zero?', '-a,b,s,i, y>n'],
    ['You know this.', '+a, y~a'],
    ['There it has other names.', '+b, n~b, a>b'],
    ['80 percent is translating.', '+s'],
    ['Two things are really different.', '+i, i:b'],
    ['Learn one deeply. Then the second is quick.', '^y'],
  ]),
  sc(`_~90 || a AWS || b Azure || c Google
      m machine|EC2|Virtual Machines|Compute Engine
      k container|ECS Fargate|Container Apps|Cloud Run
      n Kubernetes|EKS|AKS|GKE
      f function|Lambda|Functions|Cloud Run functions`, [
    ['Four steps everywhere.', '^m0,k0,n0,f0'],
    ['Machine.', 'm1,m2,m3:v'],
    ['Container without a machine: the usual place for your service.', 'k1,k2,k3:g'],
    ['Kubernetes: the most portable.', 'n1,n2,n3:h'],
    ['Function.', 'f1,f2,f3:v'],
    ['Cloud Run goes down to zero and handles many at once.', '^k3'],
  ]),
  sc(`s files|S3|Blob Storage|Cloud Storage
      p PostgreSQL|RDS / Aurora|Azure Database|Cloud SQL / AlloyDB
      d NoSQL|DynamoDB|Cosmos DB|Firestore / Bigtable
      m messages|SQS + SNS|Service Bus|Pub/Sub
      x looks alike; promises something else /b`, [
    ['Files: practically the same.', '-x, s1,s2,s3:g'],
    ['PostgreSQL is PostgreSQL.', 'p1,p2,p3:g'],
    ['Here it gets different.', 'd1,d2,d3:b'],
    ['And here: one or two services, order, duplicates.', 'm1,m2,m3:h'],
    ['Do not translate the name. Translate the PROMISE.', '+x'],
  ]),
  sc(`p your program /v
      a AWS: role /g || b Azure: managed identity in Entra ID /h || c Google: service account /v
      k no stored key /g
      a1 policy hangs on the role || b1 role is assigned at the resource || c1 bound along the tree`, [
    ['The goal is the same everywhere.', '-a,b,c,a1,b1,c1, p>k'],
    ['A role you put on.', '+a, p~a'],
    ['An entry in the directory.', '+b, p~b'],
    ['An account of its own for the program.', '+c, p~c'],
    ['Where do the rights stand? Here lies the difference.', '+a1,b1,c1'],
    ['In Azure and Google they are inherited from above. Look THERE.', '^b1,c1'],
  ]),
  sc(`a AWS: VPC regional; subnet in ONE zone /g
      b Azure: subnet across all zones /h
      c Google: VPC worldwide; subnet regional /v
      x copied plan: three subnets for nothing /b`, [
    ['The same word, three sizes.', '-x, ^a,b,c'],
    ['AWS: one subnet per zone.', '^a'],
    ['Azure: one across all.', '^b'],
    ['Google: one network round the world.', '^c'],
    ['Copy the AWS plan? Works, but is pointless.', '+x, a>x!'],
    ['And: public access is off here, on there. Look it up.', '^b,c'],
  ]),
  sc(`l balancer 99.99 /g || s service 99.9 /g || d <db> database 99.95 /g || r $chain=99.84 %
      s2 service 99.9 /g || q $two side by side=99.9999 % || h $per year=14 h`, [
    ['All three are needed.', '-s2,q, l>s, s>d'],
    ['Multiply: gets WORSE.', 'r=99.84 %:b, L0'],
    ['14 hours a year.', 'h=14 h:b'],
    ['Twice side by side: only broken if both are.', '+s2, l>s2, s2>d, +q, q=99.9999 %:g, L1'],
    ['Then the weakest is the database.', 'h=5 h:h, ^d'],
    ['Only if they do not fail TOGETHER.', '^s,s2'],
  ], '0.9999 × 0.999 × 0.9995 = 0.9984\n1 − 0.001 × 0.001'),
  sc(`b backup 02:00~60 /g || w work of the day~280 /v || x failure 14:00~70 /b || r rebuild~190 /h || o working again~80 /g
      p RPO: 12 h lost /b || t RTO: 5 h waiting /h`, [
    ['Last backup at night.', '-w,x,r,o,p,t, ^b'],
    ['Work.', '+w'],
    ['Everything gone.', '+x'],
    ['How much is LOST? Backwards.', '+p, p>w, w:b'],
    ['How long do we WAIT? Forwards.', '+r, +o, +t, t>r'],
    ['Ask the business for both numbers. Then the price follows.', '^p,t'],
  ]),
  sc(`a backup: hours~130 /g
      b pilot light: 10s of min~220 /g
      c warm standby: minutes~360 /h
      d active-active: seconds~620 /b
      n for most: a or b /g || x two places write: conflicts /b`, [
    ['A whole region is gone. What then?', '-b,c,d,n,x, ^a'],
    ['Only the database runs along there.', '+b'],
    ['Everything runs there already, small.', '+c'],
    ['Both carry customers.', '+d'],
    ['Then you have to settle who is right.', '+x, d>x'],
    ['The bar is the price.', '+n'],
  ]),
  sc(`p1 backup 1: never set up /b || p2 backup 2: empty files /b || p3 backup 3: wrong place /b || p4 backup 4: failed /b || p5 6 hours old; by chance /h
      t twice a year: really restore /g || c $lasts=3 h 10 min /g`, [
    ['2017, a typing error, database gone.', '-p1,p2,p3,p4,p5,t,c'],
    ['Five kinds of backup!', '+p1, +p2'],
    ['None works.', '+p3, +p4'],
    ['One copy, by chance.', '+p5'],
    ['So practise. With a stopwatch.', '+t, L0'],
    ['Only then do you know your number.', '+c'],
  ], 'restore → start the service → place an order → note the time'),
  sc(`a too large: CPU 8 % /b || b test at night: nobody there /b || c <db> twice as large as needed /b
      d data between zones; NAT /h || e forgotten disks /d
      f $bill=48 000`, [
    ['The same five everywhere.', '-b,c,d,e, ^a'],
    ['Off at 20:00, on at 7:00: two thirds less.', '+b, b:g, f=41 000'],
    ['Database one size smaller.', '+c, c:g, f=35 000'],
    ['What goes across zones costs. NAT most of all.', '+d, d:g, f=31 000:h'],
    ['And disks whose machine has long been gone.', '+e, a:g, f=26 000:g'],
    ['First measure, then promise for three years.', '^f'],
  ]),
  sc(`t $total=48 000 /h || g tags: team; service; environment /g
      a order service: 6 200 /b || b search: 3 100 /v || c nobody: 9 000 /b
      p per order: 0.007 $ /g || w alarm: +20 % /h`, [
    ['48,000. And who feels addressed?', '-g,a,b,c,p,w, ^t'],
    ['Labels, from the beginning.', '+g, L0'],
    ['Now it belongs to somebody.', '+a,b, t>a, t>b'],
    ['And 9,000 belong to nobody.', '+c, t>c!'],
    ['Divide by the orders: that is a number one can talk about.', '+p'],
    ['Ring when it jumps, not at the end of the month.', '+w'],
  ], '4,200 $ ÷ 600,000 orders = 0.007 $'),
  sc(`o “so that we are independent” /h || x half the features; twice the knowledge /b || t data across: 0.09 $ per GB /b
      r good reasons: purchase; customer demands it; one special service /g || p PostgreSQL; Kafka; container: portable anyway /g`, [
    ['Two clouds at the same time.', '-x,t,r,p, ^o'],
    ['Only what both can do. And everything twice.', 'o>>x!'],
    ['And every byte between them costs.', '+t'],
    ['There are reasons.', '+r'],
    ['Independent? Open standards bring you further.', 'o:d, +p'],
    ['Being able to move is not the same as being in two places.', '^p'],
  ]),
  sc(`g goal: 99.999 % = 5 min a year /b || o order /v || p payment: 99.9 % /h || q queue /g
      r two regions: + 70 % cost /b || n 99.95 %; order accepted /g`, [
    ['Five nines, please.', '-q,r,n, ^g'],
    ['The order waits for the payment service. That promises 99.9.', 'o>p'],
    ['More is not possible then. Whatever you build.', 'g:b, ^p'],
    ['Two regions? Dear, and no help here.', '+r, r:d'],
    ['Do not wait: accept the order, charge later.', '+q, o>q, q>p, -r'],
    ['Customers notice nothing. An honest goal.', '+n, g:d'],
  ]),
  qa('For the interview.', [['translate', 'the promise', 'Not the name.'], ['identity', 'role · managed · service account', ''], ['subnet', 'zone · region · region', 'AWS · Azure · Google.'], ['in a row', 'multiply', 'Gets worse.'], ['failure', 'RTO + RPO', 'And practised.']].map((r) => [r[0], r[1], r[2] || 'Never a key.']), 'One cloud deeply, two in translation.'),
];

export default {
  'aws-messaging': lesson([Qn, 'SQS', 'Visibility', 'Poison', 'Idempotent', 'FIFO', 'SNS', 'EventBridge', 'Streams', 'Worker', 'Backlog', 'Case', 'Publishing', 'Checklist'], msg),
  'aws-ops-security': lesson([Qn, 'Logs', 'Metrics', 'Alarms', 'Traces', 'CloudTrail', 'Where to put it', 'Rotation', 'KMS', 'Envelope', 'Deleted key', 'Watchers', 'Case', 'First day'], ops),
  'aws-sdk-spring-cloud-aws': lesson([Qn, 'Version 1 or 2', 'Clients', 'Credentials', 'Timeouts', 'Retries', 'Exceptions', 'Pages, waiters', 'Spring Cloud AWS', '@SqsListener', 'Testing', 'Pool empty', 'Coupling', 'Checklist'], sdk),
  'multi-cloud-awareness': lesson([Qn, 'Computing', 'Data', 'Identity', 'Network', 'Availability', 'RTO, RPO', 'Four plans', 'Untested', 'Cost', 'FinOps', 'Several clouds?', 'Case', 'For the interview'], multi),
};
