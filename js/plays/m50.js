import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const fund = [
  sc(`c customer /v || o order service /g || m mail: 4 s /b || b billing /v || s statistics /v
      q broker /h`, [
    ['Save the order, then call three others.', '-q, c>o, o>b, o>s'],
    ['The mail server is slow today.', 'o>m!, o:b'],
    ['So the customer waits four seconds. For a mail!', 'c:b'],
    ['It is down? Then nobody can order.', 'm=mail: down:b'],
    ['Put it down somewhere, and answer at once.', '+q, o>q, o:g, c:g'],
    ['The others fetch it when they can.', 'q>b, q>s, m:d'],
  ]),
  sc(`o order /v || q broker: 0 /h || c consumer /g || d database /v || x new service /v`, [
    ['Consumer switched off? The messages wait.', '-x, c:d, o>q, q=broker: 3'],
    ['Back again: work them off. TIME is decoupled.', 'c:g, q>c, q=broker: 0'],
    ['A thousand in one minute …', 'o>q, o>q, q=broker: 1000:h'],
    ['… go to the database at its own pace. LOAD is decoupled.', 'q>c, c>d, d:g'],
    ['Somebody new listens in. The order service does not know it.', '+x, q>x'],
    ['KNOWLEDGE is decoupled. The price: one does not get an answer.', '^o'],
  ]),
  sc(`p producer /v || q queue /h
      a worker A /g || b worker B /g || c worker C /g`, [
    ['A queue: a list of work.', 'p>q 1, p>q 2, p>q 3'],
    ['One message, exactly ONE worker.', 'q>a 1, a:h'],
    ['The next one gets the next.', 'q>b 2, b:h'],
    ['And so on.', 'q>c 3, c:h'],
    ['Too slow? Put another worker beside them.', 'p>q 4, a:g, q>a 4'],
    ['They compete: competing consumers.', '^a,b,c'],
  ]),
  sc(`p order /v || t topic OrderPlaced /h
      m mail /g || b billing /g || s statistics /g || n newcomer /v`, [
    ['A topic: news.', '-n, p>t 17'],
    ['EVERY subscription gets a copy.', 't>m 17, t>b 17, t>s 17'],
    ['Fits events: something has happened.', '^t'],
    ['Newcomer? A subscription more, nothing else.', '+n, p>t 18, t>n 18, t>m 18, t>b 18, t>s 18'],
    ['17 it does not have: it was not there yet.', 'n:h'],
  ]),
  sc(`r0 0 /g || r1 1 /g || r2 2 /g || r3 3 /g || r4 4 /g
      a group billing: 0 /v || b group audit: 0 /h`, [
    ['A log: write at the end, delete nothing.', '-r4, ^r0,r1,r2,r3'],
    ['Each group only remembers its place.', 'r0>a, r1>a, a=group billing: 2'],
    ['The other one is somewhere else.', 'r0>b, r1>b, r2>b, r3>b, b=group audit: 4'],
    ['New one: appended at the end.', '+r4'],
    ['Read everything again? Put the number back.', 'a=group billing: 0:h, r0>a, r1>a'],
    ['With a queue it would be gone.', '^r0,r1'],
  ]),
  sc(`q %queue;17=ready /h || a worker A /v || b worker B /v || w work /g`, [
    ['Delivered. Delete now?', 'q>a 17, q.17=out with A'],
    ['No! It stays, only invisible.', '^q'],
    ['A crashes in the middle.', 'a:b, a>w!'],
    ['No confirmation came. So it becomes visible again.', 'q.17=ready:h'],
    ['B does it.', 'q>b 17, b>w'],
    ['Finished: ack. Only NOW is it gone.', 'b>q ack, q.17=–, b:g'],
  ]),
  sc(`a ack /h || w work /g || x crash /b || r lost /b
      c work /g || d ack /h || y crash /b || s twice /h`, [
    ['When do you confirm?', '-x,r,y,s, a>w, c>d'],
    ['First confirm, then work.', '^a,w'],
    ['Crash in between: lost. At most once.', '+x, a>x!, x>>r!'],
    ['First work, then confirm.', '^c,d'],
    ['Crash in between: comes again. At least once.', '+y, c>y!, y>>s'],
    ['Exactly once over a network? Not to be had.', '^r,s'],
    ['But: at least once, with an effect that happens once.', 's:g'],
  ]),
  sc(`m message 17: +50 /h || c consumer /v || i %inbox;17= /g || k $account=100`, [
    ['“Set to paid” may run ten times. “Plus 50” may not.', '^m'],
    ['17: known? No.', 'm>c, c>i'],
    ['In ONE transaction: note it and book it.', 'i.17=✓, c>k, k=150:g, L0'],
    ['It comes a second time.', 'm>c, c>i'],
    ['Known. Do nothing, confirm.', 'i>c! known, k=150:g'],
    ['Delivered twice, booked once.', '^k'],
  ], 'insert into inbox(id) …; update account …; commit;'),
  sc(`q queue: created paid /h || a worker A /v || b worker B /v || r result /b
      p key 17 → always the same worker /g`, [
    ['In the right order in the queue.', '-r,p, ^q'],
    ['But two are working.', 'q>a created, q>b paid'],
    ['A has a small pause. B is finished first.', 'a:b, b:g'],
    ['Paid before it exists!', '+r, r=paid created:b, b>r'],
    ['Everything of one order to the same one.', '+p, q>a created, q>a paid, a:g, r=created paid:g'],
    ['Order per KEY is enough. Overall you hardly ever need it.', '^p'],
  ]),
  sc(`q queue /h || m broken date /b || c consumer /v || n $attempts=0
      l disk: log /v || o others wait /d || d DLQ /g`, [
    ['A message with a broken date.', '-d, q>c, c:b'],
    ['Exception. Back into the queue.', 'c>q!, n=1'],
    ['And again. A hundred times a second.', 'q>c, c>q!, n=100:h'],
    ['The log fills the disk.', 'n=360000:b, l:b'],
    ['After a few attempts to one side.', '+d, n=3:g, m>d, m:d, l:v'],
    ['The rest goes on.', 'q>c, c:g, o:g'],
  ]),
  sc(`d DLQ: 3 /b || a alarm /h || h %headers;why=DateTimeException;from=orders;when=14:02 /v || t tool: back again /g || p person /v`, [
    ['Three messages in the DLQ. These are three orders without a bill!', '-a,h,t,p, ^d'],
    ['Not empty? Ring.', 'd>>a, a>>p'],
    ['What went wrong?', 'p>d, d>>h'],
    ['Repair the fault. Then send them in again.', '+t, p>t, t>d, d=DLQ: 0:g'],
    ['A DLQ nobody looks at is a rubbish bin.', '^d'],
  ]),
  sc(`c code /v || d %database;order=– /g || b broker /h || x crash /b || o %outbox;row=– /g`, [
    ['Save, send. Two commits.', '-x,o, L0'],
    ['Saved.', 'c>d, d.order=17'],
    ['Exactly there: dead.', '+x, x>c!, c:b'],
    ['The order exists. Nobody bills it.', 'b:d'],
    ['Write the message into the same database, in the same transaction.', '-x, +o, c:v, c>o, o.row=OrderPlaced 17, L1'],
    ['Somebody else sends it afterwards.', 'o>b, b:g'],
  ], 'orderRepository.save(order); broker.send(event);\nsave(order); outbox.save(event);   // one commit'),
  sc(`h %headers;id=8f3a;type=OrderPlaced;time=14:02;trace=77c1 /v || b %body;order=17;customer=ana;total=42.00 /g
      c command: BillOrder /h || e event: OrderPlaced /g || x whole entity as JSON /b`, [
    ['Outside: for the transport.', '-c,e,x, ^h'],
    ['Inside: for the business.', '^b'],
    ['Command: please do. One recipient.', '+c'],
    ['Event: has happened. Past tense.', '+e'],
    ['The whole entity? Then every column is a contract.', '+x, x:b'],
    ['Only facts, numbers, and a time.', 'x:d, ^b'],
  ]),
  qa('What to remember.', [['who gets it?', 'queue: one · topic: all', 'Commands, events.'], ['when to confirm?', 'after the work', 'So at least once.'], ['twice?', 'inbox', 'Same transaction.'], ['fails for ever?', 'DLQ', 'With an alarm.'], ['save and send?', 'outbox', 'One commit.']], 'Receive → (inbox + work) commit → ack.'),
];

