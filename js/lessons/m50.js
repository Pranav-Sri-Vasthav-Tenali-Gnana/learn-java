import { lesson } from '../mk.js';

export default {
'messaging-fundamentals': lesson({
  min: 25,
  learn: ['Say what a message broker decouples, and what that costs', 'Tell apart queue, topic and log', 'Explain acknowledgement, redelivery and the three delivery guarantees', 'Write a consumer that survives duplicates', 'Keep order where it matters, and only there', 'Treat poison messages with limited retries and a dead-letter queue'],
  met: ['Question', 'Mechanism', 'Trap'],
  boxes: [['prod', 'Producer', 'user', 'order service'], ['brk', 'Broker', 'layers', 'stores and delivers'], ['c1', 'Consumer 1', 'server', 'mail'], ['c2', 'Consumer 2', 'server', 'mail, second instance'], ['dlq', 'DLQ', 'flag', 'what nobody can handle'], ['db', 'Database', 'db', 'result + inbox']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'QUEUE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The mail server is slow, so nobody can order',
      p: ['An order service saves the order, then calls the mail service, the billing service and the statistics by HTTP. If the mail server needs four seconds, the customer waits four seconds. If billing is being restarted, the order fails, although it could have been billed a minute later. The availability of the order is the product of the availability of everybody it calls.',
          'With a **message broker** in between, the order service only hands over “order 17 has been placed” and is finished. The others take the message when they are ready. The sender does not have to know who they are, nor whether they are running at the moment. This lesson is about the ideas that all brokers share; the next ones show JMS, RabbitMQ and Kafka in Java.'],
      c: ['key', 'A broker takes over the waiting: the sender only has to reach the broker.'], on: ['prod', 'brk'], f: [['prod', 'brk', 'good', 'order 17']],
      note: 'HTTP: 99.9 % × 99.9 % × 99.9 % = 99.7 %   ·   message: only the broker has to be up', m: ['who waits?', 'store and forward', 'chain of HTTP calls'], hub: [['sys', 'message-queues']] },
    { tag: 'CONCEPT', n: 'Decoupling', h: 'What is decoupled: time, load and knowledge',
      p: ['**Time**: the consumer may be switched off; the messages wait. **Load**: a thousand orders in one minute become a queue which is worked off at the speed that the database can bear. This is called load levelling, and it is why one often puts a queue before something slow. **Knowledge**: a new consumer is added without a change to the producer.',
          'The price is that you no longer get an answer. The customer sees “order received” and not “bill created”; data is consistent only after a delay; and a failure shows up not as an exception on the caller’s side but as a growing queue. So the most important number of every messaging system is the **age of the oldest message**. A full queue does not solve overload, it only shifts it: if more arrives permanently than is worked off, the waiting time grows without end.'],
      c: ['warn', 'A queue absorbs peaks, not a permanent overload.'], on: ['brk', 'c1'], o: { mem: { c: ['#5', '#4', '#3', '#2', '#1'], hl: [4] } }, note: '1000 in, 200 per minute out → empty after 5 minutes', m: ['what is gained?', 'time, load, knowledge', 'no answer, only later'] },
    { tag: 'THEORY', n: 'Queue', h: 'Queue: one message, one worker',
      p: ['In a **queue** (point-to-point) each message is meant for exactly one consumer. If several consumers listen to the same queue, they compete: the broker distributes the messages among them. These **competing consumers** are the simplest form of scaling. Twice as many instances, almost twice the throughput, with no configuration in the producer.',
          'A queue fits **commands**: “send this e-mail”, “create this thumbnail”. Somebody has to do it, once, and it does not matter who. After it has been done the message is gone. That is the difference to a table of events which you may read again later. In the first code tab, two consumers take from one queue, and one of them crashes.'],
      c: ['key', 'Queue = work list. Each entry is done by one worker and then deleted.'], on: ['brk', 'c1', 'c2'], f: [['brk', 'c1', 'good', '#1'], ['brk', 'c2', 'good', '#2']], o: { mem: { c: ['#4', '#3', '#2 → c2', '#1 → c1'], hl: [2, 3] } }, note: 'consumers 1 → 2: twice the throughput', m: ['for whom?', 'one of the workers', 'expecting every instance gets it'] },
    { tag: 'THEORY', n: 'Topic', h: 'Topic: every subscription gets a copy',
      p: ['In a **topic** (publish/subscribe) a message goes to all **subscriptions**. Mail, billing and statistics each have one, and each receives “order placed”. That fits **events**: something has happened, and the producer does not care who is interested.',
          'In practice the two are combined. The mail service runs with three instances; the event should reach mail **once**, not three times. So the three instances share one subscription and compete inside it. The names differ: in JMS a shared subscription, in RabbitMQ a queue per service bound to an exchange, in Kafka a consumer group, on AWS an SQS queue per service behind an SNS topic. The idea is always the same: fan out between services, compete inside a service.'],
      table: [['', 'between services', 'inside one service'], ['JMS', 'topic', 'shared subscription'], ['RabbitMQ', 'exchange', 'one queue, n consumers'], ['Kafka', 'topic', 'consumer group'], ['AWS', 'SNS topic', 'SQS queue']],
      c: ['key', 'Fan out between services, compete within a service.'], on: ['prod', 'brk', 'c1', 'c2'], note: 'order placed → mail (1 of 3 instances), billing (1 of 2), stats', m: ['who gets it?', 'each subscription', '3 instances, 3 mails'] },
    { tag: 'THEORY', n: 'Log', h: 'Log: nothing is taken away, only the position moves',
      p: ['Kafka and RabbitMQ Streams work differently inside. The broker appends each record to the end of a file and does **not** delete it on reading. Every group of consumers only remembers a number, the **offset** up to which it has read. Records disappear when they are older than the retention time, no matter who has read them.',
          'This gives three abilities a queue does not have: a new service can read the past, a group can go back and process again after a bug has been fixed, and ten groups cost hardly more than one. And it takes something away: the broker knows nothing about individual messages. “Message 5 failed, continue with 6 and come back to it later” is not provided for in a classic consumer group, since there is only one position. The second code tab shows queue, topic and log side by side.'],
      c: ['key', 'Queue: the broker tracks messages. Log: the consumer tracks a position.'], on: ['brk', 'c1', 'c2'], o: { mem: { l: 'LOG', c: ['0', '1', '2', '3 ← mail', '4', '5 ← stats'], hl: [3, 5] } }, note: 'offsets: {mail=3, stats=5}   ·   replay = set the offset back', m: ['what remains?', 'everything until retention', 'skip one, retry later'], hub: [['kafka', 'kafka-vs-queues']] },
    { tag: 'CONCEPT', n: 'Acknowledge', h: 'The acknowledgement: only then is it deleted',
      p: ['If the broker deleted a message as soon as it had been sent to the consumer, every crash would lose one. So it stays, invisible to others, until the consumer sends an **acknowledgement** (ack). If the connection breaks, or if the time allowed runs out, the message becomes visible again and goes to somebody else: a **redelivery**.',
          'Brokers notice the failure in two ways. JMS and RabbitMQ hold an open connection, and its end releases the messages at once. SQS and Kafka share groups work with a time limit: whoever takes a message has it for, say, 30 seconds. If the work takes longer, a second consumer receives it while the first one is still working. So the limit must be longer than the slowest normal case, or be extended during the work. In the first code tab B acknowledges, A crashes, and after 30 seconds #1 is back.'],
      c: ['key', 'Not acknowledged = not done. The broker delivers again.'], on: ['brk', 'c1'], bad: ['c1'], f: [['brk', 'c1', 'bad', '#1, crash'], ['brk', 'c2', 'good', '#1 again']], o: { mem: { c: ['#4', '#3', '#1 locked until 0:30'], hl: [2] } }, note: 'receive → work → ack   |   crash → visible again', m: ['when deleted?', 'after the ack', 'time limit shorter than the work'] },
    { tag: 'THEORY', n: 'Guarantees', h: 'At most once, at least once, and the wish for exactly once',
      p: ['The place of the ack decides. **Ack first, then work**: a crash in between loses the message (at most once). **Work first, then ack**: a crash in between leads to the work being done twice (at least once). There is no third place. The table in the third code tab shows it: for a crash after the work, the count is 1 and 2; for a crash before it, 0 and 1.',
          'The same applies on the producer’s side. If the confirmation of the broker gets lost on the way, the producer does not know whether the message arrived. Repeating may duplicate it, not repeating may lose it. “Exactly once” over a network is not possible as **delivery**. What is possible is exactly-once **effect**: at least once, plus a consumer that recognises duplicates. When a product advertises exactly once, ask where the border of this promise lies.'],
      table: [['Guarantee', 'Order', 'Crash between', 'Fits'], ['at most once', 'ack, work', 'lost', 'temperatures, clicks'], ['at least once', 'work, ack', 'twice', 'almost everything'], ['exactly-once effect', 'work + id in one transaction, ack', 'duplicate recognised', 'money, stock']],
      c: ['key', 'Choose at least once and make the consumer idempotent.'], on: ['c1', 'db'], note: 'exactly once = at least once + idempotent', m: ['lost or twice?', 'place of the ack', '“exactly once” in the brochure'], hub: [['kafka', 'delivery-semantics']] },
    { tag: 'SOLUTION', n: 'Idempotent', h: 'Idempotent consumer: twice delivered, once booked',
      p: ['Some work is idempotent by nature: “set the status of order 17 to PAID” can run ten times. “Add 50 euros” cannot. For this the consumer keeps an **inbox**: a table with the message ids it has processed, with a unique key. In **one** database transaction it inserts the id and makes the change. If the insert fails because of the key, the message has already been handled: acknowledge it and do nothing.',
          'Three details. The id must come from the producer and stay the same when it repeats; an id created by the broker on each send is new every time. The inbox must be in the same database as the result, else there is again a gap between the two. And checking first with a `select` is not enough, for two instances can both see “not there”; only the unique key decides. Old ids may be deleted when no more redelivery is to be expected.'],
      c: ['tip', 'insert into inbox(message_id) … and the change: one transaction.'], on: ['c1', 'db'], f: [['c1', 'db', 'good', 'id + change']], o: { mem: { l: 'INBOX', c: ['m-1 booked', 'm-1 duplicate', 'm-2 booked'], hl: [1] } }, note: 'begin; insert into inbox values (\'m-1\'); update account …; commit; ack', m: ['seen before?', 'unique key', 'id from the broker'] },
    { tag: 'PROBLEM', n: 'Order', h: 'Order is lost as soon as two are working',
      p: ['A queue hands out messages in order. But with two consumers, `created` goes to A and `paid` to B, and if A is held up by a garbage collection, `paid` is finished first. A redelivery has the same effect: `created` fails, goes back, and `paid` overtakes it. So “the queue is FIFO” does not mean “processed in order”.',
          'Global order needs one single consumer and is rarely wanted. Almost always it is about order **per key**: the events of order 17 among themselves. Brokers therefore let you split by key: partitions in Kafka, message groups in JMS and SQS FIFO, single active consumer or the consistent hash exchange in RabbitMQ. The alternative is a consumer that tolerates disorder: with a version number in the event, it ignores what is older than what it already has.'],
      c: ['warn', 'FIFO queue + two consumers = no order. Partition by key.'], on: ['brk', 'c1', 'c2'], bad: ['c1'], f: [['brk', 'c1', 'bad', 'created'], ['brk', 'c2', 'good', 'paid']], o: { mem: { l: 'BY KEY', c: ['P0: o1 created', 'o1 paid', 'o1 shipped', 'P1: o2 created'], hl: [0, 1, 2] } }, note: 'partition = hash(orderId) % n', m: ['which order?', 'per key', 'FIFO believed'] },
    { tag: 'PROBLEM', n: 'Poison', h: 'Poison message: it fails for ever',
      p: ['A message contains a broken date. The consumer throws an exception, the message goes back, is delivered again, and fails again: a hundred times a second. The log fills the disk, and in an ordered queue nothing behind it gets a turn. Such a message is called a **poison message**.',
          'So errors must be distinguished. **Temporary** ones (database away, 503) go away by waiting: repeat with growing intervals. **Permanent** ones (cannot be parsed, unknown product) never do: repeating is pointless. In both cases there must be an upper limit. The broker counts the deliveries, and after the maximum number moves the message to a **dead-letter queue** (DLQ). In the first code tab `???` gets three attempts, and `table` then gets its turn.'],
      c: ['key', 'Limited attempts, then the DLQ; permanent errors go there at once.'], on: ['brk', 'dlq'], bad: ['c1'], f: [['brk', 'dlq', 'bad', 'after 3']], o: { mem: { c: ['#4 table', '#3 ??? delivery 3'], hl: [1] } }, note: 'maxDeliveries = 3   ·   back-off 1 s, 5 s, 30 s', m: ['will it ever work?', 'temporary | permanent', 'requeue for ever'], hub: [['kafka', 'retries-dlq']] },
    { tag: 'SOLUTION', n: 'DLQ', h: 'A DLQ is a to-do list for people, not a rubbish bin',
      p: ['A message in the DLQ is an order that has not been billed. So the DLQ needs three things: an **alarm** as soon as it is not empty, enough information in the headers to understand the cause (original queue, exception, time, number of attempts), and a **way back**: a small tool that puts messages back into the original queue after the bug has been fixed.',
          'Also consider what happens to later messages of the same key. If `created` of order 17 is in the DLQ and `paid` has been processed, then sending `created` again later brings a different order. For strictly ordered processing you either have to stop at the error, or park all following messages of this key too. And the DLQ contains the same personal data as the queue: access rights and a time limit for deletion apply there as well.'],
      c: ['tip', 'Alarm on DLQ > 0, cause in the headers, a tested way back.'], on: ['dlq', 'brk'], f: [['dlq', 'brk', 'good', 'replay after the fix']], o: { mem: { l: 'DLQ', c: ['#3 ??? · DateTimeParseException · 3 attempts'], hl: [0] } }, note: 'headers: original-queue, exception, first-failed-at, attempts', m: ['who looks?', 'alarm + replay', '40 000 forgotten messages'] },
    { tag: 'CASE', n: 'Dual write', h: 'Case: saved but not sent',
      p: ['`orderRepository.save(order); broker.send(event);` Two systems, two commits. If the process dies between the two lines, the order exists and nobody bills it. In the reverse order, a bill is made for an order whose transaction was rolled back. A `@Transactional` around both does not help, since the broker does not take part in the database transaction.',
          'The usual solution is the **transactional outbox**: the event is written into a table in the same transaction as the order, and a separate process sends it from there, at least once. The lesson on sagas and outbox built it in Java. If the consumer is part of the same application, then perhaps you need no broker at all, but a job table; the last lesson of this module compares that. Distributed transactions (XA) between JMS and a database exist too, but they are slow, and Kafka and RabbitMQ do not offer them.'],
      c: ['warn', 'Database and broker have no common commit: use an outbox.'], bad: ['prod'], on: ['db', 'brk'], note: 'tx { order + outbox row }   →   relay → broker (at least once)', m: ['both or none?', 'outbox', '@Transactional around send'], hub: [['kafka', 'outbox']] },
    { tag: 'CONCEPT', n: 'Message', h: 'What belongs in a message',
      p: ['A message has **headers** (id, type, time, trace id, content type) and a **body**. A command contains what is needed to do the work. An event says what has happened, in the past tense: `OrderPlaced`. How much does it contain? With only the id, each consumer has to ask back by HTTP, and perhaps already sees a newer state. With all the data, everybody depends on your structure. A middle way: id, version and the fields that are really part of this event.',
          'The format is a contract just like an API. Consumers must ignore unknown fields, and producers may only add optional ones. Send JSON or Avro/Protobuf, never serialised Java objects: that ties both sides to the same classes and is a known security hole. Large things such as PDFs go into an object store, and only the address goes into the message (**claim check**); brokers are made for kilobytes.'],
      c: ['key', 'id, type, version, time and only the necessary data; large files by reference.'], on: ['prod', 'brk'], o: { mem: { l: 'MESSAGE', c: ['id m-1', 'type OrderPlaced', 'v 2', 'trace 9f…', '{orderId, items}'], hl: [0, 1] } }, note: 'event: OrderPlaced (past)   ·   command: SendMail (imperative)', m: ['what goes in?', 'id + type + version', 'Java serialisation'], hub: [['kafka', 'event-design']] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Almost every question about messaging in an interview comes down to three sentences: the message is deleted only after the ack; so it can come twice; so the consumer has to be idempotent. Then follow order per key, limited retries and a DLQ which somebody looks at.',
          'These ideas now get names and Java interfaces. JMS standardises the API and leaves the protocol open; AMQP standardises the protocol; Kafka has its own. When reading the next lessons, always look for the same four places: where is the ack, who counts the attempts, where is the DLQ, and what keeps the order.'],
      table: [['Topic', 'Rule'], ['queue or topic', 'commands to one, events to all subscriptions'], ['log', 'position instead of deletion; replay possible'], ['ack', 'after the work'], ['duplicates', 'inbox with unique key, same transaction'], ['order', 'per key, not globally'], ['errors', 'back-off, limit, DLQ with alarm'], ['database + broker', 'outbox']],
      c: ['key', 'At least once + idempotent + DLQ is the standard recipe.'], on: ['prod', 'brk', 'c1', 'db', 'dlq'], note: 'receive → (inbox + work) commit → ack', m: ['what remains?', '7 rules', 'exactly once by magic'] },
  ],
  code: { title: 'JAVA', name: 'MiniBroker.java', note: 'A queue in 25 lines: locked while in work, visible again after the time limit, and into the DLQ after three deliveries. The time is a number, so the output is always the same.', src: `import java.util.*;

public class MiniBroker {
    static final class Msg {
        final int id; final String body; int deliveries; long lockedUntil;        // locked = delivered, not acknowledged yet
        Msg(int id, String body) { this.id = id; this.body = body; }
        public String toString() { return "#" + id + " " + body; }
    }
    /** A queue as brokers build it: a message stays until it is acknowledged; after maxDeliveries it goes to the DLQ. */
    static class Queue {
        final List<Msg> messages = new ArrayList<>(), dead = new ArrayList<>();
        final int maxDeliveries; final long ackTimeout; int nextId = 1;
        Queue(int maxDeliveries, long ackTimeout) { this.maxDeliveries = maxDeliveries; this.ackTimeout = ackTimeout; }

        void send(String body) { messages.add(new Msg(nextId++, body)); }
        Msg receive(long now) {
            for (Iterator<Msg> it = messages.iterator(); it.hasNext(); ) {
                Msg m = it.next();
                if (m.lockedUntil > now) continue;                                // somebody else is working on it
                if (m.deliveries >= maxDeliveries) { it.remove(); dead.add(m); continue; }
                m.deliveries++;
                m.lockedUntil = now + ackTimeout;
                return m;
            }
            return null;
        }
        void ack(Msg m) { messages.remove(m); }
        void nack(Msg m) { m.lockedUntil = 0; }                                   // free again at once
    }

    public static void main(String[] args) {
        Queue q = new Queue(3, 30);
        for (String s : List.of("lamp", "chair", "???", "table")) q.send(s);

        System.out.println("-- two competing consumers");
        Msg a = q.receive(0), b = q.receive(0);
        System.out.println("A gets " + a + ", B gets " + b);
        q.ack(b);
        System.out.println("B acks, A crashes; second 10: next is " + peek(q, 10) + ", second 31: next is " + peek(q, 31));

        System.out.println("-- one consumer goes on alone");
        List<String> done = new ArrayList<>();
        long now = 31;
        for (Msg m; (m = q.receive(now)) != null; now++) {
            boolean ok = !m.body.equals("???");
            System.out.println(m + ", delivery " + m.deliveries + (ok ? " → ack" : " → error, nack"));
            if (ok) { q.ack(m); done.add(m.body); } else q.nack(m);
        }
        System.out.println("done " + done + ", queue " + q.messages + ", DLQ " + q.dead);
    }
    static String peek(Queue q, long now) {                                      // look without taking
        return q.messages.stream().filter(m -> m.lockedUntil <= now).findFirst().map(Msg::toString).orElse("-");
    }
}`, out: `-- two competing consumers
A gets #1 lamp, B gets #2 chair
B acks, A crashes; second 10: next is #3 ???, second 31: next is #1 lamp
-- one consumer goes on alone
#1 lamp, delivery 2 → ack
#3 ???, delivery 1 → error, nack
#3 ???, delivery 2 → error, nack
#3 ???, delivery 3 → error, nack
#4 table, delivery 1 → ack
done [lamp, table], queue [], DLQ [#3 ???]` },
  codes: [
    { title: 'JAVA', name: 'QueueTopicLog.java', note: 'The same four events through a queue, a topic and a log; then replay and the split by key.', src: `import java.util.*;
import java.util.stream.*;

public class QueueTopicLog {
    record Event(String key, String what) { public String toString() { return key + ":" + what; } }

    /** Queue: each message goes to ONE consumer. */
    static Map<String, List<Event>> queue(List<Event> in, String... consumers) {
        Map<String, List<Event>> got = new TreeMap<>();
        for (int i = 0; i < in.size(); i++) got.computeIfAbsent(consumers[i % consumers.length], k -> new ArrayList<>()).add(in.get(i));
        return got;
    }
    /** Topic: each SUBSCRIPTION gets every message; inside one subscription, consumers may compete again. */
    static Map<String, List<Event>> topic(List<Event> in, String... subscriptions) {
        Map<String, List<Event>> got = new TreeMap<>();
        for (String s : subscriptions) got.put(s, List.copyOf(in));
        return got;
    }
    /** Log: nothing is removed; each group only has a position (offset). */
    static class Log {
        final List<Event> records = new ArrayList<>(); final Map<String, Integer> offsets = new TreeMap<>();
        List<Event> poll(String group, int max) {
            int from = offsets.getOrDefault(group, 0), to = Math.min(records.size(), from + max);
            offsets.put(group, to);
            return records.subList(from, to);
        }
    }

    public static void main(String[] args) {
        var in = List.of(new Event("o1", "created"), new Event("o2", "created"), new Event("o1", "paid"), new Event("o1", "shipped"));
        System.out.println("queue: " + queue(in, "worker1", "worker2"));
        System.out.println("topic: " + topic(in, "mail", "stats"));

        Log log = new Log(); log.records.addAll(in);
        System.out.println("log, mail:  " + log.poll("mail", 3) + " offsets " + log.offsets);
        System.out.println("log, stats: " + log.poll("stats", 10) + " offsets " + log.offsets);
        log.offsets.put("stats", 0);                                              // replay: only the position moves
        System.out.println("replay:     " + log.poll("stats", 2) + ", records still " + log.records.size());

        // order: with two workers "paid" may overtake "created"; a partition per key keeps the order of each order
        int partitions = 2;
        Map<Integer, List<Event>> byKey = in.stream().collect(Collectors.groupingBy(e -> Math.floorMod(e.key().hashCode(), partitions), TreeMap::new, Collectors.toList()));
        System.out.println("by key:     " + byKey);
    }
}`, out: `queue: {worker1=[o1:created, o1:paid], worker2=[o2:created, o1:shipped]}
topic: {mail=[o1:created, o2:created, o1:paid, o1:shipped], stats=[o1:created, o2:created, o1:paid, o1:shipped]}
log, mail:  [o1:created, o2:created, o1:paid] offsets {mail=3}
log, stats: [o1:created, o2:created, o1:paid, o1:shipped] offsets {mail=3, stats=4}
replay:     [o1:created, o2:created], records still 4
by key:     {0=[o1:created, o1:paid, o1:shipped], 1=[o2:created]}` },
    { title: 'JAVA', name: 'IdempotentConsumer.java', note: 'Where a crash loses or doubles the work, depending on the place of the ack, and an inbox that recognises duplicates.', src: `import java.util.*;

public class IdempotentConsumer {
    record Payment(String messageId, String order, int cents) {}

    static class Account {
        int cents; final Set<String> inbox = new HashSet<>();                     // in reality: a table with a unique key, same transaction
        void naive(Payment p) { cents += p.cents(); }
        boolean once(Payment p) {
            if (!inbox.add(p.messageId())) return false;                          // seen already: acknowledge, do nothing
            cents += p.cents();
            return true;
        }
    }
    enum Crash { NONE, BEFORE_WORK, AFTER_WORK }

    /** Returns how often the work was done if the consumer crashes once at the given place. */
    static int run(boolean ackFirst, Crash crash) {
        int work = 0;
        boolean inQueue = true;
        for (int attempt = 1; attempt <= 2 && inQueue; attempt++) {
            boolean crashing = attempt == 1;
            if (ackFirst) inQueue = false;
            if (crashing && crash == Crash.BEFORE_WORK) continue;
            work++;
            if (crashing && crash == Crash.AFTER_WORK) continue;
            inQueue = false;
        }
        return work;
    }

    public static void main(String[] args) {
        System.out.println("crash at      ack first   ack last");
        for (Crash c : Crash.values()) System.out.printf("%-12s  %d x         %d x%n", c, run(true, c), run(false, c));

        var p1 = new Payment("m-1", "o1", 5000);
        var p2 = new Payment("m-2", "o1", 5000);                                  // a second, real payment of the same amount
        Account naive = new Account(), safe = new Account();
        for (Payment p : List.of(p1, p1, p2)) {                                   // m-1 is delivered twice
            naive.naive(p);
            System.out.println(p.messageId() + " " + (safe.once(p) ? "booked" : "duplicate, skipped"));
        }
        System.out.println("naive: " + naive.cents + ", with inbox: " + safe.cents);
    }
}`, out: `crash at      ack first   ack last
NONE          1 x         1 x
BEFORE_WORK   0 x         1 x
AFTER_WORK    1 x         2 x
m-1 booked
m-1 duplicate, skipped
m-2 booked
naive: 15000, with inbox: 10000` },
  ],
  quiz: [
    ['A consumer has done the work and crashes before the ack. What happens?', ['The message is lost', 'It is delivered again', 'The broker stops', 'It goes to the DLQ at once'], 1, 'So the work may be done twice, and the consumer has to cope.'],
    ['Three instances of the mail service should send one mail per event. How?', ['Three subscriptions', 'One shared subscription for all three', 'One topic per instance', 'Only with XA'], 1, 'Fan out between services, compete inside a service.'],
    ['What is needed for order per customer with several consumers?', ['A faster network', 'A DLQ', 'A split by key, so that one key always goes to the same consumer', 'More memory'], 2, 'Partitions, message groups or a single active consumer.'],
  ],
  cheat: ['Queue: one worker per message. Topic: every subscription. Log: position (offset), replay.', 'Ack **after** the work → at least once → duplicates are possible.', 'Exactly-once effect = inbox with unique key + change in one transaction.', 'Order only per key; two consumers break FIFO.', 'Temporary error: back-off. Permanent error: DLQ at once.', 'DLQ needs an alarm, the cause and a way back.', 'Database + broker: outbox, never two loose commits.', 'JSON/Avro with id, type, version; no Java serialisation, large files by reference.'],
}),

