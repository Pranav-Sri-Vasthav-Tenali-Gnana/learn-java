export default {
'messaging-fundamentals': [
  ['m', 'What is the main gain of a broker between order service and mail service?', ['Mails are sent faster', 'The order succeeds although the mail service is down', 'No database is needed any more', 'Errors can no longer occur'], 1, 'The broker keeps the message until the consumer is ready.'],
  ['m', 'What does a queue do with a permanent overload (more arrives than is worked off)?', ['It grows, and the waiting time increases without end', 'It speeds up the consumers', 'It balances it out', 'It drops duplicates'], 0, 'A queue only absorbs peaks.'],
  ['m', 'Three consumers listen to the same **queue**. Who gets a message?', ['All three', 'The fastest two', 'Exactly one of them', 'Nobody until all are ready'], 2, 'Competing consumers share the work.'],
  ['m', 'Mail and billing should both react to “order placed”. What fits?', ['One queue for both', 'Two producers', 'A synchronous call', 'A topic with one subscription per service'], 3, 'Each subscription receives its own copy.'],
  ['m', 'Three instances of the mail service each have their **own** subscription. What happens per event?', ['One mail', 'Three mails', 'No mail', 'The instances take turns'], 1, 'They must share one subscription and compete inside it.'],
  ['m', 'What does a log such as Kafka remember per consumer group?', ['A position (offset)', 'A list of all handled messages', 'Nothing', 'The content of the messages'], 0, 'Records are not removed on reading.'],
  ['m', 'What makes a replay possible?', ['The ack', 'The DLQ', 'That records are kept independently of being read', 'A second broker'], 2, 'The group only sets its offset back.'],
  ['m', 'When does a queue delete a message?', ['On sending it to the consumer', 'After one minute', 'When the producer stops', 'After the acknowledgement'], 3, 'Until then it is only invisible to others.'],
  ['m', 'A consumer acknowledges first and then works. It crashes in between. Which guarantee is that?', ['At least once', 'At most once', 'Exactly once', 'None of the terms fits'], 1, 'The message is lost.'],
  ['m', 'What does “at least once” mean for the consumer?', ['It has to cope with duplicates', 'It never gets a message twice', 'It may lose messages', 'It must be single-threaded'], 0, 'A crash after the work and before the ack leads to a second delivery.'],
  ['m', 'How is an exactly-once **effect** reached in practice?', ['With a faster network', 'By acknowledging twice', 'At least once plus an idempotent consumer', 'With two brokers'], 2, 'Exactly-once delivery over a network does not exist.'],
  ['m', 'What must an inbox table have so that two instances cannot both process the message?', ['An index on the date', 'A trigger', 'A foreign key', 'A unique key on the message id'], 3, 'Checking with a select beforehand leaves a gap.'],
  ['m', 'Who should assign the id used to recognise duplicates?', ['The consumer', 'The producer, and it stays the same on a repeat', 'The broker on each send', 'The database of the consumer'], 1, 'An id made anew on each send does not recognise a repeat.'],
  ['m', 'Which operation is idempotent by nature?', ['Set the status of order 17 to PAID', 'Add 50 euros', 'Insert a new row without a key', 'Send an e-mail'], 0, 'Running it again changes nothing.'],
  ['m', 'A FIFO queue has two consumers. Are messages of one order processed in order?', ['Yes, always', 'Yes, if they are small', 'No, the second one may overtake the first', 'Only on Linux'], 2, 'Order when handing out is not order when finishing.'],
  ['m', 'What is a poison message?', ['An encrypted one', 'One that is very large', 'One without a key', 'One that fails on every attempt'], 3, 'Without a limit it blocks or burns the CPU.'],
  ['m', 'A message cannot be parsed. What is sensible?', ['Repeat for an hour', 'Send it to the DLQ at once', 'Delete it silently', 'Stop the broker'], 1, 'The error is permanent; waiting does not help.'],
  ['m', 'What does a DLQ need so that it is of use?', ['An alarm, the cause, and a way back', 'More partitions', 'A second DLQ', 'A higher priority'], 0, 'Otherwise it is a grave for orders.'],
  ['m', '`repository.save(order); broker.send(event);` What is the problem?', ['The order of the lines', 'It is too slow', 'A crash in between leaves only one of the two done', 'Nothing if @Transactional stands above it'], 2, 'Two systems without a common commit: use an outbox.'],
  ['m', 'A 20 MB PDF has to reach a consumer. What is usual?', ['Send it as the body', 'Split it over 20 000 messages', 'Base64 in a header', 'Store it in an object store and send the address'], 3, 'This is the claim check pattern.'],
  ['o', `Deque<String> queue = new ArrayDeque<>(List.of("a", "b", "c", "d", "e"));
Map<String, Integer> done = new TreeMap<>();
String[] workers = {"w1", "w2"};
int i = 0;
while (!queue.isEmpty()) { queue.poll(); done.merge(workers[i++ % 2], 1, Integer::sum); }
System.out.println(done);`, ['{w1=5, w2=5}', '{w1=3, w2=2}', '{w1=2, w2=3}', '{w1=5}'], 1, 'Competing consumers: each message goes to one of them.'],
  ['o', `List<String> events = List.of("a", "b", "c");
Map<String, List<String>> subs = new TreeMap<>();
for (String s : List.of("mail", "stats")) subs.put(s, new ArrayList<>());
for (String e : events) for (List<String> s : subs.values()) s.add(e);
System.out.println(subs.get("mail").size() + subs.get("stats").size());`, ['3', '33', '6', '5'], 2, 'A topic copies to every subscription; two ints are added.'],
  ['o', `Set<String> inbox = new HashSet<>();
int cents = 0;
for (String id : List.of("m1", "m2", "m1", "m3", "m2")) if (inbox.add(id)) cents += 100;
System.out.println(cents);`, ['500', '200', '100', '300'], 3, 'add returns false for ids already seen.'],
  ['o', `List<String> log = List.of("a", "b", "c", "d");
Map<String, Integer> offset = new HashMap<>();
int n = 3;
int from = offset.getOrDefault("mail", 0);
offset.put("mail", Math.min(log.size(), from + n));
System.out.println(log.subList(offset.get("mail"), log.size()) + " " + log.size());`, ['[d] 4', '[d] 1', '[a, b, c] 4', '[] 4'], 0, 'Reading moves the offset, and the log keeps all four.'],
  ['o', `int max = 3, deliveries = 0;
boolean dead = false;
while (!dead) {
    if (deliveries >= max) { dead = true; continue; }
    deliveries++;
}
System.out.println(deliveries + " " + dead);`, ['2 true', '3 true', '4 true', '3 false'], 1, 'Three deliveries, then the DLQ instead of a fourth.'],
  ['o', `int inQueue = 0, perMinuteIn = 100, perMinuteOut = 80;
for (int minute = 1; minute <= 60; minute++) inQueue = Math.max(0, inQueue + perMinuteIn - perMinuteOut);
System.out.println(inQueue + " " + inQueue / perMinuteOut);`, ['0 0', '20 0', '1200 15', '6000 75'], 2, 'Permanently 20 too many: after an hour a new message waits 15 minutes.'],
  ['o', `long delay = 1;
StringBuilder sb = new StringBuilder();
for (int attempt = 1; attempt <= 5; attempt++) { sb.append(delay).append(' '); delay = Math.min(delay * 3, 20); }
System.out.println(sb.toString().trim());`, ['1 3 9 27 81', '1 3 6 9 12', '3 9 20 20 20', '1 3 9 20 20'], 3, 'Exponential back-off with an upper limit of 20.'],
  ['o', `Map<String, Integer> state = new HashMap<>();
String[] events = {"17:2:PAID", "17:1:CREATED", "17:3:SHIPPED"};
String status = "-";
for (String e : events) {
    String[] p = e.split(":");
    int v = Integer.parseInt(p[1]);
    if (v > state.getOrDefault(p[0], 0)) { state.put(p[0], v); status = p[2]; }
}
System.out.println(status + " " + state);`, ['SHIPPED {17=3}', 'CREATED {17=1}', 'SHIPPED {17=1}', 'PAID {17=2}'], 0, 'The older event 1 is ignored after 2, and 3 is applied.'],
  ['o', `Map<Integer, List<String>> partitions = new TreeMap<>();
for (String e : List.of("4:a", "7:b", "4:c", "10:d")) {
    int key = Integer.parseInt(e.split(":")[0]);
    partitions.computeIfAbsent(key % 3, k -> new ArrayList<>()).add(e.split(":")[1]);
}
System.out.println(partitions);`, ['{0=[a, c], 1=[b, d]}', '{1=[a, b, c, d]}', '{1=[a, c], 2=[b, d]}', '{4=[a, c], 7=[b], 10=[d]}'], 1, '4, 7 and 10 all have remainder 1: an uneven distribution is possible.'],
  ['o', `boolean ackFirst = true;
Deque<String> queue = new ArrayDeque<>(List.of("m"));
int work = 0;
for (int run = 1; run <= 2; run++) {
    String m = queue.peek();
    if (m == null) break;
    if (ackFirst) queue.poll();
    if (run == 1) continue;       // crash before the work
    work++;
    queue.poll();
}
System.out.println(work);`, ['1', '2', '0', '-1'], 2, 'Acknowledged, then crashed: at most once, here zero times.'],
  ['o', `import java.util.*;
public class Main {
    record Msg(String id, long lockedUntil) {}
    public static void main(String[] args) {
        long now = 40;
        List<Msg> q = List.of(new Msg("a", 50), new Msg("b", 30), new Msg("c", 0));
        System.out.println(q.stream().filter(m -> m.lockedUntil() <= now).map(Msg::id).findFirst().orElse("-"));
    }
}`, ['a', 'c', '-', 'b'], 3, 'The lock of a is still valid, the one of b has run out.'],
  ['o', `double a = 0.999;
double chain = 1;
for (int i = 0; i < 3; i++) chain *= a;
System.out.println(Math.round(chain * 1000) / 10.0);`, ['99.7', '99.9', '99.0', '97.0'], 0, 'Three calls one after another, each 99.9 % available.'],
  ['t', 'Explain at-most-once, at-least-once and exactly-once.', 'The difference is the place of the acknowledgement. If the consumer acknowledges first and works afterwards, a crash in between loses the message: at most once. If it works first and acknowledges afterwards, a crash in between leads to a second delivery: at least once. There is no third place for the ack, so exactly-once delivery over an unreliable network is not possible.\nWhat is possible is an exactly-once effect. One takes at least once and makes the consumer idempotent, for example with an inbox table whose unique key is the message id, written in the same transaction as the result. Kafka’s exactly-once guarantee is the same idea with offsets and output in one Kafka transaction, and it ends at the border of Kafka.'],
  ['t', 'What is the difference between a queue and a topic, and what does a service with several instances need?', 'In a queue each message goes to exactly one consumer, and several consumers compete. That fits commands such as “send this mail”. In a topic each subscription gets a copy of every message, which fits events such as “order placed” that interest several services.\nA service with three instances needs both ideas: one subscription for the service as a whole, so that it receives every event, and competition of the instances inside it, so that each event is handled once. In JMS that is a shared durable subscription, in RabbitMQ one queue per service bound to an exchange, in Kafka a consumer group, and on AWS an SQS queue behind an SNS topic.'],
  ['t', 'How do you write an idempotent consumer?', 'First look whether the operation can be made idempotent by nature: setting a status or an upsert with a version can be repeated. If not, for example when adding an amount, I keep an inbox table with the message id as unique key. In one database transaction I insert the id and make the change; if the insert violates the key, the message has already been processed and is only acknowledged.\nThe id has to come from the producer and remain the same when it sends again. The inbox must be in the same database as the result, else there is a gap between both. A select beforehand is not enough, since two instances can both see nothing. For calls to foreign systems I pass the id on as an idempotency key.'],
  ['t', 'Why does a FIFO queue not guarantee processing in order, and what helps?', 'FIFO only says in which order messages are handed out. With two consumers, the first message can take longer than the second, so the second one is finished first. A redelivery has the same effect: the first fails, goes back, and the next one overtakes it.\nUsually order is only needed per key, for example per order or account. Then one splits by key, so that one key always goes to the same consumer: Kafka partitions, message groups in JMS and SQS FIFO, or a single active consumer in RabbitMQ. Alternatively the events carry a version number, and the consumer ignores older ones. Global order would require one single consumer.'],
  ['t', 'What is a poison message, and how do you deal with it?', 'It is a message that fails at each attempt, for instance because it cannot be parsed or refers to something that does not exist. If it is simply put back, it is delivered again immediately: high CPU load, full logs, and in ordered processing everything behind it stops.\nI distinguish temporary errors from permanent ones. Temporary ones are repeated with growing pauses and an upper limit; permanent ones go straight to a dead-letter queue. The DLQ gets an alarm, headers with cause and origin, and a tested way of putting messages back after the bug has been fixed. For ordered processing one also has to decide what happens to the following messages of the same key.'],
  ['t', 'What is the dual write problem, and how does an outbox solve it?', 'A service saves an order in its database and then sends an event to a broker. These are two systems with separate commits. If the process dies in between, the order exists without an event; if one sends first, there may be an event for an order that was rolled back. A @Transactional annotation does not help, as the broker does not take part in the database transaction.\nWith the outbox the event is written into a table in the same transaction as the order. A separate process reads the table and sends the events, marking them after the confirmation of the broker. If it crashes in between, it sends again, so delivery is at least once, and the consumer has to be idempotent. Instead of polling, Debezium can read the transaction log.'],
  ['t', 'What are the drawbacks of asynchronous messaging compared with an HTTP call?', 'The caller gets no result. The user interface has to deal with “received” instead of “done”, data in other services is consistent only later, and errors appear in a DLQ or as a growing queue and not as an exception. Debugging needs correlation or trace ids across services.\nIn addition there is a new system that has to be highly available, monitored and secured, and consumers have to cope with duplicates and changed order. So for a question whose answer is needed immediately, such as a price, a synchronous call remains right. Messaging pays off for work which may be done later, for load peaks, and if several services are interested in an event.'],
  ['t', 'How does a queue differ from a log such as Kafka?', 'In a queue the broker tracks each message: who has it, whether it has been acknowledged, how often it was delivered. After the ack it is deleted. So single messages can be repeated, delayed or dead-lettered, and any number of workers may compete.\nIn a log, records are appended and remain until the retention ends. Each group only has an offset per partition. That makes replay and many independent readers cheap and preserves order per partition, but a failing record holds up those behind it, and the parallelism is limited by the number of partitions. Kafka’s share groups bring queue-like acks to the log, without order.'],
  ['t', 'What belongs in an event, and which format would you choose?', 'An event has an id, a type in the past tense, a version, the time, a key such as the order id, a trace id, and the data that belongs to this event. Only an id forces every consumer to call back, and it may see a newer state then; the complete internal object couples everyone to my model. So I send the fields that describe the event.\nAs a format I use JSON, or Avro or Protobuf with a schema registry if many teams are involved. Changes have to be compatible: add optional fields, never rename or change the meaning, and consumers ignore what they do not know. Java serialisation is ruled out, as it ties both sides to the same classes and is a security risk. Large files go into an object store.'],
  ['t', 'Which metrics and alarms would you set up for a queue?', 'The most important one is the age of the oldest message, since it directly says how late the work is; a length of 10 000 can be harmless or a disaster depending on the rate. Next come incoming and outgoing rate, the number of unacknowledged messages, the redelivery rate, and the number of consumers, where zero must raise an alarm.\nFor the DLQ I raise an alarm at more than zero, since each entry is work that has not been done. For Kafka the lag per group and partition replaces the queue length. On the producer’s side I watch failed or unconfirmed sends and the age of the oldest outbox row. The thresholds follow from what the business can bear, for example invoices within ten minutes.'],
  ['c', 'A queue with acknowledgement', 'Write `class AckQueue` with `void send(String m)`, `String receive()` (the oldest message that is not in work, or null; it is then in work), `void ack(String m)` (deletes it) and `void nack(String m)` (available again **at its old place**). All messages are different. `int size()` counts everything that has not been acknowledged.', `class AckQueue {
    private final java.util.Deque<String> q = new java.util.ArrayDeque<>();
    void send(String m) { q.add(m); }
    String receive() { return q.poll(); }
    void ack(String m) { }
    void nack(String m) { q.addLast(m); }
    int size() { return q.size(); }
}`, `AckQueue q = new AckQueue();
q.send("a"); q.send("b"); q.send("c");
checkEq("a", q.receive(), "first");
checkEq("b", q.receive(), "second consumer gets the next one");
checkEq(3, q.size(), "messages in work still count");
q.nack("a");
checkEq("a", q.receive(), "a is back at its old place");
q.ack("a"); q.ack("b");
checkEq(1, q.size(), "acknowledged ones are gone");
checkEq("c", q.receive(), "c");
checkEq(null, q.receive(), "nothing free");`, `class AckQueue {
    private final java.util.LinkedHashMap<String, Boolean> inWork = new java.util.LinkedHashMap<>();
    void send(String m) { inWork.put(m, false); }
    String receive() {
        for (var e : inWork.entrySet()) if (!e.getValue()) { e.setValue(true); return e.getKey(); }
        return null;
    }
    void ack(String m) { inWork.remove(m); }
    void nack(String m) { inWork.computeIfPresent(m, (k, v) -> false); }
    int size() { return inWork.size(); }
}`],
  ['c', 'Idempotent account', 'Write `class Account` with `boolean book(String messageId, int cents)`: books only if the id is new and returns whether it was booked. If the balance would become negative, throw `IllegalStateException`, and the id must **not** count as handled then. `int balance()`.', `class Account {
    private int balance;
    private final java.util.Set<String> seen = new java.util.HashSet<>();
    boolean book(String messageId, int cents) {
        if (!seen.add(messageId)) return false;
        if (balance + cents < 0) throw new IllegalStateException("balance");
        balance += cents;
        return true;
    }
    int balance() { return balance; }
}`, `Account a = new Account();
check(a.book("m1", 100), "new");
check(!a.book("m1", 100), "duplicate");
checkEq(100, a.balance(), "booked once");
try { a.book("m2", -500); check(false, "must throw"); } catch (IllegalStateException e) { check(true, "thrown"); }
checkEq(100, a.balance(), "unchanged");
a.book("m3", 900);
check(a.book("m2", -500), "m2 was not handled, so the repeat books");
checkEq(500, a.balance(), "balance");`, `class Account {
    private int balance;
    private final java.util.Set<String> seen = new java.util.HashSet<>();
    boolean book(String messageId, int cents) {
        if (seen.contains(messageId)) return false;
        if (balance + cents < 0) throw new IllegalStateException("balance");
        balance += cents;
        seen.add(messageId);
        return true;
    }
    int balance() { return balance; }
}`],
  ['c', 'Retry, then dead letter', 'Write `class Worker` with `static List<String> run(List<String> messages, Predicate<String> work, int maxAttempts, List<String> dlq)`. Each message is tried up to `maxAttempts` times (`work` returns true on success). Return the successful ones in order; those that never succeed go into `dlq`. An exception from `work` counts as a failure.', `import java.util.*;
import java.util.function.*;
class Worker {
    static List<String> run(List<String> messages, Predicate<String> work, int maxAttempts, List<String> dlq) {
        List<String> ok = new ArrayList<>();
        for (String m : messages) if (work.test(m)) ok.add(m);
        return ok;
    }
}`, `Map<String, Integer> calls = new HashMap<>();
Predicate<String> work = m -> {
    int n = calls.merge(m, 1, Integer::sum);
    if (m.equals("bad")) throw new IllegalArgumentException(m);
    return !m.equals("flaky") || n == 3;
};
List<String> dlq = new ArrayList<>();
checkEq(List.of("a", "flaky", "b"), Worker.run(List.of("a", "flaky", "bad", "b"), work, 3, dlq), "successful ones in order");
checkEq(List.of("bad"), dlq, "DLQ");
checkEq(1, calls.get("a"), "success is not repeated");
checkEq(3, calls.get("bad"), "exactly three attempts");`, `import java.util.*;
import java.util.function.*;
class Worker {
    static List<String> run(List<String> messages, Predicate<String> work, int maxAttempts, List<String> dlq) {
        List<String> ok = new ArrayList<>();
        for (String m : messages) {
            boolean done = false;
            for (int i = 0; i < maxAttempts && !done; i++) {
                try { done = work.test(m); } catch (RuntimeException e) { done = false; }
            }
            (done ? ok : dlq).add(m);
        }
        return ok;
    }
}`],
],
'jms-artemis': [
  ['m', 'What does JMS (Jakarta Messaging) define?', ['A network protocol', 'A Java API', 'A broker', 'A file format'], 1, 'The bytes on the line depend on the manufacturer.'],
  ['m', 'Which package belongs to Jakarta Messaging 3.x?', ['`javax.jms`', '`java.jms`', '`jakarta.jms`', '`org.jms`'], 2, 'javax.jms was used up to JMS 2.0.'],
  ['m', 'Can a JMS client for IBM MQ talk to an Artemis broker?', ['No, the protocol is not standardised by JMS', 'Yes, always', 'Only with topics', 'Only with Java 21'], 0, 'One changes the client library along with the broker.'],
  ['m', 'What does a `JMSContext` combine?', ['Queue and topic', 'Producer and consumer', 'Broker and DLQ', 'Connection and session'], 3, 'It has existed since JMS 2.0.'],
  ['m', 'How many threads may use one session at the same time?', ['Any number', 'One', 'Two', 'As many as there are queues'], 1, 'The connection may be shared, a session may not.'],
  ['m', 'What can a selector evaluate?', ['The JSON in the body', 'The size of the queue', 'Header fields and properties', 'The IP address of the sender'], 2, 'The broker does not look into the body.'],
  ['m', 'A message has no property `region`. Does it match `region = \'EU\'`?', ['No', 'Yes', 'It gives an exception', 'Only the first time'], 0, 'The comparison with a missing value is unknown, as in SQL.'],
  ['m', 'Messages for which no consumer has a matching selector …', ['go to the DLQ', 'are deleted after a minute', 'are sent back', 'stay in the queue'], 3, 'Nobody notices without monitoring.'],
  ['m', '`AUTO_ACKNOWLEDGE` with `receive()`: when is the message acknowledged?', ['After the work', 'When `receive()` returns', 'On `commit()`', 'On closing'], 1, 'So a crash during the work loses it.'],
  ['m', 'What does `message.acknowledge()` do with `CLIENT_ACKNOWLEDGE`?', ['Acknowledges only this message', 'Nothing', 'Acknowledges all messages received so far in the session', 'Sends an answer'], 2, 'Acknowledgement is per session.'],
  ['m', 'What does `rollback()` do in a transacted session?', ['Received messages come back, sent ones are discarded', 'Only the sent ones are discarded', 'Closes the connection', 'Empties the queue'], 0, 'Receiving and sending are one unit.'],
  ['m', 'Is a database included in the transaction of a JMS session?', ['Yes, automatically', 'Yes, if it is PostgreSQL', 'Only for reading', 'No, for that XA is needed'], 3, 'Usually one commits the database first and makes the consumer idempotent.'],
  ['m', 'Which default does Artemis have for `redelivery-delay`?', ['10 seconds', '0, i.e. at once', '1 minute', '1 hour'], 1, 'Ten attempts are then over in milliseconds.'],
  ['m', 'A dead-letter address is configured, but no queue exists for it. What happens to dead messages?', ['They wait in memory', 'They return to the queue', 'They are lost', 'The broker stops'], 2, 'Create the queue or switch on auto-create-dead-letter-resources.'],
  ['m', 'A service with three instances should get each topic message exactly once, also after a restart. Which consumer?', ['`createSharedDurableConsumer`', '`createConsumer`', '`createDurableConsumer`', '`createBrowser`'], 0, 'Shared: the instances compete. Durable: nothing is missed while offline.'],
  ['m', 'A service with a durable subscription is shut down for good. What do you have to do?', ['Nothing', 'Restart the broker', 'Delete the topic', 'Remove the subscription with `unsubscribe`'], 3, 'Otherwise it goes on collecting messages.'],
  ['m', 'What does `@SendTo("receipts")` on a `@JmsListener` method do?', ['Reads from receipts', 'Sends the return value to receipts', 'Sends errors there', 'Creates a topic'], 1, 'If JMSReplyTo is set, the answer goes there instead.'],
  ['m', 'Your listener catches every exception and only logs it. What is the result?', ['The message comes again', 'It goes to the DLQ', 'It counts as successfully handled and is deleted', 'The container stops'], 2, 'Only an exception that gets out leads to a rollback.'],
  ['m', 'Why use `setTypeIdMappings` in the JSON converter?', ['So that the message contains a logical name instead of a Java class name', 'So that JSON gets smaller', 'So that dates are right', 'So that it is encrypted'], 0, 'Renaming a class then does not break waiting messages.'],
  ['m', 'Jobs take 30 seconds. One instance has all the messages, the second one is idle. What helps in Artemis?', ['More memory', 'A topic', 'Higher priority', '`consumerWindowSize=0`'], 3, 'The client otherwise fetches up to 1 MiB in advance.'],
  ['o', `List<Integer> priorities = new ArrayList<>(List.of(4, 4, 9, 1));
List<String> names = List.of("a", "b", "c", "d");
List<Integer> order = new ArrayList<>(List.of(0, 1, 2, 3));
order.sort((x, y) -> priorities.get(y) - priorities.get(x));
System.out.println(order.stream().map(names::get).toList());`, ['[a, b, c, d]', '[c, a, b, d]', '[c, b, a, d]', '[d, a, b, c]'], 1, 'The highest priority first; a stable sort keeps a before b.'],
  ['o', `Map<String, String> props = new HashMap<>();
props.put("type", "order");
boolean eu = "EU".equals(props.get("region"));
boolean notEu = props.get("region") != null && !"EU".equals(props.get("region"));
System.out.println(eu + " " + notEu);`, ['true false', 'false true', 'false false', 'true true'], 2, 'As in the selector: a missing property matches neither = nor <>.'],
  ['o', `Deque<String> queue = new ArrayDeque<>(List.of("m1", "m2"));
List<String> received = new ArrayList<>(), sent = new ArrayList<>(), out = new ArrayList<>();
received.add(queue.poll());
sent.add("answer1");
for (int i = received.size() - 1; i >= 0; i--) queue.addFirst(received.get(i));   // rollback
received.clear(); sent.clear();
out.addAll(sent);
System.out.println(queue + " " + out);`, ['[m1, m2] []', '[m2] [answer1]', '[m2, m1] []', '[m1, m2] [answer1]'], 0, 'Rollback restores the queue and discards what was sent.'],
  ['o', `int received = 0, acked = 0;
for (int m = 1; m <= 7; m++) {
    received++;
    if (m % 3 == 0) acked = received;        // acknowledge() covers all so far
}
System.out.println(acked + " " + (received - acked));`, ['2 5', '7 0', '3 4', '6 1'], 3, 'After the sixth message all six are acknowledged, one is open.'],
  ['o', `int delay = 1000, multiplier = 2, max = 5000, attempts = 5;
long total = 0;
for (int i = 1; i < attempts; i++) { total += delay; delay = Math.min(delay * multiplier, max); }
System.out.println(total);`, ['17000', '12000', '15000', '31000'], 1, 'Four pauses between five attempts: 1 + 2 + 4 + 5 seconds.'],
  ['o', `Map<String, List<String>> subs = new TreeMap<>();
Set<String> online = new HashSet<>(Set.of("normal"));
subs.put("durable", new ArrayList<>()); subs.put("normal", new ArrayList<>());
online.clear();
for (var e : subs.entrySet()) if (e.getKey().equals("durable") || online.contains(e.getKey())) e.getValue().add("lamp 45");
System.out.println(subs);`, ['{durable=[], normal=[lamp 45]}', '{durable=[lamp 45], normal=[lamp 45]}', '{durable=[lamp 45], normal=[]}', '{durable=[], normal=[]}'], 2, 'Only the durable subscription collects while offline.'],
  ['o', `import java.util.*;
public class Main {
    static String handle(int quantity) {
        try {
            if (quantity < 1) throw new IllegalArgumentException("quantity");
            return "ok";
        } catch (Exception e) {
            return "logged";
        }
    }
    static String container(int quantity) {
        try { handle(quantity); return "commit"; } catch (RuntimeException e) { return "rollback"; }
    }
    public static void main(String[] args) { System.out.println(container(5) + " " + container(0)); }
}`, ['commit rollback', 'rollback rollback', 'commit logged', 'commit commit'], 3, 'The swallowed exception looks like success to the container.'],
  ['o', `int window = 100, messages = 120;
int first = Math.min(window, messages);
int second = Math.min(window, messages - first);
System.out.println(first + " " + second);`, ['100 20', '60 60', '100 100', '120 0'], 0, 'The first consumer fills its buffer before the second one gets anything.'],
  ['o', `Map<String, Class<?>> types = Map.of("order", Integer.class, "name", String.class);
String type = "com.shop.Order";
Class<?> c = types.get(type);
System.out.println(c == null ? "unknown type" : c.getSimpleName());`, ['Integer', 'unknown type', 'Order', 'null'], 1, 'Only the logical names are known, so foreign class names are not loaded.'],
  ['o', `int maxAttempts = 3;
StringBuilder sb = new StringBuilder();
for (int delivery = 1; ; delivery++) {
    if (delivery > maxAttempts) { sb.append("DLQ"); break; }
    sb.append(delivery).append(delivery > 1 ? "r " : " ");
}
System.out.println(sb);`, ['1 2 3 DLQ', '1r 2r 3r DLQ', '1 2r 3r DLQ', '1 2r DLQ'], 2, 'From the second delivery on, JMSRedelivered is true.'],
  ['o', `Queue<String> q = new PriorityQueue<>(Comparator.comparing((String s) -> s.charAt(0)).reversed());
q.add("4 lamp"); q.add("9 table"); q.add("4 chair");
System.out.println(q.poll() + ", " + q.size());`, ['4 lamp, 2', '4 chair, 2', '9 table, 3', '9 table, 2'], 3, 'The highest digit comes first.'],
  ['o', `int instances = 3, min = 1, max = 4;
int waiting = 1000;
int perInstance = waiting > 0 ? max : min;
System.out.println(instances * perInstance);`, ['12', '3', '4', '1000'], 0, 'Concurrency 1-4 applies to each instance of the application.'],
  ['t', 'What is JMS, and how does it differ from AMQP?', 'JMS, today Jakarta Messaging, is a Java API: interfaces for connection, session, producer, consumer, queue and topic, implemented by each broker manufacturer, much as with JDBC. AMQP is a network protocol: it defines the bytes, and each language has its own library for it.\nSo with JMS the Java code is portable between brokers, but a client only talks to its own broker, and other languages are left out. With AMQP a Go producer can talk to a Java consumer. The two can be combined: Qpid JMS is a JMS implementation that speaks AMQP 1.0. What JMS leaves open are redelivery, dead letters and clustering, which are configured in each broker.'],
  ['t', 'Compare the acknowledge modes of JMS.', 'AUTO_ACKNOWLEDGE acknowledges for you: with receive() as soon as the call returns, so a crash while working loses the message; with a listener after onMessage has returned normally. CLIENT_ACKNOWLEDGE leaves the call to me, but acknowledge() covers all messages received so far in the session. DUPS_OK acknowledges lazily in groups, faster but with more duplicates.\nSESSION_TRANSACTED groups receiving and sending into a unit with commit and rollback. For business messages I use this, or a listener container that does it for me, since an exception then puts the message back and discards answers already sent. None of the modes includes the database; so the consumer has to be idempotent.'],
  ['t', 'How do you get a message and a database change consistent with JMS?', 'The strict way is XA: a JTA transaction manager coordinates broker and database with a two-phase commit. It works, is common in application servers, but costs latency, needs XA drivers, and a crash between the phases leaves transactions in doubt that hold locks until recovery.\nThe usual way does without it: the listener runs in a transacted session, inside it I commit the database first, and then the session. If the second commit fails, the message comes again. Because the message id was written into an inbox table in the same database transaction, the repeat is recognised and only acknowledged. For sending after a database change I use an outbox.'],
  ['t', 'What are durable and shared subscriptions?', 'A normal topic consumer only receives what is sent while it is connected. A durable subscription has a name, and the broker stores messages for it while no consumer is there. A shared subscription can be used by several consumers at once, which then compete for its messages.\nA service with several instances needs both: createSharedDurableConsumer(topic, "stats"). Then each message reaches the service once, no matter which instance, and nothing is missed during a restart. The danger is a subscription that nobody uses any more: it collects until the disk is full, so it has to be deleted with unsubscribe, and its length has to be monitored.'],
  ['t', 'A message fails in a Spring @JmsListener. What happens step by step?', 'With a transacted session, the exception leaves the method, the container informs the error handler and rolls the session back. The message goes back to the broker, which increases the delivery count and, after the redelivery delay, delivers it again, possibly to another instance. After the maximum number of attempts, in Artemis 10 by default, it is moved to the dead-letter address.\nThree things have to be right for this: the listener must not swallow the exception, the delay should be greater than zero, since otherwise all attempts are over in milliseconds, and the dead-letter queue has to exist. For errors that can never succeed, I send the message to an error queue myself instead of repeating.'],
  ['t', 'Why should one avoid ObjectMessage?', 'An ObjectMessage contains a serialised Java object. The receiver needs the same class in a compatible version, so both sides have to be deployed together, and other languages cannot read it. A renamed package makes all waiting messages unreadable.\nWorse is security: deserialising foreign data can run code through so-called gadget classes on the class path. Brokers and clients therefore require allow lists for ObjectMessage. JSON or XML in a TextMessage, or a binary format such as Avro in a BytesMessage, are better, together with a property for the logical type and a version. With Spring that is JacksonJsonMessageConverter with type id mappings.'],
  ['t', 'Why can JmsTemplate be slow, and what do you do about it?', 'JmsTemplate opens a connection, a session and a producer for each operation and closes them again. That makes sense in an application server, where the container pools connections. With a bare ConnectionFactory each send then means a TCP connection with login, i.e. several milliseconds instead of a fraction of one.\nThe remedy is a CachingConnectionFactory, which keeps one connection and caches sessions, or a pool such as pooled-jms. Spring Boot does this by default through spring.jms.cache.enabled. In addition persistent messages wait for the disk of the broker; several sends in one transacted session share that wait. Caching consumers in the template is not a good idea with changing selectors.'],
  ['t', 'What is prefetching in the client, and when does it hurt?', 'The client does not fetch messages one by one, but receives a supply in advance in a local buffer, so that the next receive does not have to wait for the network. In Artemis the size is given in bytes by consumerWindowSize, 1 MiB by default; in RabbitMQ it is the prefetch count, in Kafka max.poll.records.\nWith fast work that raises the throughput a lot. With slow work it leads to unfair distribution: the first instance has a hundred jobs in its buffer, the second one is idle although work is waiting. In a crash everything in the buffer is delivered again. So for jobs of seconds or minutes one sets the window to zero or the prefetch to one.'],
  ['t', 'When would you still use JMS in a new project?', 'If the surroundings demand it: the company operates IBM MQ, partners or a mainframe are connected through it, or the application runs on a Jakarta EE server that brings JMS and JTA. Then the knowledge, the monitoring and the operation are there, and a second broker would only be additional work.\nAlso when transactions between several queues matter, for transacted sessions are mature. Without such constraints I would rather look at RabbitMQ, a managed queue, or Kafka, depending on whether it is about work lists or events, because other languages can take part and the community is larger. If JMS it is, then with a thin interface, JSON and idempotent consumers, so that a later change remains possible.'],
  ['t', 'How do you test JMS code?', 'The method behind the listener is normal code and is tested without a broker. For the interplay I start an embedded Artemis broker in the test, which with Spring Boot only needs the dependency artemis-jakarta-server, or the real image with Testcontainers. Then I test conversion, reply, and above all the error path.\nFor that I send a message that always fails and check that it is in the DLQ after the configured number of attempts and that the next one is handled. I wait with a receive timeout or Awaitility, never with a fixed sleep. An embedded broker does not behave like IBM MQ in details such as redelivery, so if that is used in production, one test against the real product is needed.'],
  ['c', 'A selector', 'Write `class Selector` with `static boolean matches(String selector, Map<String, String> properties)`. The selector consists of conditions `name = \'value\'` or `name <> \'value\'`, joined by ` AND `. A missing property never matches, not even with `<>`. An empty selector matches everything.', `import java.util.*;
class Selector {
    static boolean matches(String selector, Map<String, String> properties) {
        for (String part : selector.split(" AND ")) {
            String[] kv = part.split(" = ");
            if (!kv[1].replace("'", "").equals(properties.get(kv[0]))) return false;
        }
        return true;
    }
}`, `Map<String, String> m = Map.of("region", "EU", "type", "order");
check(Selector.matches("region = 'EU'", m), "equal");
check(!Selector.matches("region = 'US'", m), "not equal");
check(Selector.matches("region = 'EU' AND type <> 'refund'", m), "and, <>");
check(!Selector.matches("region = 'EU' AND type <> 'order'", m), "<> false");
check(!Selector.matches("size <> 'L'", m), "missing property: unknown");
check(Selector.matches("", m), "empty selector");`, `import java.util.*;
class Selector {
    static boolean matches(String selector, Map<String, String> properties) {
        if (selector.isBlank()) return true;
        for (String part : selector.split(" AND ")) {
            boolean not = part.contains(" <> ");
            String[] kv = part.split(not ? " <> " : " = ");
            String have = properties.get(kv[0].trim());
            if (have == null) return false;
            if (have.equals(kv[1].trim().replace("'", "")) == not) return false;
        }
        return true;
    }
}`],
  ['c', 'Transacted session', 'Write `class TxSession` for a broker made of `Map<String, Deque<String>> queues`: constructor with this map, `String receive(String queue)` (null if empty), `void send(String queue, String m)`, `void commit()`, `void rollback()`. Sent messages appear only at commit; rollback returns received ones to the front in their old order.', `import java.util.*;
class TxSession {
    private final Map<String, Deque<String>> queues;
    TxSession(Map<String, Deque<String>> queues) { this.queues = queues; }
    String receive(String queue) { return queues.get(queue).poll(); }
    void send(String queue, String m) { queues.get(queue).add(m); }
    void commit() { }
    void rollback() { }
}`, `Map<String, Deque<String>> b = new HashMap<>();
b.put("in", new ArrayDeque<>(List.of("a", "b", "c"))); b.put("out", new ArrayDeque<>());
TxSession s = new TxSession(b);
checkEq("a", s.receive("in"), "a"); checkEq("b", s.receive("in"), "b");
s.send("out", "A");
checkEq(0, b.get("out").size(), "not visible before commit");
s.rollback();
checkEq("[a, b, c]", b.get("in").toString(), "old order after rollback");
s.commit();
checkEq(0, b.get("out").size(), "discarded by rollback");
s.receive("in"); s.send("out", "A"); s.commit(); s.rollback();
checkEq("[b, c]", b.get("in").toString(), "a committed");
checkEq("[A]", b.get("out").toString(), "answer visible");
s.receive("out");
checkEq(null, s.receive("out"), "empty queue gives null");`, `import java.util.*;
class TxSession {
    private record Item(String queue, String m) {}
    private final Map<String, Deque<String>> queues;
    private final List<Item> received = new ArrayList<>(), sent = new ArrayList<>();
    TxSession(Map<String, Deque<String>> queues) { this.queues = queues; }
    String receive(String queue) {
        String m = queues.get(queue).poll();
        if (m != null) received.add(new Item(queue, m));
        return m;
    }
    void send(String queue, String m) { sent.add(new Item(queue, m)); }
    void commit() {
        for (Item i : sent) queues.get(i.queue()).add(i.m());
        sent.clear(); received.clear();
    }
    void rollback() {
        for (int i = received.size() - 1; i >= 0; i--) queues.get(received.get(i).queue()).addFirst(received.get(i).m());
        sent.clear(); received.clear();
    }
}`],
  ['c', 'Topic with subscriptions', 'Write `class Topic`: `void subscribe(String name, boolean durable)`, `void connect(String name)`, `void disconnect(String name)`, `void publish(String m)`, `List<String> drain(String name)` (returns and empties what was collected). After subscribing one is connected. A non-durable subscription receives nothing while disconnected.', `import java.util.*;
class Topic {
    private final Map<String, List<String>> subs = new HashMap<>();
    void subscribe(String name, boolean durable) { subs.put(name, new ArrayList<>()); }
    void connect(String name) { }
    void disconnect(String name) { }
    void publish(String m) { subs.values().forEach(l -> l.add(m)); }
    List<String> drain(String name) { return subs.get(name); }
}`, `Topic t = new Topic();
t.publish("before");
t.subscribe("stats", true); t.subscribe("screen", false);
t.publish("a");
t.disconnect("stats"); t.disconnect("screen");
t.publish("b");
t.connect("stats"); t.connect("screen");
t.publish("c");
checkEq(List.of("a", "b", "c"), t.drain("stats"), "durable collects while offline");
checkEq(List.of("a", "c"), t.drain("screen"), "normal one misses b");
checkEq(List.of(), t.drain("stats"), "empty after drain");`, `import java.util.*;
class Topic {
    private static class Sub { boolean durable, online = true; List<String> box = new ArrayList<>(); }
    private final Map<String, Sub> subs = new HashMap<>();
    void subscribe(String name, boolean durable) { Sub s = new Sub(); s.durable = durable; subs.put(name, s); }
    void connect(String name) { subs.get(name).online = true; }
    void disconnect(String name) { subs.get(name).online = false; }
    void publish(String m) { for (Sub s : subs.values()) if (s.online || s.durable) s.box.add(m); }
    List<String> drain(String name) { List<String> r = subs.get(name).box; subs.get(name).box = new ArrayList<>(); return r; }
}`],
],
'rabbitmq-amqp': [
  ['m', 'Where does a producer send its messages in RabbitMQ?', ['Directly to the consumer', 'To an exchange', 'To a partition', 'To a table'], 1, 'Bindings then decide on the queues.'],
  ['m', 'What does a fanout exchange do with the routing key?', ['It compares it exactly', 'It hashes it', 'It ignores it', 'It uses it as a priority'], 2, 'Every bound queue gets a copy.'],
  ['m', 'Which key does `order.*` match?', ['`order.created`', '`order`', '`order.created.eu`', '`user.created`'], 0, '* is exactly one word.'],
  ['m', 'Which keys does `order.#` match?', ['Only `order.created`', 'Only keys with three words', 'Everything', '`order` and everything that begins with `order.`'], 3, '# stands for zero or more words.'],
  ['m', 'A queue has two bindings that both match. How many copies does it get?', ['Two', 'One', 'None', 'It depends on the order'], 1, 'A message is routed to a queue once at most.'],
  ['m', 'A message matches no binding and `mandatory` is not set. What happens?', ['An exception at the producer', 'It waits for a queue', 'It is discarded', 'It goes to the DLQ'], 2, 'And it is even confirmed positively.'],
  ['m', 'What does a publisher confirm for a quorum queue mean?', ['A majority of the nodes has written the message', 'A consumer has handled it', 'It is in the memory of one node', 'It was routed to at least two queues'], 0, 'It says nothing about consumers.'],
  ['m', 'What tells the producer that a message could not be routed?', ['The confirm with nack', 'A timeout', 'Nothing at all', 'The return, if `mandatory` is set'], 3, 'The confirm is ack all the same.'],
  ['m', 'How many queues does a service with five instances need for its events?', ['Five', 'One, shared by all', 'One per message type and instance', 'None'], 1, 'The instances compete at the common queue.'],
  ['m', 'You change the TTL of an existing queue in the code. What happens on starting?', ['The queue is changed', 'It is deleted and created again', '`PRECONDITION_FAILED`', 'Nothing, it is ignored'], 2, 'Arguments are fixed; changeable things belong in a policy.'],
  ['m', 'Spring AMQP with defaults: the listener throws an exception. What about the message?', ['It goes back into the queue and is delivered again at once', 'It goes to the DLQ', 'It is deleted', 'It waits one minute'], 0, 'defaultRequeueRejected = true: an endless loop for poison messages.'],
  ['m', 'What is the default prefetch of a Spring listener container?', ['1', '10', '1000', '250'], 3, 'Good for fast work, unfair for slow work.'],
  ['m', 'Each job takes 20 seconds. Which prefetch fits?', ['250', '1', '0 (unlimited)', '10 000'], 1, 'So that free consumers get the next job.'],
  ['m', '`maxRetries(2)` in the retry interceptor: how often is the listener called at most?', ['1', '2', '3', '4'], 2, 'One first call and two repeats.'],
  ['m', 'What does `RepublishMessageRecoverer` do?', ['Publishes the failed message to an error exchange with headers about the cause', 'Repeats for ever', 'Deletes the message', 'Restarts the container'], 0, 'x-exception-message, x-original-exchange and so on.'],
  ['m', 'Which event does **not** lead to the dead letter exchange?', ['Reject without requeue', 'TTL has run out', 'Queue length exceeded', 'A successful ack'], 3, 'The fourth reason is the delivery limit of quorum queues.'],
  ['m', 'What happened to mirrored classic queues?', ['They are the default', 'They were removed in RabbitMQ 4.0', 'They were renamed to streams', 'They are only for topics'], 1, 'Quorum queues replace them.'],
  ['m', 'A quorum queue (RabbitMQ 4) has no DLX. A message is returned more than 20 times. What happens?', ['It stays in front', 'The queue stops', 'It is deleted', 'It moves to a stream'], 2, 'The default delivery limit is 20; so always set a DLX.'],
  ['m', 'What keeps order with several registered consumers and gives failover?', ['Single active consumer', 'Prefetch 250', 'A fanout exchange', 'Higher concurrency'], 0, 'Only one receives, another one takes over if it fails.'],
  ['m', 'What is a stream in RabbitMQ?', ['A fast classic queue', 'An exchange type', 'A Java API', 'A log: reading does not delete, consumers have offsets'], 3, 'So replay and many readers are possible.'],
  ['o', `String pattern = "order.*.eu", key = "order.created.eu";
String regex = pattern.replace(".", "\\\\.").replace("*", "[^.]+");
System.out.println(key.matches(regex) + " " + "order.eu".matches(regex) + " " + "order.a.b.eu".matches(regex));`, ['true true true', 'true false false', 'false false false', 'true false true'], 1, 'The star stands for exactly one word.'],
  ['o', `Map<String, String> bindings = new LinkedHashMap<>();
bindings.put("billing", "paid"); bindings.put("mail", "created"); bindings.put("audit", "created");
List<String> got = new ArrayList<>();
bindings.forEach((q, key) -> { if (key.equals("created")) got.add(q); });
System.out.println(got);`, ['[mail]', '[billing, mail, audit]', '[mail, audit]', '[]'], 2, 'A direct exchange delivers to all queues with an equal key.'],
  ['o', `Set<String> queues = new TreeSet<>();
String[][] bindings = {{"audit", "#"}, {"audit", "order.#"}, {"mail", "#"}};
for (String[] b : bindings) if (b[1].equals("#") || "order.created".startsWith("order")) queues.add(b[0]);
System.out.println(queues.size() + " " + queues);`, ['2 [audit, mail]', '3 [audit, audit, mail]', '1 [audit]', '3 [audit, mail]'], 0, 'One copy per queue, no matter how many bindings match.'],
  ['o', `int prefetch = 250, seconds = 10;
System.out.println(prefetch * seconds / 60 + " min");`, ['4 min', '250 min', '25 min', '41 min'], 3, 'This is how much work the first consumer hoards.'],
  ['o', `int calls = 0, maxRetries = 3;
boolean ok = false;
for (int attempt = 0; attempt <= maxRetries && !ok; attempt++) { calls++; ok = calls == 5; }
System.out.println(calls + " " + ok);`, ['3 false', '4 false', '5 true', '4 true'], 1, 'One call and three repeats, all without success.'],
  ['o', `long interval = 1000;
double multiplier = 2;
long max = 5000, total = 0;
for (int retry = 1; retry <= 4; retry++) { total += interval; interval = Math.min((long) (interval * multiplier), max); }
System.out.println(total + " " + interval);`, ['15000 16000', '10000 5000', '12000 5000', '12000 8000'], 2, '1000 + 2000 + 4000 + 5000; the pause is limited to 5000.'],
  ['o', `List<String> xDeath = List.of("work:rejected", "wait:expired", "work:rejected", "wait:expired", "work:rejected");
long rounds = xDeath.stream().filter("work:rejected"::equals).count();
System.out.println(rounds >= 3 ? "parking" : "again");`, ['again', '3', '5', 'parking'], 3, 'Only the rejects of the work queue count as attempts.'],
  ['o', `Deque<String> q = new ArrayDeque<>();
int maxLength = 3;
List<String> dropped = new ArrayList<>();
for (String m : List.of("a", "b", "c", "d", "e")) {
    if (q.size() == maxLength) dropped.add(q.poll());     // overflow: drop-head
    q.add(m);
}
System.out.println(q + " " + dropped);`, ['[c, d, e] [a, b]', '[a, b, c] [d, e]', '[a, b, c, d, e] []', '[d, e] [a, b, c]'], 0, 'drop-head removes the oldest ones.'],
  ['o', `int nodes = 5;
int majority = nodes / 2 + 1;
System.out.println(majority + " " + (nodes - majority));`, ['2 3', '3 2', '5 0', '4 1'], 1, 'A quorum queue on five nodes survives the loss of two.'],
  ['o', `String key = "order.created.eu";
String[] words = key.split(".");
System.out.println(words.length + " " + key.split("\\\\.").length);`, ['3 3', '1 3', '0 3', '3 1'], 2, 'split takes a regular expression; an unescaped dot matches every character.'],
  ['o', `Map<String, Integer> unacked = new TreeMap<>();
int prefetch = 2;
Deque<Integer> queue = new ArrayDeque<>(List.of(1, 2, 3, 4, 5));
for (String c : List.of("c1", "c2")) for (int i = 0; i < prefetch && !queue.isEmpty(); i++) { queue.poll(); unacked.merge(c, 1, Integer::sum); }
System.out.println(unacked + " ready " + queue.size());`, ['{c1=3, c2=2} ready 0', '{c1=5} ready 0', '{c1=1, c2=1} ready 3', '{c1=2, c2=2} ready 1'], 3, 'Each one gets at most two, the rest stays ready in the broker.'],
  ['o', `int queues = 4;
Map<Integer, List<String>> byQueue = new TreeMap<>();
for (String k : List.of("a", "b", "e", "a")) byQueue.computeIfAbsent(Math.floorMod(k.hashCode(), queues), x -> new ArrayList<>()).add(k);
System.out.println(byQueue);`, ['{1=[a, e, a], 2=[b]}', '{0=[a], 1=[b], 2=[e], 3=[a]}', '{1=[a, a], 2=[b], 3=[e]}', '{1=[a, b, e, a]}'], 0, 'Equal keys go to the same queue: 97 % 4 = 1, 98 % 4 = 2, 101 % 4 = 1.'],
  ['t', 'Explain exchange, binding, routing key and queue.', 'A producer publishes to an exchange and gives a routing key, for example order.created.eu. The exchange does not store anything; it looks at its bindings, that is the rules that connect it with queues, and puts a copy of the message into every matching queue. Consumers read from queues.\nThe type of the exchange determines the comparison: direct wants equality, fanout ignores the key, topic compares words with * and #, headers uses headers. The advantage is the decoupling: a new service creates its queue and a binding, and the producer does not change. If no binding matches, the message is discarded unless one uses mandatory or an alternate exchange.'],
  ['t', 'How do you make sure that a published message is not lost?', 'Several pieces have to come together. The queue must be durable, better a quorum queue with several nodes, and the message persistent, which is the default in Spring. The producer switches on publisher confirms and waits, best for a whole block, for the acks; without an ack it sends again.\nIn addition it sets mandatory and evaluates returns, for an unroutable message is confirmed positively although nobody has it. Before the broker there is still the gap between database and publish, which an outbox closes. Since repeats may create duplicates, the consumer needs to be idempotent. On the consumer’s side acknowledging only after the work belongs to it.'],
  ['t', 'A RabbitMQ consumer uses 100 % CPU and the same error is in the log thousands of times. What is going on?', 'Probably a poison message with the default settings of Spring AMQP. An exception in the listener leads to a reject with requeue, the broker puts the message back at the front, and it is delivered again at once, without a pause and without a limit in classic queues.\nAs an immediate measure one can stop the listener and move the message by hand. For the long term I switch on retries with back-off and a limit, let the recoverer send it to a dead letter exchange, and set default-requeue-rejected to false. Permanent errors such as invalid data I throw as AmqpRejectAndDontRequeueException, so that they are not even repeated. The DLQ gets an alarm.'],
  ['t', 'What is prefetch, and how do you choose it?', 'Prefetch limits how many unacknowledged messages the broker may send to a consumer ahead of time. With fast handlers a high value is good, since the next message is already there and the network does not become the bottleneck; Spring uses 250 by default.\nWith slow handlers a high value is harmful. One consumer hoards hours of work while others are idle, a scale-out has no effect on the messages already distributed, and in a crash everything is delivered again. For jobs of seconds I take 1, for milliseconds some tens to hundreds. A rough estimate is the round trip time divided by the processing time, plus a reserve. Together with the concurrency it determines the maximum number in flight.'],
  ['t', 'Classic queue, quorum queue, stream: when do you use which?', 'A classic queue lives on one node. It is fast and good for temporary things, for instance reply queues, or where losing messages is bearable. A quorum queue is replicated by Raft on usually three or five nodes; a confirm means a majority has it. This is the choice for orders and payments. It has a delivery limit of 20 by default since version 4.0, so it needs a dead letter exchange.\nA stream is an append-only log: reading does not delete, each consumer has an offset, and one can read from the beginning. It suits many readers of the same data, replay and high rates. Mirrored classic queues were removed in 4.0 and should be migrated to quorum queues.'],
  ['t', 'How do you build retries with a delay of several minutes in RabbitMQ?', 'Not with a sleep or a long back-off in the listener, for that blocks the consumer thread and the messages fetched in advance. The classic solution uses dead lettering: the work queue has a wait queue as its dead letter target. The wait queue has no consumer, a TTL of say five minutes, and the work queue as its own dead letter target. A rejected message waits there and then returns.\nThe x-death header counts the rounds, and after for instance three rounds the consumer puts the message into a parking queue. For growing pauses one uses several wait queues, since with a TTL per message a classic queue only expires messages at its head. From RabbitMQ 4.3 on, quorum queues can delay retries on their own if this is configured.'],
  ['t', 'What are confirms and returns, and why does one need both?', 'A confirm is the broker’s answer that it has taken responsibility for a message: it was routed and, for a quorum queue, written by a majority. A return comes when a message with the mandatory flag could not be delivered to any queue.\nThe trap is that an unroutable message is also confirmed with ack, for from the broker’s point of view it was handled correctly. Who only looks at confirms believes that the message is safe although it was thrown away because of a typing mistake in the routing key. In Spring one sets publisher-confirm-type to correlated, publisher-returns and mandatory to true, passes CorrelationData, and checks both the future and getReturned().'],
  ['t', 'How do you preserve order in RabbitMQ and still scale?', 'One queue with one consumer preserves the order. If there are several instances for availability, one sets x-single-active-consumer: all are registered, one receives, and another takes over if it fails. That gives failover, but no more throughput.\nTo scale, one splits by key: a consistent hash exchange distributes the messages over, for example, eight queues by order id, and each of the queues has a single active consumer. Messages of one order stay in sequence, different ones run in parallel. Requeueing must be avoided, or one accepts that it changes the order. If this need is central, streams or Kafka partitions are the more natural solution; often a version number in the event is enough.'],
  ['t', 'What happens when a queue grows without limit, and how do you prevent it?', 'Messages fill memory and disk. If the free disk space falls below the limit, RabbitMQ raises an alarm and blocks all publishing connections of the cluster. A forgotten or stopped consumer of an unimportant queue thereby stops the important business too.\nI set limits by policy: max-length or max-length-bytes with overflow reject-publish, so that the sender notices, or drop-head with a dead letter exchange, and a TTL if old messages are worthless. There are alarms on the length, the age and on a number of zero consumers. Critical applications get their own cluster or at least their own virtual host, and publishing and consuming use separate connections, so that a blocked publisher does not stop consuming.'],
  ['t', 'How do you test code that uses RabbitMQ?', 'The method behind the listener is tested as a normal unit. For the interplay I use the RabbitMQ container of Testcontainers, with @ServiceConnection in Spring Boot, because quorum queues, dead letter arguments and policies only exist in the real broker. An embedded broker such as Apache Qpid speaks the same protocol and is useful for quick demos, but does not know these special features.\nI test the topology and the error path: does a message with this key reach the right queues, does a failing one end up in the DLQ after the set number of calls, is the next one handled? One waits with a receive timeout or Awaitility. A contract test for the JSON makes sure that producer and consumer agree on the format.'],
  ['c', 'Topic matching', 'Write `class TopicMatcher` with `static boolean matches(String pattern, String key)`: words are separated by dots, `*` stands for exactly one word, `#` for zero or more words.', `class TopicMatcher {
    static boolean matches(String pattern, String key) {
        return key.matches(pattern.replace(".", "\\\\.").replace("*", "[^.]+").replace("#", ".*"));
    }
}`, `check(TopicMatcher.matches("order.*.eu", "order.created.eu"), "one word");
check(!TopicMatcher.matches("order.*.eu", "order.eu"), "* is not zero words");
check(!TopicMatcher.matches("order.*", "order.created.eu"), "* is not two words");
check(TopicMatcher.matches("order.#", "order.created.eu"), "# two words");
check(TopicMatcher.matches("order.#", "order"), "# zero words");
check(!TopicMatcher.matches("order.#", "orders"), "whole words only");
check(TopicMatcher.matches("#.eu", "eu"), "# in front, zero words");
check(TopicMatcher.matches("#", "a.b.c"), "# alone");
check(TopicMatcher.matches("a.#.z", "a.z"), "# in the middle, zero words");`, `class TopicMatcher {
    static boolean matches(String pattern, String key) { return m(pattern.split("\\\\."), 0, key.split("\\\\."), 0); }
    private static boolean m(String[] p, int i, String[] k, int j) {
        if (i == p.length) return j == k.length;
        if (p[i].equals("#")) {
            for (int n = j; n <= k.length; n++) if (m(p, i + 1, k, n)) return true;
            return false;
        }
        return j < k.length && (p[i].equals("*") || p[i].equals(k[j])) && m(p, i + 1, k, j + 1);
    }
}`],
  ['c', 'Exchange with returns', 'Write `class Exchange`: `void bind(String queue, String key)`, `boolean publish(String key, String body)` as a **direct** exchange (true if at least one queue received it), `List<String> queue(String name)`. A queue that is bound several times with the same key gets one copy.', `import java.util.*;
class Exchange {
    private final Map<String, List<String>> bindings = new HashMap<>();
    private final Map<String, List<String>> queues = new HashMap<>();
    void bind(String queue, String key) {
        bindings.computeIfAbsent(key, k -> new ArrayList<>()).add(queue);
        queues.put(queue, new ArrayList<>());
    }
    boolean publish(String key, String body) {
        for (String q : bindings.get(key)) queues.get(q).add(body);
        return true;
    }
    List<String> queue(String name) { return queues.get(name); }
}`, `Exchange x = new Exchange();
x.bind("mail", "created"); x.bind("audit", "created"); x.bind("audit", "created");
check(x.publish("created", "o1"), "routed");
x.bind("audit", "paid");
check(x.publish("paid", "o2"), "routed to audit");
check(!x.publish("typo", "o3"), "unroutable: false, no exception");
checkEq(List.of("o1"), x.queue("mail"), "mail");
checkEq(List.of("o1", "o2"), x.queue("audit"), "one copy each, and a further binding keeps the content");`, `import java.util.*;
class Exchange {
    private final Map<String, Set<String>> bindings = new HashMap<>();
    private final Map<String, List<String>> queues = new HashMap<>();
    void bind(String queue, String key) {
        bindings.computeIfAbsent(key, k -> new LinkedHashSet<>()).add(queue);
        queues.computeIfAbsent(queue, q -> new ArrayList<>());
    }
    boolean publish(String key, String body) {
        Set<String> targets = bindings.getOrDefault(key, Set.of());
        for (String q : targets) queues.get(q).add(body);
        return !targets.isEmpty();
    }
    List<String> queue(String name) { return queues.get(name); }
}`],
  ['c', 'Dispatch with prefetch', 'Write `class Dispatcher` with constructor `Dispatcher(int prefetch, List<String> consumers)`, `void enqueue(int message)`, `void ack(String consumer)` (one fewer in work) and `Map<String, List<Integer>> delivered()`. Each message goes to the consumer with the fewest unacknowledged ones (on a tie: the first in the list), but nobody ever has more than `prefetch`. What waits is distributed as soon as there is an ack.', `import java.util.*;
class Dispatcher {
    private final Map<String, List<Integer>> delivered = new LinkedHashMap<>();
    Dispatcher(int prefetch, List<String> consumers) { consumers.forEach(c -> delivered.put(c, new ArrayList<>())); }
    void enqueue(int message) { delivered.values().iterator().next().add(message); }
    void ack(String consumer) { }
    Map<String, List<Integer>> delivered() { return delivered; }
}`, `Dispatcher d = new Dispatcher(1, List.of("a", "b"));
for (int i = 1; i <= 4; i++) d.enqueue(i);
checkEq("{a=[1], b=[2]}", d.delivered().toString(), "one each");
d.ack("b");
checkEq("{a=[1], b=[2, 3]}", d.delivered().toString(), "b is free, gets 3");
d.ack("b"); d.ack("a");
checkEq("{a=[1], b=[2, 3, 4]}", d.delivered().toString(), "4 goes to b, nothing left for a");
Dispatcher e = new Dispatcher(2, List.of("a", "b"));
for (int i = 1; i <= 5; i++) e.enqueue(i);
checkEq("{a=[1, 3], b=[2, 4]}", e.delivered().toString(), "evenly, 5 waits");`, `import java.util.*;
class Dispatcher {
    private final int prefetch;
    private final Map<String, List<Integer>> delivered = new LinkedHashMap<>();
    private final Map<String, Integer> open = new LinkedHashMap<>();
    private final Deque<Integer> ready = new ArrayDeque<>();
    Dispatcher(int prefetch, List<String> consumers) {
        this.prefetch = prefetch;
        for (String c : consumers) { delivered.put(c, new ArrayList<>()); open.put(c, 0); }
    }
    void enqueue(int message) { ready.add(message); push(); }
    void ack(String consumer) { open.merge(consumer, -1, Integer::sum); push(); }
    private void push() {
        while (!ready.isEmpty()) {
            String best = null;
            for (var e : open.entrySet()) if (e.getValue() < prefetch && (best == null || e.getValue() < open.get(best))) best = e.getKey();
            if (best == null) return;
            delivered.get(best).add(ready.poll());
            open.merge(best, 1, Integer::sum);
        }
    }
    Map<String, List<Integer>> delivered() { return delivered; }
}`],
],
'spring-kafka': [
  ['m', 'What does `KafkaTemplate.send(…)` return?', ['The offset', 'A `CompletableFuture<SendResult>`', 'void', 'true or false'], 1, 'Only its completion shows whether the broker has the record.'],
  ['m', 'What does the key of a record determine?', ['The consumer group', 'The retention time', 'The partition, and thus the order', 'The priority'], 2, 'Equal keys go to the same partition as long as the number of partitions stays the same.'],
  ['m', 'Which `auto.offset.reset` applies to a new group if you configure nothing?', ['`latest`', '`earliest`', '`none`', '`replay`'], 0, 'Records already in the topic are skipped.'],
  ['m', 'A topic has 6 partitions. 2 instances run with `concurrency = 5`. How many consumers are idle?', ['0', '2', '6', '4'], 3, 'Ten consumers for six partitions.'],
  ['m', 'What is the default ack mode of the Spring Kafka container?', ['RECORD', 'BATCH', 'MANUAL', 'TIME'], 1, 'The commit comes after all records of a poll.'],
  ['m', 'Ack mode BATCH, a poll with 500 records, a crash at number 400. What happens after the restart?', ['Continues at 400', 'Continues at 501', 'Up to 399 records are handled again', 'Everything is lost'], 2, 'Nothing of this poll had been committed yet.'],
  ['m', 'Which offset is committed after record 41 has been handled?', ['42', '41', '40', '0'], 0, 'The committed offset is the next one to be read.'],
  ['m', 'What does the unconfigured `DefaultErrorHandler` do with a record that always fails?', ['Stops the container', 'Sends it to a DLT', 'Repeats for ever', 'Ten calls without pause, then log and skip'], 3, 'FixedBackOff(0, 9) and a recoverer that only logs.'],
  ['m', 'What is `addNotRetryableExceptions(…)` for?', ['Ignoring exceptions', 'Permanent errors go to the recoverer at once', 'Stopping the consumer', 'Repeating more often'], 1, 'Repeating a validation error is pointless.'],
  ['m', 'Broken JSON in a topic without `ErrorHandlingDeserializer`. What happens?', ['The record is skipped', 'The listener receives null', '`poll()` fails at the same record again and again', 'The broker deletes it'], 2, 'The exception arises before listener and error handler.'],
  ['m', 'What is the advantage of `@RetryableTopic` over blocking retries?', ['Later records of the partition are not held up', 'The order is kept', 'It needs no further topics', 'It is exactly once'], 0, 'The price is that the order per key is lost.'],
  ['m', '`@RetryableTopic(attempts = "4")`: how many retry topics with different delays are there at most?', ['4', '5', '1', '3'], 3, 'attempts includes the first call from the main topic.'],
  ['m', 'Which isolation level does a consumer have by default?', ['`read_committed`', '`read_uncommitted`', '`serializable`', '`snapshot`'], 1, 'So it also sees records of aborted transactions.'],
  ['m', 'Why do offsets have gaps in a topic with transactions?', ['Records were lost', 'Compaction is on', 'Commit and abort markers occupy offsets', 'The consumer skips them by mistake'], 2, 'Never calculate a number of records from offsets.'],
  ['m', 'What does Kafka’s exactly-once **not** cover?', ['A row that the listener writes into PostgreSQL', 'The consumer offset', 'Records in a second topic', 'Records in several partitions'], 0, 'The guarantee ends at the border of Kafka.'],
  ['m', 'What happens if a listener needs longer than `max.poll.interval.ms` for one poll?', ['Nothing', 'The broker sends the records faster', 'The timeout is extended automatically', 'The consumer leaves the group, its partitions go to others'], 3, 'The records are then handled again elsewhere.'],
  ['m', 'A record takes 3 s; `max.poll.interval.ms` is 300 s. Which `max.poll.records` is safe?', ['500', '50', '100', '1000'], 1, '50 × 3 s = 150 s leaves a reserve; 100 would be exactly at the limit.'],
  ['m', 'What is a problem if the listener hands work to its own thread pool and returns?', ['The JVM stops', 'It is forbidden by Kafka', 'The offset is committed before the work is done', 'The records get bigger'], 2, 'A crash then loses records, and the order is lost too.'],
  ['m', 'What do share groups (Kafka 4.2+) make possible?', ['Several consumers read the same partition with an ack per record', 'Strict order over all partitions', 'Transactions with a database', 'Topics without a broker'], 0, 'Queue behaviour, without order.'],
  ['m', 'Why does the first transaction hang in a test with a single broker?', ['The port is wrong', 'JSON is missing', 'Transactions need ZooKeeper', 'The transaction log wants three replicas by default'], 3, 'Set transaction.state.log.replication.factor and min.isr to 1.'],
  ['o', `int partitions = 3, consumers = 5;
Map<Integer, List<Integer>> a = new TreeMap<>();
for (int c = 0; c < consumers; c++) a.put(c, new ArrayList<>());
for (int p = 0; p < partitions; p++) a.get(p % consumers).add(p);
System.out.println(a.values().stream().filter(List::isEmpty).count());`, ['0', '2', '3', '5'], 1, 'More consumers than partitions: two get nothing.'],
  ['o', `int committed = 0, handled = 0, poll = 4, crashAt = 6;
boolean crashed = false;
int pos = 0;
while (pos < 10) {
    int end = Math.min(pos + poll, 10);
    boolean died = false;
    for (int o = pos; o < end; o++) { if (o == crashAt && !crashed) { crashed = died = true; break; } handled++; }
    if (died) pos = committed; else { committed = end; pos = end; }
}
System.out.println(handled);`, ['10', '16', '12', '14'], 2, '4 and 5 are handled twice, since only offset 4 had been committed.'],
  ['o', `long offset = 41;
Map<String, Long> committed = new HashMap<>();
committed.put("orders-0", offset + 1);
long logEnd = 50;
System.out.println("lag " + (logEnd - committed.get("orders-0")));`, ['lag 8', 'lag 9', 'lag 50', 'lag 42'], 0, 'Lag = log end offset minus committed offset: 50 - 42.'],
  ['o', `List<String> log = new ArrayList<>();
int failures = 0, maxRetries = 2;
for (int i = 0; i < 3; ) {
    if (i == 1 && failures <= maxRetries) { failures++; log.add("x"); if (failures > maxRetries) { log.add("DLT"); i++; } continue; }
    log.add("r" + i); i++;
}
System.out.println(log);`, ['[r0, x, x, DLT, r2]', '[r0, r1, r2]', '[r0, x, DLT, r2]', '[r0, x, x, x, DLT, r2]'], 3, 'Three calls (1 + 2 repeats), then the DLT, and on it goes.'],
  ['o', `int maxPollRecords = 500, msPerRecord = 700, maxPollIntervalMs = 300_000;
System.out.println(maxPollRecords * msPerRecord <= maxPollIntervalMs ? "ok" : "at most " + maxPollIntervalMs / msPerRecord);`, ['ok', 'at most 428', 'at most 500', 'at most 210'], 1, '350 seconds is too long; 428 would be the absolute limit.'],
  ['o', `Map<Integer, List<String>> parts = new TreeMap<>();
int i = 0;
for (String r : List.of("a:1", "b:1", "a:2", "a:3")) {
    int p = Math.floorMod(r.split(":")[0].hashCode(), 2);
    parts.computeIfAbsent(p, k -> new ArrayList<>()).add(r);
}
System.out.println(parts);`, ['{0=[a:1, a:2], 1=[b:1, a:3]}', '{0=[a:1, a:2, a:3], 1=[b:1]}', '{0=[b:1], 1=[a:1, a:2, a:3]}', '{0=[a:1, b:1, a:2, a:3]}'], 2, 'a has the hash code 97 (odd): partition 1, in order.'],
  ['o', `String[] log = {"lamp", "#commit", "chair", "#abort", "table", "#commit"};
List<String> open = new ArrayList<>(), committed = new ArrayList<>();
for (String r : log) {
    if (r.equals("#commit")) { committed.addAll(open); open.clear(); }
    else if (r.equals("#abort")) open.clear();
    else open.add(r);
}
System.out.println(committed);`, ['[lamp, table]', '[lamp, chair, table]', '[table]', '[]'], 0, 'read_committed only delivers records whose transaction was committed.'],
  ['o', `import java.util.concurrent.*;
public class Main {
    public static void main(String[] args) {
        CompletableFuture<String> f = new CompletableFuture<>();
        StringBuilder sb = new StringBuilder("sent ");
        f.whenComplete((r, e) -> sb.append(e == null ? "ok" : "failed: " + e.getMessage()));
        f.completeExceptionally(new IllegalStateException("timeout"));
        System.out.println(sb);
    }
}`, ['sent', 'sent ok', 'failed: timeout', 'sent failed: timeout'], 3, 'Without the callback the error would have gone unnoticed.'],
  ['o', `long delay = 1000, max = 10_000;
List<String> topics = new ArrayList<>();
int attempts = 4;
for (int a = 1; a < attempts; a++) { topics.add("orders-retry-" + delay); delay = Math.min(delay * 5, max); }
topics.add("orders-dlt");
System.out.println(topics.size() + " " + topics.get(2));`, ['5 orders-retry-25000', '4 orders-retry-10000', '4 orders-retry-25000', '3 orders-dlt'], 1, 'Three retry topics (1000, 5000, 10000 by the limit) plus the DLT.'],
  ['o', `Map<String, String> headers = Map.of("__TypeId__", "com.evil.Gadget");
Set<String> trusted = Set.of("shop");
String type = headers.get("__TypeId__");
String pkg = type.substring(0, type.lastIndexOf('.'));
System.out.println(trusted.contains(pkg) ? "load " + type : "refused " + pkg);`, ['load com.evil.Gadget', 'refused com', 'refused com.evil', 'refused shop'], 2, 'So one never sets trusted.packages to *.'],
  ['o', `int instances = 3, concurrency = 4, partitions = 6;
int consumers = instances * concurrency;
System.out.println(Math.min(consumers, partitions) + " active, " + Math.max(0, consumers - partitions) + " idle");`, ['6 active, 6 idle', '12 active, 0 idle', '4 active, 2 idle', '3 active, 3 idle'], 0, 'The number of partitions is the limit.'],
  ['o', `Deque<Integer> partition = new ArrayDeque<>(List.of(1, 2, 3, 4));
List<Integer> main = new ArrayList<>(), retry = new ArrayList<>();
while (!partition.isEmpty()) { int r = partition.poll(); if (r == 2) retry.add(r); else main.add(r); }
main.addAll(retry);
System.out.println(main);`, ['[1, 2, 3, 4]', '[2, 1, 3, 4]', '[1, 3, 4]', '[1, 3, 4, 2]'], 3, 'With a retry topic the main topic flows on, and the order changes.'],
  ['t', 'What does a listener container do in Spring Kafka?', 'It owns the consumer and the thread with the poll loop. It polls, converts records, calls the method marked @KafkaListener, commits offsets according to the ack mode, and passes exceptions to the error handler. In addition it takes care of starting and stopping, pausing, rebalancing listeners, metrics and trace ids in the headers.\nWith concurrency n, a ConcurrentMessageListenerContainer creates n such consumers with a thread each. The advantage over an own loop is that the delicate parts have been solved, for instance seeking back after an error or clean shutdown. But one has to know the defaults: ack mode BATCH, ten calls without a pause and then skipping, and no protection from records that cannot be deserialised.'],
  ['t', 'How do you treat errors in a @KafkaListener?', 'I distinguish three cases. Records that cannot be deserialised already fail in poll(), so I wrap the deserialiser in an ErrorHandlingDeserializer. Permanent errors such as failed validation go without repetition to the dead-letter topic, by addNotRetryableExceptions. Temporary errors are repeated with a back-off by the DefaultErrorHandler, and after the last attempt a DeadLetterPublishingRecoverer writes them to the DLT with headers for origin and exception.\nFor long waits I use @RetryableTopic, because blocking repeats hold up the partition and must stay below max.poll.interval.ms. But then the order per key is lost. The DLT gets an alarm and a way back. Without configuration, Spring calls ten times without a pause and then skips the record.'],
  ['t', 'Blocking retries or retry topics: how do you decide?', 'With blocking retries the consumer seeks back to the failing record and waits. Everything behind it in the partition waits too, and so the order is preserved. That fits short disturbances of seconds, and cases where order counts, such as account movements. The total waiting time must stay well below max.poll.interval.ms.\nWith retry topics the record is copied to a further topic with a delay, and the main topic flows on. That fits long waits, for example if a partner is down for minutes, and independent records such as e-mails. The price is that later events of the same key can overtake, and there are more topics. If the whole downstream system is down, pausing the container is better than sending thousands of records through retry topics.'],
  ['t', 'Which offsets are committed when, and what follows for your code?', 'Spring switches off auto commit of the client. In BATCH mode it commits after all records of a poll have been processed, in RECORD mode after each one, and in MANUAL mode when I acknowledge. What is committed is always the next offset to be read.\nIf the consumer crashes, reading continues at the last commit. In BATCH mode up to max.poll.records records may thus be processed again, 500 by default; in RECORD mode one. So processing is at least once, and the listener must be idempotent, for example by an inbox table with the event id. I must not hand the work to other threads, since then the commit happens before the work is done, and a crash loses records.'],
  ['t', 'Explain transactions in Spring Kafka and their limits.', 'With a transaction id prefix the template becomes transactional. executeInTransaction, or a listener container with a KafkaTransactionManager, groups several sends and, in the container, the consumer offset. Either all become visible or none, which gives exactly-once for read, process and write within Kafka.\nThe records of an aborted transaction are nevertheless in the log; only consumers with isolation.level=read_committed skip them, and the default is read_uncommitted. Other systems are not included. With a database, Spring only synchronises the two commits one after the other, and a crash in between leaves one of them. There I use an outbox for sending and an inbox for receiving. The prefix should be different per instance.'],
  ['t', 'A consumer group rebalances constantly and records are handled several times. How do you proceed?', 'First I look for the message that the poll interval has been exceeded, and at the time per record. If max.poll.records times the time per record is more than max.poll.interval.ms, five minutes by default, the consumer is removed from the group before it can commit. The next one starts at the same offset and suffers the same fate.\nI reduce max.poll.records, give calls to other systems a time limit and a circuit breaker, and pause the container if the target is down. If the interval is not the cause, I check long garbage collections, CPU limits in the container, and session timeouts, as well as frequent restarts by deployments. Static membership and the new group protocol make rebalances rarer and cheaper. And the listener must be idempotent anyway.'],
  ['t', 'How do you choose the number of partitions and the concurrency?', 'The number of partitions is the upper limit for parallel consumers in a group. I estimate the peak rate and measure how many records one consumer manages: with 2000 per second and 5 ms per record, one manages 200, so I need ten, and with reserve twelve or more. Producer throughput and the growth of the next years also count.\nThe concurrency times the number of instances should at most reach the number of partitions; anything beyond it is idle. Increasing partitions later is possible, but the assignment of keys changes, so that for a time the order per key is disturbed. On the other hand very many partitions cost memory, file handles and time for failover. Numbers with many divisors such as 12 or 24 distribute well.'],
  ['t', 'How do you handle JSON types safely with Spring Kafka?', 'By default the serialiser writes the Java class name into the header __TypeId__, and the deserialiser loads this class if its package is trusted. This couples both sides to a class name, and setting trusted packages to * would let the sender decide which class is instantiated.\nI fix the target type at the receiver and ignore type headers, or I map logical names to classes by spring.json.type.mapping if there are several event types in one topic. The deserialiser is wrapped in an ErrorHandlingDeserializer. Unknown fields are ignored so that producers can add optional ones. With many teams I prefer Avro or Protobuf with a schema registry, which checks compatibility before incompatible records are written at all.'],
  ['t', 'What are share groups, and when would you use them?', 'Share groups come from KIP-932 and have been production-ready since Kafka 4.2. Several consumers can read from the same partition; the broker hands out records with a lock time, and each one is accepted, released or rejected individually. A counter limits the deliveries. That is the behaviour of a queue on top of a log, and there can be more consumers than partitions.\nI would use them for work lists with varying duration if Kafka is there anyway, for example to generate documents. They do not preserve order, so for events of one account a normal consumer group remains right. In Spring Kafka there is an own container factory for them. If I need nothing but a queue, RabbitMQ or SQS is still the simpler system.'],
  ['t', 'How do you test a Kafka listener?', 'I keep the logic in a normal class and test it without Kafka. For the interplay I start a broker: @EmbeddedKafka in the same JVM, or better the real image with Testcontainers and @ServiceConnection. The test sends a record and waits by Awaitility or a latch for the effect, not with a sleep.\nThe error path is the most important: a record with broken JSON must land in the DLT and the next good one be handled; a temporary error must succeed after repeats; a duplicate must not have a second effect. I set auto-offset-reset to earliest, for otherwise the test is flaky if the consumer joins after sending. With a single broker the replication of the transaction topics has to be set to 1.'],
  ['c', 'Offsets in order', 'With parallel work, records finish in any order. Write `class OffsetTracker` with constructor `OffsetTracker(long start)`, `void done(long offset)` and `long committable()`: the next offset to be read such that **all** before it are done.', `class OffsetTracker {
    private long max;
    OffsetTracker(long start) { max = start; }
    void done(long offset) { max = Math.max(max, offset + 1); }
    long committable() { return max; }
}`, `OffsetTracker t = new OffsetTracker(10);
checkEq(10L, t.committable(), "nothing done");
t.done(11);
checkEq(10L, t.committable(), "10 is still missing");
t.done(12); t.done(10);
checkEq(13L, t.committable(), "gap closed");
t.done(14);
checkEq(13L, t.committable(), "13 is missing");
t.done(13);
checkEq(15L, t.committable(), "all done");`, `class OffsetTracker {
    private long next;
    private final java.util.Set<Long> ahead = new java.util.HashSet<>();
    OffsetTracker(long start) { next = start; }
    void done(long offset) {
        ahead.add(offset);
        while (ahead.remove(next)) next++;
    }
    long committable() { return next; }
}`],
  ['c', 'Seek-back error handler', 'Write `class Consumer` with `static List<String> run(List<String> records, Predicate<String> listener, int maxRetries, Predicate<Exception> retryable, List<String> dlt)`: calls the listener for each record in order (success = returns true; it may also throw). A return value of false counts as a retryable failure. Exceptions that are not `retryable` go to `dlt` at once, others after `maxRetries` repeats. The result is the list of **all calls** in order.', `import java.util.*;
import java.util.function.*;
class Consumer {
    static List<String> run(List<String> records, Predicate<String> listener, int maxRetries, Predicate<Exception> retryable, List<String> dlt) {
        List<String> calls = new ArrayList<>();
        for (String r : records) { calls.add(r); if (!listener.test(r)) dlt.add(r); }
        return calls;
    }
}`, `Map<String, Integer> n = new HashMap<>();
Predicate<String> listener = r -> {
    int k = n.merge(r, 1, Integer::sum);
    if (r.equals("invalid")) throw new IllegalArgumentException(r);
    if (r.equals("db")) { if (k < 3) throw new IllegalStateException("away"); return true; }
    return !r.equals("never");
};
List<String> dlt = new ArrayList<>();
List<String> calls = Consumer.run(List.of("a", "db", "invalid", "never", "b"), listener, 2, e -> e instanceof IllegalStateException, dlt);
checkEq(List.of("a", "db", "db", "db", "invalid", "never", "never", "never", "b"), calls, "calls");
checkEq(List.of("invalid", "never"), dlt, "DLT");`, `import java.util.*;
import java.util.function.*;
class Consumer {
    static List<String> run(List<String> records, Predicate<String> listener, int maxRetries, Predicate<Exception> retryable, List<String> dlt) {
        List<String> calls = new ArrayList<>();
        for (String r : records) {
            for (int attempt = 0; ; attempt++) {
                calls.add(r);
                boolean again = true;
                try { if (listener.test(r)) break; } catch (RuntimeException e) { again = retryable.test(e); }
                if (!again || attempt == maxRetries) { dlt.add(r); break; }
            }
        }
        return calls;
    }
}`],
  ['c', 'read_committed', 'Write `class TxLog` with `void begin(String tx)`, `void send(String tx, String value)`, `void commit(String tx)`, `void abort(String tx)`, `List<String> read(boolean committedOnly)`. With `committedOnly` the reader gets committed values in log order, and only up to the first record of a transaction that is **still open** (last stable offset). Without it: all values.', `import java.util.*;
class TxLog {
    private final List<String> log = new ArrayList<>();
    void begin(String tx) { }
    void send(String tx, String value) { log.add(value); }
    void commit(String tx) { }
    void abort(String tx) { }
    List<String> read(boolean committedOnly) { return log; }
}`, `TxLog l = new TxLog();
l.begin("t1"); l.send("t1", "a"); l.commit("t1");
l.begin("t2"); l.begin("t3");
l.send("t2", "b"); l.send("t3", "c"); l.commit("t3");
checkEq(List.of("a", "b", "c"), l.read(false), "uncommitted sees all");
checkEq(List.of("a"), l.read(true), "stops at the open t2, although c is committed");
l.abort("t2");
checkEq(List.of("a", "c"), l.read(true), "b was aborted");
checkEq(List.of("a", "b", "c"), l.read(false), "still in the log");`, `import java.util.*;
class TxLog {
    private record Rec(int run, String value) {}
    private final List<Rec> log = new ArrayList<>();
    private final Map<String, Integer> current = new HashMap<>();
    private final Map<Integer, String> state = new HashMap<>();
    private int runs;
    void begin(String tx) { current.put(tx, ++runs); state.put(runs, "open"); }
    void send(String tx, String value) { log.add(new Rec(current.get(tx), value)); }
    void commit(String tx) { state.put(current.get(tx), "committed"); }
    void abort(String tx) { state.put(current.get(tx), "aborted"); }
    List<String> read(boolean committedOnly) {
        List<String> out = new ArrayList<>();
        for (Rec r : log) {
            String s = state.get(r.run());
            if (committedOnly && s.equals("open")) break;
            if (!committedOnly || s.equals("committed")) out.add(r.value());
        }
        return out;
    }
}`],
],
'kafka-streams-java': [
  ['m', 'What is Kafka Streams?', ['A cluster next to Kafka', 'A Java library that runs in your application', 'A SQL database', 'A plugin of the broker'], 1, 'You scale by starting more instances.'],
  ['m', 'What happens on `builder.build()`?', ['Threads start', 'Topics are read', 'A description (topology) is created', 'The state is deleted'], 2, 'Work only begins with KafkaStreams.start().'],
  ['m', 'What is the `application.id` used for?', ['Consumer group, prefix of internal topics, identity of the state', 'Only for the log', 'As a password', 'As the name of the output topic'], 0, 'Changing it means starting with an empty state.'],
  ['m', 'A KTable reads a record with a known key and the value `null`. What does it do?', ['It stores null', 'It throws an exception', 'It ignores it', 'It deletes the key'], 3, 'null is a tombstone.'],
  ['m', 'Which data are a KTable by nature?', ['Clicks', 'The current address of each customer', 'Payments', 'Measured temperatures'], 1, 'Only the newest value per key counts.'],
  ['m', 'Why is `mapValues` better than `map` if the key stays the same?', ['It is shorter', '`map` is deprecated', 'It avoids an unnecessary repartition topic', 'It works in parallel'], 2, 'After map, Streams has to assume that the key has changed.'],
  ['m', 'A `reduce` outputs 50, 130, 330 for `ana`. What is the correct revenue?', ['330', '510', '170', '380'], 0, 'Outputs of a KTable are updates.'],
  ['m', 'In a KStream–KTable join, what triggers an output?', ['A change of the table', 'Both sides', 'The clock', 'Only a record of the stream'], 3, 'The table is only looked up.'],
  ['m', 'An order arrives before its customer is in the table. What does `join` (inner) output?', ['The order with null', 'Nothing, not even later', 'The order as soon as the customer comes', 'An exception'], 1, 'With leftJoin one gets it with null.'],
  ['m', 'What does a KStream–KStream join always need?', ['A GlobalKTable', 'A DLQ', 'A time window', 'Two applications'], 2, 'Otherwise all events would have to be stored for ever.'],
  ['m', 'What does co-partitioning mean?', ['Same number of partitions, same key bytes, same partitioner', 'The same broker', 'The same retention', 'Two consumer groups'], 0, 'Only then are equal keys in the same task.'],
  ['m', 'When is a `GlobalKTable` sensible?', ['For very large tables', 'For streams', 'For windows', 'For small tables looked up with any key'], 3, 'Every instance holds all of the data.'],
  ['m', 'Windows of 60 s that advance by 20 s: how many windows contain a record?', ['1', '3', '2', '60'], 1, 'Size divided by advance.'],
  ['m', 'What moves the stream time forward?', ['The system clock', 'The commit', 'Records with newer timestamps', 'The broker'], 2, 'Without records it stands still.'],
  ['m', 'When is a window finally closed?', ['When stream time reaches its end plus grace', 'At its end', 'At the next commit', 'After one hour'], 0, 'Until then late records still count.'],
  ['m', 'A record arrives after the end of the window plus grace. What happens?', ['It opens the window again', 'It goes to the DLQ', 'The application stops', 'It is dropped, visible in a metric'], 3, 'dropped-records-total should be monitored.'],
  ['m', 'What does `suppress(untilWindowCloses(…))` do?', ['Deletes the window', 'Outputs only the final result of a window', 'Suppresses errors', 'Compresses records'], 1, 'Without it there is an update for each change.'],
  ['m', 'How does a state store survive the loss of an instance?', ['By a backup every night', 'By ZooKeeper', 'By a changelog topic in Kafka', 'Not at all'], 2, 'The new instance rebuilds it; standby replicas shorten that.'],
  ['m', 'What is the default processing guarantee?', ['At least once', 'Exactly once', 'At most once', 'None'], 0, 'For sums switch on exactly_once_v2.'],
  ['m', 'What does `TopologyTestDriver` need?', ['A Kafka broker', 'Docker', 'A schema registry', 'Nothing but the topology and a configuration'], 3, 'It runs in one thread in the test, with time under your control.'],
  ['o', `Map<String, Integer> table = new TreeMap<>();
String[][] stream = {{"lamp", "5"}, {"chair", "2"}, {"lamp", "4"}, {"chair", null}};
for (String[] r : stream) if (r[1] == null) table.remove(r[0]); else table.put(r[0], Integer.parseInt(r[1]));
System.out.println(table);`, ['{chair=2, lamp=5}', '{lamp=4}', '{chair=null, lamp=4}', '{lamp=9}'], 1, 'Newest value per key; null deletes.'],
  ['o', `Map<String, Long> store = new TreeMap<>();
List<Long> out = new ArrayList<>();
for (long v : new long[]{50, 80, 200}) out.add(store.merge("ana", v, Long::sum));
System.out.println(out + " " + store);`, ['[50, 80, 200] {ana=330}', '[330] {ana=330}', '[50, 130, 330] {ana=330}', '[50, 130, 330] {ana=200}'], 2, 'Each update of the table is an output record.'],
  ['o', `long size = 60, ts = 125;
long start = ts / size * size;
System.out.println("[" + start + "," + (start + size) + ")");`, ['[120,180)', '[125,185)', '[60,120)', '[65,125)'], 0, 'Windows are aligned to multiples of the size, not to the first record.'],
  ['o', `long size = 60, advance = 30, ts = 65;
List<Long> starts = new ArrayList<>();
for (long s = ts / advance * advance; s > ts - size; s -= advance) starts.add(s);
Collections.sort(starts);
System.out.println(starts);`, ['[60]', '[0, 30, 60]', '[5, 35, 65]', '[30, 60]'], 3, 'Second 65 is in [30,90) and [60,120), no longer in [0,60).'],
  ['o', `long streamTime = 0, end = 60, grace = 10;
StringBuilder sb = new StringBuilder();
for (long ts : new long[]{50, 66, 55, 71, 58}) {
    streamTime = Math.max(streamTime, ts);
    if (ts < end) sb.append(streamTime >= end + grace ? "drop " : "count ");
}
System.out.println(sb.toString().trim());`, ['count count count', 'count count drop', 'count drop drop', 'drop drop drop'], 1, '55 arrives late but at stream time 66; 58 comes after 71.'],
  ['o', `Map<String, String> customers = new HashMap<>();
List<String> joined = new ArrayList<>();
String[] events = {"O:ana:lamp", "C:ana:Pune", "O:ana:chair", "C:ana:Delhi"};
for (String e : events) {
    String[] p = e.split(":");
    if (p[0].equals("C")) customers.put(p[1], p[2]);
    else if (customers.containsKey(p[1])) joined.add(p[2] + "@" + customers.get(p[1]));
}
System.out.println(joined);`, ['[lamp@Pune, chair@Pune]', '[lamp@null, chair@Pune]', '[chair@Pune]', '[chair@Delhi]'], 2, 'The first order finds no customer, and later changes trigger nothing.'],
  ['o', `int found = 0;
for (int key = 0; key < 12; key++) if (key % 4 == key % 6) found++;
System.out.println(found + " of 12");`, ['4 of 12', '12 of 12', '6 of 12', '2 of 12'], 0, 'Only 0, 1, 2 and 3 have the same partition number with 4 and 6.'],
  ['o', `List<String> log = List.of("a1", "b1", "a2", "c1", "a3", "b2");
Map<Character, String> last = new LinkedHashMap<>();
for (String r : log) { last.remove(r.charAt(0)); last.put(r.charAt(0), r); }
System.out.println(last.values());`, ['[a3, b2, c1]', '[a1, b1, c1]', '[a1, b1, a2, c1, a3, b2]', '[c1, a3, b2]'], 3, 'Compaction keeps the last record per key, in the order of the log.'],
  ['o', `long gap = 30;
long[] ts = {0, 10, 35, 80, 100};
int sessions = 1;
for (int i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > gap) sessions++;
System.out.println(sessions);`, ['1', '2', '3', '5'], 1, 'Only the pause from 35 to 80 is longer than 30.'],
  ['o', `Map<String, Integer> buffer = new TreeMap<>();
List<String> out = new ArrayList<>();
long[][] records = {{5, 1}, {50, 1}, {65, 1}, {75, 1}};
for (long[] r : records) {
    long start = r[0] / 60 * 60;
    buffer.merge("w" + start, 1, Integer::sum);
    if (r[0] >= 70 && buffer.containsKey("w0")) out.add("w0=" + buffer.remove("w0"));
}
System.out.println(out + " " + buffer);`, ['[w0=1, w0=2] {w60=2}', '[] {w0=2, w60=2}', '[w0=2] {w60=2}', '[w0=2, w60=2] {}'], 2, 'One final result for window 0, and window 60 is still open.'],
  ['o', `int inputPartitions = 6, instances = 2, threads = 4;
int tasks = inputPartitions;
System.out.println(tasks + " tasks, " + Math.max(0, instances * threads - tasks) + " idle threads");`, ['6 tasks, 2 idle threads', '8 tasks, 0 idle threads', '4 tasks, 4 idle threads', '6 tasks, 0 idle threads'], 0, 'The number of partitions limits the parallelism here too.'],
  ['o', `Map<String, Integer> perCustomer = new TreeMap<>();
List<String[]> changes = List.of(new String[]{"ana", "Pune"}, new String[]{"ana", "Delhi"}, new String[]{"ben", "Goa"});
Map<String, String> table = new HashMap<>();
for (String[] c : changes) table.put(c[0], c[1]);
System.out.println(changes.size() + " " + table.size());`, ['2 2', '3 3', '2 3', '3 2'], 3, 'Three events, but only two customers: stream against table.'],
  ['t', 'What is the difference between KStream and KTable?', 'A KStream interprets each record as an independent event: two records with the key ana are two orders. A KTable interprets a record as an update: only the newest value per key applies, and null deletes the key. The same topic can be read in both ways, but only one of them usually makes sense.\nThe two are dual. Aggregating a stream yields a table, and the changes of a table are a stream. A topic for a table should be compacted, since then at least the last value of each key remains and the table can be rebuilt. A typical mistake is to read customer data as a stream and count them: this counts changes and not customers. Another one is adding up the outputs of an aggregation.'],
  ['t', 'How does Kafka Streams store state, and what happens if an instance dies?', 'Each task has its own state stores, by default RocksDB files in the state directory, or in memory. Reading and writing is local. In addition each change is written to a changelog topic, which is compacted. If an instance dies, its tasks go to others, which rebuild the store from the changelog before continuing.\nWith large state that can take minutes to hours, during which these partitions are not processed. So one configures standby replicas, which keep a copy up to date on another instance, and uses persistent volumes and stable names, a StatefulSet in Kubernetes, so that a normal restart does not have to rebuild. RocksDB uses memory outside the heap, which has to be included in the container limit.'],
  ['t', 'Explain event time, stream time and grace period.', 'Event time is the timestamp in the record, i.e. when something happened. The window that a record belongs to is determined by it, so that a repeated calculation gives the same result. Stream time is the highest timestamp a task has seen so far; it only advances with records and never goes back.\nRecords may arrive late. The grace period says for how long after its end a window still accepts them, measured in stream time. After that it is closed, and later records are dropped and counted in a metric. A long grace gives more complete results but delays final outputs and needs more state. One consequence surprises people: without new records, the last window never closes, even if hours pass.'],
  ['t', 'What does co-partitioning mean, and what do you do if it is missing?', 'A task processes the partitions with the same number of all its input topics. For a join to find matches, equal keys must be in the same partition number in both topics. This needs the same number of partitions, the same serialised key and the same partitioning function.\nStreams checks the number at the start and refuses if it differs. A different partitioner, for example of a producer in another language, or a key that is once a string and once a long, is not noticed; matches are simply missing. The remedy is to repartition one side with repartition(), which costs an additional topic, or, for small tables, a GlobalKTable that every instance holds completely. For new topics one should agree on the number of partitions from the beginning.'],
  ['t', 'How do you output only the final result of a window?', 'By default an aggregation outputs updates: with every record or, with caching, at the commit. For a final result one adds suppress with untilWindowCloses. It holds the results back in a buffer until stream time has reached the end of the window plus grace, and then outputs exactly one record per key and window.\nTwo things need attention. The closing depends on stream time, thus on further records in the same partition; with quiet topics the last window remains open, so one sends heartbeat records or uses a processor with a wall-clock punctuator. And the buffer needs memory: unbounded can lead to an OutOfMemoryError, while with a limit one has to choose whether to emit early or shut down. In tests one sends a late record to close the window.'],
  ['t', 'How does exactly-once work in Kafka Streams, and what is not covered?', 'With processing.guarantee=exactly_once_v2 a task writes its results, the changelog of its state and the consumer offsets in one Kafka transaction. If it crashes, the transaction is aborted, the state is reset to the last committed point, and the records are processed again. In effect each input record counts once in state and output.\nConsumers of the output have to read with read_committed, else they see aborted results. Not covered is anything outside Kafka: a REST call in mapValues or a database write can happen twice. Such effects belong behind the output topic, into an idempotent consumer. The price is higher latency, since results become visible only with the commit, and some additional load for the transactions. The default is at least once.'],
  ['t', 'How do you test a topology?', 'I put the construction of the topology into a method without side effects that returns a Topology. The TopologyTestDriver runs it without a broker in the test. I create input and output topics with their serialisers, pipe records with explicit timestamps, and compare the outputs and the content of the state stores.\nBecause I set the timestamps, late records, window borders and grace can be tested precisely. I also test a tombstone, a missing join partner, and a broken value. The driver does not show repartitioning, rebalancing, caching and the interleaving of real topics. For that there is one integration test with a broker from Testcontainers, which mainly checks serdes, configuration and the start-up of the application.'],
  ['t', 'Kafka Streams, @KafkaListener or Flink: when do you use what?', 'A @KafkaListener is enough if each record is handled on its own: read, call a service, store. It is simple and one has full control over errors and transactions. Kafka Streams pays off as soon as state or time is involved and input and output are in Kafka: sums, joins, windows. It is only a library, so operation remains that of a normal service.\nFlink is a system of its own with a cluster, checkpoints, many connectors and SQL. It is stronger with very large state, several kinds of sources, complex event time, and for teams that work in SQL. If the data already sit in a database and results once a minute are enough, a simple query is the best choice. I start with the simplest and only go on when a requirement demands it.'],
  ['t', 'Which errors can stop a Streams application, and how do you handle them?', 'First, records that cannot be deserialised: the default handler stops the application. With LogAndContinue the record is skipped, better with an own handler that writes it to a dead-letter topic. Second, exceptions in my own code, for instance a NumberFormatException in mapValues: for these there is the processing exception handler, or I validate beforehand and branch invalid ones to an error topic.\nThird, errors on writing, with the production exception handler, for example too large records. Everything uncaught reaches the uncaught exception handler, which decides whether to replace the thread, or shut down the client or the whole application. Replacing the thread alone does not help against a poison record, as the new thread meets it again. The state of the application belongs in the health check.'],
  ['t', 'What causes unnecessary repartition topics, and why do they matter?', 'Operations that can change the key, such as map, selectKey, groupBy and flatMap, mark the stream. If a grouping or a join follows, Streams must write all records into an internal topic with the new key and read them again, so that equal keys meet in the same task. This doubles network traffic and storage and adds latency.\nIf the key does not really change, that is wasted. So I use mapValues and flatMapValues, and groupByKey instead of groupBy. If the key must change, I do it once and early, and share the repartitioned stream for several aggregations with repartition(). topology.describe() shows the sub-topologies and the internal topics; I look at it in the review, and a test can even compare it, since changed internal names also lose state on an update.'],
  ['c', 'Tumbling window with grace', 'Write `class WindowCounter` with constructor `WindowCounter(long size, long grace)`, `boolean add(String key, long ts)` (false if dropped because the window is closed) and `long count(String key, long windowStart)`. Stream time is the largest ts seen; a window is closed if `start + size + grace <= streamTime`.', `import java.util.*;
class WindowCounter {
    private final long size, grace;
    private final Map<String, Long> counts = new HashMap<>();
    WindowCounter(long size, long grace) { this.size = size; this.grace = grace; }
    boolean add(String key, long ts) { counts.merge(key + "@" + ts, 1L, Long::sum); return true; }
    long count(String key, long windowStart) { return counts.getOrDefault(key + "@" + windowStart, 0L); }
}`, `WindowCounter w = new WindowCounter(60, 10);
check(w.add("a", 5), "first"); check(w.add("a", 59), "same window"); check(w.add("a", 60), "next window: end is exclusive");
checkEq(2L, w.count("a", 0), "window 0");
check(w.add("a", 30), "late but within grace");
check(w.add("b", 69), "stream time 69");
check(w.add("a", 1), "70 not reached yet");
check(w.add("b", 70), "stream time 70");
check(!w.add("a", 58), "window 0 is closed");
checkEq(4L, w.count("a", 0), "dropped one does not count");
checkEq(1L, w.count("a", 60), "window 60");
checkEq(0L, w.count("c", 0), "unknown key");`, `import java.util.*;
class WindowCounter {
    private final long size, grace;
    private long streamTime = Long.MIN_VALUE;
    private final Map<String, Long> counts = new HashMap<>();
    WindowCounter(long size, long grace) { this.size = size; this.grace = grace; }
    boolean add(String key, long ts) {
        streamTime = Math.max(streamTime, ts);
        long start = Math.floorDiv(ts, size) * size;
        if (start + size + grace <= streamTime) return false;
        counts.merge(key + "@" + start, 1L, Long::sum);
        return true;
    }
    long count(String key, long windowStart) { return counts.getOrDefault(key + "@" + windowStart, 0L); }
}`],
  ['c', 'Stream–table left join', 'Write `class Joiner` with `void customer(String id, String city)` (null deletes), `void order(String customerId, String item)` and `List<String> output()`. Each order gives `item@city`, or `item@?` if the customer is unknown. Changes of customers output nothing.', `import java.util.*;
class Joiner {
    private final Map<String, String> table = new HashMap<>();
    private final List<String> out = new ArrayList<>();
    void customer(String id, String city) { table.put(id, city); }
    void order(String customerId, String item) { if (table.containsKey(customerId)) out.add(item + "@" + table.get(customerId)); }
    List<String> output() { return out; }
}`, `Joiner j = new Joiner();
j.order("ana", "lamp");
j.customer("ana", "Pune");
j.order("ana", "chair");
j.customer("ana", "Delhi");
j.order("ana", "table");
j.customer("ana", null);
j.order("ana", "bed");
checkEq(List.of("lamp@?", "chair@Pune", "table@Delhi", "bed@?"), j.output(), "output");`, `import java.util.*;
class Joiner {
    private final Map<String, String> table = new HashMap<>();
    private final List<String> out = new ArrayList<>();
    void customer(String id, String city) { if (city == null) table.remove(id); else table.put(id, city); }
    void order(String customerId, String item) { out.add(item + "@" + table.getOrDefault(customerId, "?")); }
    List<String> output() { return out; }
}`],
  ['c', 'Store with changelog', 'Write `class Store` with constructor `Store(List<String[]> changelog)`: it restores its content from the changelog (pairs key, value; value null deletes). `void add(String key, long n)` increases the sum and appends the new value to the changelog. `void delete(String key)`. `long get(String key)` (0 if missing). The restoring itself writes nothing to the changelog.', `import java.util.*;
class Store {
    private final Map<String, Long> data = new HashMap<>();
    private final List<String[]> changelog;
    Store(List<String[]> changelog) { this.changelog = changelog; }
    void add(String key, long n) { data.merge(key, n, Long::sum); }
    void delete(String key) { data.remove(key); }
    long get(String key) { return data.getOrDefault(key, 0L); }
}`, `List<String[]> log = new ArrayList<>();
Store a = new Store(log);
a.add("ana", 50); a.add("ana", 80); a.add("ben", 5); a.delete("ben"); a.add("eva", 1);
checkEq(130L, a.get("ana"), "sum");
checkEq(5, log.size(), "each change is logged");
Store b = new Store(log);
checkEq(5, log.size(), "restoring writes nothing");
checkEq(130L, b.get("ana"), "newest value, not the sum of all changes");
checkEq(0L, b.get("ben"), "deleted"); checkEq(1L, b.get("eva"), "eva");
b.add("ana", 200);
checkEq(330L, new Store(log).get("ana"), "third generation");`, `import java.util.*;
class Store {
    private final Map<String, Long> data = new HashMap<>();
    private final List<String[]> changelog;
    Store(List<String[]> changelog) {
        this.changelog = changelog;
        for (String[] c : changelog) if (c[1] == null) data.remove(c[0]); else data.put(c[0], Long.parseLong(c[1]));
    }
    void add(String key, long n) { changelog.add(new String[]{key, String.valueOf(data.merge(key, n, Long::sum))}); }
    void delete(String key) { data.remove(key); changelog.add(new String[]{key, null}); }
    long get(String key) { return data.getOrDefault(key, 0L); }
}`],
],
'choosing-broker': [
  ['m', 'One Boot application sends 300 mails a day after saving orders. What is the simplest sound solution?', ['A Kafka cluster', 'A job table in the same database', 'Redis Pub/Sub', 'SNS with ten queues'], 1, 'Same transaction, no new system.'],
  ['m', 'Which requirement speaks most clearly for Kafka?', ['Priorities', 'A delay per message', 'Reading old events again by a new service', 'Few messages'], 2, 'Replay needs a log.'],
  ['m', 'Which requirement excludes Kafka most clearly?', ['Priorities per message', 'Order per key', 'High throughput', 'Many readers'], 0, 'A partition is read strictly in sequence.'],
  ['m', 'What does `for update skip locked` do?', ['Waits for locked rows', 'Reads locked rows without a lock', 'Deletes locked rows', 'Skips rows that others have locked'], 3, 'So several workers can take different jobs at the same time.'],
  ['m', 'Without `skip locked`, only `for update … fetch first 1 row`: what happens with ten workers?', ['Each gets another job', 'They wait for one another at the same row', 'They get an exception', 'They all get the same job at once'], 1, 'In effect only one works at a time.'],
  ['m', 'A worker holding a job row by `for update` crashes. What about the job?', ['It is lost', 'It stays locked for ever', 'The lock ends with the connection, and the job is free', 'It is marked DONE'], 2, 'The transaction is rolled back.'],
  ['m', 'When is a job table no longer suitable?', ['When other teams’ services should read the messages', 'With more than ten jobs', 'When a delay is needed', 'When SQL is used'], 0, 'A shared table is a shared database.'],
  ['m', 'One job of 60 s in a partition, 20 short ones behind it. What do they do?', ['They go to another partition', 'They are lost', 'They overtake it', 'They wait'], 3, 'In a normal consumer group a partition is handled one after the other.'],
  ['m', 'What is lost in a queue with several workers?', ['The messages', 'The order per key', 'The acks', 'The durability'], 1, 'Free workers overtake busy ones.'],
  ['m', 'What is the visibility timeout in SQS?', ['The life of a message', 'The time of a connection', 'How long a received message stays hidden from others', 'The interval of polling'], 2, 'Default 30 seconds, at most 12 hours.'],
  ['m', 'A job takes 4 minutes, the visibility timeout is 30 s. What happens?', ['Several workers do the same job', 'SQS waits', 'The message is deleted', 'The worker is stopped'], 0, 'Make the timeout longer or extend it during the work.'],
  ['m', 'How does fan-out work on AWS?', ['One SQS queue for all services', 'With FIFO', 'With a DLQ', 'An SNS topic with an SQS queue per service'], 3, 'Each service then has its own acks and its own DLQ.'],
  ['m', 'What is long polling in SQS good for?', ['Larger messages', 'Fewer empty requests and lower latency', 'Exactly once', 'More order'], 1, 'waitTimeSeconds up to 20.'],
  ['m', 'What preserves the order in an SQS FIFO queue?', ['The time of sending over all messages', 'The priority', 'The `MessageGroupId`: order within each group', 'The DLQ'], 2, 'Different groups run in parallel.'],
  ['m', 'What is true of Redis **Pub/Sub**?', ['Whoever is offline misses the message', 'It stores for 14 days', 'It has acks', 'It has partitions'], 0, 'Redis Streams, in contrast, store and have groups.'],
  ['m', 'What is RabbitMQ particularly good at?', ['Replaying years of events', 'SQL queries', 'State calculations', 'Flexible routing and handling of single messages'], 3, 'Routing, ack, delay and priority per message.'],
  ['m', 'What do “ten million orders a day” mean on average?', ['about 10 000 per second', 'about 116 per second', 'about 1 per second', 'about 1 million per second'], 1, '10 000 000 / 86 400; plan for the peak, for instance ten times as much.'],
  ['m', 'Which statement about a thin interface before the broker is right?', ['It makes all brokers behave the same', 'It is forbidden in Spring', 'It eases a change, but order and repeats still differ', 'It replaces idempotence'], 2, 'Behaviour cannot be hidden.'],
  ['m', 'Events for ten services are needed, and also PDF jobs of varying length. What is sensible?', ['Kafka for events, a queue for the jobs', 'Everything as REST', 'One partition for everything', 'Everything in Redis Pub/Sub'], 0, 'Two requirements that contradict each other: combine two tools.'],
  ['m', 'What is the most convincing reason in an interview?', ['“It is the industry standard”', '“We always do it this way”', '“It is the fastest”', '“Because of requirement X; if Y were added, I would switch to Z”'], 3, 'Decisive requirement plus point of change.'],
  ['o', `int[] seconds = {60, 1, 1, 1};
int[] free = new int[2];
int last = 0;
for (int s : seconds) { int w = free[0] <= free[1] ? 0 : 1; free[w] += s; last = free[w]; }
System.out.println(last);`, ['63', '3', '61', '60'], 1, 'The second worker does the three short jobs.'],
  ['o', `int[] seconds = {60, 1, 1, 1};
int t = 0, last = 0;
for (int s : seconds) { t += s; last = t; }
System.out.println(last);`, ['3', '60', '63', '4'], 2, 'In one partition everything waits for the slow one.'],
  ['o', `Set<Integer> locked = new HashSet<>(Set.of(1, 2));
List<Integer> jobs = List.of(1, 2, 3, 4);
System.out.println(jobs.stream().filter(j -> !locked.contains(j)).findFirst().orElse(-1));`, ['3', '1', '-1', '4'], 0, 'SKIP LOCKED: the first row that nobody has locked.'],
  ['o', `int work = 240, visibility = 30, maxReceive = 3;
int receives = 0;
for (int t = 0; t < work; t += visibility) { if (receives == maxReceive) break; receives++; }
System.out.println(receives + " receives, then " + (receives == maxReceive ? "DLQ" : "done"));`, ['1 receives, then done', '8 receives, then done', '2 receives, then DLQ', '3 receives, then DLQ'], 3, 'After 90 seconds the limit is reached, although nothing has failed.'],
  ['o', `Map<String, Set<String>> good = new TreeMap<>();
good.put("kafka", Set.of("replay", "order"));
good.put("rabbit", Set.of("routing", "delay"));
good.put("table", Set.of("delay", "tx"));
Set<String> need = Set.of("delay");
System.out.println(good.keySet().stream().filter(k -> good.get(k).containsAll(need)).toList());`, ['[kafka]', '[rabbit, table]', '[kafka, rabbit, table]', '[]'], 1, 'Selection by exclusion.'],
  ['o', `long perDay = 10_000_000L;
long average = perDay / 86_400;
System.out.println(average + " " + average * 10);`, ['1157 11570', '416 4160', '115 1150', '11 110'], 2, 'Average and an assumed peak of ten times that.'],
  ['o', `int now = 100, attempts = 2, base = 10;
int runAt = now + base * (1 << attempts);
System.out.println(runAt);`, ['140', '120', '130', '1024'], 0, 'Exponential back-off in the column run_at: 10 × 2² = 40.'],
  ['o', `Map<String, Integer> lastOfGroup = new HashMap<>();
boolean ok = true;
String[] finished = {"a1", "b1", "a3", "a2"};
for (String m : finished) {
    int n = m.charAt(1) - '0';
    if (lastOfGroup.getOrDefault(m.substring(0, 1), 0) > n) ok = false;
    lastOfGroup.put(m.substring(0, 1), n);
}
System.out.println(ok + " " + lastOfGroup.get("a"));`, ['true 3', 'true 2', 'false 3', 'false 2'], 3, 'a2 was finished after a3: the order of the group is broken.'],
  ['o', `Map<String, Long> dedup = new HashMap<>();
int accepted = 0;
long[] times = {0, 100, 400};
for (long t : times) {
    Long before = dedup.get("order-17");
    if (before == null || t - before >= 300) { accepted++; dedup.put("order-17", t); }
}
System.out.println(accepted);`, ['1', '2', '3', '0'], 1, 'Within 5 minutes (300 s) the repeat is discarded, later no longer.'],
  ['o', `int services = 4, messages = 1000;
int queueCopies = services * messages;
int logRecords = messages;
System.out.println(queueCopies + " " + logRecords);`, ['1000 1000', '1000 4000', '4000 1000', '4000 4000'], 2, 'Fan-out over queues copies per service; a log stores once.'],
  ['o', `Map<String, String> status = new TreeMap<>(Map.of("job1", "NEW"));
Map<String, String> tx = new TreeMap<>(status);
tx.put("job2", "NEW");
boolean orderFailed = true;
if (!orderFailed) status = tx;
System.out.println(status);`, ['{job1=NEW}', '{job1=NEW, job2=NEW}', '{job2=NEW}', '{}'], 0, 'Job and order in the same transaction: a rollback removes both.'],
  ['o', `int batch = 10, failed = 1;
int repeatedWholeBatch = batch, repeatedIndividually = failed;
System.out.println(repeatedWholeBatch - repeatedIndividually);`, ['10', '1', '0', '9'], 3, 'Whoever deletes individually does not repeat nine good ones.'],
  ['t', 'RabbitMQ or Kafka: how do you decide?', 'I ask whether it is a work list or a history. RabbitMQ handles each message individually: flexible routing, an ack per message, delay, priority, and any number of workers per queue. After the ack the message is gone. That fits commands and jobs of varying duration.\nKafka is a log: events stay, many groups read independently, one can replay, and the order per key is preserved within a partition. That fits events for several services, analysis and high rates. In return a failing or slow record holds up its partition, and there are neither priorities nor built-in delays. Operation and client are more complex. If a requirement such as replay or routing is decisive, the choice is clear; without such a thing I take what the team already operates.'],
  ['t', 'When is a database table sufficient as a queue, and how do you build it?', 'If a single service produces and consumes, the rate is below about a thousand per second, and the job must be created together with a change of data. Then the job is inserted in the same transaction, which saves the outbox, and delay, priority and monitoring are simple SQL.\nThe table has a status, the number of attempts and run_at. Workers fetch with select … for update skip locked, so that they do not block each other; if one crashes, its lock disappears. Failures set run_at into the future with growing pauses and after a limit the status FAILED. For long jobs I do not keep the transaction open but set RUNNING with locked_until. Finished rows are deleted regularly. In Java there are JobRunr and db-scheduler for it.'],
  ['t', 'What is head-of-line blocking in Kafka, and what can you do about it?', 'Records of a partition are handled one after the other by one consumer. If one takes a minute or is repeated several times, all behind it wait, even if they have nothing to do with it, since several keys share a partition. In a queue another worker would simply take the next message.\nMore partitions reduce the number of those affected. A time limit for calls to other systems prevents extreme cases. Failing records go to a retry topic instead of blocking, if the order does not matter. The work can also be split by key inside the consumer, which requires careful committing of offsets, as the Parallel Consumer library does. With Kafka 4.2 share groups are a possibility. And if the jobs are slow by nature, a queue is the more suitable tool.'],
  ['t', 'Explain the visibility timeout of SQS and typical mistakes with it.', 'A received message is not deleted but hidden for the visibility timeout, 30 seconds by default. If the consumer deletes it in time, it is done; otherwise it becomes visible again and goes to another consumer. So a crash loses nothing, without the broker needing a connection to the worker.\nThe typical mistake is a timeout shorter than the work. Then several workers do the same job in parallel, and after maxReceiveCount the message lands in the DLQ although nothing failed. One sets the timeout to several times the normal duration or extends it regularly with ChangeMessageVisibility. A second mistake is deleting a whole batch although one message has failed. Since the standard queue may deliver twice in any case, the consumer has to be idempotent.'],
  ['t', 'Compare SQS/SNS with a self-operated broker.', 'SQS is available at once, scales practically without limit in the standard type, is paid per request, and nobody has to install updates or react to full disks. Together with SNS there is fan-out, and the integration with Lambda and IAM is good. For a team on AWS that needs a work list, this is my first choice.\nThe limits are: no replay, at most 14 days of retention, 15 minutes of delay, 1 MiB per message, order only with FIFO queues and at lower throughput, no priorities and only simple filtering in SNS. In addition one is tied to AWS, and at very high rates the price per request counts. If I need complex routing or low latency, RabbitMQ is better; for replay and streams Kafka, on AWS as MSK.'],
  ['t', 'A team wants to introduce Kafka for sending 500 e-mails a day. What do you say?', 'I ask about the decisive requirement. 500 a day is one every three minutes; throughput is no argument. What is needed is that a mail is not lost, is repeated if the mail server is away, and does not delay the request. A job table with a scheduler does that, in the same transaction as the order, with nothing new to operate.\nKafka would mean at least three nodes or a managed service, monitoring, knowledge about partitions and rebalancing, and additionally an outbox, since database and Kafka have no common commit. A failing mail would hold up the partition. I would name the point at which I would think again: if several other services need the order events or a replay is required. Up to then, the sending is behind a small interface, so that a change remains possible.'],
  ['t', 'What do you have to consider if you replace one broker by another?', 'The code for sending and receiving is the small part. The behaviour differs: the place and the unit of the ack, who counts attempts, whether there are delays, how the DLQ works, whether and for what the order holds, how large messages may be. Consumers that silently relied on it will fail. So I first write down which of these properties are used.\nFor the migration the producer writes to both for a time, best from the outbox, and consumers are switched one after the other. As messages then arrive twice, they must be idempotent and recognise the same message id. Before switching off I let the old queue run empty. It helps if business code only knows an interface of its own, and the messages are JSON or Avro with id and version instead of a format of the broker.'],
  ['t', 'How would you choose the messaging for a bank with 15 services?', 'Account movements are events that several services need: balance, notification, fraud detection, audit, reporting. The order per account is essential, and audit and new services want to read the past. That is a log, so Kafka, with the account as the key, replication factor 3, min.insync.replicas 2, acks=all and long retention, with tiered storage if necessary.\nEach service publishes through an outbox, since database and Kafka have no common transaction, and consumers are idempotent with an inbox. Schemas are in a registry with a compatibility check. For work lists such as creating statements as PDF I would use a queue or a job table in addition, because their duration varies. If IBM MQ is there for payment traffic with partners, it stays, connected by a bridge. Access rights and encryption are part of it.'],
  ['t', 'What are the common concepts of all brokers?', 'First, the acknowledgement: a message is only considered done when the consumer says so, whether by ack, delete or commit of an offset. Second, the lock or the connection by which the broker notices that a consumer has died, for example the visibility timeout. Third, a count of attempts and a place for what cannot be handled, in the broker or, with Kafka, in the client. Fourth, a unit in which the order holds: queue, message group, partition.\nFrom the first two it follows that a message can come more than once, so every consumer has to be idempotent. The names change, but whoever asks about these four points quickly understands a new system. In addition there is the question of fan-out: copy per subscription, or a common log with a position per group.'],
  ['t', 'Why is throughput rarely the decisive argument?', 'Most business systems have far fewer messages than people think. Ten million a day are 116 per second on average and perhaps a thousand at the peak. RabbitMQ, Artemis and SQS manage this without effort, and even a database table comes close. The consumer is almost always the bottleneck, because it calls a database or a partner, and there more workers help rather than a faster broker.\nSo the decisive things are behaviour, i.e. replay, order, routing, delay, what happens to a failing message, and the operation: who gets up at night. Throughput becomes decisive for click streams, telemetry, logs or change data of large databases with hundreds of thousands per second. Then Kafka is in its element. I calculate the rate at the beginning, including the size of the messages, so as not to argue about feelings.'],
  ['c', 'Job table', 'Write `class JobTable`: `int add(String payload)` (ids from 1), `Integer take(int now)` returns the smallest id that is due and not locked, and locks it for 60 seconds (or null); `void done(int id)`; `void fail(int id, int now)`: attempt + 1, due again at `now + 10 * attempts`, after the third failure `FAILED`; `String status(int id)`: `NEW`, `DONE` or `FAILED`. An expired lock makes the job free again.', `import java.util.*;
class JobTable {
    private final List<String> status = new ArrayList<>();
    int add(String payload) { status.add("NEW"); return status.size(); }
    Integer take(int now) { int i = status.indexOf("NEW"); return i < 0 ? null : i + 1; }
    void done(int id) { status.set(id - 1, "DONE"); }
    void fail(int id, int now) { status.set(id - 1, "FAILED"); }
    String status(int id) { return status.get(id - 1); }
}`, `JobTable t = new JobTable();
t.add("a"); t.add("b");
checkEq(1, t.take(0), "first"); checkEq(2, t.take(0), "locked one is skipped"); checkEq(null, t.take(59), "nothing free");
checkEq(1, t.take(60), "lock of 1 has expired");
t.done(1);
checkEq("DONE", t.status(1), "done");
t.fail(2, 60);
checkEq("NEW", t.status(2), "will be repeated");
checkEq(null, t.take(69), "not due yet");
checkEq(2, t.take(70), "due after 10 s");
t.fail(2, 70);
checkEq(null, t.take(89), "second pause is 20 s"); checkEq(2, t.take(90), "due");
t.fail(2, 90);
checkEq("FAILED", t.status(2), "three failures");
checkEq(null, t.take(1000), "failed ones are not taken");`, `import java.util.*;
class JobTable {
    private static class Job { String status = "NEW"; int attempts, runAt, lockedUntil; }
    private final List<Job> jobs = new ArrayList<>();
    int add(String payload) { jobs.add(new Job()); return jobs.size(); }
    Integer take(int now) {
        for (int i = 0; i < jobs.size(); i++) {
            Job j = jobs.get(i);
            if (j.status.equals("NEW") && j.runAt <= now && j.lockedUntil <= now) { j.lockedUntil = now + 60; return i + 1; }
        }
        return null;
    }
    void done(int id) { jobs.get(id - 1).status = "DONE"; }
    void fail(int id, int now) {
        Job j = jobs.get(id - 1);
        j.attempts++; j.lockedUntil = 0; j.runAt = now + 10 * j.attempts;
        if (j.attempts == 3) j.status = "FAILED";
    }
    String status(int id) { return jobs.get(id - 1).status; }
}`],
  ['c', 'Queue with visibility timeout', 'Write `class Sqs` with constructor `Sqs(int visibility, int maxReceive)`, `void send(String body)`, `String receive(int now)` (body or null), `boolean delete(String body, int now)` (true only if the message is still hidden, i.e. its timeout has not run out), `void extend(String body, int now)` (hidden for a full timeout from now on), `List<String> dlq()`. A message that would be received more than `maxReceive` times goes to the DLQ instead. Bodies are different.', `import java.util.*;
class Sqs {
    private final Deque<String> q = new ArrayDeque<>();
    Sqs(int visibility, int maxReceive) { }
    void send(String body) { q.add(body); }
    String receive(int now) { return q.poll(); }
    boolean delete(String body, int now) { return true; }
    void extend(String body, int now) { }
    List<String> dlq() { return List.of(); }
}`, `Sqs s = new Sqs(30, 2);
s.send("video"); s.send("mail");
checkEq("video", s.receive(0), "first"); checkEq("mail", s.receive(0), "second");
check(s.delete("mail", 5), "deleted in time");
s.extend("video", 25);
checkEq(null, s.receive(40), "extended until 55");
checkEq("video", s.receive(55), "visible again");
check(!s.delete("video", 85), "too late: timeout has run out");
checkEq(null, s.receive(85), "third receive: goes to the DLQ");
checkEq(List.of("video"), s.dlq(), "DLQ");
checkEq(null, s.receive(500), "empty");`, `import java.util.*;
class Sqs {
    private static class M { String body; int hiddenUntil, receives; }
    private final List<M> q = new ArrayList<>();
    private final List<String> dead = new ArrayList<>();
    private final int visibility, maxReceive;
    Sqs(int visibility, int maxReceive) { this.visibility = visibility; this.maxReceive = maxReceive; }
    void send(String body) { M m = new M(); m.body = body; q.add(m); }
    String receive(int now) {
        for (Iterator<M> it = q.iterator(); it.hasNext(); ) {
            M m = it.next();
            if (m.hiddenUntil > now) continue;
            if (m.receives == maxReceive) { it.remove(); dead.add(m.body); continue; }
            m.receives++; m.hiddenUntil = now + visibility;
            return m.body;
        }
        return null;
    }
    boolean delete(String body, int now) { return q.removeIf(m -> m.body.equals(body) && m.hiddenUntil > now); }
    void extend(String body, int now) { for (M m : q) if (m.body.equals(body) && m.hiddenUntil > now) m.hiddenUntil = now + visibility; }
    List<String> dlq() { return dead; }
}`],
  ['c', 'Choose by exclusion', 'Write `class Chooser` with `static String choose(Map<String, Set<String>> goodAt, List<String> cheapestFirst, Set<String> needs)`: the first in `cheapestFirst` that can do everything in `needs`. If nobody can do it all, return the two (joined by ` + `, in the order of `cheapestFirst`) that together cover everything, the cheapest pair first; else `none`.', `import java.util.*;
class Chooser {
    static String choose(Map<String, Set<String>> goodAt, List<String> cheapestFirst, Set<String> needs) {
        return cheapestFirst.get(0);
    }
}`, `Map<String, Set<String>> g = Map.of("table", Set.of("tx", "delay"), "rabbit", Set.of("routing", "delay", "priority"), "kafka", Set.of("replay", "order"));
List<String> c = List.of("table", "rabbit", "kafka");
checkEq("table", Chooser.choose(g, c, Set.of("delay")), "cheapest that is enough");
checkEq("kafka", Chooser.choose(g, c, Set.of("replay", "order")), "only kafka");
checkEq("rabbit + kafka", Chooser.choose(g, c, Set.of("replay", "routing")), "pair");
checkEq("table + kafka", Chooser.choose(g, c, Set.of("replay", "delay")), "cheapest pair");
checkEq("none", Chooser.choose(g, c, Set.of("tx", "routing", "replay")), "needs three");
checkEq("table", Chooser.choose(g, c, Set.of()), "no needs");`, `import java.util.*;
class Chooser {
    static String choose(Map<String, Set<String>> goodAt, List<String> cheapestFirst, Set<String> needs) {
        for (String a : cheapestFirst) if (goodAt.get(a).containsAll(needs)) return a;
        for (int i = 0; i < cheapestFirst.size(); i++)
            for (int j = i + 1; j < cheapestFirst.size(); j++) {
                Set<String> both = new HashSet<>(goodAt.get(cheapestFirst.get(i)));
                both.addAll(goodAt.get(cheapestFirst.get(j)));
                if (both.containsAll(needs)) return cheapestFirst.get(i) + " + " + cheapestFirst.get(j);
            }
        return "none";
    }
}`],
],
};