const jms = [
  sc(`c your Java code (2009) /v || j jakarta.jms /g
      a IBM MQ /h || b ActiveMQ Artemis /h || d TIBCO /h || e WebLogic /h`, [
    ['A bank. Messages for 20 years already.', '^c'],
    ['In the code there is hardly a word about which broker.', 'c>j'],
    ['IBM MQ.', 'j>a'],
    ['Or another. The same code.', 'j>b, j>d, j>e'],
    ['Like JDBC, but for messages.', '^j, L0'],
  ], 'import jakarta.jms.*;     // formerly javax.jms'),
  sc(`c JMS client of IBM MQ /v || w bytes of IBM /b || x Artemis /h
      a AMQP client /v || p AMQP: bytes agreed /g || r RabbitMQ or Artemis /g`, [
    ['The standard says: this is what the Java methods are called.', '^c'],
    ['Not: these bytes go over the line.', 'c>w'],
    ['So the IBM client cannot talk to Artemis.', 'w>x!, x:b'],
    ['With AMQP it is the other way round: the bytes are agreed.', 'a>p, p>r'],
    ['Then Python can join in too.', '^p'],
  ]),
  sc(`f ConnectionFactory /v || x JMSContext /h || p JMSProducer /g || q queue orders /h || c JMSConsumer /g
      t one thread only /b`, [
    ['Address of the broker.', '-x,p,c,t, ^f'],
    ['From it a context: connection and session in one.', 'f>>x, L0'],
    ['Send.', 'x>>p, p>q, L1'],
    ['Receive.', 'x>>c, q>c, L2'],
    ['A session belongs to ONE thread.', '+t, t~x'],
    ['In Spring you hardly see any of this.', '^x'],
  ], 'try (JMSContext ctx = factory.createContext()) {\n  ctx.createProducer().send(queue, "hello");\n  String s = ctx.createConsumer(queue).receiveBody(String.class, 1000); }'),
  sc(`h %header;JMSMessageID=ID:8f3a;JMSReplyTo=answers;JMSPriority=4 /v || p %properties;region=EU;amount=250 /h || b body /g
      t TextMessage /g || m MapMessage /v || y BytesMessage /v || o ObjectMessage /b`, [
    ['Three parts. The fixed fields.', '-t,m,y,o, ^h'],
    ['Your own ones.', '^p'],
    ['And the content.', '^b'],
    ['Text: nearly always, with JSON.', '+t, b>t'],
    ['Others.', '+m,y'],
    ['Java objects? Dangerous when reading: foreign code. Never.', '+o, b>o!, L0!'],
  ], 'ObjectMessage → deserialization attack'),
  sc(`m1 EU 250 /g || m2 US 900 /d || m3 EU 50 /d || m4 – 300 /b
      s selector: region = EU AND amount > 100 /h || c consumer /v`, [
    ['Say what you want, like in SQL.', '^s, L0'],
    ['Fits.', 'm1>s, s>c'],
    ['US: stays there.', 'm2>s!'],
    ['Too small.', 'm3>s!'],
    ['Region missing? Then “unknown”, not false. Does not come.', 'm4>s!'],
    ['The broker looks at every message. With many: slow. Better two queues.', 's:b'],
  ], "createConsumer(queue, \"region = 'EU' AND amount > 100\")"),
  sc(`a AUTO /b || ra gone at once with receive() /b
      c CLIENT /h || rc you say when; all until then /h
      d DUPS_OK /v || rd lazily; sometimes twice /v
      t TRANSACTED /g || rt together or not at all /g`, [
    ['Four ways of confirming. And then a crash.', '-ra,rc,rd,rt'],
    ['Automatic: confirmed BEFORE your work. Lost.', 'a>>ra!'],
    ['You yourself. Attention: it confirms all from before as well.', 'c>>rc'],
    ['When it suits.', 'd>>rd'],
    ['With a transaction: that is the one you want.', 't>>rt, ^t'],
  ]),
  sc(`i queue in: 1 /v || s session (tx) /g || o queue out: 0 /h || b other readers /v`, [
    ['Take one, send one. Both in one transaction.', 'i>s'],
    ['Sent, but nobody sees it yet.', 's>o, o=queue out: 0 (1 hidden):h, o>b!'],
    ['Commit: now both apply.', 's>s, i=queue in: 0:g, o=queue out: 1:g, o>b'],
    ['Exception instead? Both back.', 'i=queue in: 1:h, o=queue out: 0:n, s:b'],
    ['The database is NOT in it.', '^s, L0'],
  ], 'context.commit();   context.rollback();'),
  sc(`q queue orders /h || c consumer /b || n $delivery count=1 || w redelivery-delay /v || d DLQ /b`, [
    ['Exception: back.', '-d,w, q>c, c>q!, n=1'],
    ['Without a pause again at once.', 'q>c, c>q!, n=2'],
    ['Better: wait a bit, longer each time.', '+w, q>w, w>c, n=3'],
    ['Ten times is the default.', 'c>q!, n=10:b'],
    ['Then to one side.', '+d, q>d'],
    ['All of that the BROKER sets, not your code.', '^q, L0'],
  ], '<max-delivery-attempts>10</max-delivery-attempts> <redelivery-delay>1000</redelivery-delay>'),
  sc(`t topic prices /h
      a ordinary: only while connected /v || d durable: broker keeps it /g || s shared: several share /g
      m message at 14:00 /h`, [
    ['Three ways of listening.', '-m, t>a, t>d, t>s'],
    ['All of them are restarting.', 'a,d,s:d'],
    ['Exactly now something comes.', '+m, m>t'],
    ['Back. Ordinary: missed.', 'a:b, t>a!'],
    ['Durable: here, this came for you.', 'd:g, t>d'],
    ['Shared: two instances as ONE subscriber.', 's:g, t>s, L0'],
  ], 'createSharedDurableConsumer(topic, "billing")'),
  sc(`t JmsTemplate /v || c JmsClient /g || l @JmsListener /g || q queue orders /h || v converter: JSON /v`, [
    ['Send: one line.', '-c,l, t>v, v>q, L0'],
    ['The new form since Spring 7, as a chain.', '+c, c>v, L1'],
    ['Receive: one method.', '+l, q>l, L2'],
    ['Connection, thread, conversion: all behind it.', '^l'],
    ['Without a caching factory it opens a connection EACH time.', 't:b'],
  ], 'jmsTemplate.convertAndSend("orders", order);\njmsClient.destination("orders").send(order);\n@JmsListener(destination = "orders", concurrency = "2-5") void on(Order order)'),
  sc(`o Order /v || j {"id":17} /h || p %property;_type=order /g || x shop.internal.Order /b || r receiver: OrderDto /v`, [
    ['Object becomes text.', '-p,x,r, o>j'],
    ['How does the other side know what it is?', '^j'],
    ['Class name? Then it must have the SAME class.', '+x, +r, x>r!, r:b'],
    ['A logical name.', '-x, +p, j~p, L0'],
    ['Each translates it into its own class.', 'p>r, r:g'],
  ], 'converter.setTypeIdPropertyName("_type"); converter.setTypeIdMappings(Map.of("order", Order.class));'),
  sc(`q queue /h || l listener ✗ /b || t sessionTransacted=true /g || f sessionTransacted=false /b
      r back; counted; DLQ /g || g depends on the mode /b`, [
    ['The listener throws. And now?', '-t,f,r,g, q>l'],
    ['With a transaction: rollback.', '+t, l>t'],
    ['Comes again, is counted, in the end DLQ.', 't>>r, r>q'],
    ['Without: some modes lose it.', '+f, l>f!, f>>g!'],
    ['Caught and only logged? Then for the broker all is well. Gone.', 'l:b, L0!'],
  ], 'catch (Exception e) { log.error("oops", e); }'),
  sc(`q queue: 100 jobs /h || a A: buffer 100 /b || b B: idle /d
      n $duration=50 min`, [
    ['A hundred jobs, 30 seconds each. Two instances.', '^q'],
    ['A connects first and fetches ALL into its buffer.', 'q>a, q>a, q=queue: 0'],
    ['B sees: nothing to do.', 'b:b'],
    ['50 minutes. With one worker.', 'n=50 min:b'],
    ['Fetch only one at a time.', 'q=queue: 98:h, a=A: buffer 1:g, b=B: buffer 1:g, L0'],
    ['25.', 'q>a, q>b, n=25 min:g'],
  ], 'tcp://broker:61616?consumerWindowSize=0'),
  qa('What to remember.', [['which package?', 'jakarta.jms', 'javax: old code.'], ['confirm', 'transacted', 'Throw, do not swallow.'], ['how often?', 'the broker says', 'And then DLQ.'], ['missed nothing?', 'shared durable', 'With a name.'], ['one does everything?', 'prefetch', 'Make it small.']], 'Receive, work, commit. Or exception, rollback, again, DLQ.'),
];