'jms-artemis': lesson({
  min: 26,
  learn: ['Say what JMS standardises and what it leaves open', 'Use JMSContext, producer, consumer and message types', 'Choose an acknowledge mode and know what a crash does', 'Use selectors, priorities and durable subscriptions', 'Set up Spring JMS with @JmsListener, JSON and transactions', 'Configure redelivery and the DLQ in ActiveMQ Artemis'],
  met: ['Question', 'JMS part', 'Trap'],
  boxes: [['app', 'Application', 'user', 'JmsTemplate'], ['ses', 'Session', 'gear', 'transaction, ack mode'], ['q', 'Queue orders', 'layers', 'address in Artemis'], ['t', 'Topic prices', 'graph', 'subscriptions'], ['lis', 'Listener', 'server', '@JmsListener, 1–4 threads'], ['dlq', 'DLQ', 'flag', 'after n attempts']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'QUEUE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A bank, IBM MQ, and code from 2009',
      p: ['Many companies had messaging long before Kafka: IBM MQ, TIBCO, WebLogic, ActiveMQ. The Java code in front of them hardly shows which one it is, because it is written against **JMS**, the Java Message Service. As JDBC does for databases, JMS defines interfaces, and each manufacturer supplies the implementation. Today it is called **Jakarta Messaging**, version 3.1, with the package `jakarta.jms` instead of `javax.jms`.',
          'You meet it in insurance, banking, logistics and anything that runs on an application server. This lesson uses **ActiveMQ Artemis**, the current open source implementation, really running inside the example program, first with the plain API and then with Spring.'],
      c: ['key', 'JMS is an API, not a protocol: portable code, not portable messages.'], on: ['app', 'q'], f: [['app', 'q', 'good', 'send']],
      note: 'javax.jms (JMS 2.0) → jakarta.jms (Messaging 3.0/3.1)', m: ['which broker?', 'interface + driver', 'javax and jakarta mixed'] },
    { tag: 'CONCEPT', n: 'API not protocol', h: 'What the standard covers, and what it does not',
      p: ['JMS standardises the Java side: how to create a connection, send, receive, acknowledge. It says **nothing** about the bytes on the line. A JMS client of IBM MQ cannot talk to Artemis, and a Python program needs another protocol altogether. AMQP does it the other way round: it standardises the bytes, and every language brings its own API.',
          'Artemis speaks several protocols: its own (Core), AMQP 1.0, MQTT, STOMP and OpenWire for clients of the older ActiveMQ “Classic”. Also not in the standard are: how often is redelivered, where the DLQ is, how clustering works, how queues are created. These things are set in the broker, and they are precisely what differs when you change the product. So “we use JMS, we can swap the broker” is true for the code and false for operation.'],
      table: [['', 'JMS', 'AMQP 0-9-1 / 1.0', 'Kafka'], ['standardises', 'Java API', 'protocol', 'its own'], ['other languages', 'no', 'yes', 'yes'], ['DLQ, redelivery', 'broker', 'broker', 'client'], ['typical', 'IBM MQ, Artemis', 'RabbitMQ, Qpid', 'Kafka']],
      c: ['warn', 'Redelivery, DLQ and clustering are not in the JMS standard.'], on: ['app', 'ses'], note: 'JMS : broker = JDBC : database', m: ['portable?', 'the API', 'the behaviour'] },
    { tag: 'CONCEPT', n: 'Objects', h: 'ConnectionFactory, JMSContext, producer, consumer',
      p: ['The **ConnectionFactory** contains the address of the broker. From it comes a **JMSContext**, which since JMS 2.0 unites a connection and a session. The context creates `JMSProducer`, `JMSConsumer`, queues and topics. Before 2.0 there were separate objects `Connection`, `Session`, `MessageProducer` and checked exceptions; you still find that in older code.',
          'Two rules. A session (and so a context) is **not thread-safe**: one per thread, further ones over the same connection with `ctx.createContext(mode)`. And connections are expensive, so they are kept open; in an application server the container pools them, in Spring the `CachingConnectionFactory` does it. In the first code tab `createContext(SESSION_TRANSACTED)` opens a second session on the existing connection.'],
      c: ['key', 'Connection: shared and expensive. Session/JMSContext: one per thread.'], on: ['app', 'ses', 'q'], note: 'try (JMSContext ctx = cf.createContext()) { ctx.createProducer().send(queue, "lamp"); }', m: ['what per thread?', 'JMSContext', 'one session for all'] },
    { tag: 'CONCEPT', n: 'Message types', h: 'Message: header, properties, body',
      p: ['The **header** has fixed fields: `JMSMessageID`, `JMSCorrelationID`, `JMSReplyTo`, `JMSPriority`, `JMSExpiration`, `JMSRedelivered`. **Properties** are your own key-value pairs of simple types, plus some with the prefix `JMSX`, such as `JMSXDeliveryCount` (required since 2.0) and `JMSXGroupID`. The **body** has five types: Text, Bytes, Map, Stream and Object.',
          'Use `TextMessage` with JSON or XML, or `BytesMessage`. **Avoid `ObjectMessage`**: it contains Java serialisation, needs the same classes on both sides, and allows an attacker who can write to the queue to run code during deserialisation. Artemis therefore demands an allow list for it. Whatever you want to filter or route by belongs in properties, since the broker does not look into the body.'],
      c: ['warn', 'ObjectMessage = Java serialisation: do not use it for new things.'], on: ['app', 'q'], o: { mem: { l: 'MESSAGE', c: ['JMSPriority 9', 'region = EU', 'JMSXDeliveryCount 1', 'body: “table, urgent”'], hl: [1] } }, note: 'producer.setProperty("region", "EU").setPriority(9).send(orders, "table, urgent")', m: ['where does it go?', 'properties | body', 'ObjectMessage'] },
    { tag: 'SOLUTION', n: 'Selectors', h: 'Selectors and priorities: choosing in the broker',
      p: ['A consumer can give a **selector**, a condition in the style of SQL: `region = \'EU\' AND amount > 100`. The broker then only gives it matching messages. If a property is missing, the comparison is neither true nor false but unknown, and the message does not match. In the first code tab the EU consumer receives the urgent one first (priority 9 before the default 4) and then `lamp`; `chair` waits for another consumer.',
          'That is convenient, with a danger: messages for which **no** consumer has a matching selector stay for ever, and nobody notices. On long queues the broker also has to search. If there are fixed groups, separate queues are better. Priorities too are only a preference of the broker; messages that have already been fetched ahead by a consumer are not overtaken any more.'],
      c: ['warn', 'A message without a matching selector stays in the queue for ever.'], on: ['q', 'lis'], o: { mem: { c: ['chair US', 'lamp EU', 'table EU prio 9'], hl: [1, 2] } }, note: 'ctx.createConsumer(orders, "region = \'EU\'")', m: ['which ones?', 'property + selector', 'filter by body'] },
    { tag: 'THEORY', n: 'Ack modes', h: 'Four modes: what a crash means in each',
      p: ['`AUTO_ACKNOWLEDGE`: with `receive()` the message counts as acknowledged as soon as the call returns, that is **before** your work; a crash afterwards loses it. With a `MessageListener` the ack comes after `onMessage` has returned normally. `CLIENT_ACKNOWLEDGE`: you call `acknowledge()`, and this acknowledges **all** messages received so far in this session. `DUPS_OK_ACKNOWLEDGE`: the client acknowledges lazily in blocks.',
          '`SESSION_TRANSACTED`: all receiving and sending since the last commit is one unit; `commit()` confirms everything, `rollback()` puts the received messages back and discards the sent ones. The third code tab simulates a crash at the fifth message: with ack before the work it is lost, with a transaction nothing is lost, and with lazy acks everything since the last ack comes again.'],
      table: [['Mode', 'ack', 'crash while working'], ['AUTO + receive()', 'on return', 'lost'], ['AUTO + listener', 'after onMessage', 'comes again'], ['CLIENT', 'acknowledge(), all so far', 'all since the last ack'], ['TRANSACTED', 'commit()', 'comes again, sends discarded']],
      c: ['key', 'For important things: transacted session or listener, never AUTO with receive().'], on: ['ses'], note: 'ack before work [1,2,3,4]   ·   transacted [1,2,3,4,5]', m: ['when acked?', 'the mode decides', 'AUTO + receive()'] },
    { tag: 'SOLUTION', n: 'Transaction', h: 'Transacted session: receive and send together',
      p: ['In a transacted session a sent message becomes visible only at `commit()`. In the first code tab the queue browser counts 0 before and 1 after it. If the consumer takes a message, sends an answer and then fails, `rollback()` undoes both: the message goes back, and the answer was never sent. So “read from A, write to B” is atomic as long as both are in the **same** broker.',
          'A database is not included. For this there is **XA** with a transaction manager (JTA) and two-phase commit, in application servers often switched on without anybody knowing. It is correct but slow, and a crash between the phases leaves blocked rows (“in doubt”). The usual replacement: commit the database first, then the session. If the second one fails, the message comes again, and an inbox recognises it.'],
      c: ['tip', 'Database first, then JMS commit, plus an idempotent consumer: as good as XA in almost all cases.'], on: ['ses', 'q'], o: { mem: { c: ['before commit: 0', 'after commit: 1'], hl: [1] } }, note: 'receive(A) + send(B) + commit() = one unit', m: ['atomic with what?', 'the same broker', 'database included?'] },
    { tag: 'SOLUTION', n: 'Redelivery', h: 'Redelivery and DLQ are settings of the broker',
      p: ['Artemis counts the deliveries and passes the number on in `JMSXDeliveryCount`. In its **address settings** you state per address (with wildcards): `max-delivery-attempts` (default 10), `redelivery-delay` (default 0, so immediately), a multiplier for the delay, and the `dead-letter-address`. With the default delay of 0, ten attempts are over within milliseconds, which does not help against a database that is being restarted.',
          'A trap we fell into while writing the example: the dead-letter **address** had been set, but no **queue** existed for it. Then Artemis has nowhere to put the message and drops it. So either create the queue, or set `auto-create-dead-letter-resources`. Test it once with a message that always fails. In the example, `poison` is delivered three times and is then in the DLQ.'],
      c: ['warn', 'dead-letter-address without a queue = the message disappears.'], on: ['q', 'dlq'], f: [['q', 'dlq', 'bad', 'after 3']], o: { mem: { c: ['delivery 1', 'delivery 2', 'delivery 3', '→ DLQ'], hl: [3] } }, note: 'max-delivery-attempts 3 · redelivery-delay 5000 · redelivery-delay-multiplier 2', m: ['how often?', 'address settings', 'delay 0'] },
    { tag: 'CONCEPT', n: 'Topics', h: 'Topic subscriptions: durable and shared',
      p: ['A normal consumer on a topic only sees what is sent **while it is connected**. After a restart, everything in between is missing. A **durable** subscription has a name; the broker keeps messages for it, even if nobody is there. In the first code tab, `lamp 45` is sent while both consumers are closed: the normal one gets nothing afterwards, `stats` receives it.',
          'Before JMS 2.0 only one consumer at a time could use a durable subscription, so a service with three instances was a problem. `createSharedDurableConsumer(topic, "stats")` solves it: all instances with the same name share it. The reverse side of durable: if a service is shut down for good, its subscription goes on collecting until the disk is full. Delete it with `unsubscribe("stats")`.'],
      table: [['Subscription', 'keeps while offline', 'several instances compete'], ['`createConsumer`', 'no', 'no, each gets it'], ['`createSharedConsumer`', 'no', 'yes'], ['`createDurableConsumer`', 'yes', 'no, one only'], ['`createSharedDurableConsumer`', 'yes', 'yes']],
      c: ['key', 'A service with several instances: shared + durable.'], on: ['t', 'lis'], o: { mem: { l: 'SUBSCRIPTIONS', c: ['normal: —', 'stats: lamp 45'], hl: [1] } }, note: 'ctx.createSharedDurableConsumer(prices, "stats")', m: ['offline?', 'durable', 'forgotten subscription'] },
    { tag: 'SOLUTION', n: 'Spring JMS', h: 'Spring JMS: JmsTemplate, JmsClient, @JmsListener',
      p: ['`JmsTemplate` opens a session, sends, closes, and turns `JMSException` into unchecked exceptions. `convertAndSend("orders", order)` uses a `MessageConverter`. Since Spring 7 there is also the fluent `JmsClient`: `client.destination("orders").withPriority(9).send(order)`. Note that the template closes the session after each operation: without a pooling or caching connection factory each send opens a new connection.',
          '`@JmsListener(destination = "orders")` starts a container that fetches messages and calls your method. The return value goes to `@SendTo` or, if the sender has set `JMSReplyTo`, there. In Boot, `spring-boot-starter-artemis` brings all this, and `spring.jms.listener.max-concurrency` and `min-concurrency` set the number of consumers. For topics, set `spring.jms.pub-sub-domain=true` or a second container factory.'],
      v: 'JmsClient: Spring 7', c: ['tip', 'Wrap the ConnectionFactory in CachingConnectionFactory or a pool.'], on: ['app', 'q', 'lis'], f: [['app', 'q', 'good', 'Order as JSON'], ['q', 'lis', 'good', 'handle(order)']], note: '@JmsListener(destination = "orders") @SendTo("receipts") Receipt handle(@Payload Order o)', m: ['how in Spring?', 'template + listener', 'new connection per send'] },
    { tag: 'SOLUTION', n: 'JSON', h: 'JSON with logical type names',
      p: ['`JacksonJsonMessageConverter` (Jackson 3; the older one is `MappingJackson2MessageConverter`) writes objects as text and puts the type in a property, whose name you choose with `setTypeIdPropertyName("_type")`. By default the value is the full **Java class name**. Then the receiver needs a class with exactly this name, and a renaming breaks messages that are still in the queue.',
          '`setTypeIdMappings(Map.of("order", Order.class))` replaces it with a logical name. Each side can map it to its own class. That also closes a security gap, for nobody outside can decide which class is loaded. If you receive messages from systems that do not send a type, the converter fails; then take the text with `@Payload String` and read it yourself, or write a converter with a fixed type.'],
      c: ['key', 'Type property with a logical name, not a class name.'], on: ['app', 'lis'], o: { mem: { l: 'MESSAGE', c: ['_type = order', '{"id":"o1","item":"lamp","quantity":2}'], hl: [0] } }, note: 'converter.setTypeIdMappings(Map.of("order", Order.class))', m: ['which class?', '_type = order', 'com.shop.old.Order'] },
    { tag: 'PROBLEM', n: 'Listener errors', h: 'What happens if the listener throws?',
      p: ['It depends on the session. With `setSessionTransacted(true)` an exception causes a rollback, the message returns, and the broker counts. The second code tab shows it: `o2` with quantity 0 is delivered three times, and lies in the DLQ afterwards. Your method therefore should **not** swallow exceptions: `catch (Exception e) { log.error(…); }` tells the container that all is well, and the message is deleted.',
          'The error handler of the container is only informed; it decides nothing. Without one, Spring logs a warning with the stack trace, for each attempt. In Boot the listener container is transacted by default, unless a JTA manager is there. For permanent errors, three attempts are pointless; then catch precisely this exception and send the message on to an error queue yourself, in the same session, so that both happen or neither.'],
      c: ['warn', 'An exception that is caught and logged is an acknowledged message.'], bad: ['lis'], on: ['ses', 'dlq'], f: [['lis', 'q', 'bad', 'rollback']], o: { mem: { c: ['o2 · 1', 'o2 · 2', 'o2 · 3', '→ DLQ'], hl: [3] } }, note: 'factory.setSessionTransacted(true)', m: ['exception?', 'rollback, again, DLQ', 'catch + log'] },
    { tag: 'CASE', n: 'Prefetch', h: 'Case: two instances, and only one is working',
      p: ['A job takes 30 seconds. A hundred jobs are in the queue, two instances are running, and one of them is idle. The cause: the client fetches messages **in advance** into a local buffer, so that it does not have to ask over the network each time. In Artemis the size of this window is given in bytes, `consumerWindowSize`, 1 MiB by default. A hundred small messages fit into it, and the first consumer has got them all.',
          'With `consumerWindowSize=0` in the URL, each consumer only fetches one when it is ready. That costs a round trip per message, which does not matter for jobs of 30 seconds, but would be disastrous at 10 000 short messages per second. RabbitMQ has the same thing as `prefetch`, Kafka as `max.poll.records`. So the rule is: slow work, small buffer; fast work, large buffer.'],
      c: ['tip', 'Slow jobs: tcp://broker:61616?consumerWindowSize=0'], on: ['q', 'lis'], bad: ['lis'], o: { mem: { l: 'BUFFERS', c: ['instance 1: 100', 'instance 2: 0'], hl: [0] } }, note: 'consumerWindowSize: 1 MiB (default) | 0 = one at a time', m: ['why idle?', 'buffer in the client', 'default for slow jobs'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Nobody chooses JMS because it is modern. It is chosen because it is there, because an application server brings it, or because transactions between queues are important. The knowledge is worth a lot in such projects, since the errors are always the same: `AUTO` with `receive()`, swallowed exceptions, delay 0, a DLQ that does not exist.',
          'If you start something new with several languages involved, AMQP is the better fit, since it standardises the protocol. The next lesson shows this with RabbitMQ, whose routing by exchanges can do much more than queue and topic.'],
      table: [['Topic', 'Rule'], ['package', '`jakarta.jms`; `javax` only in old code'], ['session', 'one per thread, connection shared'], ['ack', 'transacted; exception → rollback'], ['body', 'JSON text, logical type name'], ['topic', 'shared durable subscription per service'], ['redelivery', 'delay > 0, limit, DLQ really exists'], ['slow jobs', 'consumerWindowSize=0']],
      c: ['key', 'API standardised, behaviour configured in the broker: test the error path.'], on: ['app', 'ses', 'q', 'lis', 'dlq'], note: 'receive → work → commit   |   exception → rollback → … → DLQ', m: ['what remains?', '7 rules', 'untested DLQ'] },
  ],
  code: { title: 'JAVA', name: 'PlainJms.java', lib: 'Spring JMS 7.1 (Artemis 2.58)', vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'], note: 'Plain Jakarta Messaging against a real Artemis broker in the same JVM: selector and priority, commit and rollback, three attempts then DLQ, normal and durable subscription. The two JVM flags (--sun-misc-unsafe-memory-access=allow, --enable-native-access=ALL-UNNAMED) only silence warnings of Netty.', src: `import jakarta.jms.*;
import java.util.Collections;
import org.apache.activemq.artemis.core.config.impl.ConfigurationImpl;
import org.apache.activemq.artemis.core.server.embedded.EmbeddedActiveMQ;
import org.apache.activemq.artemis.core.settings.impl.AddressSettings;
import org.apache.activemq.artemis.api.core.QueueConfiguration;
import org.apache.activemq.artemis.api.core.RoutingType;
import org.apache.activemq.artemis.api.core.SimpleString;
import org.apache.activemq.artemis.jms.client.ActiveMQConnectionFactory;

public class PlainJms {
    static EmbeddedActiveMQ startBroker() throws Exception {
        var config = new ConfigurationImpl().setPersistenceEnabled(false).setSecurityEnabled(false).setJournalDirectory("target/artemis")
                .addAcceptorConfiguration("vm", "vm://0");
        config.addAddressSetting("#", new AddressSettings().setMaxDeliveryAttempts(3).setRedeliveryDelay(0)
                .setDeadLetterAddress(SimpleString.of("DLQ")).setAutoCreateDeadLetterResources(false));
        config.addQueueConfiguration(QueueConfiguration.of("DLQ").setRoutingType(RoutingType.ANYCAST));   // without it, dead messages vanish
        var broker = new EmbeddedActiveMQ().setConfiguration(config);
        broker.start();
        return broker;
    }
    static String next(JMSConsumer c) throws JMSException {
        Message m = c.receive(300);
        return m == null ? "-" : m.getBody(String.class) + " (delivery " + m.getIntProperty("JMSXDeliveryCount") + ")";
    }

    public static void main(String[] args) throws Exception {
        startBroker();
        try (var cf = new ActiveMQConnectionFactory("vm://0"); JMSContext ctx = cf.createContext(JMSContext.AUTO_ACKNOWLEDGE)) {
            Queue orders = ctx.createQueue("orders");

            System.out.println("-- selector and priority");
            JMSProducer producer = ctx.createProducer();
            producer.setProperty("region", "EU").send(orders, "lamp");
            producer.setProperty("region", "US").send(orders, "chair");
            producer.setProperty("region", "EU").setPriority(9).send(orders, "table, urgent");
            try (var eu = ctx.createConsumer(orders, "region = 'EU'")) {
                System.out.println("EU: " + next(eu) + ", " + next(eu) + ", " + next(eu));
            }
            try (var all = ctx.createConsumer(orders)) { System.out.println("rest: " + next(all)); }

            System.out.println("-- transacted session: rollback, 3 attempts, then DLQ");
            try (JMSContext tx = ctx.createContext(JMSContext.SESSION_TRANSACTED)) {
                tx.createProducer().send(orders, "poison");
                System.out.println("before commit: " + browse(ctx, orders));
                tx.commit();
                System.out.println("after commit:  " + browse(ctx, orders));
                try (var c = tx.createConsumer(orders)) {
                    for (int i = 0; i < 4; i++) { System.out.println("got " + next(c)); tx.rollback(); }
                }
            }
            try (var dlq = ctx.createConsumer(ctx.createQueue("DLQ"))) { System.out.println("DLQ: " + next(dlq)); }

            System.out.println("-- topic: normal and durable subscription");
            Topic prices = ctx.createTopic("prices");
            JMSConsumer normal = ctx.createConsumer(prices), durable = ctx.createSharedDurableConsumer(prices, "stats");
            ctx.createProducer().send(prices, "lamp 50");
            System.out.println("normal: " + next(normal) + ", durable: " + next(durable));
            normal.close(); durable.close();                                       // both are offline now
            ctx.createProducer().send(prices, "lamp 45");
            normal = ctx.createConsumer(prices); durable = ctx.createSharedDurableConsumer(prices, "stats");
            System.out.println("normal: " + next(normal) + ", durable: " + next(durable));
        }
        System.exit(0);
    }
    static int browse(JMSContext ctx, Queue q) throws JMSException {
        try (var b = ctx.createBrowser(q)) { return Collections.list(b.getEnumeration()).size(); }
    }
}`, out: `-- selector and priority
EU: table, urgent (delivery 1), lamp (delivery 1), -
rest: chair (delivery 1)
-- transacted session: rollback, 3 attempts, then DLQ
before commit: 0
after commit:  1
got poison (delivery 1)
got poison (delivery 2)
got poison (delivery 3)
got -
DLQ: poison (delivery 1)
-- topic: normal and durable subscription
normal: lamp 50 (delivery 1), durable: lamp 50 (delivery 1)
normal: -, durable: lamp 45 (delivery 1)` },
  codes: [
    { title: 'JAVA', name: 'SpringJms.java', lib: 'Spring JMS 7.1 + Spring Boot 4.2 (Jackson 3, Artemis)', vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'], note: 'Spring JMS with @JmsListener, a reply by @SendTo, JSON with logical type names, and an order that fails three times. The JVM flags only silence warnings.', src: `package shop;

import jakarta.jms.ConnectionFactory;
import java.util.*;
import java.util.concurrent.*;
import org.apache.activemq.artemis.api.core.*;
import org.apache.activemq.artemis.core.config.impl.ConfigurationImpl;
import org.apache.activemq.artemis.core.server.embedded.EmbeddedActiveMQ;
import org.apache.activemq.artemis.core.settings.impl.AddressSettings;
import org.apache.activemq.artemis.jms.client.ActiveMQConnectionFactory;
import org.springframework.context.annotation.*;
import org.springframework.jms.annotation.*;
import org.springframework.jms.config.DefaultJmsListenerContainerFactory;
import org.springframework.jms.connection.CachingConnectionFactory;
import org.springframework.jms.core.JmsTemplate;
import org.springframework.jms.support.converter.*;
import org.springframework.messaging.handler.annotation.*;

public class SpringJms {
    record Order(String id, String item, int quantity) {}
    record Receipt(String id, String text) {}

    @Configuration @EnableJms
    static class Config {
        @Bean ConnectionFactory connectionFactory() { return new CachingConnectionFactory(new ActiveMQConnectionFactory("vm://0")); }
        @Bean MessageConverter converter() {
            var c = new JacksonJsonMessageConverter();
            c.setTargetType(MessageType.TEXT);
            c.setTypeIdPropertyName("_type");                                     // a logical name instead of a Java class name
            c.setTypeIdMappings(Map.of("order", Order.class, "receipt", Receipt.class));
            return c;
        }
        @Bean JmsTemplate jmsTemplate(ConnectionFactory cf, MessageConverter converter) {
            var t = new JmsTemplate(cf); t.setMessageConverter(converter); t.setReceiveTimeout(5000);
            return t;
        }
        @Bean DefaultJmsListenerContainerFactory jmsListenerContainerFactory(ConnectionFactory cf, MessageConverter converter) {
            var f = new DefaultJmsListenerContainerFactory();
            f.setConnectionFactory(cf); f.setMessageConverter(converter);
            f.setSessionTransacted(true);                                         // an exception puts the message back
            f.setConcurrency("1-4");
            f.setErrorHandler(e -> log.add("error handler: " + e.getCause().getMessage()));
            return f;
        }
        @Bean Orders orders() { return new Orders(); }
    }

    static final Queue<String> log = new ConcurrentLinkedQueue<>();

    static class Orders {
        @JmsListener(destination = "orders") @SendTo("receipts")
        Receipt handle(@Payload Order order, @Header("JMSXDeliveryCount") int delivery) {
            log.add("delivery " + delivery + " of " + order.id());
            if (order.quantity() < 1) throw new IllegalArgumentException("quantity " + order.quantity());
            return new Receipt(order.id(), order.quantity() + " x " + order.item());
        }
    }

    public static void main(String[] args) throws Exception {
        var config = new ConfigurationImpl().setPersistenceEnabled(false).setSecurityEnabled(false).addAcceptorConfiguration("vm", "vm://0");
        config.addAddressSetting("#", new AddressSettings().setMaxDeliveryAttempts(3).setDeadLetterAddress(SimpleString.of("DLQ")));
        config.addQueueConfiguration(QueueConfiguration.of("DLQ").setRoutingType(RoutingType.ANYCAST));
        new EmbeddedActiveMQ().setConfiguration(config).start();

        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            JmsTemplate jms = ctx.getBean(JmsTemplate.class);
            jms.convertAndSend("orders", new Order("o1", "lamp", 2));
            System.out.println("reply: " + jms.receiveAndConvert("receipts"));

            jms.convertAndSend("orders", new Order("o2", "chair", 0));
            System.out.println("DLQ:   " + jms.receiveAndConvert("DLQ"));
            log.forEach(System.out::println);
        }
        System.exit(0);
    }
}`, out: `reply: Receipt[id=o1, text=2 x lamp]
DLQ:   Order[id=o2, item=chair, quantity=0]
delivery 1 of o1
delivery 1 of o2
error handler: quantity 0
delivery 2 of o2
error handler: quantity 0
delivery 3 of o2
error handler: quantity 0` },
    { title: 'JAVA', name: 'AckModes.java', note: 'Plain Java for the browser: what a crash at message 5 does, depending on when acknowledgement takes place, and a tiny selector.', src: `import java.util.*;
import java.util.function.*;

public class AckModes {
    /** What a crash does, per acknowledge mode: 5 messages, the consumer dies while it handles number 5. */
    static class Session {
        final Deque<Integer> queue = new ArrayDeque<>(List.of(1, 2, 3, 4, 5)); final List<Integer> open = new ArrayList<>();
        Integer receive() { Integer m = queue.poll(); if (m != null) open.add(m); return m; }
        void ackAll() { open.clear(); }                                            // JMS acknowledges per session, not per message
        void crash() { for (int i = open.size() - 1; i >= 0; i--) queue.addFirst(open.get(i)); open.clear(); }
    }
    static String run(boolean ackBeforeWork, int ackEvery) {
        Session s = new Session();
        List<Integer> handled = new ArrayList<>();
        int sinceAck = 0;
        boolean crashed = false;
        for (Integer m; (m = s.receive()) != null; ) {
            if (ackBeforeWork) s.ackAll();
            if (m == 5 && !crashed) { crashed = true; sinceAck = 0; s.crash(); continue; }
            handled.add(m);
            if (!ackBeforeWork && ++sinceAck == ackEvery) { s.ackAll(); sinceAck = 0; }
        }
        return handled.toString();
    }

    /** A tiny piece of the selector language: name = 'value' [AND ...]. */
    static Predicate<Map<String, String>> selector(String text) {
        Predicate<Map<String, String>> p = m -> true;
        for (String part : text.split(" AND ")) {
            String[] kv = part.split(" = ");
            p = p.and(m -> kv[1].replace("'", "").equals(m.get(kv[0])));          // a missing property never matches
        }
        return p;
    }

    public static void main(String[] args) {
        System.out.println("ack before the work (receive() with AUTO): " + run(true, 1));
        System.out.println("ack after each one  (transaction, listener): " + run(false, 1));
        System.out.println("ack every 3         (CLIENT_ACKNOWLEDGE):    " + run(false, 3));
        System.out.println("ack every 5         (DUPS_OK, lazy):         " + run(false, 5));

        var eu = selector("region = 'EU' AND type = 'order'");
        System.out.println(eu.test(Map.of("region", "EU", "type", "order")) + " " + eu.test(Map.of("region", "EU")));
    }
}`, out: `ack before the work (receive() with AUTO): [1, 2, 3, 4]
ack after each one  (transaction, listener): [1, 2, 3, 4, 5]
ack every 3         (CLIENT_ACKNOWLEDGE):    [1, 2, 3, 4, 4, 5]
ack every 5         (DUPS_OK, lazy):         [1, 2, 3, 4, 1, 2, 3, 4, 5]
true false` },
    { title: 'YAML', name: 'application.yml', note: 'The same with Spring Boot (spring-boot-starter-artemis).', src: `spring:
  artemis:
    mode: native
    broker-url: tcp://artemis:61616?consumerWindowSize=0     # slow jobs: do not fetch ahead
    user: shop
    password: \${ARTEMIS_PASSWORD}
  jms:
    pub-sub-domain: false                  # true: destinations are topics
    template:
      receive-timeout: 5s                  # without it receive() waits for ever
    listener:
      min-concurrency: 1
      max-concurrency: 4` },
  ],
  quiz: [
    ['What does JMS standardise?', ['The bytes on the network', 'The Java API', 'The DLQ', 'The cluster'], 1, 'So a client of one broker cannot talk to another one.'],
    ['`AUTO_ACKNOWLEDGE` and `receive()`: the program crashes while working. What about the message?', ['It is lost', 'It comes again', 'It is in the DLQ', 'It is locked'], 0, 'It was acknowledged as soon as receive() returned.'],
    ['The listener catches all exceptions and logs them. What does the broker do with the message?', ['Delivers it again', 'Moves it to the DLQ', 'Deletes it as handled', 'Waits for a timeout'], 2, 'For the container a normal return means success.'],
  ],
  cheat: ['Jakarta Messaging 3.1 = API (`jakarta.jms`), the protocol depends on the broker.', '`JMSContext` = connection + session; one per thread.', 'AUTO + `receive()` can lose messages; transacted session or listener does not.', 'Selector works on properties only: `region = \'EU\'`.', 'Service with several instances on a topic: `createSharedDurableConsumer`.', 'Artemis: max-delivery-attempts 10, redelivery-delay 0 by default; the DLQ must exist.', 'Spring: `JmsTemplate`/`JmsClient`, `@JmsListener`, `setSessionTransacted(true)`.', 'JSON with `setTypeIdMappings`; never `ObjectMessage`.', 'Slow jobs: `consumerWindowSize=0`.'],
}),