const rabbit = [
  sc(`p shop /v || x exchange shop /h
      e EU billing /g || a audit: everything /g || n next month: Asia /v`, [
    ['Orders from all regions.', '-n, p>x order.created.eu'],
    ['Europe wants its own.', 'x>e'],
    ['The audit wants everything.', 'x>a'],
    ['Next month somebody else.', '+n, p>x order.created.asia, x>n, x>a'],
    ['The shop changed nothing. It does not even know them.', '^p'],
    ['Between sender and queue sits somebody who distributes.', '^x'],
  ]),
  sc(`a application /v || t TCP connection /h || c1 channel 1 /v || c2 channel 2 /v
      x exchange /h || b binding /v || q queue /g || k consumer /g`, [
    ['ONE connection.', '-c1,c2,x,b,q,k, a~t'],
    ['In it several light channels. One per thread.', '+c1,c2, t~c1, t~c2'],
    ['One sends to an exchange. Never straight to a queue.', '+x, c1>x'],
    ['A rule decides.', 'x>>b'],
    ['There it lies until somebody confirms.', 'b>>q'],
    ['And is pushed to the consumer.', 'q>>k'],
  ]),
  sc(`d direct /v || d1 key equal: eu = eu /v
      f fanout /g || f1 to all; key does not matter /g
      t topic /h || t1 order.*.eu · order.# /h
      h headers /d || h1 by header fields /d`, [
    ['Four kinds of distributing.', '-d1,f1,t1,h1'],
    ['Exactly equal.', 'd>>d1'],
    ['Everybody.', 'f>>f1'],
    ['Patterns. * is one word, # any number.', 't>>t1'],
    ['Hardly anyone.', 'h>>h1'],
    ['Do not know? topic. It can do the other two as well.', '^t'],
  ]),
  sc(`p shop /v || x exchange /h || q queue: order.*.eu /g || g gone /b
      m mandatory + return /g || a alternate exchange /g`, [
    ['A typing mistake: oder.created.eu', '-g,m,a, p>x'],
    ['No rule fits.', 'x>q!'],
    ['The exchange throws it away. Without a word.', 'x>>g!'],
    ['And even confirms: received!', 'x>p ok, p:b'],
    ['Have it returned.', '+m, g:d, x>m, m>p, L0'],
    ['Or somewhere to collect it.', '+a, x>a'],
  ], 'template.setMandatory(true); template.setReturnsCallback(r -> …);'),
  sc(`c code /v || t RabbitTemplate /h || b broker /g || f CorrelationData future /v`, [
    ['One line, and off.', '-f, c>t, t>b, L0'],
    ['Did it arrive? You do not know.', 'c:b'],
    ['Give it a receipt.', '+f, L1'],
    ['The broker says: I have it, on the disk.', 'b>f ack, f:g'],
    ['Wait for it. Only then is it sent.', 'f>c, c:g, L2'],
    ['And look whether it was returned!', 'L3'],
  ], 'template.convertAndSend("shop", "order.created.eu", order);\nvar data = new CorrelationData(id); template.convertAndSend("shop", key, order, data);\ndata.getFuture().get(5, SECONDS).ack()\ndata.getReturned() == null'),
  sc(`j @Bean Queue · Exchange · Binding /v || a RabbitAdmin /h || x exchange /g || q queue /g
      p PRECONDITION_FAILED /b`, [
    ['Write down what should be there.', '-x,q,p, ^j, L0'],
    ['At the first connection somebody creates it.', 'j>a, a>>x, a>>q, x~q'],
    ['Already there and equal: nothing happens.', 'x,q:g'],
    ['Already there, but different?', 'a>q!, L1!'],
    ['Refused. Existing queues cannot be changed.', 'q:b, +p'],
    ['New name, move over, delete the old one.', '^q'],
  ], 'QueueBuilder.durable("billing.orders").quorum().deadLetterExchange("dlx").build()\ninequivalent arg \'x-queue-type\''),
  sc(`q queue /h || l @RabbitListener /v
      a AUTO /g || m MANUAL /h || n NONE /b
      x returned = ack; exception = back || y you call basicAck || z gone at once`, [
    ['A method.', '-a,m,n,x,y,z, q>l, L0'],
    ['Spring’s default: finished means ack.', '+a, a>>x'],
    ['Exception? Straight back in. For ever!', 'x:b, L1'],
    ['You yourself.', '+m, m>>y'],
    ['Without: whoever crashes loses.', '+n, n>>z!'],
    ['AUTO here means something other than with RabbitMQ itself.', '^a'],
  ], '@RabbitListener(queues = "billing.orders") void on(Order order)\nspring.rabbitmq.listener.simple.default-requeue-rejected=false'),
  sc(`q queue: 300 /h || a A: 250 on the way /b || b B: 50 /v || w work: 2 s each /v`, [
    ['The broker pushes. Without being asked.', 'q>a, q>a'],
    ['250 at once to A. That is the default.', 'a:b, q=queue: 50'],
    ['B gets the rest and is bored soon.', 'q>b, q=queue: 0, b:d'],
    ['With 2 seconds each: 1 to 5.', 'a=A: 2:g, b=B: 2:g, q=queue: 296:h, L0'],
    ['With tiny work: more, otherwise you wait for the line.', '^w'],
  ], 'spring.rabbitmq.listener.simple.prefetch=2'),
  sc(`m message /h || a attempt 1 ✗ /b || p1 1 s~40 || b attempt 2 ✗ /b || p2 2 s~80 || c attempt 3 ✗ /b
      d DLQ /b || w thread waits meanwhile /h`, [
    ['The simple way: repeat inside the consumer.', '-p1,b,p2,c,d,w, m>a'],
    ['Wait a moment.', '+p1, +b'],
    ['A bit longer.', '+p2, +c'],
    ['Used up: reject without going back.', '+d, c>d!'],
    ['Attention: meanwhile the thread does nothing else.', '+w'],
    ['For seconds fine. For minutes: a waiting queue.', '^w, L0'],
  ], 'spring.rabbitmq.listener.simple.retry.enabled=true'),
  sc(`q billing.orders /h || x dlx /v || d billing.dlq /b
      w wait.10s: TTL 10 s; no consumer /g`, [
    ['Rejected, expired, too long, too often:', '-x,d,w, ^q'],
    ['then it goes to the dead letter exchange.', 'q>>x!, x>>d'],
    ['And with that one can WAIT.', '+w, d:d, q>w'],
    ['Nobody reads there. After ten seconds it expires …', '^w'],
    ['… and its dead letter exchange leads back.', 'w>q, q:g'],
    ['The consumer was free all the time.', '^q, L0'],
  ], 'x-message-ttl: 10000, x-dead-letter-routing-key: billing.orders'),
  sc(`c classic: one node /b
      a node 1: leader /g || b node 2 /g || d node 3 /g
      s stream: log; readable again /h`, [
    ['A classic queue lives on one node.', '-a,b,d,s, ^c'],
    ['Node gone: queue gone.', 'c:b'],
    ['Quorum: three copies, the majority decides (Raft).', 'c:d, +a,b,d, a>b, a>d'],
    ['One fails: goes on.', 'a:b, b=node 2: leader:g'],
    ['And counts how often something came back.', '^b, L0'],
    ['Stream: like Kafka, nothing is deleted when reading.', '+s'],
  ], 'x-queue-type: quorum    x-delivery-limit: 20'),
  sc(`q queue /h || a A: active /g || b B: stands by /d || h consistent hash /h
      q1 queue 1 /g || q2 queue 2 /g || q3 queue 3 /g`, [
    ['Order with two consumers? Lost.', '-h,q1,q2,q3, q>a, q>b, b:b'],
    ['Single active consumer: only ONE works.', 'b:d, q>a, L0'],
    ['A dies: B takes over.', 'a:b, b=B: active:g, q>b'],
    ['Strict, but slow.', '^q'],
    ['Several queues, the same key always to the same one.', '-a,b, +h,q1,q2,q3, q>h, h>q1, h>q2, h>q3'],
    ['That is nearly what Kafka calls partitions.', '^q1,q2,q3'],
  ], 'x-single-active-consumer: true'),
  sc(`a audit consumer: off since Friday /b || q queue: 30 million /b || d disk: full /b
      p ALL senders blocked /b || s shop /v
      l max-length or TTL /g || m alarm at 10 000 /g`, [
    ['Friday evening the audit goes off.', '-q,d,p,l,m, ^a'],
    ['Sunday: 30 million.', '+q'],
    ['The disk is getting full.', '+d, q>d!'],
    ['RabbitMQ protects itself: it stops EVERYBODY who sends.', '+p, d>p!'],
    ['Because of the audit nobody can order.', 'p>s!, s:b'],
    ['A limit for each queue, and an alarm long before.', '+l,m, q=queue: 10 000:g, d=disk: ok:g, p:d, s:g'],
  ]),
  qa('What to remember.', [['queue', 'one per service', 'Instances share it.'], ['send', 'confirm + return', 'Otherwise gone.'], ['listener', 'reject, do not put back', 'Then DLQ.'], ['prefetch', 'small for slow work', 'Not 250.'], ['important', 'quorum', 'Three nodes.']], 'Publish ✓ → route → deliver → ack.'),
];

const kafka = [
  sc(`p poll() /v || h handle /g || c commitSync() /h
      a broken record? /b || b pause? /b || d threads? /b || e shut down? /b || s Spring Kafka /g`, [
    ['The bare loop: fetch.', '-a,b,d,e,s, ^p'],
    ['Work.', 'p>h'],
    ['Note the position. And from the front.', 'h>c, c>p'],
    ['15 lines. And then the questions come.', '+a, a>h!'],
    ['And more.', '+b,d,e'],
    ['Spring answers them, but you must know how.', '+s, a,b,d,e:d, s:g'],
  ]),
  sc(`c template.send(…) /v || b buffer /h || k broker /g || f future /v || x error: nobody looks /b`, [
    ['send returns at once.', '-x, c>b, L0'],
    ['The record is only in the buffer!', '^b'],
    ['A moment later a packet goes off.', 'b>k'],
    ['Confirmed: the future knows.', 'k>f, f:g'],
    ['Not confirmed? The future knows that too.', 'f:b, k>f!, +x'],
    ['Look at it. It is the only proof.', '-x, L1, f>c'],
  ], 'template.send("orders", customerId, order);\ntemplate.send(…).whenComplete((r, e) -> { if (e != null) … });'),
  sc(`t topic orders /h || l @KafkaListener /v || g group billing /g
      v Order /g || h partition; offset /v || a Acknowledgment /v`, [
    ['A method.', '-v,h,a, L0'],
    ['The group: instances with the same name share the work.', '^g'],
    ['Record there.', 't>l'],
    ['What would you like to have? The value.', 'l>>v'],
    ['Where from.', 'l>>h'],
    ['Or the confirming in your own hand.', 'l>>a'],
  ], '@KafkaListener(topics = "orders", groupId = "billing") void on(Order order, @Header(OFFSET) long offset)'),
  sc(`p0 partition 0 /g || p1 partition 1 /g || p2 partition 2 /g
      a thread 1 /v || b thread 2 /v || c thread 3 /v || d thread 4 /b`, [
    ['Three partitions. concurrency = 2.', '-c,d, p0>a, p1>a, p2>b'],
    ['3: one each.', '+c, p0>a, p1>b, p2>c, a,b,c:g'],
    ['4: one of them has nothing.', '+d, d:b'],
    ['More threads than partitions? Useless.', '^d'],
    ['It is the sum over ALL instances that counts.', '^a,b,c,d, L0'],
    ['Own pool in the listener? Then confirmed before finished.', 'L1!'],
  ], '@KafkaListener(topics = "orders", concurrency = "3")\nexecutor.submit(() -> handle(record));'),
  sc(`r1 1 ✓ /g || r2 2 ✓ /g || r3 3 ✗ crash /b || r4 4 /v || r5 5 /v
      o $committed=0 || m BATCH /h`, [
    ['A poll with five records. Committed at the END.', '^m'],
    ['1, 2 done.', '^r1,r2'],
    ['Crash at the third.', '^r3'],
    ['Committed: still 0.', 'o=0:b'],
    ['After the start 1 and 2 come AGAIN.', 'r1,r2:h'],
    ['RECORD: after each. Fewer repeats, more commits.', 'm=RECORD, o=2:g, r1,r2:g, L0'],
    ['But never none. So idempotent.', '^o'],
  ], 'spring.kafka.listener.ack-mode=record'),
  sc(`r7 7 ✓ /g || r8 8 ✗ /b || r9 9 waits /d || h DefaultErrorHandler /h
      n $attempts=1 || t orders-dlt /b`, [
    ['Record 8 throws.', '-t, r8>h!'],
    ['Position back to 8. Fetch again.', 'h>r8, n=2'],
    ['Without a pause ten times. That is the default!', 'n=10:b'],
    ['Then: a line in the log, and on. Lost!', 'r8:d, L0!'],
    ['Better: pauses, and a drawer.', 'n=3:h, +t, h>t, L1'],
    ['9 goes on.', 'r9=9 ✓:g'],
  ], 'new FixedBackOff(0, 9)   → log and skip\nnew DefaultErrorHandler(new DeadLetterPublishingRecoverer(template), new ExponentialBackOff(1000, 2))'),
  sc(`b {broken /b || d deserialiser /h || p poll() /v || l your listener /d || e error handler /d
      w ErrorHandlingDeserializer /g || t DLT /b`, [
    ['Broken JSON.', '-w,t, b>d'],
    ['It breaks INSIDE poll. Before your method, before the error handler.', 'd>p!, p:b'],
    ['Position stays. Next poll: the same.', 'p>d, d>p!'],
    ['For ever. The partition stands still.', 'l,e:b'],
    ['One wrapper: catches it and passes it on as an error.', '+w, d:d, b>w, w>p, p:g, L0'],
    ['Now the error handler can take it.', 'p>e, e:g, +t, e>t'],
  ], 'spring.kafka.consumer.value-deserializer=…ErrorHandlingDeserializer'),
  sc(`s sender: shop.internal.Order /v || h __TypeId__ /b || r receiver /v
      c ClassNotFoundException /b || t type of the method parameter /g`, [
    ['The serialiser writes the class name into the header.', '-c,t, s>h'],
    ['The receiver looks for exactly this class.', 'h>r'],
    ['Does not have it.', 'r>>c!'],
    ['And: who says that the name is harmless?', 'h:b, L0'],
    ['Switch it off. The receiver decides for itself.', 'h:d, c:d, +t, t>r, r:g, L1'],
  ], 'spring.json.trusted.packages=shop.api\nspring.json.add.type.headers=false   spring.json.value.default.type=billing.Order'),
  sc(`m orders /h || l listener ✗ /b || r1 orders-retry-1000 /v || r2 orders-retry-5000 /v || d orders-dlt /b
      n next records go on /g`, [
    ['The service is away for ten minutes.', '-r1,r2,d,n, m>l'],
    ['Wait in place? Then the partition stands.', 'm:b'],
    ['Put it aside into another topic.', '+r1, l>r1'],
    ['Meanwhile the others go on.', '+n, m:h, m>l, l:g'],
    ['Again, later.', 'r1>l, +r2, l>r2'],
    ['And in the end the drawer.', '+d, r2>d'],
    ['Price: the order is lost.', '^r1,r2, L0'],
  ], '@RetryableTopic(attempts = "4", backoff = @Backoff(delay = 1000, multiplier = 5))'),
  sc(`t transaction /h || a topic orders /v || b topic audit /v || r reader: read_committed /g || u reader: default /b`, [
    ['Two topics, all or nothing.', '-r,u, t>a, t>b'],
    ['Abort in the middle!', 't:b, a,b:d'],
    ['The records are nevertheless in the log, only marked.', '^a,b'],
    ['Whoever says nothing reads them all the same!', '+u, a>u!'],
    ['read_committed: skips them.', '+r, r:g, L0'],
    ['Both sides have to join in.', '^t,r'],
  ], 'spring.kafka.consumer.isolation-level=read_committed'),
  sc(`d PostgreSQL commit /g || k Kafka commit /h || x crash /b
      i inbox /g || o outbox /g`, [
    ['@Transactional over both?', '-x,i,o, L0'],
    ['These are two commits. One after the other.', 'd>k'],
    ['Exactly in between: dead.', '+x, x>k!, k:b'],
    ['Saved, but not sent.', 'd:h'],
    ['Going in: remember the number, in the same transaction.', '-x, k:h, +i, i>d'],
    ['Going out: outbox.', '+o, d>o, o>k, d,k:g'],
  ], '@Transactional @KafkaListener …   // not one transaction'),
  sc(`p poll: 500 records /h || t $needs=1000 s || m max.poll.interval: 300 s /b
      a A: thrown out /b || b B: starts from the front /v || l $lag=0`, [
    ['Two seconds per record. 500 at once.', '-a,b, ^p'],
    ['1,000 seconds. Allowed are 300.', 't=1000 s:b, t>m!'],
    ['“A is dead.” Thrown out of the group.', '+a, m>a!'],
    ['B gets the same 500. And has the same problem.', '+b, p>b'],
    ['Everything twice, nothing is ever finished.', 'l=80 000:b, b:b'],
    ['Fetch fewer.', 'p=poll: 50 records:g, t=100 s:g, a=A ✓:g, b:g, l=0:g, L0'],
  ], 'spring.kafka.consumer.max-poll-records=50'),
  sc(`z ZooKeeper /d || k KRaft /g || o old: all stop at each change /b || n new: only those who move /g || s share groups: like a queue /h`, [
    ['Kafka 4.', '-k,n,s, ^z'],
    ['ZooKeeper is gone.', 'z:d, +k'],
    ['When one joined, everybody had to stop.', '^o'],
    ['Now only the affected partitions.', 'o:d, +n, L0'],
    ['And share groups: more consumers than partitions, ack per record.', '+s, L1'],
    ['Kafka learns to be a queue.', '^s'],
  ], 'group.protocol=consumer\nKafkaShareConsumer'),
  sc(`l logic: ordinary method /g || e @EmbeddedKafka /h || c Testcontainers /g
      q JSON; error handler; DLT /v || s Thread.sleep(5000) /b || a Awaitility /g`, [
    ['The logic: without Kafka.', '-e,c,q,s,a, ^l'],
    ['The interplay needs a real broker.', '+q'],
    ['Inside the test …', '+e, q>e'],
    ['… or in a container.', '+c, q>c'],
    ['Wait for the result? Not like this.', '+s, s:b'],
    ['Ask again until it is there.', 's:d, +a, L0'],
  ], 'await().atMost(10, SECONDS).untilAsserted(() -> assertThat(repo.count()).isEqualTo(1));'),
  qa('What to remember.', [['send', 'look at the future', 'Key = order.'], ['threads', 'at most partitions', 'No own pool.'], ['error', 'pauses + DLT', 'Not ten times at once.'], ['broken JSON', 'ErrorHandlingDeserializer', 'Always.'], ['slow work', 'fewer per poll', 'Under 300 s.']], 'Poll → handle → commit. Or DLT.'),
];