'rabbitmq-amqp': lesson({
  min: 27,
  learn: ['Explain exchange, binding, routing key and queue', 'Predict where a message goes with direct, topic, fanout and headers', 'Send so that nothing is lost: confirms, returns, persistence', 'Set prefetch and concurrency for fast and slow work', 'Choose between classic queue, quorum queue and stream', 'Build retries with delay and a DLQ, with Spring AMQP and in the broker'],
  met: ['Question', 'RabbitMQ part', 'Trap'],
  boxes: [['prod', 'Producer', 'user', 'RabbitTemplate'], ['ex', 'Exchange shop', 'route', 'type topic'], ['q1', 'billing.orders', 'layers', 'order.*.eu'], ['q2', 'audit', 'layers', '#'], ['lis', 'Listener', 'server', '@RabbitListener'], ['dlq', 'DLQ', 'flag', 'billing.orders.dlq']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MESSAGE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'EU orders to billing, everything to the audit, and nobody changes the producer',
      p: ['The shop reports orders from all regions. Billing for Europe wants only European ones, the audit wants everything, and next month a service for paid orders will be added. If the producer has to know all of these receivers, it has to be changed each time.',
          'In **RabbitMQ** the producer does not send to a queue. It sends to an **exchange**, together with a **routing key** such as `order.created.eu`. Which queues receive a copy is decided by **bindings** that the receivers set up. This separation of sending and distributing is the strength of RabbitMQ. This lesson uses it from Java with Spring AMQP, against a broker that speaks the same protocol.'],
      c: ['key', 'Producers know exchanges, consumers know queues, bindings connect them.'], on: ['prod', 'ex', 'q1', 'q2'], f: [['prod', 'ex', 'good', 'order.created.eu'], ['ex', 'q1', 'good', ''], ['ex', 'q2', 'good', '']],
      note: 'publish(exchange, routingKey, body)', m: ['who gets it?', 'bindings', 'receivers in the producer'] },
    { tag: 'CONCEPT', n: 'Model', h: 'AMQP 0-9-1: connection, channel, exchange, queue',
      p: ['An application opens **one** TCP connection and in it several **channels**, light virtual connections. A channel must not be used by several threads for publishing; Spring gives each operation its own from a cache. A **virtual host** separates applications on the same broker. If two services declare the same queue with **different** properties, the second one gets `406 PRECONDITION_FAILED`, and the channel is closed.',
          'The queue belongs to the receiver: a queue per service, named after it, e.g. `billing.orders`. All instances of the service share it and compete. There is also the default exchange, with an empty name: every queue is automatically bound to it by its own name. That is why `convertAndSend("audit", body)` appears to send directly to a queue. RabbitMQ 4 also speaks AMQP 1.0 natively, a different protocol in spite of the name.'],
      c: ['key', 'One queue per consuming service, not per message type and not per instance.'], on: ['ex', 'q1', 'lis'], note: 'connection 1 : n channels   ·   default exchange "" → queue with the same name', m: ['what per thread?', 'channel', 'queue re-declared differently'] },
    { tag: 'THEORY', n: 'Exchange types', h: 'Four types of exchange',
      p: ['**direct**: the routing key must be equal to the key of the binding. **fanout**: the key is ignored, every bound queue gets a copy. **topic**: the key consists of words separated by dots; in the binding `*` stands for exactly **one** word and `#` for **zero or more**. **headers**: compares headers instead of the key, `x-match` = `all` or `any`; seldom needed.',
          'The third code tab contains the topic rule in ten lines. `order.*.eu` matches `order.created.eu` but not `order.created` and not `order.a.b.eu`. `order.#` also matches `order` alone. And if a queue is bound twice and both bindings match, it still gets only **one** copy; for `audit` this happens with `#` and `order.#`. So plan the words from general to special: `order.created.eu`, not `eu-order-created`.'],
      table: [['Binding', 'order.created.eu', 'order.created', 'order'], ['`order.*.eu`', 'yes', 'no', 'no'], ['`order.#`', 'yes', 'yes', 'yes'], ['`order.*`', 'no', 'yes', 'no'], ['`#`', 'yes', 'yes', 'yes']],
      c: ['key', '* = one word, # = zero or more words.'], on: ['ex', 'q1', 'q2'], o: { mem: { l: 'KEY', c: ['order', 'created', 'eu'], hl: [2] } }, note: 'topic order.created.eu → [audit, billing]', m: ['which queues?', 'pattern on words', '* taken for “anything”'] },
    { tag: 'PROBLEM', n: 'Sent, but where?', h: 'No queue matches: the message is gone',
      p: ['If no binding matches, the exchange throws the message away, without an error. That happens because of a typing mistake in the key, or because the producer starts before the consumer has declared its queue. `convertAndSend` returns normally all the same.',
          'Three mechanisms make sending safe. **Publisher confirms**: the broker confirms each message asynchronously, for a quorum queue once a majority has it. **Returns**: with `mandatory`, the broker sends an unroutable message back, and then confirms it nevertheless, for it was processed correctly! So the confirm alone does not prove that a queue has it; look at both. **Persistence**: durable queue plus persistent message (Spring’s default), so that a restart does not lose it.'],
      c: ['warn', 'An unroutable message is confirmed with ack too: check the return as well.'], bad: ['ex'], on: ['prod'], f: [['prod', 'ex', 'bad', 'no binding']], note: 'publisher-confirm-type: correlated · publisher-returns: true · mandatory: true', m: ['did it arrive?', 'confirm + return', 'only the confirm'] },
    { tag: 'SOLUTION', n: 'RabbitTemplate', h: 'Sending with RabbitTemplate and CorrelationData',
      p: ['`template.convertAndSend("shop", "order.created.eu", order, data)` converts to JSON and sends. `CorrelationData` contains a future: `data.getFuture().get().ack()` is the confirm, `data.getReturned()` the returned message, if there is one; it is set before the future completes. In the first code tab each message is confirmed.',
          'Waiting for each single confirm costs a round trip per message. For many messages, send all and then wait for all futures, or use `template.invoke(ops -> { …; ops.waitForConfirmsOrDie(5000); return null; })` with the type `simple`. And what do you do if there is no confirm? Send again, with the same message id: at least once. The clean source for this is the outbox table, whose rows are only marked as sent after the confirm. AMQP transactions exist too, but they are far slower than confirms.'],
      c: ['tip', 'Send a block, then wait for all confirms.'], on: ['prod', 'ex'], f: [['ex', 'prod', 'good', 'ack']], o: { mem: { l: 'CONFIRMS', c: ['order.created.eu ✓', 'order.created.us ✓', 'order.paid.eu ✓'], hl: [0, 1, 2] } }, note: 'data.getFuture().get(5, SECONDS).ack() && data.getReturned() == null', m: ['when certain?', 'after the confirm', 'get() per message'] },
    { tag: 'SOLUTION', n: 'Declaring', h: 'Queues and bindings as beans',
      p: ['`RabbitAdmin` declares all beans of type `Queue`, `Exchange`, `Binding` and `Declarables` as soon as the first connection is opened. Boot creates the admin itself. `QueueBuilder.durable("billing.orders").quorum().deadLetterExchange("shop.dlx").build()` is easier to read than a map of `x-` arguments.',
          'Declaring is idempotent as long as nothing changes. If you change the TTL in the code, the existing queue does not change; instead there is `PRECONDITION_FAILED`, and with Spring the listener does not start. So everything that may change (TTL, length, delivery limit, DLX) belongs in a **policy** in the broker, which can be changed at run time. In the code, only what makes up the queue: name, durable, type. Take care with the import: `java.util.Queue` and `org.springframework.amqp.core.Queue` are easily confused.'],
      c: ['warn', 'x-arguments cannot be changed afterwards; policies can.'], on: ['ex', 'q1', 'q2', 'dlq'], note: 'BindingBuilder.bind(orders).to(shop).with("order.*.eu")', m: ['who creates it?', 'RabbitAdmin | policy', 'TTL changed in the code'] },
    { tag: 'SOLUTION', n: 'Listener', h: '@RabbitListener and the ack modes of Spring',
      p: ['`@RabbitListener(queues = "billing.orders")` gets the converted object, headers by `@Header`. The container acknowledges depending on the mode: `AUTO` (Spring’s default) means ack after a normal return, and reject on an exception. `MANUAL`: you call `channel.basicAck` yourself. `NONE`: the broker takes it as acknowledged when sending, thus at most once.',
          'The most dangerous default is on the error path: after an exception the message is **put back at the front of the queue** (`defaultRequeueRejected = true`) and delivered again immediately. One poison message then makes an endless loop with full CPU. If a message cannot be converted at all, Spring rejects it without requeueing. For your own permanent errors throw `AmqpRejectAndDontRequeueException`, or switch on retries as in the next step, or set `default-requeue-rejected: false`, together with a DLX.'],
      c: ['warn', 'Default: exception → back into the queue → at once again, for ever.'], on: ['q1', 'lis'], bad: ['lis'], f: [['q1', 'lis', 'good', ''], ['lis', 'q1', 'bad', 'requeue']], note: 'spring.rabbitmq.listener.simple.default-requeue-rejected: false', m: ['exception?', 'reject', 'endless loop'], table: [['Mode in Spring', 'ack', 'meaning'], ['AUTO', 'by the container', 'normal choice'], ['MANUAL', 'by your code', 'batches, async work'], ['NONE', 'none', 'may lose messages']] },
    { tag: 'CONCEPT', n: 'Prefetch', h: 'Prefetch: how many are on the way at once',
      p: ['The broker pushes messages to the consumer without being asked. The **prefetch** count limits how many may be unacknowledged at the same time. Spring’s default is **250**. For work of a millisecond that is good, since the network never becomes the bottleneck. For work of 10 seconds it is bad: the first consumer has 250 messages, i.e. 40 minutes of work, while a newly started second one has nothing to do.',
          'As a rule of thumb: prefetch ≈ time of a round trip divided by the work time per message, plus a reserve; for slow work 1. With prefetch 1 the order is also preserved best. `concurrency` and `max-concurrency` determine the number of consumer threads in one instance. The product of both is what is unacknowledged at most, and in a crash all of it comes again.'],
      c: ['tip', 'Slow work: prefetch 1. Fast work: some hundreds.'], on: ['q1', 'lis'], o: { mem: { l: 'UNACKED', c: ['consumer 1: 250', 'consumer 2: 0'], hl: [0] } }, note: 'spring.rabbitmq.listener.simple: { prefetch: 10, concurrency: 2, max-concurrency: 8 }', m: ['how many ahead?', 'prefetch', '250 with slow work'] },
    { tag: 'SOLUTION', n: 'Retry', h: 'Retry inside the consumer, then to the DLQ',
      p: ['The simplest retry is in the container: an interceptor calls the listener again after 1 s, 2 s, 4 s, without the message going back to the broker. When all attempts have been used, a `MessageRecoverer` decides. `RejectAndDontRequeueRecoverer` rejects, and the broker takes the message to the DLX. `RepublishMessageRecoverer` publishes it itself to an error exchange and adds headers with the exception, stack trace, original exchange and key.',
          'The first code tab uses the second one: `maxRetries(2)` means three calls altogether, and the DLQ then contains `o3` with `x-original-routingKey`. In Boot: `spring.rabbitmq.listener.simple.retry.enabled: true` and `max-retries` (formerly `max-attempts`, which counted the first call too). The disadvantage: during the waiting the thread is blocked, and with it the messages fetched ahead. So only use it for a few seconds.'],
      v: 'max-retries: Boot 4', c: ['key', 'maxRetries(2) = 3 calls, then recoverer, then DLQ.'], on: ['lis', 'dlq'], bad: ['lis'], f: [['lis', 'dlq', 'bad', 'after 3 calls']], o: { mem: { c: ['o3 · 1', 'o3 · 2', 'o3 · 3', 'x-original-routingKey: order.paid.eu'], hl: [3] } }, note: 'RetryInterceptorBuilder.stateless().maxRetries(2).backOffOptions(1000, 2.0, 10000)', m: ['how often?', '1 + maxRetries', 'thread blocked for minutes'] },
    { tag: 'SOLUTION', n: 'DLX', h: 'Dead letter exchange, and waiting with a TTL',
      p: ['A queue can have a **dead letter exchange**. The broker publishes a message there if it is rejected without requeue, if its TTL runs out, if the queue exceeds its length, or if a quorum queue has reached its delivery limit. The header `x-death` states the queue, reason and number.',
          'From this one builds retries over **minutes** without blocking a thread: the work queue has a wait queue as DLX; that one has no consumer, a TTL of say 5 minutes, and the work queue as its own DLX. The message goes round, and after three rounds in `x-death` the consumer puts it aside. The third code tab simulates it. A trap with a TTL **per message**: in classic queues only the front message expires, so a short one behind a long one waits; so use one wait queue per delay. From RabbitMQ 4.3 on, quorum queues can delay retries themselves, but this is off by default.'],
      v: 'delayed retry: RabbitMQ 4.3', c: ['tip', 'work → DLX → wait (TTL, no consumer) → DLX → work.'], on: ['q1', 'dlq'], f: [['q1', 'dlq', 'bad', 'reject / TTL']], o: { mem: { l: 'x-death', c: ['work: rejected', 'wait: expired', 'work: rejected', 'wait: expired'], hl: [0, 2] } }, note: 'x-dead-letter-exchange, x-message-ttl: 300000', m: ['when to the DLX?', 'reject, TTL, length, limit', 'no DLX = deleted'] },
    { tag: 'THEORY', n: 'Quorum queues', h: 'Classic, quorum, stream',
      p: ['A **classic** queue is on one node. If that node is gone, so are its messages for the time being. Mirrored classic queues were **removed** in RabbitMQ 4.0. A **quorum queue** is replicated by Raft over 3 or 5 nodes; a confirm means a majority has written it. It is always durable, and since 4.0 has a delivery limit of **20** by default: a message returned too often is dead-lettered, or, without a DLX, **deleted**. For everything important this is the right type.',
          'A **stream** is a log as in Kafka: append, no deletion on reading, each consumer has an offset, replay is possible. It is good for many readers and large amounts. For single instances and short-lived things, such as an answer queue, the classic one is sufficient and fast.'],
      table: [['', 'classic', 'quorum', 'stream'], ['replicated', 'no', 'Raft, majority', 'yes'], ['after reading', 'deleted', 'deleted', 'stays'], ['delivery limit', 'no', '20 by default', '—'], ['for', 'temporary things', 'orders, payments', 'replay, many readers']],
      v: 'RabbitMQ 4', c: ['key', 'Important queues: quorum, plus a DLX because of the limit of 20.'], on: ['q1'], note: 'QueueBuilder.durable("billing.orders").quorum().deliveryLimit(5).deadLetterExchange("shop.dlx")', m: ['node gone?', 'majority', 'classic for payments'] },
    { tag: 'CONCEPT', n: 'Order', h: 'Order per key: single active consumer and consistent hash',
      p: ['A queue is FIFO, but several consumers or requeueing break the order. For strict order there is the **single active consumer** (`x-single-active-consumer`): all instances are registered, only one receives, and if it fails, another takes over. That preserves order, but it does not scale.',
          'To have both, distribute the messages over several queues by key: the **consistent hash exchange** (a plugin) sends the same routing key always to the same queue, and each of these queues has a single active consumer. That is in effect what Kafka calls partitions, only built by hand. If you need this all the time, think about streams (super streams) or Kafka. If order is only needed now and then, a version number in the event, checked by the consumer, is cheaper.'],
      c: ['tip', 'Order + failover: single active consumer. Order + scaling: hash on n queues.'], on: ['ex', 'q1', 'q2', 'lis'], note: 'x-single-active-consumer: true', m: ['who may?', 'one active, others wait', 'order with concurrency 8'] },
    { tag: 'CASE', n: 'Full memory', h: 'Case: the consumer is down at the weekend',
      p: ['On Friday evening the audit consumer stops. Its queue grows, by Sunday to 30 million messages. The disk falls below the limit, RabbitMQ raises a **disk alarm**, and blocks **all** connections that publish, including those of the shop. An unimportant consumer has stopped the important business.',
          'Protection: a limit per queue by policy, `max-length` or `max-length-bytes`, with `overflow: reject-publish` (the sender gets a nack) or `drop-head` (the oldest go, to the DLX if there is one). An alarm on length and age. Different virtual hosts or clusters for important and unimportant things. And publish and consume over **separate connections**, so that a blocked publisher does not also prevent consuming; `RabbitTemplate` has `setUsePublisherConnection(true)` for that.'],
      c: ['warn', 'One forgotten queue can block all publishers of the broker.'], bad: ['q2', 'prod'], on: ['ex'], o: { mem: { l: 'audit', c: ['30 000 000 messages', 'disk alarm', 'publishers blocked'], hl: [2] } }, note: 'policy: max-length-bytes, overflow = reject-publish', m: ['how long may it get?', 'limit + alarm', 'unlimited queue'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['RabbitMQ’s strength is the individual message: flexible routing, its own ack, its own delay, priorities, a precise DLQ. Its weak point is everything concerning the past, unless you use streams.',
          'The runnable example uses Apache Qpid, which speaks AMQP 0-9-1 too and can be embedded. The client code is the same, but quorum queues and DLX arguments are special features of RabbitMQ. So test your real topology with the RabbitMQ container from Testcontainers. Next comes the other world: Kafka with Spring.'],
      table: [['Topic', 'Rule'], ['queue', 'one per service, shared by its instances'], ['routing', 'topic exchange, words from general to special'], ['sending', 'confirm + return, block-wise'], ['exception', 'no endless requeue: retry + DLX'], ['prefetch', '1 for slow, hundreds for fast work'], ['type', 'quorum for important queues'], ['limits', 'max-length, alarm on age']],
      c: ['key', 'Exchange → binding → queue; confirm, ack and DLX make it safe.'], on: ['prod', 'ex', 'q1', 'lis', 'dlq'], note: 'publish ✓ → route → deliver → ack | retry → DLQ', m: ['what remains?', '7 rules', 'default requeue'] },
  ],
  code: { title: 'JAVA', name: 'SpringRabbit.java', lib: 'Spring AMQP 4.2 + Spring Boot 4.2 (Jackson 3, embedded Qpid broker)', note: 'Topic exchange, publisher confirms, a listener with JSON, two repeats and then the DLQ. The broker is Apache Qpid Broker-J in the same JVM; it speaks the same protocol as RabbitMQ, and only the last method would be missing in your project.', src: `package shop;

import java.net.ServerSocket;
import java.nio.file.*;
import java.util.Map;
import java.util.concurrent.*;
import org.apache.qpid.server.SystemLauncher;
import org.apache.qpid.server.model.SystemConfig;
import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.annotation.*;
import org.springframework.amqp.rabbit.config.*;
import org.springframework.amqp.rabbit.connection.*;
import org.springframework.amqp.rabbit.core.*;
import org.springframework.amqp.rabbit.retry.RepublishMessageRecoverer;
import org.springframework.amqp.support.AmqpHeaders;
import org.springframework.amqp.support.converter.*;
import org.springframework.context.annotation.*;
import org.springframework.messaging.handler.annotation.Header;

public class SpringRabbit {
    record Order(String id, int quantity) {}
    static final java.util.Queue<String> log = new ConcurrentLinkedQueue<>();
    static int port;

    @Configuration @EnableRabbit
    static class Config {
        @Bean CachingConnectionFactory connectionFactory() {
            var cf = new CachingConnectionFactory("127.0.0.1", port);
            cf.setPublisherConfirmType(CachingConnectionFactory.ConfirmType.CORRELATED);
            cf.setPublisherReturns(true);                                       // tells us about messages without a queue
            return cf;
        }
        @Bean RabbitAdmin admin(ConnectionFactory cf) { return new RabbitAdmin(cf); }       // declares the beans below
        @Bean Declarables topology() {
            var shop = new TopicExchange("shop");
            var orders = QueueBuilder.durable("billing.orders").build();
            var audit = QueueBuilder.durable("audit").build();
            var dlx = new DirectExchange("shop.dlx");
            var dlq = QueueBuilder.durable("billing.orders.dlq").build();
            return new Declarables(shop, orders, audit, dlx, dlq,
                    BindingBuilder.bind(orders).to(shop).with("order.*.eu"),
                    BindingBuilder.bind(audit).to(shop).with("#"),
                    BindingBuilder.bind(dlq).to(dlx).with("billing.orders"));
        }
        @Bean MessageConverter converter() { return new JacksonJsonMessageConverter(); }
        @Bean RabbitTemplate rabbitTemplate(ConnectionFactory cf, MessageConverter converter) {
            var t = new RabbitTemplate(cf);
            t.setMessageConverter(converter); t.setMandatory(true); t.setReceiveTimeout(5000);
            return t;
        }
        @Bean SimpleRabbitListenerContainerFactory rabbitListenerContainerFactory(ConnectionFactory cf, MessageConverter converter, RabbitTemplate template) {
            var f = new SimpleRabbitListenerContainerFactory();
            f.setConnectionFactory(cf); f.setMessageConverter(converter);
            f.setPrefetchCount(10);
            f.setAdviceChain(RetryInterceptorBuilder.stateless().maxRetries(2).backOffOptions(50, 2.0, 500)
                    .recoverer(new RepublishMessageRecoverer(template, "shop.dlx", "billing.orders")).build());
            return f;
        }
        @Bean Billing billing() { return new Billing(); }
    }

    static class Billing {
        @RabbitListener(queues = "billing.orders")
        void handle(Order order, @Header(AmqpHeaders.RECEIVED_ROUTING_KEY) String key) {
            log.add(key + " " + order);
            if (order.quantity() < 1) throw new IllegalArgumentException("quantity " + order.quantity());
        }
    }

    static String send(RabbitTemplate t, String key, Object body) throws Exception {
        var data = new CorrelationData(key);
        t.convertAndSend("shop", key, body, data);
        boolean ack = data.getFuture().get(5, TimeUnit.SECONDS).ack();
        return key + ": confirmed " + ack;
    }

    static void demo() throws Exception {
        startBroker();
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            var t = ctx.getBean(RabbitTemplate.class);
            System.out.println(send(t, "order.created.eu", new Order("o1", 2)));
            System.out.println(send(t, "order.created.us", new Order("o2", 1)));
            System.out.println(send(t, "order.paid.eu", new Order("o3", 0)));

            Message dead = t.receive("billing.orders.dlq");
            System.out.println("DLQ: " + new String(dead.getBody()) + ", from " + dead.getMessageProperties().getHeader("x-original-exchange")
                    + "/" + dead.getMessageProperties().getHeader("x-original-routingKey"));
            log.forEach(l -> System.out.println("  billing got " + l));
            System.out.println("audit has " + ctx.getBean(RabbitAdmin.class).getQueueInfo("audit").getMessageCount());
        }
    }
    public static void main(String[] args) {
        try { demo(); System.exit(0); } catch (Throwable e) { e.printStackTrace(); System.exit(1); }
    }

    /** Apache Qpid Broker-J speaks AMQP 0-9-1 like RabbitMQ and runs inside this JVM. */
    static void startBroker() throws Exception {
        try (var s = new ServerSocket(0)) { port = s.getLocalPort(); }
        Path config = Files.createTempFile("broker", ".json");
        Files.writeString(config, """
            {"name": "b", "modelVersion": "9.0",
             "authenticationproviders": [{"name": "p", "type": "Plain", "secureOnlyMechanisms": "[]", "users": [{"name": "guest", "type": "managed", "password": "guest"}]}],
             "ports": [{"name": "amqp", "port": %d, "bindingAddress": "127.0.0.1", "authenticationProvider": "p", "protocols": ["AMQP_0_9_1"],
                        "virtualhostaliases": [{"name": "d", "type": "defaultAlias"}]}],
             "virtualhostnodes": [{"name": "default", "type": "Memory", "defaultVirtualHostNode": "true", "virtualHostInitialConfiguration": "{\\\\"type\\\\": \\\\"Memory\\\\"}"}]}
            """.formatted(port));
        new SystemLauncher().startup(Map.of(SystemConfig.TYPE, "Memory", SystemConfig.STARTUP_LOGGED_TO_SYSTEM_OUT, "false",
                SystemConfig.INITIAL_CONFIGURATION_LOCATION, config.toUri().toString()));
        Files.delete(config);
    }
}`, out: `order.created.eu: confirmed true
order.created.us: confirmed true
order.paid.eu: confirmed true
DLQ: {"id":"o3","quantity":0}, from shop/order.paid.eu
  billing got order.created.eu Order[id=o1, quantity=2]
  billing got order.paid.eu Order[id=o3, quantity=0]
  billing got order.paid.eu Order[id=o3, quantity=0]
  billing got order.paid.eu Order[id=o3, quantity=0]
audit has 3` },
  codes: [
    { title: 'YAML', name: 'application.yml', note: 'What the beans of the example configure by hand, as properties of Spring Boot (spring-boot-starter-rabbitmq).', src: `spring:
  rabbitmq:
    addresses: rabbit1:5672,rabbit2:5672,rabbit3:5672
    virtual-host: shop
    username: billing
    password: \${RABBIT_PASSWORD}
    publisher-confirm-type: correlated
    publisher-returns: true
    template:
      mandatory: true                      # unroutable messages come back
    listener:
      simple:
        prefetch: 10                       # default 250
        concurrency: 2
        max-concurrency: 8
        default-requeue-rejected: false    # otherwise an endless loop
        retry:
          enabled: true
          max-retries: 3                   # 4 calls
          initial-interval: 1s
          multiplier: 2
          max-interval: 10s` },
    { title: 'JAVA', name: 'Exchanges.java', noviz: true, note: 'Plain Java: the matching rule of the topic exchange, all three common types, and a retry with delay by TTL and dead lettering.', src: `import java.util.*;

public class Exchanges {
    record Msg(String id, String key, Map<String, String> headers, List<String> deaths) {
        Msg(String id, String key) { this(id, key, Map.of(), new ArrayList<>()); }
        public String toString() { return id + (deaths.isEmpty() ? "" : deaths.toString()); }
    }
    record Binding(String queue, String pattern) {}

    /** Topic rules: words separated by dots, * = exactly one word, # = zero or more words. */
    static boolean matches(String pattern, String key) { return match(pattern.split("\\\\."), 0, key.isEmpty() ? new String[0] : key.split("\\\\."), 0); }
    private static boolean match(String[] p, int i, String[] k, int j) {
        if (i == p.length) return j == k.length;
        if (p[i].equals("#")) {
            for (int n = j; n <= k.length; n++) if (match(p, i + 1, k, n)) return true;
            return false;
        }
        return j < k.length && (p[i].equals("*") || p[i].equals(k[j])) && match(p, i + 1, k, j + 1);
    }
    static SortedSet<String> route(String type, List<Binding> bindings, String key) {
        var queues = new TreeSet<String>();                                       // two matching bindings of one queue: one copy
        for (Binding b : bindings) {
            boolean ok = switch (type) { case "fanout" -> true; case "direct" -> b.pattern().equals(key); default -> matches(b.pattern(), key); };
            if (ok) queues.add(b.queue());
        }
        return queues;
    }

    /** Dead lettering inside the broker: a rejected or expired message is published again to the DLX of its queue. */
    static class Broker {
        final Map<String, Deque<Msg>> queues = new TreeMap<>(); final Map<String, String> deadLetterTo = new HashMap<>();
        void queue(String name, String dlq) { queues.put(name, new ArrayDeque<>()); if (dlq != null) deadLetterTo.put(name, dlq); }
        void dead(String queue, Msg m, String reason) {
            m.deaths().add(queue + ":" + reason);
            String to = deadLetterTo.get(queue);
            if (to != null) queues.get(to).add(m);                                // no DLX: the message is gone
        }
    }

    public static void main(String[] args) {
        var bindings = List.of(new Binding("billing", "order.*.eu"), new Binding("audit", "#"), new Binding("audit", "order.#"), new Binding("mail", "order.created"));
        for (String key : List.of("order.created.eu", "order.created", "order", "user.new"))
            System.out.println("topic  " + key + " → " + route("topic", bindings, key));
        System.out.println("direct order.created → " + route("direct", bindings, "order.created"));
        System.out.println("fanout anything      → " + route("fanout", bindings, "anything"));

        System.out.println("-- retry with delay: work → (reject) → wait, TTL 5 s → (expired) → work, at most 3 times");
        Broker b = new Broker();
        b.queue("work", "wait"); b.queue("wait", "work"); b.queue("parking", null);
        b.queues.get("work").add(new Msg("m1", "order.created"));
        for (int second = 0; !b.queues.get("work").isEmpty(); second += 5) {
            Msg m = b.queues.get("work").poll();
            long rejected = m.deaths().stream().filter(d -> d.equals("work:rejected")).count();
            if (rejected == 2) { b.queues.get("parking").add(m); System.out.println("second " + second + ": third failure → parking"); break; }
            b.dead("work", m, "rejected");
            System.out.println("second " + second + ": failed, waiting");
            b.dead("wait", b.queues.get("wait").poll(), "expired");               // what the TTL does 5 seconds later
        }
        System.out.println(b.queues);
    }
}`, out: `topic  order.created.eu → [audit, billing]
topic  order.created → [audit, mail]
topic  order → [audit]
topic  user.new → [audit]
direct order.created → [mail]
fanout anything      → [audit, billing, mail]
-- retry with delay: work → (reject) → wait, TTL 5 s → (expired) → work, at most 3 times
second 0: failed, waiting
second 5: failed, waiting
second 10: third failure → parking
{parking=[m1[work:rejected, wait:expired, work:rejected, wait:expired]], wait=[], work=[]}` },
  ],
  quiz: [
    ['Which key does the binding `order.*.eu` match?', ['`order.eu`', '`order.created.eu`', '`order.created.paid.eu`', '`order.created`'], 1, '* stands for exactly one word.'],
    ['A message matches no binding; confirms are on, `mandatory` is off. What does the sender see?', ['A positive confirm', 'An exception', 'A negative confirm', 'Nothing at all'], 0, 'The broker has handled it correctly: thrown away. Only the return reveals it.'],
    ['Spring AMQP, default settings, the listener throws each time. What happens?', ['DLQ after three attempts', 'The message is deleted', 'Endless immediate redelivery', 'The container stops'], 2, 'defaultRequeueRejected is true: configure retry and a DLX.'],
  ],
  cheat: ['Exchange + routing key → bindings → queues; one queue per service.', 'direct = equal, fanout = all, topic: `*` one word, `#` zero or more.', 'Sending: confirm **and** return (`mandatory`), wait block-wise.', 'Default: exception → requeue for ever. Set retry or `default-requeue-rejected: false` + DLX.', 'Prefetch 250 by default; 1 for slow work.', 'Quorum queue: Raft, delivery limit 20, needs a DLX. Mirrored queues are gone (4.0).', 'Delay: wait queue with TTL and DLX back; `x-death` counts.', 'Policies for TTL and limits, `x-` arguments cannot be changed.'],
}),