const streams = [
  sc(`o orders /h || l @KafkaListener + HashMap /v || m %map;ana=320;ben=90 /v
      x restart /b || s Kafka Streams /g`, [
    ['Revenue per customer, always current.', '-x,s, o>l'],
    ['A map. Ten lines.', 'l>m, m.ana=370'],
    ['Restart: everything gone.', '+x, x>m!, m.ana=0, m.ben=0:b'],
    ['Two instances? Each has only half.', 'm:b'],
    ['State that survives and is divided: that is the hard part.', '^m'],
    ['Exactly that this library does.', '-x, l:d, +s, o>s, s>m, m.ana=370:g, m.ben=90:g'],
  ]),
  sc(`s source: orders /h || f filter /v || g group /v || r sum /g || k sink: revenue /h
      t Topology: only a plan /d || u start() /g`, [
    ['Describe a graph.', '-f,g,r,k,t,u, ^s'],
    ['Step by step.', 's>>f, f>>g'],
    ['Up to the end.', 'g>>r, r>>k'],
    ['Nothing has been read yet.', '+t, L0'],
    ['Now it flows.', '+u, L1, s>f, f>g, g>r, r>k'],
    ['It is a library in YOUR process. No cluster.', '^u'],
  ], 'Topology t = builder.build();\nnew KafkaStreams(t, config).start();'),
  sc(`a lamp 5 /h || b lamp 4 /h || c pen 9 /h || d lamp null /b
      s %KStream: events;1=–;2=–;3=– /v || t %KTable: state;lamp=–;pen=– /g`, [
    ['The same topic, read in two ways.', '-b,c,d, a>s, a>t, s.1=lamp 5, t.lamp=5'],
    ['Stream: one more event. Table: REPLACED.', '+b, b>s, b>t, s.2=lamp 4, t.lamp=4:h'],
    ['Another key.', '+c, c>s, c>t, s.3=pen 9, t.pen=9'],
    ['Stream: three facts. Table: what applies now.', '^s,t'],
    ['null: delete.', '+d, d>t!, t.lamp=–:b, L0'],
  ], 'builder.stream("stock")      builder.table("stock")'),
  sc(`s orders (key: customer) /h || f filter: > 0 /v || m mapValues /g || p map /b
      k key unchanged /g || r repartition topic: once over the network /b`, [
    ['Steps without memory.', '-p,k,r, s>f'],
    ['Only the value changes.', 'f>m'],
    ['The key stays, so the partition too.', 'm>>k'],
    ['With map one COULD change the key …', '+p, f>p'],
    ['… so everything has to go over the network once.', 'p>>r!'],
    ['mapValues wherever you can.', 'p,r:d, m:g'],
  ]),
  sc(`o order ana 50 /h || g groupByKey /v || s %store: revenue;ana=320;ben=90 /g || t topic revenue /h`, [
    ['An order.', 'o>g'],
    ['Look up the old value.', 'g>s, ^s'],
    ['Calculate, write back.', 's.ana=370:g'],
    ['And report the new one.', 's>t ana 370'],
    ['Next one.', 'o=order ben 10, o>g, g>s, s.ben=100:g, s>t ben 100'],
    ['A table that never finishes growing.', '^s, L0'],
  ], 'orders.groupByKey().reduce(Long::sum, Materialized.as("revenue"))'),
  sc(`o order ana /h || j join /v || c %customers (table);ana=Pune;ben=Goa /g || r ana · Pune /g`, [
    ['An order, and where does the customer live?', '-r, o>j'],
    ['Look it up in the table. What applies NOW.', 'j>c, c>j Pune'],
    ['Out with it.', 'j>>r'],
    ['Ana moves to Delhi.', 'c.ana=Delhi:h'],
    ['Does anything happen? No. Only the stream triggers.', 'j:d'],
    ['The next order.', 'o>j, c>j Delhi, r=ana · Delhi:g, j:v, L0'],
  ], 'orders.join(customers, (order, city) -> …)'),
  sc(`o2 orders: partition 2 (ana) /h || c2 customers: partition 2 /v || c0 customers: partition 0 (ana) /b
      t task 2 /g || n join: nothing /b`, [
    ['A task reads partition 2 of BOTH.', '-n, o2>t, c2>t'],
    ['Ana’s order lies in 2.', '^o2'],
    ['Ana’s customer record lies in 0. Another number of partitions!', '^c0'],
    ['Finds nothing. Without an error.', 't>>n!'],
    ['Same number, same key, same way of distributing.', 'c2=customers: partition 2 (ana):g, c0:d, -n, c2>t, t:g, L0'],
    ['Not possible? repartition or a GlobalKTable.', '^c2'],
  ], 'co-partitioned'),
  sc(`t1 tumbling 0–60~200 /g || t2 60–120~200 /g || t3 120–180~200 /g
      h1 hopping 0–60~200 /h || _ || _
      h2 30–90~200 /h || h3 60–120~200 /h || _
      e order at 0:45 /v`, [
    ['Sums per minute.', '-h1,h2,h3,e, ^t1'],
    ['One after another, without gaps.', '+e, e>t1'],
    ['Belongs to exactly one.', 't1:v'],
    ['Hopping: overlapping, every 30 seconds a new one.', '+h1,h2,h3'],
    ['0:45 counts in TWO.', 'e>h1, e>h2, h1,h2:v'],
    ['Session: ends when nothing comes for a while.', 'L0'],
  ], 'TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(1))'),
  sc(`a order 12:00:58 /g || b order 12:01:03 /g || c order 12:00:59 (late) /h || d order 12:00:10 (very late) /b
      s $stream time=– || w window 12:00: open /v || g grace 30 s /h`, [
    ['What counts is when it HAPPENED.', '-b,c,d, a>w, s=12:00:58'],
    ['The next minute. The clock is set by the data.', '+b, s=12:01:03'],
    ['One comes late. Grace: still counts.', '+c, c>w, w:g'],
    ['Stream time never goes back.', '^s'],
    ['Window plus 30 seconds over: closed.', 's=12:01:31, w=window 12:00: closed:d'],
    ['Too late. Thrown away, silently.', '+d, d>w!, d:b, L0'],
  ], 'TimeWindows.ofSizeAndGrace(ofMinutes(1), ofSeconds(30))'),
  sc(`w window: 0 /v || u1 1 /h || u2 2 /h || u3 3 /h || m mail “3 orders” /g || s suppress /g`, [
    ['One order: result 1.', '-u1,u2,u3,m,s, w=window: 1, w>>u1'],
    ['Another: 2. Then 3.', 'w=window: 2, w>>u2, w=window: 3, w>>u3'],
    ['Three messages. For a chart fine, for a mail not.', 'u1,u2:b'],
    ['Hold back until the window is closed.', '+s, u1,u2,u3:d, w>s'],
    ['Once: 3.', 's>>m'],
    ['Nothing comes any more? Then time stands still, and the last one never comes.', '^s, L0'],
  ], '.suppress(Suppressed.untilWindowCloses(unbounded()))'),
  sc(`t task /v || r %RocksDB on disk;ana=370 /g || c changelog topic /h
      x machine dead /b || n new machine /g || s standby /g`, [
    ['State lies beside the process, on the disk. Fast.', '-x,n,s, t>r'],
    ['Each change also goes into a topic.', 'r>c'],
    ['Machine gone.', '+x, x>r!, r:b, t:d'],
    ['A new one reads the topic from the beginning.', '-x, +n, c>n, r:g, n>r'],
    ['With 50 GB that takes a while.', '^n'],
    ['So keep a copy ready beforehand.', '+s, c>s, L0'],
  ], 'num.standby.replicas=1'),
  sc(`r read /v || s state /g || w write /h || x crash /b || t ONE Kafka transaction /g
      h HTTP call /b`, [
    ['Read, calculate, write.', '-x,t,h, r>s, s>w'],
    ['Crash before the position was noted.', '+x, x>r!'],
    ['Again: 50 euros twice in the sum.', 's:b, w:b'],
    ['One line: all three in one transaction.', '-x, +t, t~r, t~s, t~w, s,w:g, L0'],
    ['A call to the outside is not part of it.', '+h, s>h!'],
  ], 'processing.guarantee=exactly_once_v2'),
  sc(`d TopologyTestDriver /g || i input: ana 50 12:00 /v || t your topology /v || o output: ana 50 /g || k Kafka /d`, [
    ['Test without a broker.', '-o, ^d, k:d'],
    ['Put something in, with a time of your choice.', 'i>t, L0'],
    ['Look what comes out.', 't>>o, L1'],
    ['A minute later? Just write another time.', 'i=input: ana 20 12:01, i>t, o=output: ana 70:g'],
    ['In milliseconds.', '^d'],
    ['Only the distribution over partitions it does not test.', 'd:h'],
  ], 'orders.pipeInput("ana", 50L, Instant.parse("2026-12-01T12:00:00Z"));\nassertThat(revenue.readKeyValue()).isEqualTo(KeyValue.pair("ana", 50L));'),
  sc(`a Kafka there; data flow; state /g || b one record → one row /v || c from many sources; SQL; very large state /h
      s Kafka Streams /g || l @KafkaListener /v || f Flink /h`, [
    ['When this one?', '-s,l,f'],
    ['Sums, windows, joins from Kafka to Kafka.', 'a>>s, L0'],
    ['Just write into the database?', 'b>>l'],
    ['Larger than one library.', 'c>>f'],
    ['With Spring: one annotation, one bean.', '^s'],
  ], '@EnableKafkaStreams  @Bean KStream<String, Order> pipeline(StreamsBuilder builder)'),
  qa('What to remember.', [['events or state?', 'KStream · KTable', 'null deletes.'], ['only the value', 'mapValues', 'Not map.'], ['join finds nothing', 'partitions', 'Same number, same key.'], ['which minute?', 'time of the event', 'With grace.'], ['only the end', 'suppress', 'Needs new data.']], 'Stream → group → window → aggregate → to.'),
];

const choosing = [
  sc(`t team: 200 mails a day /v || k Kafka: 3 brokers /b || m monitoring /b || o on call /b || j table “job” /g`, [
    ['200 mails a day, outside the request.', '-k,m,o,j, ^t'],
    ['“We need Kafka.”', '+k, t>k'],
    ['And monitoring for it. And somebody who gets up at night.', '+m,o, k>m, k>o'],
    ['For eight mails an hour.', 't:b'],
    ['A table would have done.', '-k,m,o, +j, t>j, t:g'],
    ['Begin with the requirement, not with the product.', '^t'],
  ]),
  sc(`a 1 work or history? /h || b 2 order per key? /h || c 3 how differently long? /h || d 4 how many per second? /h || e 5 who runs it? /g`, [
    ['Five questions.', '-b,c,d,e, ^a'],
    ['Done once, or read by many, perhaps again?', '^a'],
    ['Must things of one customer stay in order?', '+b'],
    ['1 second and 90 seconds mixed?', '+c'],
    ['Ten or ten thousand?', '+d'],
    ['And the most important: who does it at night?', '+e, ^e'],
  ]),
  sc(`q queue /h || a A: 60 s job~400 /b || b B: 1 2 3 4 5 ✓ /g
      p partition: 60 s 1 2 3 4 5 /b || c consumer /v || w all wait /b`, [
    ['Six jobs, one takes a minute.', '-p,c,w, q>a, q>b'],
    ['Queue: B does the others in the meantime.', 'b:g'],
    ['It flows round the slow one.', '^b'],
    ['Partition: strictly one after another.', '+p,c, p>c'],
    ['The first one blocks the rest.', '+w, c:b'],
    ['That is the price of order.', '^p'],
  ]),
  sc(`t %job;1=NEW;2=NEW;3=NEW /g || a worker A /v || b worker B /v`, [
    ['A table as a queue. No new system.', '^t'],
    ['A takes 1 and locks the row.', 'a>t, t.1=locked by A:h, L0'],
    ['B: 1 is locked? SKIP. So 2.', 'b>t, t.2=locked by B:h'],
    ['Finished.', 't.1=DONE:g, t.2=DONE:g'],
    ['A crashes: lock gone, row free again.', 'a:b, t.3=NEW'],
    ['And: order and job in ONE transaction. No outbox needed.', '^t'],
  ], "select … where status = 'NEW' and run_at <= now() order by id limit 1 for update skip locked"),
  sc(`r $jobs per second=100 || t %table job;live=2 000;dead=0 /g || v autovacuum /h || b broker /g || w worker: anything new? × 50 /v`, [
    ['Each job: insert, change, delete.', '-b,w, ^t'],
    ['Leaves dead rows. The vacuum cleaner gets rid of them.', 't.dead=6 000, v>t, t.dead=0'],
    ['Several thousand per second:', 'r=5000:b, t.dead=9 million:b'],
    ['It cannot keep up. Everything gets slow. The shop too!', 'v:b, t:b'],
    ['And fifty workers keep asking.', '+w, w>t!'],
    ['Now a broker is worth it.', '+b, t:g, t.dead=0, r=5000:g, b:g'],
  ]),
  sc(`r RabbitMQ /h
      a work lists /g || b routing by patterns /g || c priority; delay /g || d many languages /g
      x read again /b || y order with many /b`, [
    ['When each message counts for itself.', '-a,b,c,d,x,y, ^r'],
    ['Distribute work.', '+a, r>a'],
    ['Flexible distribution.', '+b, r>b'],
    ['Important ones first, others later.', '+c,d, r>c, r>d'],
    ['Read last week again? Gone.', '+x, r>x!'],
    ['And order with several workers: difficult.', '+y, r>y!'],
  ]),
  sc(`k Kafka /h
      a many readers /g || b read again /g || c order per key /g || d 100 000 per second /g
      x priority /b || y single slow jobs /b || z small teams /b`, [
    ['When the history counts.', '-a,b,c,d,x,y,z, ^k'],
    ['Each group at its own speed.', '+a, k>a'],
    ['Start from the beginning again.', '+b, k>b'],
    ['And in order, and a lot of it.', '+c,d, k>c, k>d'],
    ['Important ones first? No.', '+x, k>x!'],
    ['A slow one holds up its partition. And it wants to be looked after.', '+y,z, k>y!, k>z!'],
  ]),
  sc(`s SNS topic /h || q1 SQS mail /g || q2 SQS billing /g || w worker /v || f FIFO: order; fewer per second /v`, [
    ['On AWS: created in seconds, no servers.', '-s,q2,f, ^q1'],
    ['The worker fetches. Up to 20 s wait, otherwise each empty question costs.', 'w>q1, q1>w, L0'],
    ['Finished: delete it yourself.', 'w>q1 delete'],
    ['To several? SNS in front.', '+s,q2, s>q1, s>q2'],
    ['In order? FIFO, with a group.', '+f'],
    ['Paid per request.', '^q1,q2'],
  ], 'waitTimeSeconds=20'),
  sc(`v video job: 4 min~480 /h
      t0 invisible 30 s~60 /g || t1 30 s~60 /b || t2 30 s~60 /b || t3 …~60 /b
      a A works /v || b B: the same /b || c C: the same /b`, [
    ['A begins. Invisible for 30 seconds.', '-t1,t2,t3,b,c, ^v'],
    ['The work takes four minutes.', '^a'],
    ['30 seconds over: visible again. B takes it.', '+t1, +b'],
    ['60: C as well.', '+t2, +c'],
    ['Eight times the same video.', '+t3'],
    ['Longer than the work, or extend as you go.', 't1,t2,t3,b,c:d, t0=invisible 6 min:g, a:g, L0'],
  ], 'changeMessageVisibility(…)'),
  sc(`j JMS: IBM MQ; Artemis /v || r Redis Streams /h || p Pulsar /h || n NATS /h || g Pub/Sub; Service Bus /v
      a is there already || b Redis is there anyway || c Kafka + queue in one || d tiny and fast || e your cloud`, [
    ['And the others?', '-a,b,c,d,e'],
    ['When it is there and people know it.', 'j>>a'],
    ['For small things. Durability is up to you.', 'r>>b'],
    ['Can do both. Fewer people know it.', 'p>>c'],
    ['For devices, for short messages.', 'n>>d'],
    ['The queue of your cloud.', 'g>>e'],
  ]),
  sc(`h |table|RabbitMQ|SQS|Kafka /d
      a read again|yes|streams only|no|yes
      b priority|yes|yes|no|no
      c order per key|difficult|difficult|FIFO|yes
      d 50 000 per s|no|possible|yes|yes
      e to look after|nothing|one system|nothing|the most`, [
    ['Do not add up points. Look what is OUT.', ''],
    ['You must read again: SQS is out.', 'a3:b, a1:g, a4:g'],
    ['Priority: Kafka and SQS are out.', 'b3:b, b4:b, b1:g, b2:g'],
    ['Order per key.', 'c4:g, c3:g, c1:h, c2:h'],
    ['Quantity.', 'd1:b, d3:g, d4:g'],
    ['And who looks after it?', 'e1:g, e3:g, e4:b'],
  ]),
  sc(`a shop: mails; PDF /v || b images: 1–90 s; AWS /v || c 40 partners; routing /v || d clicks: 50 000 per s; five readers /v
      w table /g || x SQS /g || y RabbitMQ /g || z Kafka /g`, [
    ['Four systems.', '-w,x,y,z'],
    ['One application, one database.', 'a>>w'],
    ['Differently long jobs, in the cloud.', 'b>>x'],
    ['Everybody wants something else.', 'c>>y'],
    ['A lot, many readers, read again.', 'd>>z'],
    ['Four different answers. All of them right.', '^w,x,y,z'],
  ]),
  sc(`b business code /v || i interface OrderEvents /g || k KafkaOrderEvents /h || r RabbitOrderEvents /h
      a “abstraction over everything” /b`, [
    ['Tomorrow you change your mind.', '-k,r,a, b>i, L0'],
    ['Behind it today: Kafka.', '+k, i>k'],
    ['Tomorrow another one.', '+r, k:d, i>r'],
    ['The business code does not notice.', 'b:g'],
    ['But thin! Whoever hides everything also hides order and replay.', '+a, a:b'],
  ], 'interface OrderEvents { void publish(OrderPlaced event); }'),
  qa('Which one?', [['one service; few', 'table + SKIP LOCKED', 'Nothing new.'], ['work in the cloud', 'SQS', 'Know the timeout.'], ['routing; priority', 'RabbitMQ', 'Work lists.'], ['many readers; again', 'Kafka', 'History.'], ['it is there', 'JMS', 'Keep it.']], 'The smallest that meets the decisive requirement.'),
];