'spring-kafka': lesson({
  min: 28,
  learn: ['Send with KafkaTemplate and read the result', 'Explain what a listener container does around your method', 'Choose concurrency and ack mode, and know what a crash repeats', 'Treat errors: blocking retries, retry topics, dead-letter topic', 'Survive records that cannot be deserialised', 'Use transactions and know where their guarantee ends'],
  met: ['Question', 'Spring Kafka part', 'Trap'],
  boxes: [['prod', 'KafkaTemplate', 'user', 'key + value'], ['p0', 'orders-0', 'layers', 'partition 0'], ['p1', 'orders-1', 'layers', 'partition 1'], ['con', 'Container', 'gear', 'poll loop, commits'], ['lis', '@KafkaListener', 'server', 'your method'], ['dlt', 'orders-dlt', 'flag', 'dead-letter topic']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'PARTITION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The consumer in fifteen lines, and what is missing in it',
      p: ['With the plain Kafka client a consumer is a loop: `poll()`, handle records, `commitSync()`. In a demo that is enough. In production questions arise: what if a record throws an exception? If the JSON is broken? If the work takes longer than five minutes? How do I stop cleanly, how do I read three partitions in parallel, where does the trace id come from?',
          '**Spring for Apache Kafka** answers these with a **listener container** that runs the loop and calls your method. How Kafka itself works (partitions, replication, offsets, rebalancing) is taught in the Kafka course. Here it is about the Java side: which defaults the container has, and what they do in a failure.'],
      c: ['key', 'The container owns the poll loop; you own one method.'], on: ['con', 'lis'], f: [['p0', 'con', 'good', 'poll'], ['con', 'lis', 'good', 'handle(order)']],
      note: 'while (running) { poll(); for each record: listener; commit }', m: ['who polls?', 'the container', 'own loop'], hub: [['kafka', 'poll-loop']] },
    { tag: 'SOLUTION', n: 'KafkaTemplate', h: 'Sending: the future is the only proof',
      p: ['`template.send("orders", customerId, order)` puts the record into a buffer of the producer and returns a `CompletableFuture<SendResult>` immediately. Whether the broker has it is only known when the future completes. Whoever ignores it does not notice a failure: a line in the log at most. So either `whenComplete((r, e) -> …)`, or `get(10, SECONDS)` if the caller needs certainty; many sends first, then wait for all.',
          'The **key** determines the partition and thereby the order: all events of a customer go into the same one. In the first code tab all five records have the key `ana` and are at offsets 0 to 4 of one partition. Without a key they are distributed. The defaults of the producer are safe today: `acks=all` and idempotence on. The timeout for everything together is `delivery.timeout.ms`, two minutes.'],
      c: ['warn', 'send() without looking at the future loses errors silently.'], on: ['prod', 'p0'], f: [['prod', 'p0', 'good', 'key ana']], o: { mem: { c: ['0@0', '0@1', '0@2', '0@3', '0@4'], hl: [0, 1, 2, 3, 4] } }, note: 'template.send("orders", "ana", order).whenComplete((result, error) -> …)', m: ['did it arrive?', 'CompletableFuture', 'fire and forget'], hub: [['kafka', 'producer-anatomy']] },
    { tag: 'CONCEPT', n: 'Listener', h: '@KafkaListener: method, group, headers',
      p: ['`@KafkaListener(topics = "orders", groupId = "billing")` registers the method. As parameters it can take the converted value, `ConsumerRecord`, `@Header(KafkaHeaders.OFFSET)`, `Acknowledgment` or, in batch mode, a `List`. The **group** is the subscription: all instances with `billing` share the partitions, and a second service with `stats` gets everything as well.',
          'A new group without a stored offset starts according to `auto.offset.reset`, and the default is **`latest`**: everything that is already in the topic is skipped. That surprises people in tests and with new services; so set `earliest` if a new service should read the past. Several listeners with different groups in one application are independent consumers. Two with the same group and topic, on the other hand, share the partitions.'],
      c: ['tip', 'New service should see old events: auto-offset-reset: earliest.'], on: ['p0', 'p1', 'con', 'lis'], note: '@KafkaListener(topics = "orders", groupId = "billing", concurrency = "2")', m: ['who gets what?', 'the group', 'latest by default'], hub: [['kafka', 'consumer-groups']] },
    { tag: 'CONCEPT', n: 'Concurrency', h: 'Concurrency: at most as many as there are partitions',
      p: ['`concurrency = 2` starts two consumers in this JVM, each with its own thread and its own partitions. The sum over all instances matters: three instances with concurrency 4 are twelve consumers. With six partitions, six of them are idle. The third code tab shows the distribution: four consumers, three partitions, one has nothing.',
          'Inside a partition records are handled strictly one after the other, and the order per key follows from that. If you hand the work over to your own thread pool in the listener, you lose this, and what is worse: the container commits although the work has not been done. Virtual threads do not change it either; they only make waiting cheap. If you need more parallelism than partitions, there are more partitions (watch out: the assignment of keys changes) or **share groups**.'],
      c: ['key', 'Useful parallelism ≤ number of partitions.'], on: ['p0', 'p1', 'con'], o: { mem: { l: '3 PARTITIONS', c: ['a: 0', 'b: 1', 'c: 2', 'd: —'], hl: [3] } }, note: 'instances × concurrency ≤ partitions', m: ['how many?', 'partitions', 'own thread pool'] },
    { tag: 'THEORY', n: 'Ack mode', h: 'Ack mode: when is the offset committed?',
      p: ['Spring turns off auto commit of the client and commits itself. **BATCH** (default): after all records of a poll have been handled. **RECORD**: after each one. **MANUAL**: when you call `ack.acknowledge()`, collected; `MANUAL_IMMEDIATE`: at once. The committed offset is the position of the **next** record to read.',
          'The third code tab lets the consumer die at record 6, with polls of 4. With BATCH, offset 4 was committed last, so 4 and 5 are handled a second time. With RECORD only the record that was in work is repeated. RECORD costs a commit per record. BATCH with up to 500 records per poll (`max.poll.records`) can repeat up to 500. Both are **at least once**; the idempotent consumer remains your task.'],
      table: [['Mode', 'commit', 'repeated after a crash'], ['BATCH', 'after the poll', 'up to max.poll.records'], ['RECORD', 'after each one', 'one'], ['MANUAL', 'your call', 'since the last ack']],
      c: ['key', 'BATCH is the default: after a crash a whole poll may come again.'], on: ['con', 'p0'], o: { mem: { l: 'BATCH, CRASH AT 6', c: ['0–3 ✓', '4', '5', '6 ✗', '4', '5', '6'], hl: [4, 5] } }, note: 'BATCH [.., 4, 5, 4, 5, 6, ..]   ·   RECORD [.., 4, 5, 6, ..]', m: ['when?', 'BATCH | RECORD | MANUAL', 'commit = done once'], hub: [['kafka', 'offset-commits']] },
    { tag: 'SOLUTION', n: 'Error handler', h: 'DefaultErrorHandler: seek back, try again, then recover',
      p: ['If the listener throws, the `DefaultErrorHandler` sets the position back to the failing record, waits and polls again. The default: **9 repeats without a pause**, so ten calls within milliseconds, and then the record is **logged and skipped**. Anyone who does not configure anything therefore loses the record with an ERROR line in the log.',
          'So give it a `BackOff` and a `DeadLetterPublishingRecoverer`. In the first code tab `new FixedBackOff(50, 2)` means two repeats. `o2` fails twice because of the database and succeeds the third time. `o3` has a permanent error; `addNotRetryableExceptions(IllegalArgumentException.class)` sends it to `orders-dlt` after one call. Some exceptions are considered fatal from the start, among them `DeserializationException` and conversion errors.'],
      c: ['warn', 'Without configuration: ten immediate calls, then log and forget.'], on: ['con', 'lis', 'dlt'], bad: ['lis'], f: [['lis', 'dlt', 'bad', 'o3'], ['con', 'lis', 'good', 'o2 × 3']], o: { mem: { c: ['o1', 'o2', 'o2', 'o2 ✓', 'o3 → DLT'], hl: [3, 4] } }, note: 'new DefaultErrorHandler(toDlt, new FixedBackOff(1000, 2))', m: ['exception?', 'seek, back-off, DLT', 'FixedBackOff(0, 9)'] },
    { tag: 'PROBLEM', n: 'Deserialisation', h: 'Broken JSON: the pill that stops the partition',
      p: ['Deserialisation happens **inside** `poll()`, before your method and before the error handler. If the deserialiser throws, `poll()` fails, the position remains, the next `poll()` fails at the same record: an endless loop, and the partition stands still. No try/catch in the listener helps.',
          'The `ErrorHandlingDeserializer` wraps the real one, catches the exception and passes it on as a header. The container sees it and goes to the error handler with a `DeserializationException`, thus straight to the DLT, with the original bytes. For this the producer of the DLT must be able to write bytes as well as objects; in the example the `DelegatingByTypeSerializer` does that. At the end of the output there is `{broken, from offset 3`, and `o5` behind it has been handled.'],
      c: ['key', 'Always wrap: ErrorHandlingDeserializer around the JSON or Avro deserialiser.'], bad: ['p0', 'con'], on: ['dlt'], o: { mem: { c: ['2 o3', '3 {broken', '4 o5'], hl: [1] } }, note: 'new ErrorHandlingDeserializer<>(new JacksonJsonDeserializer<>(Order.class, false))', m: ['who catches it?', 'ErrorHandlingDeserializer', 'try/catch in the listener'] },
    { tag: 'CONCEPT', n: 'JSON types', h: 'JSON and types: do not trust the header',
      p: ['`JacksonJsonSerializer` writes a header `__TypeId__` with the Java class name, and the deserialiser uses it to choose the class, by default. That couples both sides to the same class name, and for foreign producers the header is missing. The deserialiser also refuses classes from packages that are not in `spring.json.trusted.packages`, for a good reason: otherwise the sender would decide what is instantiated.',
          'Simplest: fix the type at the receiver. `new JacksonJsonDeserializer<>(Order.class, false)` ignores the headers. For several event types in one topic, map logical names: `spring.json.type.mapping=order:shop.Order,refund:shop.Refund`. With a schema registry and Avro or Protobuf the schema takes over this role, including the check for compatibility. The names with `Jackson` are for Jackson 3; `JsonSerializer` belongs to Jackson 2.'],
      v: 'Jackson 3: Spring Kafka 4', c: ['tip', 'Fixed target type, or logical names; trusted.packages=* is not a solution.'], on: ['prod', 'lis'], note: 'spring.json.type.mapping: "order:shop.Order"', m: ['which class?', 'fixed by the receiver', 'trusted.packages=*'], hub: [['kafka', 'schema-registry']] },
    { tag: 'SOLUTION', n: 'Retry topics', h: 'Waiting without blocking: @RetryableTopic',
      p: ['The `DefaultErrorHandler` holds up the partition during its pauses: nothing behind the failing record is handled. Fine for seconds, not for ten minutes. In addition the total of pauses must stay below `max.poll.interval.ms` (5 minutes), else the consumer is thrown out of the group.',
          '`@RetryableTopic(attempts = "4", backOff = @BackOff(delay = 1000, multiplier = 5))` sends the failing record on to `orders-retry-1000`, then `-5000`, `-25000`, at the end to `orders-dlt`; a method with `@DltHandler` receives those. The main topic flows on. The price: the **order per key** is lost, since `paid` can overtake the `created` that is waiting. `attempts` counts all calls, thus including the first; the default is 3. So: blocking for short disturbances and strict order, retry topics for long waits.'],
      table: [['', 'DefaultErrorHandler', '@RetryableTopic'], ['partition', 'waits', 'flows on'], ['order', 'kept', 'lost'], ['pauses', 'seconds', 'minutes, hours'], ['further topics', 'DLT', 'one per delay + DLT']],
      c: ['key', 'Blocking keeps the order; retry topics keep the flow.'], on: ['p0', 'dlt', 'lis'], note: 'orders → orders-retry-1000 → orders-retry-5000 → orders-dlt', m: ['order or flow?', 'blocking | topics', 'pause > max.poll.interval'], hub: [['kafka', 'retries-dlq']] },
    { tag: 'THEORY', n: 'Transactions', h: 'Transactions: several topics, all or nothing',
      p: ['With `transaction-id-prefix` the `KafkaTemplate` becomes transactional. `executeInTransaction` sends to several topics and commits or aborts everything. The second code tab: `chair -1` is really in the log, but the transaction was aborted. A consumer with `read_uncommitted`, **the default**, sees it nevertheless; only `read_committed` skips it. The missing offsets 1 and 3 are the markers for commit and abort.',
          'In a listener container with a `KafkaTransactionManager`, the offset is committed in the same transaction as the sent records. That makes read–process–write **exactly once**, within Kafka. A send outside of a transaction then throws `IllegalStateException`, unless `allow-non-transactional` is set. The prefix must be different for each instance if you do not want them to fence each other off.'],
      c: ['warn', 'Consumers need isolation.level=read_committed, otherwise they see aborted records.'], on: ['prod', 'p0', 'p1'], o: { mem: { l: 'stock', c: ['0 lamp', '1 commit', '2 chair (aborted)', '3 abort', '4 table', '5 commit'], hl: [2, 3] } }, note: 'template.executeInTransaction(t -> { t.send("stock", …); t.send("bills", …); return null; })', m: ['all or nothing?', 'transaction', 'read_uncommitted'], hub: [['kafka', 'transactions']] },
    { tag: 'PROBLEM', n: 'And the database?', h: '@Transactional does not include Kafka and the database together',
      p: ['A listener stores in PostgreSQL and sends an event. With `@Transactional` on the method and a transactional template, Spring **synchronises** the two: first the database commits, then Kafka. If the process dies in between, the row is stored and the event is missing. It is a narrow gap, but a gap; there is no common commit.',
          'Two sound ways: the **outbox** for sending (row and event in one database transaction, a relay or Debezium sends it), and an **inbox** for receiving (record id with a unique key in the same transaction as the change). For the id take an event id from the producer. `topic-partition-offset` identifies the record too, but not a second one that the producer sent by repeating at the application level.'],
      c: ['key', 'Exactly once ends at the border of Kafka; beyond it: outbox and inbox.'], bad: ['lis'], on: ['p0'], note: 'DB commit ✓ … crash … Kafka commit ✗', m: ['both?', 'outbox + inbox', '@Transactional as magic'], hub: [['kafka', 'eos-external'], ['kafka', 'outbox']] },
    { tag: 'CASE', n: 'Rebalance loop', h: 'Case: everything is handled twice, and the lag grows',
      p: ['A listener calls a slow partner: 2 seconds per record. A poll delivers up to 500 records, which makes 1000 seconds. After 300 seconds (`max.poll.interval.ms`) the consumer counts as dead, its partitions go to another one, which starts at the last commit and fails in the same way. The log is full of `CommitFailedException` and “leaving group”; not a single batch is ever finished.',
          'Reckon it out: `max.poll.records` × slowest time per record must be clearly below `max.poll.interval.ms`. Here `max-poll-records: 50` is enough (100 s). Better still to give the partner a time limit and a circuit breaker, and if it is down, pause the container: `registry.getListenerContainer("billing").pause()` goes on polling without fetching records, so the consumer stays in the group. The ack mode RECORD in addition limits the repetition.'],
      c: ['warn', 'max.poll.records × time per record < max.poll.interval.ms.'], bad: ['con', 'lis'], o: { mem: { l: 'BUDGET 300 s', c: ['500 × 2 s = 1000 s ✗', '50 × 2 s = 100 s ✓'], hl: [1] } }, note: 'spring.kafka.consumer.max-poll-records: 50', m: ['long enough?', '50 × 2 s', '500 × 2 s'], hub: [['kafka', 'rebalancing']] },
    { tag: 'VERSION', n: 'Kafka 4', h: 'New in Kafka 4: no ZooKeeper, new group protocol, share groups',
      p: ['Kafka 4 runs only with KRaft. The new **consumer group protocol** (`group.protocol=consumer`) shifts the assignment to the broker and no longer stops all consumers in a rebalance; in the client `classic` is still the default. Spring Kafka 4 works with both.',
          '**Share groups** bring queue behaviour: several consumers read the **same** partition, and each record is acknowledged individually, with a lock time and a counter for deliveries. So more consumers than partitions make sense, at the price of the order. They have been production-ready since Kafka 4.2, in Spring Kafka from 4.1 with `ShareKafkaListenerContainerFactory`; Kafka 4.4 added a dead-letter queue for them. For events with order per key the normal consumer group remains right.'],
      v: 'Kafka 4.2 / 4.4', c: ['tip', 'Work list without order: share group. Events with order: consumer group.'], on: ['p0', 'con', 'lis'], note: 'group.protocol=consumer   ·   share group: ACCEPT | RELEASE | REJECT', m: ['what is new?', 'share groups', 'order expected'], hub: [['kafka', 'static-new-protocol']] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Testing: embedded broker, container, or none',
      p: ['The logic of a listener is a normal method: test it without Kafka. For the interplay (JSON, error handler, DLT), a real broker is needed: `@EmbeddedKafka` starts one in the test JVM, as our example does, in a few seconds; **Testcontainers** with `@ServiceConnection` uses the real image and is closer to production. `MockProducer` and `MockConsumer` are for code that uses the client directly.',
          'What matters is the error path. Send a broken record, and check that it lands in the DLT and that the **next** one is handled. Wait with `Awaitility` or a latch, never with `sleep`. And note for transactions with only one broker: the internal topic of the transactions wants three replicas by default; set `transaction.state.log.replication.factor=1` and `min.isr=1`, otherwise the first transaction just hangs.'],
      c: ['tip', 'One test with a broken record tells more than ten with good ones.'], on: ['con', 'lis', 'dlt'], note: 'send("{broken") → DLT has 1, next order is handled', m: ['how to test?', 'EmbeddedKafka | Testcontainers', 'Thread.sleep(5000)'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The container takes a lot of work off you, but its defaults are made for a quick start: `latest`, ten calls without pause, then skip, no protection against broken JSON. A production configuration needs four things: `ErrorHandlingDeserializer`, back-off, DLT, and a calculated `max-poll-records`.',
          'Here each record was handled on its own. If you want to calculate over many (sums per minute, joining orders and customers), you need state that survives a crash. That is what Kafka Streams is for, the next lesson.'],
      table: [['Topic', 'Rule'], ['send', 'look at the future; key = order'], ['concurrency', '≤ partitions, no own thread pool'], ['ack', 'BATCH may repeat a poll: be idempotent'], ['error', 'back-off + DLT, permanent ones at once'], ['JSON', 'ErrorHandlingDeserializer, fixed type'], ['long waits', 'retry topics, order is lost'], ['transactions', 'read_committed; database: outbox/inbox'], ['time', 'records × time < 5 min']],
      c: ['key', 'Wrap, back off, dead-letter, calculate the poll time.'], on: ['prod', 'p0', 'con', 'lis', 'dlt'], note: 'poll → (retry) → handle → commit | DLT', m: ['what remains?', '8 rules', 'the defaults'] },
  ],
  code: { title: 'JAVA', name: 'SpringKafkaDemo.java', lib: 'Spring Kafka 4.2 + Embedded Kafka 4.4 (Jackson 3)', vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'], note: 'A real Kafka broker in the same JVM: a good order, one with a temporary error, one with a permanent error, one with broken JSON, and another good one. The JVM flags only silence warnings.', src: `package shop;

import java.io.*;
import java.nio.ByteBuffer;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.*;
import org.springframework.context.annotation.*;
import org.springframework.kafka.annotation.*;
import org.springframework.kafka.config.ConcurrentKafkaListenerContainerFactory;
import org.springframework.kafka.core.*;
import org.springframework.kafka.listener.*;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.kafka.support.serializer.*;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.util.backoff.FixedBackOff;

public class SpringKafkaDemo {
    record Order(String id, int quantity) {}
    static final Queue<String> log = new ConcurrentLinkedQueue<>();
    static final CountDownLatch done = new CountDownLatch(3);
    static String servers;

    @Configuration @EnableKafka
    static class Config {
        @Bean ProducerFactory<String, Object> producerFactory() {
            return new DefaultKafkaProducerFactory<>(Map.of(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, servers, ProducerConfig.ACKS_CONFIG, "all"),
                    new StringSerializer(), new DelegatingByTypeSerializer(Map.of(byte[].class, new ByteArraySerializer(), Order.class, new JacksonJsonSerializer<>())));
        }
        @Bean KafkaTemplate<String, Object> template(ProducerFactory<String, Object> pf) { return new KafkaTemplate<>(pf); }
        @Bean ConsumerFactory<String, Order> consumerFactory() {
            var json = new JacksonJsonDeserializer<>(Order.class, false);          // false: do not trust type headers
            return new DefaultKafkaConsumerFactory<>(Map.of(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, servers, ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest"),
                    new StringDeserializer(), new ErrorHandlingDeserializer<>(json));
        }
        @Bean ConcurrentKafkaListenerContainerFactory<String, Order> kafkaListenerContainerFactory(ConsumerFactory<String, Order> cf, KafkaTemplate<String, Object> template) {
            var f = new ConcurrentKafkaListenerContainerFactory<String, Order>();
            f.setConsumerFactory(cf);
            f.setConcurrency(2);
            var toDlt = new DeadLetterPublishingRecoverer(template, (r, e) -> new TopicPartition(r.topic() + "-dlt", r.partition()));
            var handler = new DefaultErrorHandler(toDlt, new FixedBackOff(50, 2));                     // 1 attempt + 2 repeats
            handler.addNotRetryableExceptions(IllegalArgumentException.class);
            f.setCommonErrorHandler(handler);
            return f;
        }
        @Bean Billing billing() { return new Billing(); }
    }

    static class Billing {
        int dbErrors = 2;
        @KafkaListener(topics = "orders", groupId = "billing")
        void handle(Order order, @Header(KafkaHeaders.OFFSET) long offset) {
            log.add("offset " + offset + " " + order);
            if (order.quantity() < 1) throw new IllegalArgumentException("quantity " + order.quantity());
            if (order.quantity() == 7 && dbErrors-- > 0) throw new IllegalStateException("database away");
            done.countDown();
        }
    }

    static void demo() throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            @SuppressWarnings("unchecked") KafkaTemplate<String, Object> template = ctx.getBean(KafkaTemplate.class);
            var offsets = new ArrayList<String>();
            for (Object value : List.of(new Order("o1", 2), new Order("o2", 7), new Order("o3", 0), "{broken".getBytes(), new Order("o5", 1))) {
                var meta = template.send("orders", "ana", value).get(10, TimeUnit.SECONDS).getRecordMetadata();
                offsets.add(meta.partition() + "@" + meta.offset());
            }
            System.out.println("partition@offset: " + offsets);                    // one key, one partition
            done.await(20, TimeUnit.SECONDS);
        }
        log.forEach(System.out::println);
        try (var c = new KafkaConsumer<>(Map.<String, Object>of("bootstrap.servers", servers), new StringDeserializer(), new StringDeserializer())) {
            var partitions = List.of(new TopicPartition("orders-dlt", 0), new TopicPartition("orders-dlt", 1));
            c.assign(partitions); c.seekToBeginning(partitions);
            var dead = new ArrayList<ConsumerRecord<String, String>>();
            for (int i = 0; i < 40 && dead.size() < 2; i++) c.poll(Duration.ofMillis(500)).forEach(dead::add);
            for (var r : dead) System.out.println("DLT: " + r.value() + ", from offset " + ByteBuffer.wrap(r.headers().lastHeader(KafkaHeaders.DLT_ORIGINAL_OFFSET).value()).getLong()
                    + ", " + new String(r.headers().lastHeader(KafkaHeaders.DLT_EXCEPTION_CAUSE_FQCN).value()).replaceAll(".*\\\\.", ""));
        }
    }
    public static void main(String[] args) throws Exception {
        PrintStream out = System.out;
        System.setOut(new PrintStream(OutputStream.nullOutputStream()));            // the broker is talkative while it starts
        var broker = new EmbeddedKafkaKraftBroker(1, 2, "orders", "orders-dlt");
        broker.brokerProperty("group.initial.rebalance.delay.ms", "0");
        broker.afterPropertiesSet();
        System.setOut(out);
        servers = broker.getBrokersAsString();
        try { demo(); System.exit(0); } catch (Throwable e) { e.printStackTrace(); System.exit(1); }
    }
}`, out: `partition@offset: [0@0, 0@1, 0@2, 0@3, 0@4]
offset 0 Order[id=o1, quantity=2]
offset 1 Order[id=o2, quantity=7]
offset 1 Order[id=o2, quantity=7]
offset 1 Order[id=o2, quantity=7]
offset 2 Order[id=o3, quantity=0]
offset 4 Order[id=o5, quantity=1]
DLT: {"id":"o3","quantity":0}, from offset 2, IllegalArgumentException
DLT: {broken, from offset 3, DeserializationException` },
  codes: [
    { title: 'JAVA', name: 'KafkaTransactions.java', lib: 'Spring Kafka 4.2 + Embedded Kafka 4.4', vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'], note: 'Commit and abort over two topics, and what readers with the two isolation levels see. Offsets 1 and 3 are the markers.', src: `import java.io.*;
import java.time.Duration;
import java.util.*;
import org.apache.kafka.clients.consumer.*;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.*;
import org.springframework.kafka.core.*;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;

public class KafkaTransactions {
    static String servers;

    static List<String> read(String topic, String isolation) {
        Map<String, Object> cfg = Map.of("bootstrap.servers", servers, "isolation.level", isolation);
        var values = new ArrayList<String>(); var partition = new TopicPartition(topic, 0);
        try (var c = new KafkaConsumer<>(cfg, new StringDeserializer(), new StringDeserializer())) {
            c.assign(List.of(partition));                                          // no group: just read this partition
            c.seekToBeginning(List.of(partition));
            long end = c.endOffsets(List.of(partition)).get(partition);
            while (c.position(partition) < end) c.poll(Duration.ofMillis(200)).forEach(r -> values.add(r.value() + "@" + r.offset()));
        }
        return values;
    }

    static void demo() {
        var pf = new DefaultKafkaProducerFactory<String, String>(Map.of("bootstrap.servers", servers), new StringSerializer(), new StringSerializer());
        pf.setTransactionIdPrefix("shop-");                                        // makes the template transactional
        var template = new KafkaTemplate<>(pf);

        template.executeInTransaction(t -> { t.send("stock", "lamp -1"); t.send("bills", "bill 1"); return null; });
        try {
            template.executeInTransaction(t -> {
                t.send("stock", "chair -1");
                t.flush();                                                         // the record really is in the log now
                throw new IllegalStateException("no bill possible");
            });
        } catch (IllegalStateException e) { System.out.println("aborted: " + e.getMessage()); }
        template.executeInTransaction(t -> t.send("stock", "table -1"));
        try { template.send("stock", "outside"); } catch (IllegalStateException e) { System.out.println("send outside of a transaction: " + e.getClass().getSimpleName()); }

        System.out.println("read_uncommitted: " + read("stock", "read_uncommitted"));
        System.out.println("read_committed:   " + read("stock", "read_committed"));
        System.out.println("bills:            " + read("bills", "read_committed"));
        pf.destroy();
    }
    public static void main(String[] args) throws Exception {
        PrintStream out = System.out;
        System.setOut(new PrintStream(OutputStream.nullOutputStream()));
        var broker = new EmbeddedKafkaKraftBroker(1, 1, "stock", "bills");
        broker.brokerProperties(Map.of("transaction.state.log.replication.factor", "1", "transaction.state.log.min.isr", "1"));   // only one broker here
        broker.afterPropertiesSet();
        System.setOut(out);
        servers = broker.getBrokersAsString();
        try { demo(); System.exit(0); } catch (Throwable e) { e.printStackTrace(); System.exit(1); }
    }
}`, out: `aborted: no bill possible
send outside of a transaction: IllegalStateException
read_uncommitted: [lamp -1@0, chair -1@2, table -1@4]
read_committed:   [lamp -1@0, table -1@4]
bills:            [bill 1@0]` },
    { title: 'JAVA', name: 'OffsetsAndGroups.java', note: 'Plain Java: partitions distributed over a group, what is repeated after a crash with BATCH and RECORD, and the seek-back of the error handler.', src: `import java.util.*;

public class OffsetsAndGroups {
    /** Range-like assignment: partitions 0..n-1 spread over the members of a group. */
    static Map<String, List<Integer>> assign(int partitions, List<String> members) {
        var result = new TreeMap<String, List<Integer>>();
        members.forEach(m -> result.put(m, new ArrayList<>()));
        for (int p = 0; p < partitions; p++) result.get(members.get(p % members.size())).add(p);
        return result;
    }

    /** One partition, records 0..9, polled in batches of 4; the consumer dies once while it handles \`crashAt\`. */
    static String run(String ackMode, int crashAt) {
        int committed = 0; boolean crashed = false;
        var handled = new ArrayList<Integer>();
        while (committed < 10) {
            int position = committed;
            boolean died = false;
            while (position < 10 && !died) {
                int end = Math.min(position + 4, 10);                               // one poll()
                for (int offset = position; offset < end; offset++) {
                    if (offset == crashAt && !crashed) { crashed = died = true; break; }
                    handled.add(offset);
                    if (ackMode.equals("RECORD")) committed = offset + 1;           // the committed offset is the NEXT one to read
                }
                if (!died) { position = end; committed = end; }                     // BATCH: after the whole poll
            }
        }
        return handled.toString();
    }

    /** What the DefaultErrorHandler does with a failing record: seek back, try again, then recover and go on. */
    static List<String> withErrorHandler(List<String> records, int maxRetries) {
        var log = new ArrayList<String>(); var failures = new HashMap<Integer, Integer>();
        for (int offset = 0; offset < records.size(); ) {
            String r = records.get(offset);
            if (!r.startsWith("!")) { log.add(r); offset++; continue; }
            int n = failures.merge(offset, 1, Integer::sum);
            if (n <= maxRetries) log.add(r + n + " seek(" + offset + ")");
            else { log.add(r + n + " → DLT"); offset++; }
        }
        return log;
    }

    public static void main(String[] args) {
        for (var members : List.of(List.of("a"), List.of("a", "b"), List.of("a", "b", "c", "d")))
            System.out.println(members.size() + " consumer(s), 3 partitions: " + assign(3, members));
        System.out.println("BATCH,  crash at 6: " + run("BATCH", 6));
        System.out.println("RECORD, crash at 6: " + run("RECORD", 6));
        System.out.println(withErrorHandler(List.of("a", "!b", "c"), 2));
    }
}`, out: `1 consumer(s), 3 partitions: {a=[0, 1, 2]}
2 consumer(s), 3 partitions: {a=[0, 2], b=[1]}
4 consumer(s), 3 partitions: {a=[0], b=[1], c=[2], d=[]}
BATCH,  crash at 6: [0, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9]
RECORD, crash at 6: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
[a, !b1 seek(1), !b2 seek(1), !b3 → DLT, c]` },
    { title: 'YAML', name: 'application.yml', note: 'A production-like configuration with Spring Boot. The error handler is a bean: Boot takes it over if there is exactly one CommonErrorHandler.', src: `spring:
  kafka:
    bootstrap-servers: kafka1:9092,kafka2:9092,kafka3:9092
    producer:
      acks: all
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JacksonJsonSerializer
    consumer:
      group-id: billing
      auto-offset-reset: earliest          # default latest
      max-poll-records: 50                 # 50 x 2 s = 100 s < max.poll.interval.ms (300 s)
      isolation-level: read-committed      # default read-uncommitted
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JacksonJsonDeserializer
        spring.json.value.default.type: shop.Order
        spring.json.use.type.headers: false
    listener:
      concurrency: 3
      ack-mode: record                     # default batch
      observation-enabled: true            # traces go through the record headers` },
  ],
  quiz: [
    ['A listener always throws for one record. Nothing is configured. What does Spring Kafka 4 do?', ['Stops the container', 'Calls ten times without pause, then logs and skips', 'Sends to a DLT', 'Repeats for ever'], 1, 'FixedBackOff(0, 9), and the default recoverer only logs.'],
    ['Why is a try/catch in the listener no help against broken JSON?', ['Deserialisation happens in poll(), before the listener', 'JSON errors are Errors', 'Kafka deletes such records', 'The listener runs in another JVM'], 0, 'So ErrorHandlingDeserializer.'],
    ['Six partitions, three instances with `concurrency = 4`. How many consumers are idle?', ['0', '3', '6', '12'], 2, '12 consumers, 6 partitions.'],
  ],
  cheat: ['`send()` returns a future: check it. Key → partition → order.', 'Consumers ≤ partitions; no own threads in the listener.', 'Ack mode BATCH (default): a crash repeats up to one poll.', 'Default error handling: 10 calls without pause, then skipped. Configure `BackOff` + `DeadLetterPublishingRecoverer`.', '`ErrorHandlingDeserializer` around every deserialiser.', '`@RetryableTopic`: waits without blocking, loses order.', 'Transactions: only with `read_committed`, and only inside Kafka.', '`max.poll.records` × time < `max.poll.interval.ms` (5 min).', 'Share groups (Kafka 4.2+): queue behaviour, no order.'],
}),