export default {
  'messaging-fundamentals': lesson([Qn, 'Decoupling', 'Queue', 'Topic', 'Log', 'Acknowledge', 'Guarantees', 'Idempotent', 'Order', 'Poison', 'DLQ', 'Dual write', 'Message', R], fund),
  'jms-artemis': lesson([Qn, 'API not protocol', 'Objects', 'Message types', 'Selectors', 'Ack modes', 'Transaction', 'Redelivery', 'Topics', 'Spring JMS', 'JSON', 'Listener errors', 'Prefetch', R], jms),
  'rabbitmq-amqp': lesson([Qn, 'Model', 'Exchange types', 'Sent, but where?', 'RabbitTemplate', 'Declaring', 'Listener', 'Prefetch', 'Retry', 'DLX', 'Quorum queues', 'Order', 'Full memory', R], rabbit),
  'spring-kafka': lesson([Qn, 'KafkaTemplate', 'Listener', 'Concurrency', 'Ack mode', 'Error handler', 'Deserialisation', 'JSON types', 'Retry topics', 'Transactions', 'And the database?', 'Rebalance loop', 'Kafka 4', 'Testing', R], kafka),
  'kafka-streams-java': lesson([Qn, 'Topology', 'KStream and KTable', 'Stateless', 'Aggregation', 'Stream-table join', 'Co-partitioning', 'Windows', 'Time', 'Suppress', 'State', 'Exactly once', 'Test', 'When', R], streams),
  'choosing-broker': lesson([Qn, 'Five questions', 'Slow message', 'Database table', 'Limits', 'RabbitMQ', 'Kafka', 'SQS and SNS', 'Visibility timeout', 'Others', 'Table', 'Examples', 'Keep it changeable', R], choosing),
};