'kafka-streams-java': lesson({
  min: 27,
  learn: ['Say what Kafka Streams is, and when a plain listener is enough', 'Tell KStream, KTable and GlobalKTable apart', 'Build a topology with filter, join, aggregate and window', 'Explain event time, stream time and grace', 'Know where state is stored and how it survives a crash', 'Test a topology in milliseconds with TopologyTestDriver'],
  met: ['Question', 'Streams part', 'Trap'],
  boxes: [['ord', 'orders', 'layers', 'topic, KStream'], ['cus', 'customers', 'layers', 'topic, KTable'], ['task', 'Task', 'gear', 'join, aggregate'], ['st', 'State store', 'db', 'RocksDB, local'], ['chg', 'Changelog', 'layers', 'compacted topic'], ['out', 'Result topic', 'chart', 'revenue-changes']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STORE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Revenue per customer, always up to date',
      p: ['You want the revenue per customer and the number of orders per minute, continuously, from the topic `orders`. With a `@KafkaListener` and a `HashMap` it takes ten lines, and it is wrong after the first restart: the map is empty, and the offsets have moved on. With several instances, each one only has the sums of its partitions, and after a rebalance the wrong ones.',
          '**Kafka Streams** is a Java library for precisely this: calculations with **state** on topics. It is not a cluster and not a server; your application contains the library, and you start more instances to scale. The concepts are covered in the Kafka course. This lesson shows the code, the pitfalls in Java, and how to test it without a broker.'],
      c: ['key', 'Kafka Streams = a library in your service; state is backed up in Kafka.'], on: ['ord', 'task', 'out'], f: [['ord', 'task', 'good', ''], ['task', 'out', 'good', '']],
      note: 'org.apache.kafka:kafka-streams   ·   no cluster of its own', m: ['sum after a restart?', 'state store + changelog', 'HashMap in the listener'], hub: [['kafka', 'streams-basics']] },
    { tag: 'CONCEPT', n: 'Topology', h: 'First describe, then run',
      p: ['With the `StreamsBuilder` you describe a graph: sources, processing steps, sinks. `builder.build()` gives a **Topology**; nothing has been read yet. Only `new KafkaStreams(topology, config).start()` starts threads. This is as with Java streams: the calls build a plan. Unlike there, the data never ends.',
          'The library divides the topology into **tasks**, one for each input partition. A task reads its partitions and has its own part of the state. The tasks are distributed over the threads of all instances with the same `application.id`, which is also the consumer group and the prefix of internal topics. Therefore: never change this id in operation, or all state starts from zero; and never use the same one for two different applications.'],
      c: ['warn', 'application.id = group, prefix of the internal topics, and identity of the state.'], on: ['ord', 'task', 'out'], note: 'StreamsBuilder → Topology → KafkaStreams.start()   ·   tasks = max(partitions)', m: ['when does it run?', 'start()', 'application.id changed'] },
    { tag: 'THEORY', n: 'KStream and KTable', h: 'The same topic, read as events or as state',
      p: ['A **KStream** treats each record as an event: `lamp 5`, `lamp 4` are two facts. A **KTable** treats it as an update: for the key `lamp`, 4 now applies. The value `null` is a **tombstone** and deletes the key. The second code tab turns a stream of five records into a table with two entries.',
          'The two are convertible: adding up a stream gives a table, and the changes of a table are again a stream (`toStream()`). A topic for a table should be **compacted** (`cleanup.policy=compact`): Kafka then keeps at least the last record of each key, which is enough to rebuild the table, as the second tab shows. Orders and clicks are streams; customers, prices and settings are tables. If you read a customer topic as a stream and count, you count changes, not customers.'],
      table: [['', 'KStream', 'KTable'], ['record is', 'an event', 'the newest value of the key'], ['null', 'normal value', 'deletes the key'], ['topic', 'retention by time', 'compacted'], ['example', 'orders', 'customers']],
      c: ['key', 'Stream = what happened. Table = what applies now.'], on: ['ord', 'cus'], o: { mem: { l: 'lamp 5, chair 2, lamp 4, chair null, table 9', c: ['lamp = 4', 'table = 9'], hl: [0, 1] } }, note: 'builder.stream("orders")   ·   builder.table("customers")', m: ['event or state?', 'stream | table', 'counting updates'], hub: [['kafka', 'ktables']] },
    { tag: 'CONCEPT', n: 'Stateless', h: 'Without state: filter, mapValues, branch',
      p: ['`filter`, `mapValues`, `flatMapValues`, `split().branch(…)`, `peek` and `merge` need nothing but the current record. The important difference is between `mapValues` and `map`: `map` **may** change the key. Kafka Streams cannot know if it did, so it marks the stream, and at the next `groupByKey` or `join` it writes everything into an internal **repartition topic** and reads it again.',
          'That costs network, disk and latency, and is often superfluous. So use `mapValues` whenever the key stays, and `groupByKey` rather than `groupBy`. If the key really has to change, for instance from customer to product, then one repartitioning is right: only thus does everything about one product come to the same task. `System.out.println(topology.describe())` shows whether there are more internal topics than you thought.'],
      c: ['tip', 'mapValues instead of map; look for “repartition” in topology.describe().'], on: ['ord', 'task'], note: '.map(…).groupByKey() → orders-…-repartition', m: ['key changed?', 'mapValues', 'map without need'] },
    { tag: 'SOLUTION', n: 'Aggregation', h: 'Aggregating: a table that keeps growing',
      p: ['`groupByKey(…).reduce(Long::sum, Materialized.as("revenue"))` gives a `KTable<String, Long>`. For each record the old value is read from the **state store**, the new one is calculated and stored. `count()` counts, `aggregate(init, adder)` can build any type. In the first code tab the result topic shows 50, 130, 330: each **change** is a new record, not only the final total.',
          'In operation you see fewer: the record cache collects updates of the same key until commit (every 30 s by default; with exactly-once every 100 ms) or until it is full. So do not rely on the number of outputs. The receiver must read the topic as a table: the last value counts. Adding up the results 50 + 130 + 330 would be a classic mistake. Specify the serdes explicitly (`Grouped.with`, `Materialized`), else you get a `ClassCastException` at run time.'],
      c: ['warn', 'Results are updates: overwrite, never add up.'], on: ['task', 'st', 'out'], f: [['task', 'st', 'good', '130 + 200']], o: { mem: { c: ['ana = 330', 'ben = null'], hl: [0] } }, note: 'revenue-changes: ana 50, ana 130, ana 330', m: ['how much so far?', 'reduce → KTable', '50 + 130 + 330'] },
    { tag: 'SOLUTION', n: 'Stream-table join', h: 'Join with a table: looking it up at this moment',
      p: ['`orders.join(customers, (order, city) -> …)` looks up the current value in the table for each order. Only the stream triggers: if the customer changes later, nothing is output. In the first code tab the very first order is **missing** in the result, since `ana` was not known yet; with `leftJoin` it would come with `city = null`. The later ones get Pune and then Delhi, depending on what applied at the time.',
          'With real topics the order between two topics is only approximately by timestamp: Streams prefers the older record as long as there is data for both (`max.task.idle.ms`). So plan for the missing customer. A **KTable–KTable join** outputs on changes of either side. A **KStream–KStream join** needs a time window (`JoinWindows`), because events only match if they are close together, for example order and payment within one hour.'],
      table: [['Join', 'triggered by', 'window'], ['stream–table', 'stream only', 'no'], ['table–table', 'both', 'no'], ['stream–stream', 'both', 'required'], ['stream–global table', 'stream only', 'no, any key']],
      c: ['key', 'A stream–table join sees the table as it is now, not as it will be.'], on: ['ord', 'cus', 'task', 'out'], f: [['cus', 'task', 'good', 'Pune'], ['ord', 'task', 'good', 'chair']], o: { mem: { l: 'JOINED', c: ['lamp: no customer yet ✗', 'chair @Pune', 'table @Delhi'], hl: [1, 2] } }, note: 'orders.leftJoin(customers, (o, city) -> o + "@" + (city == null ? "?" : city))', m: ['who triggers?', 'the stream', 'customer comes later'], hub: [['kafka', 'joins-repartition']] },
    { tag: 'PROBLEM', n: 'Co-partitioning', h: 'Same key, different partition: the join finds nothing',
      p: ['A task reads partition 2 of `orders` and partition 2 of `customers`. So `ana` must be in the same partition number in both topics. This requires: the same number of partitions, the same key (type and bytes), and the same partitioner. The second code tab calculates it: with 4 and 6 partitions, two of three keys are not found.',
          'If the number differs, Streams notices it at the start and throws a `TopologyException`. If the **partitioner** differs, for example because a Python or Go producer uses another hash function, or because the key is once `"17"` and once a long, it notices **nothing**, and matches are simply missing. Remedies: `repartition()` for one of the streams, or a **GlobalKTable**: every instance has the whole table, any key can be looked up, sensible for small tables such as countries or settings.'],
      c: ['warn', 'Number of partitions, key bytes and partitioner have to be the same.'], bad: ['cus'], on: ['ord', 'task'], o: { mem: { l: '4 AND 6 PARTITIONS', c: ['ana ✗', 'ben ✓', 'eva ✗'], hl: [0, 2] } }, note: 'builder.globalTable("countries")', m: ['why missing?', 'co-partitioning', 'librdkafka default partitioner'] },
    { tag: 'THEORY', n: 'Windows', h: 'Windows: sums per minute',
      p: ['**Tumbling** windows follow one another without gaps: each record belongs to one. **Hopping** windows overlap: 60 seconds long, a new one every 30, so each record is counted in two. **Sliding** windows look back from each record. **Session** windows end after a pause without activity and have variable length.',
          'The key of the result is `Windowed<String>`: key plus window. In the second code tab, records at the seconds 5, 50, 58 lie in the tumbling window `[0,60)`: the start is included, the end is not. Windows are aligned to the epoch in UTC, not to your start-up time: a daily window therefore begins at midnight UTC, i.e. at 05:30 in India. For days in local time you need your own window class, or you put the local date into the key.'],
      table: [['Type', 'Code', 'windows per record'], ['tumbling', '`TimeWindows.ofSizeWithNoGrace(1 min)`', '1'], ['hopping', '`… .advanceBy(30 s)`', 'size / advance'], ['sliding', '`SlidingWindows.…`', 'several'], ['session', '`SessionWindows.…`', '1, may merge']],
      c: ['key', 'Tumbling: one window per record. Hopping: several.'], on: ['task', 'st'], o: { mem: { l: 'WINDOWS', c: ['[0,60) = 3', '[60,120) = 2'], hl: [0] } }, note: '.windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(10)))', m: ['which minute?', 'tumbling | hopping', 'midnight UTC'], hub: [['kafka', 'windowing']] },
    { tag: 'THEORY', n: 'Time', h: 'Event time, stream time and grace',
      p: ['The minute an order belongs to is determined by its **timestamp** (event time), not by when it is processed. Otherwise the result would be different if you calculated it again. **Stream time** is the largest timestamp seen so far in the task. It only advances through records, and never goes back. If no records come, it stands still.',
          'A window stays open until stream time reaches the end plus **grace**. What comes later is dropped, visible only in the metric `dropped-records-total`. In the first code tab the order with second 50 arrives after second 66 but still counts, since the window closes only at 10:01:10. The one with second 55 after that is too late. How large should the grace be? As late as your real data are; mobile phones without a network may need hours.'],
      c: ['warn', 'Records later than end + grace are dropped silently.'], on: ['task', 'st'], bad: ['ord'], o: { mem: { l: 'STREAM TIME 10:01:11', c: ['10:00 closed', '10:01 open'], hl: [0] } }, note: 'closed ⇔ window end + grace ≤ stream time', m: ['too late?', 'end + grace', 'clock on the wall'] },
    { tag: 'SOLUTION', n: 'Suppress', h: 'Only the final result: suppress',
      p: ['Without further action you get an update for each change of a window: 1, 2, 3. For a dashboard that is fine, for an e-mail “3 orders in the minute” it is not. `suppress(Suppressed.untilWindowCloses(unbounded()))` holds back until the window is closed and outputs exactly one result. In the first code tab that is `ana[10:00] = 3`, as soon as the order of `ben` moves the time beyond 10:01:10.',
          'Here lies the most frequent puzzle of beginners: “my last window never appears.” It closes only when a **later record** arrives in the same partition. In the example, one hour passes on the wall clock and nothing happens. In tests you therefore send one more record with a late timestamp. In production with quiet topics, a heartbeat record into each partition helps, or a `Processor` with a wall-clock `Punctuator`.'],
      c: ['key', 'A window is closed by the next record, not by the clock.'], on: ['st', 'out'], o: { mem: { l: 'OUTPUT', c: ['10:01:06 —', '10:01:11 ana[10:00] 3', '+1 h wall clock —'], hl: [1] } }, note: '.suppress(Suppressed.untilWindowCloses(BufferConfig.unbounded()))', m: ['when final?', 'stream time', 'waiting without data'] },
    { tag: 'CONCEPT', n: 'State', h: 'State stores: local on disk, backed up in Kafka',
      p: ['A store is by default **RocksDB**, a key-value database in files under `state.dir`, or in memory with `Stores.inMemoryKeyValueStore`. Reading is local and fast. Each change also goes into a **changelog topic**, compacted. If an instance dies, another one takes the task over and rebuilds the store from the changelog.',
          'With 50 GB of state that takes a long time, and meanwhile these partitions stand still. Two remedies: `num.standby.replicas=1` keeps a warm copy on another instance, and in Kubernetes a **StatefulSet** with a persistent volume avoids rebuilding on every restart. RocksDB uses memory **outside** the heap; if the container limit is only calculated for the heap, the pod is killed with OOMKilled. Reading from outside works with interactive queries: `streams.store(…)`, but only for the partitions of this instance.'],
      c: ['tip', 'num.standby.replicas=1, persistent volume, and memory outside the heap.'], on: ['st', 'chg'], f: [['st', 'chg', 'good', 'each change'], ['chg', 'st', 'good', 'restore']], note: 'shop-revenue-changelog (compacted)   ·   state.dir=/data/streams', m: ['after a crash?', 'changelog, standby', 'OOMKilled by RocksDB'], hub: [['kafka', 'state-stores']] },
    { tag: 'SOLUTION', n: 'Exactly once', h: 'Exactly once with one line, and errors',
      p: ['`processing.guarantee=exactly_once_v2` puts reading, state and output into one Kafka transaction. The default is at least once: after a crash some records are added twice, and a sum is then wrong for good. For revenue one should therefore switch it on. The price is somewhat more latency, for consumers with `read_committed` only see results after the commit. A call to a REST service or a database in the topology is **not** included.',
          'There are three places for errors: the `deserialization.exception.handler` (default: stop the application; `LogAndContinue…` skips), the `processing.exception.handler` for exceptions in your lambdas, and the uncaught exception handler with the choice `REPLACE_THREAD`, `SHUTDOWN_CLIENT`, `SHUTDOWN_APPLICATION`. Without configuration a single broken record stops the thread, and after a restart it stops again: the poison message once more.'],
      c: ['warn', 'Default: at least once, and one broken record stops the thread.'], on: ['task', 'st', 'out'], note: 'processing.guarantee: exactly_once_v2', m: ['counted twice?', 'exactly_once_v2', 'REST call in mapValues'], hub: [['kafka', 'eos-pipeline']] },
    { tag: 'SOLUTION', n: 'Test', h: 'Testing: TopologyTestDriver',
      p: ['`new TopologyTestDriver(topology, config)` runs the topology without a broker, in one thread and in milliseconds. `createInputTopic` and `pipeInput(key, value, timestamp)` feed it, `readKeyValuesToList` reads the results, `getKeyValueStore` looks into the state. **You** decide on the time by the timestamps, so late records can be tested exactly. The first code tab is such a test.',
          'What it does not show: several partitions, repartitioning, rebalancing, caching (each change is output at once), the interleaving of two topics. For that you need one integration test with a real broker. For the driver to be usable, the topology has to be a method without side effects that returns a `Topology`, as in the example, and not a tangle in a `@PostConstruct` method.'],
      c: ['tip', 'static Topology topology() → test without a broker, time under control.'], on: ['ord', 'task', 'out'], note: 'orders.pipeInput("ana", "late:1", t0.plusSeconds(50))', m: ['how to test?', 'TopologyTestDriver', 'only with a cluster'] },
    { tag: 'TRADE-OFF', n: 'When', h: 'With Spring, and when not to use Streams at all',
      p: ['In Spring Boot, `@EnableKafkaStreams` is sufficient; you write a `@Bean KStream<…> pipeline(StreamsBuilder builder)`, and `spring.kafka.streams.*` configures it. Starting and stopping is done by the `StreamsBuilderFactoryBean`. In addition Spring Cloud Stream offers a functional binder.',
          'Streams is right if input **and** output are Kafka and state or time matters. For “read a record, call a service, store in PostgreSQL” a `@KafkaListener` is simpler and better controllable. If you need sources other than Kafka, very large state, or SQL for analysts, then **Flink** is stronger, but it is its own cluster. And if the data already are in a database and one update a minute is enough, `select customer, sum(…) group by customer` beats all of them.'],
      table: [['Task', 'Tool'], ['record → service → database', '`@KafkaListener`'], ['Kafka → join, sum → Kafka', 'Kafka Streams'], ['many sources, huge state, SQL', 'Flink'], ['once per minute is enough', 'SQL query']],
      c: ['tip', 'No state and no window: you do not need Streams.'], on: ['task'], note: '@Bean KStream<String, String> pipeline(StreamsBuilder builder) { … }', m: ['which tool?', 'state + Kafka on both sides', 'Streams for everything'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The code of a topology is short; what takes effort is the thinking: stream or table, which key, which time, how late. If these four questions have been answered, the lines almost write themselves, and the `TopologyTestDriver` shows quickly whether they are right.',
          'With that you know three families: JMS, AMQP and Kafka. The last lesson of the module compares them, adds SQS and the plain database table, and gives you a way to decide.'],
      table: [['Topic', 'Rule'], ['reading', 'events: KStream; current values: KTable'], ['key', 'mapValues instead of map'], ['join', 'same partitions, key and partitioner'], ['results', 'updates, never add them up'], ['window', 'event time; end + grace; closed by records'], ['state', 'changelog + standby + volume'], ['correctness', 'exactly_once_v2, handlers for errors']],
      c: ['key', 'Stream or table? Which key? Which time? How late?'], on: ['ord', 'cus', 'task', 'st', 'out'], note: 'stream → group → window → aggregate → toStream → to', m: ['what remains?', '7 rules', 'state in a HashMap'] },
  ],
  code: { title: 'JAVA', name: 'OrderStreams.java', lib: 'Kafka Streams 4.4 (TopologyTestDriver)', vm: ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'], note: 'Join with a table, revenue per customer, orders per minute with grace and suppress, all without a broker. The timestamps are given, so the late records are always equally late.', src: `import java.time.*;
import java.util.*;
import org.apache.kafka.common.serialization.*;
import org.apache.kafka.streams.*;
import org.apache.kafka.streams.kstream.*;
import org.apache.kafka.streams.state.*;

public class OrderStreams {
    static Topology topology() {
        var builder = new StreamsBuilder();
        var text = Consumed.with(Serdes.String(), Serdes.String());
        KTable<String, String> customers = builder.table("customers", text, Materialized.as(Stores.inMemoryKeyValueStore("customers-store")));   // latest value per key
        KStream<String, String> orders = builder.stream("orders", text);           // customer → "item:cents"

        orders.filter((customer, order) -> order.contains(":"))
              .join(customers, (order, city) -> order + "@" + city)                 // looks up the table at this moment
              .to("orders-with-city", Produced.with(Serdes.String(), Serdes.String()));

        orders.filter((customer, order) -> order.contains(":"))
              .mapValues(order -> Long.parseLong(order.split(":")[1]))              // the key stays, so no repartitioning
              .groupByKey(Grouped.with(Serdes.String(), Serdes.Long()))
              .reduce(Long::sum, Materialized.<String, Long>as(Stores.inMemoryKeyValueStore("revenue")).withValueSerde(Serdes.Long()))
              .toStream().to("revenue-changes", Produced.with(Serdes.String(), Serdes.Long()));

        orders.groupByKey()
              .windowedBy(TimeWindows.ofSizeAndGrace(Duration.ofMinutes(1), Duration.ofSeconds(10)))
              .count(Materialized.<String, Long>as(Stores.inMemoryWindowStore("per-minute", Duration.ofMinutes(5), Duration.ofMinutes(1), false)))
              .suppress(Suppressed.untilWindowCloses(Suppressed.BufferConfig.unbounded()))   // only the final result
              .toStream((w, n) -> w.key() + "[" + w.window().startTime().atZone(ZoneOffset.UTC).toLocalTime() + "]")
              .to("final-per-minute", Produced.with(Serdes.String(), Serdes.Long()));
        return builder.build();
    }

    public static void main(String[] args) {
        var config = new Properties();
        config.put(StreamsConfig.APPLICATION_ID_CONFIG, "shop"); config.put(StreamsConfig.BOOTSTRAP_SERVERS_CONFIG, "not-used:9092");
        config.put(StreamsConfig.DEFAULT_KEY_SERDE_CLASS_CONFIG, Serdes.StringSerde.class); config.put(StreamsConfig.DEFAULT_VALUE_SERDE_CLASS_CONFIG, Serdes.StringSerde.class);
        config.put(StreamsConfig.STATE_DIR_CONFIG, System.getProperty("java.io.tmpdir") + "/streams-demo");

        Instant t0 = Instant.parse("2026-01-01T10:00:00Z");
        try (var driver = new TopologyTestDriver(topology(), config, t0)) {
            var str = new StringSerializer(); var strD = new StringDeserializer(); var lngD = new LongDeserializer();
            var customers = driver.createInputTopic("customers", str, str); var orders = driver.createInputTopic("orders", str, str);
            var withCity = driver.createOutputTopic("orders-with-city", strD, strD);
            var revenue = driver.createOutputTopic("revenue-changes", strD, lngD); var perMinute = driver.createOutputTopic("final-per-minute", strD, lngD);

            orders.pipeInput("ana", "lamp:50", t0);                                 // the table does not know ana yet
            customers.pipeInput("ana", "Pune", t0);
            orders.pipeInput("ana", "chair:80", t0.plusSeconds(20));
            customers.pipeInput("ana", "Delhi", t0.plusSeconds(30));
            orders.pipeInput("ana", "table:200", t0.plusSeconds(65));               // next window
            orders.pipeInput("ben", "broken", t0.plusSeconds(66));
            System.out.println("joined:  " + withCity.readValuesToList());
            System.out.println("revenue: " + revenue.readKeyValuesToList());
            KeyValueStore<String, Long> store = driver.getKeyValueStore("revenue");
            System.out.println("store:   ana = " + store.get("ana") + ", ben = " + store.get("ben"));

            System.out.println("windows after 10:01:06 " + perMinute.readKeyValuesToList());
            orders.pipeInput("ana", "late:1", t0.plusSeconds(50));                  // late, but inside the grace period
            orders.pipeInput("ben", "x:1", t0.plusSeconds(71));                     // stream time passes 10:01:10: window closes
            System.out.println("windows after 10:01:11 " + perMinute.readKeyValuesToList());
            orders.pipeInput("ana", "too late:1", t0.plusSeconds(55));
            driver.advanceWallClockTime(Duration.ofHours(1));                       // wall clock does not close windows
            System.out.println("wall clock + 1 h       " + perMinute.readKeyValuesToList());
        }
        System.exit(0);
    }
}`, out: `joined:  [chair:80@Pune, table:200@Delhi]
revenue: [KeyValue(ana, 50), KeyValue(ana, 130), KeyValue(ana, 330)]
store:   ana = 330, ben = null
windows after 10:01:06 []
windows after 10:01:11 [KeyValue(ana[10:00], 3)]
wall clock + 1 h       []` },
  codes: [
    { title: 'JAVA', name: 'StreamTable.java', noviz: true, note: 'The ideas in plain Java: stream to table, compaction, tumbling and hopping windows with grace, and why joins need the same number of partitions.', src: `import java.util.*;

public class StreamTable {
    record Rec(String key, Integer value, long ts) {}

    /** Stream → table: the last value per key; null (a tombstone) deletes the key. */
    static Map<String, Integer> table(List<Rec> stream) {
        var t = new TreeMap<String, Integer>();
        for (Rec r : stream) if (r.value() == null) t.remove(r.key()); else t.put(r.key(), r.value());
        return t;
    }
    /** Log compaction: of each key only the last record has to stay, and the table is still the same. */
    static List<Rec> compact(List<Rec> log) {
        var last = new HashMap<String, Integer>();
        for (int i = 0; i < log.size(); i++) last.put(log.get(i).key(), i);
        var out = new ArrayList<Rec>();
        for (int i = 0; i < log.size(); i++) if (last.get(log.get(i).key()) == i) out.add(log.get(i));
        return out;
    }

    /** Sums per window, with event time, stream time and a grace period. */
    static class WindowedSum {
        final long size, advance, grace; long streamTime = Long.MIN_VALUE; int dropped;
        final TreeMap<String, Integer> sums = new TreeMap<>();
        WindowedSum(long size, long advance, long grace) { this.size = size; this.advance = advance; this.grace = grace; }
        void add(Rec r) {
            streamTime = Math.max(streamTime, r.ts());                             // only records move the time, and only forwards
            for (long start = Math.max(0, (r.ts() / advance) * advance - size + advance); start <= r.ts(); start += advance) {
                if (start + size + grace <= streamTime) { dropped++; continue; }   // window closed
                sums.merge(r.key() + "[" + start + "," + (start + size) + ")", r.value(), Integer::sum);
            }
        }
    }

    public static void main(String[] args) {
        var log = List.of(new Rec("lamp", 5, 0), new Rec("chair", 2, 1), new Rec("lamp", 4, 2), new Rec("chair", null, 3), new Rec("table", 9, 4));
        System.out.println("as a table:      " + table(log));
        System.out.println("compacted:       " + compact(log).stream().map(r -> r.key() + "=" + r.value()).toList() + " → " + table(compact(log)));

        var tumbling = new WindowedSum(60, 60, 10); var hopping = new WindowedSum(60, 30, 10);
        for (Rec r : List.of(new Rec("ana", 1, 5), new Rec("ana", 1, 50), new Rec("ana", 1, 65), new Rec("ana", 1, 58), new Rec("ana", 1, 75), new Rec("ana", 1, 59))) { tumbling.add(r); hopping.add(r); }
        System.out.println("tumbling 60:     " + tumbling.sums + ", dropped " + tumbling.dropped);
        System.out.println("hopping 60/30:   " + hopping.sums + ", dropped " + hopping.dropped);

        // joining needs equal keys in the same partition number: both topics need the same number of partitions
        for (int partitions : new int[]{4, 6}) {
            var sb = new StringBuilder("orders with 4 partitions, customers with " + partitions + ": ");
            for (String key : List.of("ana", "ben", "eva")) sb.append(key).append(Math.floorMod(key.hashCode(), 4) == Math.floorMod(key.hashCode(), partitions) ? " found, " : " NOT FOUND, ");
            System.out.println(sb.substring(0, sb.length() - 2));
        }
    }
}`, out: `as a table:      {lamp=4, table=9}
compacted:       [lamp=4, chair=null, table=9] → {lamp=4, table=9}
tumbling 60:     {ana[0,60)=3, ana[60,120)=2}, dropped 1
hopping 60/30:   {ana[0,60)=3, ana[30,90)=5, ana[60,120)=2}, dropped 1
orders with 4 partitions, customers with 4: ana found, ben found, eva found
orders with 4 partitions, customers with 6: ana NOT FOUND, ben found, eva NOT FOUND` },
    { title: 'YAML', name: 'application.yml', note: 'Kafka Streams with Spring Boot and @EnableKafkaStreams.', src: `spring:
  kafka:
    bootstrap-servers: kafka1:9092,kafka2:9092,kafka3:9092
    streams:
      application-id: shop-revenue         # group, prefix of internal topics: never change it
      state-dir: /data/streams             # persistent volume
      properties:
        processing.guarantee: exactly_once_v2
        num.standby.replicas: 1
        num.stream.threads: 2
        default.key.serde: org.apache.kafka.common.serialization.Serdes$StringSerde
        default.value.serde: org.apache.kafka.common.serialization.Serdes$StringSerde
        deserialization.exception.handler: org.apache.kafka.streams.errors.LogAndContinueExceptionHandler` },
  ],
  quiz: [
    ['The topic contains `ana 50`, `ana 130`, `ana 330` as output of a `reduce`. What is the revenue of ana?', ['510', '330', '50', '170'], 1, 'These are updates; the last one counts.'],
    ['The last window with `suppress` is never output in the test. Why?', ['The store is broken', 'No later record has moved the stream time beyond end + grace', 'suppress needs a DLQ', 'The driver is too slow'], 1, 'Send one more record with a later timestamp.'],
    ['A stream–table join finds no customer although the key exists. What do you check first?', ['The size of the heap', 'The version of Java', 'Partition count, key bytes and partitioner of both topics', 'The log level'], 2, 'Co-partitioning: a task only sees its own partition number.'],
  ],
  cheat: ['Library, no cluster; `application.id` = group + state identity.', 'KStream = events, KTable = newest value per key, `null` deletes.', '`mapValues`/`groupByKey` avoid repartition topics.', 'Stream–table join: only the stream triggers; `leftJoin` for missing ones.', 'Co-partitioned: same number, same key bytes, same partitioner; small table: `GlobalKTable`.', 'Window closed when stream time ≥ end + grace; only records move the time.', 'State: RocksDB + changelog; standby replicas, volume.', '`exactly_once_v2`; error handlers, else one record stops the thread.', 'Test: `TopologyTestDriver`.'],
}),

'choosing-broker': lesson({
  min: 23,
  learn: ['Ask the questions that decide between queue and log', 'Compare RabbitMQ, Kafka, SQS/SNS and JMS by behaviour, not by fashion', 'Say what a slow message does in a queue and in a partition', 'Build a job queue in the database with SKIP LOCKED, and know its limits', 'Use SQS from Java with visibility timeout, DLQ and FIFO groups', 'Justify a choice in an interview, with numbers'],
  met: ['Question', 'Criterion', 'Trap'],
  boxes: [['need', 'Requirement', 'user', 'what has to happen?'], ['tab', 'Database table', 'db', 'SKIP LOCKED'], ['rab', 'RabbitMQ', 'route', 'routing, single message'], ['kaf', 'Kafka', 'layers', 'log, replay'], ['sqs', 'SQS + SNS', 'globe', 'without operation'], ['jms', 'JMS broker', 'gear', 'already there']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'NOTES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“We need Kafka”, says the team with 200 e-mails a day',
      p: ['Few decisions are made as often by fashion as this one. A team wants to send e-mails outside the request, and three weeks later runs a Kafka cluster with three brokers, monitoring and somebody on call. Another one builds an analysis with ten consumers and replay on a classic queue, and copies every message ten times.',
          'All the brokers of this module can “transport messages”. They differ in what happens **afterwards**: who remembers what has been done, what a failing message does to the following ones, whether one can go back. So this lesson begins with the questions, not with the products. And the first question is whether you need a broker at all.'],
      c: ['key', 'First behaviour, then product. And first: is a table enough?'], on: ['need'], note: '200 mails/day = 0.002 per second', m: ['what is needed?', 'behaviour', 'by popularity'] },
    { tag: 'CONCEPT', n: 'Five questions', h: 'Five questions that decide almost everything',
      p: ['**1.** Is it a work list (commands, done once) or a history (events, read by many, perhaps again later)? **2.** Is order per key required? **3.** How different are the processing times, and must a single message be able to wait or be repeated without stopping others? **4.** How much: 10 per second, or 100 000? **5.** Who operates it, and what is already there?',
          'Only after that come features: priorities, delays, routing, protocols for other languages, transactions with other queues. Notice that throughput is only number four. A single RabbitMQ or Artemis node manages some ten thousand small messages per second, a database table several hundred to a few thousand. Most business applications have fewer than a hundred per second at their peak.'],
      c: ['tip', 'Write down the five answers before a product name is mentioned.'], on: ['need'], o: { mem: { l: 'QUESTIONS', c: ['1 work list | history', '2 order per key', '3 slow ones', '4 rate', '5 operation'], hl: [0] } }, note: '10 million orders a day ≈ 116 per second on average', m: ['what first?', '5 questions', 'features first'] },
    { tag: 'THEORY', n: 'Slow message', h: 'One slow message: the queue flows round it, the partition stands still',
      p: ['The first code tab has six jobs, one of which takes 60 seconds. With a **queue** and two workers, one is busy with it, and the other one does the rest within 5 seconds. But the second job of `a` is finished before the first one: the order per key is lost. With a **log** and two partitions, everything behind the slow job in the same partition waits: 61, 62, 63, 64 seconds. In return the order is right.',
          'This is the core of the difference, and it is not a question of quality. Per-message handling (each one has its own ack, retry, delay) and order per key are opposites. So image processing and e-mails belong in a queue, account movements and state changes into a log. More partitions make the effect smaller, but do not remove it.'],
      c: ['key', 'Queue: free worker takes the next. Log: the key decides, and one behind the other.'], on: ['rab', 'kaf'], bad: ['kaf'], o: { mem: { l: 'FINISHED AT', c: ['queue: 60 1 2 3 4 5', 'log: 60 1 61 62 63 64'], hl: [1] } }, note: 'queue: order false   ·   log: order true', m: ['one is slow?', 'queue flows', 'slow calls in a partition'] },
    { tag: 'SOLUTION', n: 'Database table', h: 'Zero new systems: a table as a queue',
      p: ['A table `job` with status, number of attempts and `run_at`. A worker takes an entry with `select … where status = \'NEW\' and run_at <= now() … for update skip locked`. **SKIP LOCKED** makes the difference: rows locked by other workers are skipped instead of waited for. The second code tab shows two workers with two different jobs, and a third one who gets nothing.',
          'What you get for free: job and order in **one transaction**, thus no outbox; delay and priority by a column and `order by`; looking into it by SQL; backups. If the worker crashes, the lock disappears with the connection. PostgreSQL, MySQL 8, Oracle, SQL Server (`READPAST`) and H2 can do this. In Java there are finished libraries, such as JobRunr or db-scheduler, and Spring Modulith’s event publication registry.'],
      c: ['key', 'for update skip locked: a queue with transaction, delay and SQL.'], on: ['tab'], f: [['need', 'tab', 'good', 'order + job']], o: { mem: { l: 'JOB', c: ['1 DONE', '2 locked by worker 2', '— worker 3: nothing'], hl: [1] } }, note: 'insert into orders …; insert into job …; commit', m: ['is it enough?', 'SKIP LOCKED', 'broker for 200 mails'] },
    { tag: 'TRADE-OFF', n: 'Limits', h: 'Where the table ends',
      p: ['Each job means an insert, at least one update and later a delete. In PostgreSQL that leaves dead rows, and the autovacuum must keep up; from several thousand jobs per second on, the queue disturbs the real business of the database. Workers have to **poll**, so there is latency of up to one interval (`LISTEN/NOTIFY` helps). And the lock lasts as long as the work: ten minutes of work means a transaction open for ten minutes.',
          'For long jobs you therefore change it: set the status to `RUNNING` with `locked_until`, commit, work, then `DONE`; whoever finds an expired `locked_until` may take the job. That is the visibility timeout, built by hand. The most important limit is organisational: if **other teams or services** should read the messages, a shared table is a shared database. Then a broker is the right thing.'],
      c: ['warn', 'Not for: several services, > 1000/s, or transactions that stay open for minutes.'], on: ['tab'], bad: ['tab'], note: 'update job set status = \'RUNNING\', locked_until = now() + interval \'5 minutes\'', m: ['until when?', 'one service, < 1000/s', 'queue between teams'] },
    { tag: 'CASE', n: 'RabbitMQ', h: 'RabbitMQ: when each message counts by itself',
      p: ['Choose it for **work lists** and flexible distribution: routing by patterns, priorities, delays, an ack per message, request–reply, many languages by AMQP, MQTT for devices. Quorum queues are replicated safely, and one node with little memory is enough to start with. New consumers are pushed messages without delay, typically within a few milliseconds.',
          'Its limits: what has been read is gone (except with streams), a second reader needs a second queue with a copy, order per key has to be built. And it is happiest when the queues are **short**; millions of waiting messages are possible, but not its strength. Many teams use it for years without a specialist, which is an argument too.'],
      c: ['tip', 'Commands, routing, delays, varying duration → RabbitMQ.'], on: ['rab'], o: { mem: { l: 'GOOD AT', c: ['routing', 'ack per message', 'delay, priority', 'many languages'], hl: [] } }, note: 'topic exchange + quorum queue + DLX', m: ['which strength?', 'single message', 'replay needed'] },
    { tag: 'CASE', n: 'Kafka', h: 'Kafka: when the history counts',
      p: ['Choose it for **events** with many readers, replay, order per key, high rates, and as a backbone for data: Connect for databases, Debezium for changes, Streams and Flink for calculating. An additional consumer hardly costs anything. A new service can work through the past year if it was kept, on tiered storage if need be.',
          'The price: partitions must be planned, and the number can only be increased with side effects; one failing record holds up a partition; there are no priorities and no built-in delay; the clients are complicated (rebalancing, offsets), and somebody has to operate the cluster or pay for MSK, Confluent or another provider. **Share groups** close part of the gap to the queue, but if a queue is all you need, it is still a big engine for a small trip.'],
      c: ['tip', 'Events, several teams, replay, order per key, high rate → Kafka.'], on: ['kaf'], o: { mem: { l: 'GOOD AT', c: ['replay', 'order per key', 'many readers', '100 000/s'], hl: [] } }, note: 'topic, 12 partitions, retention 7 days … for ever', m: ['which strength?', 'history', 'priority, delay'], hub: [['kafka', 'kafka-vs-queues']] },
    { tag: 'CASE', n: 'SQS and SNS', h: 'SQS and SNS: a queue without operation',
      p: ['On AWS, **SQS** is a queue with no servers: created in seconds, paid per request, practically unlimited in throughput for the standard type. The consumer fetches by **long polling** (`waitTimeSeconds` up to 20), and a fetched message is invisible for the **visibility timeout** (default 30 s, maximum 12 h). `maxReceiveCount` in the redrive policy moves it to the DLQ. Fan-out: **SNS** topic → one SQS queue per service. Messages: up to 1 MiB, retention at most 14 days, delay at most 15 minutes.',
          'The **standard** type delivers at least once and only roughly in order. **FIFO** queues preserve the order per `MessageGroupId` and discard duplicates with the same deduplication id within 5 minutes, with lower throughput. There is no replay. In Java: AWS SDK v2, or Spring Cloud AWS with `@SqsListener`. Details are in the AWS module.'],
      table: [['', 'SQS standard', 'SQS FIFO'], ['order', 'roughly', 'per message group'], ['duplicates', 'possible', 'discarded for 5 min on sending'], ['throughput', 'practically unlimited', 'limited'], ['DLQ', 'maxReceiveCount', 'maxReceiveCount']],
      c: ['tip', 'On AWS and only a work list: SQS first.'], on: ['sqs'], note: 'SNS order-placed → SQS billing, SQS mail, SQS stats', m: ['who operates it?', 'nobody', 'replay, > 14 days'] },
    { tag: 'PROBLEM', n: 'Visibility timeout', h: 'The trap with SQS: work longer than the timeout',
      p: ['A video job takes 4 minutes, the visibility timeout is 30 seconds. After 30 seconds a second worker gets the same message, after 60 a third one. All of them convert the same video. When the first one has finished, it deletes the message, perhaps with a receipt handle that is no longer the newest. After three receipts it is in the DLQ, although nothing has failed.',
          'Set the timeout to a multiple of the normal duration, or extend it during the work with `ChangeMessageVisibility`, as a heartbeat; Spring Cloud AWS offers `Visibility` as a parameter for this. AWS recommends six times the function’s timeout for Lambda. And delete individually after success, never the whole batch if one of ten has failed. The same thought applies to `max.poll.interval.ms` in Kafka and `locked_until` in your own table: **every** lock with a time limit needs one that is longer than the work.'],
      c: ['warn', 'Timeout < working time = the same work several times at once.'], bad: ['sqs'], o: { mem: { l: '4 MIN OF WORK, 30 S TIMEOUT', c: ['0:00 worker 1', '0:30 worker 2', '1:00 worker 3', '1:30 → DLQ'], hl: [3] } }, note: 'ChangeMessageVisibility(receiptHandle, 60) every 30 s', m: ['how long hidden?', 'longer than the work', 'default 30 s'] },
    { tag: 'CASE', n: 'Others', h: 'JMS brokers, Redis, Pulsar, NATS and the cloud',
      p: ['**JMS** (IBM MQ, Artemis): if it is there and people know it, or XA and mainframe connections are required. For a new system without such constraints there is rarely a reason. **Redis Streams**: sensible if Redis is already running and a loss of the last second is bearable, since it writes to disk asynchronously. Redis **Pub/Sub** stores nothing at all: whoever is offline misses it.',
          '**Pulsar** combines queue and log and separates storage from brokers, but is more work to operate. **NATS JetStream** is small and fast, popular in Kubernetes surroundings. Google **Pub/Sub** and Azure **Service Bus** are what SQS/SNS are on AWS; Service Bus also has sessions, transactions and speaks AMQP 1.0, so that it works with JMS clients. If you know the ideas from the first lesson, you find ack, lock time, DLQ and order again in all of them, just with other names.'],
      c: ['key', 'Different names, the same four places: ack, attempts, DLQ, order.'], on: ['jms', 'sqs'], note: 'Redis Pub/Sub: no storage   ·   Redis Streams: log with groups', m: ['anything else?', 'what is already there', 'Redis Pub/Sub for orders'] },
    { tag: 'CONCEPT', n: 'Table', h: 'The comparison on one page',
      p: ['Use the table to find what **excludes** a candidate, rather than counting points. If replay is required, classic queues and SQS are out. If priorities are required, Kafka is out. If nobody can operate a cluster, then only managed services or the database remain.',
          'The first code tab does the same with sets: `replay + priority + routing` leaves nobody over. That happens in reality too, and the answer is not to bend one product but to combine two: events in Kafka, and behind it a service that puts jobs into a queue. Or you ask whether the third requirement is meant seriously. Requirements lists often contain wishes that nobody will use.'],
      table: [['', 'table', 'RabbitMQ', 'Kafka', 'SQS'], ['replay', 'if kept', 'streams only', 'yes', 'no'], ['order per key', 'own logic', 'by hand', 'yes', 'FIFO'], ['ack per message', 'yes', 'yes', 'share groups', 'yes'], ['delay', 'any', 'TTL + DLX', 'no', '15 min'], ['priority', 'yes', 'yes', 'no', 'no'], ['with DB transaction', '**yes**', 'no', 'no', 'no'], ['operation', 'none new', 'small', 'large', 'none']],
      c: ['key', 'Look for the row that excludes a candidate.'], on: ['tab', 'rab', 'kaf', 'sqs'], note: 'replay + priority + routing → []', m: ['who drops out?', 'exclusion', 'points added up'] },
    { tag: 'CASE', n: 'Examples', h: 'Four systems, four answers',
      p: ['**A shop, one Boot application, mails and invoices as PDF**: job table with db-scheduler or JobRunr. No broker. **Image service: uploads, 1 to 90 seconds each, on AWS**: SQS standard, visibility timeout of 10 minutes, DLQ after 3, scale by queue length. **Bank: 15 services, account movements, audit, fraud detection**: Kafka, key = account, long retention, outbox in each service.',
          '**Logistics: 40 warehouses, messages by region and type, urgent ones first, partners in Go and PHP**: RabbitMQ with a topic exchange, quorum queues, priority. In each of these cases one or two requirements were decisive: the transaction, the different duration, the replay, the routing. In an interview say precisely that: “Because the invoices need X, I take Y; if Z were added, I would change to W.”'],
      table: [['System', 'decisive', 'choice'], ['one application, mails', 'transaction, no operation', 'job table'], ['images on AWS', 'varying duration', 'SQS'], ['bank, 15 services', 'order, replay, audit', 'Kafka'], ['logistics', 'routing, priority', 'RabbitMQ']],
      c: ['tip', 'Because of X I take Y; if Z came along, I would change to W.'], on: ['tab', 'sqs', 'kaf', 'rab'], note: 'requirement → exclusion → choice → point of change', m: ['why this one?', 'one decisive requirement', '“industry standard”'] },
    { tag: 'SOLUTION', n: 'Keep it changeable', h: 'Changing later: put an interface in front, but a thin one',
      p: ['Business code should not know a `ConsumerRecord` or `Channel`. A small interface `OrderEvents.publish(OrderPlaced e)` and a listener class that only converts and calls a service are enough. Then the switch from the table to a broker is a matter of days. Spring Cloud Stream and Spring Integration offer such an abstraction ready-made, at the price of an additional layer when debugging.',
          'But do not believe that the products then become interchangeable. Order, repeats and the DLQ behave differently, and the abstraction does not hide that. What really stays portable are the good habits: idempotent consumers, message ids, versioned JSON or Avro, an outbox. Whoever has these can change the broker. Whoever relies on “FIFO, once, immediately” is tied to it for ever.'],
      c: ['key', 'Idempotence and message ids are portable; order and repeats are not.'], on: ['need', 'tab', 'rab'], note: 'interface OrderEvents { void publish(OrderPlaced e); }', m: ['and later?', 'thin interface', 'wrapping everything'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The path: is a table enough? If not: work list or history? Work list: SQS in the cloud, RabbitMQ on your own. History with several readers: Kafka, preferably managed. JMS where it already is. Whatever you take, the recipe of the first lesson stays the same: at least once, idempotent, limited attempts, DLQ with an alarm.',
          'With that the messaging module is complete. The next one looks at the other side of communication: APIs beyond REST, with gRPC, GraphQL and WebSockets.'],
      table: [['Situation', 'Choice'], ['one service, < 1000/s', 'table + SKIP LOCKED'], ['work list in the cloud', 'SQS (+ SNS)'], ['work list, routing, delay, priority', 'RabbitMQ'], ['events, replay, order per key, many readers', 'Kafka'], ['already IBM MQ / Artemis', 'JMS'], ['both', 'Kafka for events, queue for jobs']],
      c: ['key', 'Table → queue → log: take the next step only when a requirement forces you.'], on: ['tab', 'rab', 'kaf', 'sqs', 'jms'], note: 'smallest system that fulfils the decisive requirement', m: ['what remains?', '6 lines', 'Kafka by default'] },
  ],
  code: { title: 'JAVA', name: 'SlowMessage.java', note: 'One job of 60 seconds in a queue and in a partitioned log, and the choice by exclusion as sets.', src: `import java.util.*;

public class SlowMessage {
    record Job(String key, int seconds) {}

    /** Queue: whoever is free takes the next message. */
    static int[] queue(List<Job> jobs, int workers) {
        int[] freeAt = new int[workers], finished = new int[jobs.size()];
        for (int i = 0; i < jobs.size(); i++) {
            int w = 0;
            for (int k = 1; k < workers; k++) if (freeAt[k] < freeAt[w]) w = k;
            finished[i] = freeAt[w] += jobs.get(i).seconds();
        }
        return finished;
    }
    /** Log: the key decides on the partition, and one partition is handled strictly one after another. */
    static int[] log(List<Job> jobs, int partitions) {
        int[] freeAt = new int[partitions], finished = new int[jobs.size()];
        for (int i = 0; i < jobs.size(); i++) {
            int p = Math.floorMod(jobs.get(i).key().hashCode(), partitions);
            finished[i] = freeAt[p] += jobs.get(i).seconds();
        }
        return finished;
    }
    /** Does a later message of the same key finish before an earlier one? */
    static boolean ordered(List<Job> jobs, int[] finished) {
        for (int i = 0; i < jobs.size(); i++) for (int j = i + 1; j < jobs.size(); j++)
            if (jobs.get(i).key().equals(jobs.get(j).key()) && finished[j] < finished[i]) return false;
        return true;
    }

    enum Need { REPLAY, ORDER_PER_KEY, MANY_READERS, HIGH_RATE, ROUTING, PER_MESSAGE_RETRY, DELAY, PRIORITY, NO_OPERATIONS, SAME_TRANSACTION }
    static final Map<String, Set<Need>> GOOD_AT = new TreeMap<>(Map.of(
            "Kafka", EnumSet.of(Need.REPLAY, Need.ORDER_PER_KEY, Need.MANY_READERS, Need.HIGH_RATE),
            "RabbitMQ", EnumSet.of(Need.ROUTING, Need.PER_MESSAGE_RETRY, Need.DELAY, Need.PRIORITY, Need.MANY_READERS),
            "SQS+SNS", EnumSet.of(Need.PER_MESSAGE_RETRY, Need.DELAY, Need.NO_OPERATIONS, Need.MANY_READERS, Need.ORDER_PER_KEY),
            "database table", EnumSet.of(Need.SAME_TRANSACTION, Need.PER_MESSAGE_RETRY, Need.DELAY, Need.PRIORITY, Need.NO_OPERATIONS)));
    static List<String> candidates(Need... needs) {
        return GOOD_AT.entrySet().stream().filter(e -> e.getValue().containsAll(List.of(needs))).map(Map.Entry::getKey).toList();
    }

    public static void main(String[] args) {
        var jobs = List.of(new Job("a", 60), new Job("b", 1), new Job("e", 1), new Job("a", 1), new Job("c", 1), new Job("e", 1));
        int[] q = queue(jobs, 2), l = log(jobs, 2);
        System.out.println("finished at, queue with 2 workers:   " + Arrays.toString(q) + ", order per key kept: " + ordered(jobs, q));
        System.out.println("finished at, log with 2 partitions:  " + Arrays.toString(l) + ", order per key kept: " + ordered(jobs, l));

        System.out.println("e-mails, retry each, delay:          " + candidates(Need.PER_MESSAGE_RETRY, Need.DELAY));
        System.out.println("events, replay, many readers:        " + candidates(Need.REPLAY, Need.MANY_READERS));
        System.out.println("routing by region, priority:         " + candidates(Need.ROUTING, Need.PRIORITY));
        System.out.println("job together with the order:         " + candidates(Need.SAME_TRANSACTION));
        System.out.println("replay + priority + routing:         " + candidates(Need.REPLAY, Need.PRIORITY, Need.ROUTING));
    }
}`, out: `finished at, queue with 2 workers:   [60, 1, 2, 3, 4, 5], order per key kept: false
finished at, log with 2 partitions:  [60, 1, 61, 62, 63, 64], order per key kept: true
e-mails, retry each, delay:          [RabbitMQ, SQS+SNS, database table]
events, replay, many readers:        [Kafka]
routing by region, priority:         [RabbitMQ]
job together with the order:         [database table]
replay + priority + routing:         []` },
  codes: [
    { title: 'JAVA', name: 'TableQueue.java', lib: 'JDBC (H2 2.5)', note: 'A complete job queue in a real SQL database: order and job in one transaction, SKIP LOCKED with three workers, a crash, growing pauses and FAILED after three attempts.', src: `import java.sql.*;
import java.util.*;
import org.h2.jdbcx.JdbcConnectionPool;

public class TableQueue {
    static final JdbcConnectionPool pool = JdbcConnectionPool.create("jdbc:h2:mem:jobs;DB_CLOSE_DELAY=-1", "sa", "");

    record Job(long id, String payload, int attempts) {}

    /** Locks one due job; rows locked by other workers are skipped, not waited for. */
    static Job take(Connection c) throws SQLException {
        try (var ps = c.prepareStatement("""
                select id, payload, attempts from job
                where status = 'NEW' and run_at <= ? order by id fetch first 1 row only for update skip locked""")) {
            ps.setInt(1, clock);
            try (var rs = ps.executeQuery()) { return rs.next() ? new Job(rs.getLong(1), rs.getString(2), rs.getInt(3)) : null; }
        }
    }
    static void update(Connection c, String sql, Object... args) throws SQLException {
        try (var ps = c.prepareStatement(sql)) { for (int i = 0; i < args.length; i++) ps.setObject(i + 1, args[i]); ps.executeUpdate(); }
    }
    static int clock = 0;                                                          // seconds, so that the output is the same each time

    static Connection open() throws SQLException { Connection c = pool.getConnection(); c.setAutoCommit(false); return c; }

    public static void main(String[] args) throws SQLException {
        try (var c = open()) {
            update(c, "create table orders(id int primary key)");
            update(c, "create table job(id identity primary key, payload varchar(50), status varchar(10) default 'NEW', attempts int default 0, run_at int default 0)");
            c.commit();
            for (int id = 1; id <= 3; id++) {                                      // order and job in ONE transaction: no outbox needed
                update(c, "insert into orders values (?)", id);
                update(c, "insert into job(payload) values (?)", id == 2 ? "mail 2 (broken)" : "mail " + id);
                if (id == 3) c.rollback(); else c.commit();
            }
        }
        try (var w1 = open(); var w2 = open(); var w3 = open()) {
            Job a = take(w1), b = take(w2), none = take(w3);
            System.out.println("worker 1: " + a.payload() + ", worker 2: " + b.payload() + ", worker 3: " + none);
            update(w1, "update job set status = 'DONE' where id = ?", a.id()); w1.commit();
            w2.rollback(); w3.commit();                                            // worker 2 crashes: the lock is gone, the job is free
        }
        for (clock = 0; clock <= 40; clock += 10) try (var c = open()) {
            Job j = take(c);
            if (j == null) { System.out.println("second " + clock + ": nothing due"); c.commit(); continue; }
            int n = j.attempts() + 1;
            if (n == 3) update(c, "update job set status = 'FAILED', attempts = ? where id = ?", n, j.id());
            else update(c, "update job set attempts = ?, run_at = ? where id = ?", n, clock + 10 * n, j.id());
            c.commit();
            System.out.println("second " + clock + ": " + j.payload() + ", attempt " + n + (n == 3 ? " → FAILED" : ", again in " + 10 * n + " s"));
        }
        try (var c = open(); var rs = c.createStatement().executeQuery("select status, count(*) from job group by status order by status")) {
            while (rs.next()) System.out.println(rs.getString(1) + " " + rs.getInt(2));
        }
    }
}`, out: `worker 1: mail 1, worker 2: mail 2 (broken), worker 3: null
second 0: mail 2 (broken), attempt 1, again in 10 s
second 10: mail 2 (broken), attempt 2, again in 20 s
second 20: nothing due
second 30: mail 2 (broken), attempt 3 → FAILED
second 40: nothing due
DONE 1
FAILED 1` },
    { title: 'JAVA', name: 'SqsWorker.java', norun: true, note: 'The SQS side with the AWS SDK for Java 2 (not run here: it needs an AWS account or LocalStack). Long polling, delete only after success, individually.', src: `import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.*;

public class SqsWorker {
    private final SqsClient sqs = SqsClient.create();                              // region and credentials from the environment
    private final String url;
    private volatile boolean running = true;
    SqsWorker(String url) { this.url = url; }

    void run() {
        while (running) {
            var messages = sqs.receiveMessage(r -> r.queueUrl(url)
                    .maxNumberOfMessages(10)
                    .waitTimeSeconds(20)                                           // long polling: fewer empty, paid requests
                    .visibilityTimeout(600)                                        // longer than the slowest job
                    .messageSystemAttributeNames(MessageSystemAttributeName.APPROXIMATE_RECEIVE_COUNT)).messages();
            for (Message m : messages) {
                try {
                    handle(m.messageId(), m.body());                               // idempotent: standard queues may deliver twice
                    sqs.deleteMessage(d -> d.queueUrl(url).receiptHandle(m.receiptHandle()));
                } catch (RuntimeException e) {
                    // do not delete: visible again after the timeout; after maxReceiveCount SQS moves it to the DLQ
                }
            }
        }
    }
    void handle(String id, String body) { /* work */ }
    void stop() { running = false; }
}` },
  ],
  quiz: [
    ['One Boot application, 500 e-mails a day, sent after an order has been saved. What do you take?', ['Kafka with three brokers', 'A job table with SKIP LOCKED', 'Two RabbitMQ clusters', 'Redis Pub/Sub'], 1, 'Same transaction as the order, no new system.'],
    ['Which requirement excludes SQS?', ['A delay of 5 minutes', 'Reading events of the last year again', 'A DLQ', 'Varying duration'], 1, 'What has been deleted is gone; retention is 14 days at most.'],
    ['Jobs take between 1 and 90 seconds, order does not matter. What is a poor fit?', ['SQS standard', 'RabbitMQ', 'One Kafka partition per worker with a normal consumer group', 'A job table'], 2, 'A slow record holds up everything behind it in the partition.'],
  ],
  cheat: ['First: is a table enough? One service, < 1000/s, `for update skip locked`.', 'Work list → queue. History, many readers, replay → log.', 'Slow message: a queue flows round it, a partition waits.', 'RabbitMQ: routing, delay, priority, ack per message.', 'Kafka: order per key, replay, high rate; no priority, no delay.', 'SQS: no operation; visibility timeout > working time; max. 14 days, 1 MiB.', 'Every lock with a time limit must be longer than the work.', 'Choose by exclusion, name the decisive requirement and the point of change.'],
}),
};
