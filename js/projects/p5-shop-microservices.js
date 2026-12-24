// Guided project P5: the shop of P4 as services. Outbox and inbox, a saga, Kafka, gateway, Resilience4j, tracing, Kubernetes.
const J = String.raw;      // Java sources keep their backslashes; no backticks or ${ inside

const MESSAGING_SQL = `create table outbox (
  seq          bigint generated always as identity primary key,
  id           uuid         not null unique,
  topic        varchar(60)  not null,
  message_key  varchar(60)  not null,
  type         varchar(60)  not null,
  trace        varchar(60)  not null,
  body         text         not null,
  sent_at      timestamp with time zone
);
create table outbox_lock (id int primary key);
insert into outbox_lock values (1);

create table inbox (
  message_id   uuid primary key,
  received_at  timestamp with time zone not null
);`;

const ORDER_SQL = `create table price (
  sku      varchar(40)  primary key,
  name     varchar(200) not null,
  price    bigint       not null,
  version  bigint       not null
);
create table orders (
  id          uuid         primary key,
  client_key  varchar(100) not null unique,
  email       varchar(254) not null,
  card_token  varchar(100) not null,
  total       bigint       not null,
  step        varchar(20)  not null,
  deadline    timestamp with time zone not null
);
create index orders_open on orders(step, deadline);
create table order_line (
  order_id  uuid        not null references orders(id),
  sku       varchar(40) not null,
  price     bigint      not null,
  quantity  int         not null check (quantity > 0),
  primary key (order_id, sku)
);`;

const STOCK_SQL = `create table stock (
  sku        varchar(40) primary key,
  available  int         not null check (available >= 0)
);
create table reservation (
  order_id  uuid        primary key,
  status    varchar(20) not null
);
create table reservation_line (
  order_id  uuid        not null references reservation(order_id),
  sku       varchar(40) not null,
  quantity  int         not null,
  primary key (order_id, sku)
);`;

const PAYMENT_SQL = `create table payment (
  order_id  uuid        primary key,
  amount    bigint      not null,
  status    varchar(20) not null
);`;

const text = s => s.split('\n').map(l => l ? '      ' + l : '').join('\n');

/* ---------- the finished project files (all compiled together by tools/verify-projects.mjs) ---------- */
const files = {
  // ── shop.messaging: a small library that every service uses
  'Message.java': J`package shop.messaging;

import java.util.UUID;

/** What travels between services. The key decides the partition, and with it the order. */
public record Message(UUID id, String topic, String key, String type, String trace, String body) { }`,
  'Publisher.java': J`package shop.messaging;

/** Sends one message and returns when the broker has stored it. Any exception means: we do not know whether it has. */
public interface Publisher {
  void send(Message m) throws Exception;
}`,
  'Handler.java': J`package shop.messaging;

import java.util.Set;

/** Receives the messages of some topics. An exception means: bring it again later. */
public interface Handler {
  Set<String> topics();
  void handle(Message m);

  /** Called by the broker connection: whatever the handler does belongs to the trace of the message. */
  default void receive(Message m) { Trace.run(Trace.parse(m.trace()).orElseGet(Trace::start).child(), () -> handle(m)); }
}`,
  'Trace.java': J`package shop.messaging;

import java.util.*;
import java.util.concurrent.ThreadLocalRandom;

/** One step of a journey through several services, in the form of the W3C header “traceparent”. */
public record Trace(String traceId, String spanId, boolean sampled) {
  private static final ThreadLocal<Trace> CURRENT = new ThreadLocal<>();

  /** 00-<32 hex>-<16 hex>-<2 hex>. Empty for everything that is not valid; the caller then starts a new trace. */
  public static Optional<Trace> parse(String header) {
    if (header == null || !header.matches("00-[0-9a-f]{32}-[0-9a-f]{16}-[0-9a-f]{2}")) return Optional.empty();
    String trace = header.substring(3, 35), span = header.substring(36, 52);
    if (trace.matches("0+") || span.matches("0+")) return Optional.empty();
    boolean sampled = (Integer.parseInt(header.substring(53), 16) & 1) == 1;
    return Optional.of(new Trace(trace, span, sampled));
  }

  public static Trace start() { return new Trace(hex() + hex(), hex(), true); }

  /** The next step: the same journey and the same decision about sampling, but its own number. */
  public Trace child() { return new Trace(traceId, hex(), sampled); }

  public String header() { return "00-" + traceId + "-" + spanId + (sampled ? "-01" : "-00"); }

  public static Optional<Trace> current() { return Optional.ofNullable(CURRENT.get()); }

  /** Makes this trace the current one for the duration of the action, and puts the previous one back in any case. */
  public static void run(Trace trace, Runnable action) {
    Trace before = CURRENT.get();
    CURRENT.set(trace);
    try { action.run(); }
    finally { if (before == null) CURRENT.remove(); else CURRENT.set(before); }
  }

  private static String hex() { return "%016x".formatted(ThreadLocalRandom.current().nextLong(1, Long.MAX_VALUE)); }
}`,
  'Outbox.java': J`package shop.messaging;

import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Writes a message into our own database, in the transaction that makes it true. */
@Component
public class Outbox {
  private final JdbcClient db;
  private final JsonMapper json;

  Outbox(JdbcClient db, JsonMapper json) { this.db = db; this.json = json; }

  /** The type is a name in the contract, not the name of a Java class. MANDATORY: without a transaction this would be pointless. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void add(String topic, String key, String type, Object body) {
    Trace trace = Trace.current().map(Trace::child).orElseGet(Trace::start);
    db.sql("insert into outbox(id, topic, message_key, type, trace, body) values (?, ?, ?, ?, ?, ?)")
        .params(UUID.randomUUID(), topic, key, type, trace.header(), json.writeValueAsString(body)).update();
  }
}`,
  'OutboxRelay.java': J`package shop.messaging;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/** Carries the messages from the outbox to the broker: in order, at least once. */
@Component
public class OutboxRelay {
  record Row(long seq, Message message) { }

  private final JdbcClient db;
  private final TransactionTemplate tx;
  private final Publisher publisher;
  private final Clock clock;

  OutboxRelay(JdbcClient db, TransactionTemplate tx, Publisher publisher, Clock clock) { this.db = db; this.tx = tx; this.publisher = publisher; this.clock = clock; }

  /** Returns how many were sent. Only one instance works at a time; the others return 0 at once instead of waiting. */
  public int publish() {
    Integer sent = tx.execute(s -> {
      if (db.sql("select id from outbox_lock where id = 1 for update skip locked").query(Integer.class).optional().isEmpty()) return 0;
      int n = 0;
      for (Row r : db.sql("select * from outbox where sent_at is null order by seq limit 100").query((rs, i) -> new Row(rs.getLong("seq"),
          new Message(rs.getObject("id", UUID.class), rs.getString("topic"), rs.getString("message_key"), rs.getString("type"), rs.getString("trace"), rs.getString("body")))).list()) {
        try { publisher.send(r.message()); }
        catch (Exception e) { break; }                                       // never skip one: the next one may belong to the same order
        db.sql("update outbox set sent_at = ? where seq = ?").params(OffsetDateTime.now(clock), r.seq()).update();
        n++;
      }
      return n;
    });
    return sent == null ? 0 : sent;
  }
}`,
  'Inbox.java': J`package shop.messaging;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Remembers which messages have been handled, in the same transaction as their effect. */
@Component
public class Inbox {
  private final JdbcClient db;
  private final Clock clock;

  Inbox(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

  /** Runs the action for a message we have not seen yet. False for a repetition. */
  @Transactional
  public boolean once(UUID messageId, Runnable action) {
    int mine = db.sql("insert into inbox(message_id, received_at) values (?, ?) on conflict do nothing").params(messageId, OffsetDateTime.now(clock)).update();
    if (mine == 0) return false;
    action.run();
    return true;
  }
}`,
  'MessagingJobs.java': J`package shop.messaging;

import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;

@Configuration
@EnableScheduling
@Profile("!test")
class MessagingJobs {
  private final OutboxRelay relay;
  MessagingJobs(OutboxRelay relay) { this.relay = relay; }

  @Scheduled(fixedDelay = 200) void publish() { while (relay.publish() == 100) { } }
}`,
  'KafkaWiring.java': J`package shop.messaging;

import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.TimeUnit;
import org.apache.kafka.clients.consumer.ConsumerRecord;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.*;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.kafka.core.*;
import org.springframework.kafka.listener.*;
import org.springframework.util.backoff.ExponentialBackOff;

/** The only class that knows Kafka. Boot's starter creates most of this from settings; written out here to show what they are. */
@Configuration
@Profile("kafka")
class KafkaWiring {
  @Bean ProducerFactory<String, String> producers(Environment env) {
    return new DefaultKafkaProducerFactory<>(Map.of("bootstrap.servers", env.getRequiredProperty("shop.kafka"), "acks", "all", "enable.idempotence", true),
        new StringSerializer(), new StringSerializer());
  }
  @Bean KafkaTemplate<String, String> kafka(ProducerFactory<String, String> f) { return new KafkaTemplate<>(f); }

  @Bean Publisher publisher(KafkaTemplate<String, String> kafka) {
    return m -> {
      var r = new ProducerRecord<>(m.topic(), m.key(), m.body());
      r.headers().add("id", bytes(m.id().toString())).add("type", bytes(m.type())).add("traceparent", bytes(m.trace()));
      kafka.send(r).get(10, TimeUnit.SECONDS);                               // wait for the broker, otherwise we would mark it as sent too early
    };
  }

  /** The group is the name of the service: all its instances share the partitions, other services get their own copy. */
  @Bean ConcurrentMessageListenerContainer<String, String> listener(List<Handler> handlers, KafkaTemplate<String, String> kafka, Environment env) {
    var consumers = new DefaultKafkaConsumerFactory<>(Map.<String, Object>of("bootstrap.servers", env.getRequiredProperty("shop.kafka"),
        "auto.offset.reset", "earliest", "max.poll.records", 50), new StringDeserializer(), new StringDeserializer());
    var props = new ContainerProperties(handlers.stream().flatMap(h -> h.topics().stream()).distinct().toArray(String[]::new));
    props.setGroupId(env.getRequiredProperty("spring.application.name"));
    props.setMessageListener((MessageListener<String, String>) r -> {
      var m = new Message(UUID.fromString(header(r, "id")), r.topic(), r.key(), header(r, "type"), header(r, "traceparent"), r.value());
      handlers.stream().filter(h -> h.topics().contains(m.topic())).forEach(h -> h.receive(m));
    });
    var container = new ConcurrentMessageListenerContainer<>(consumers, props);
    var pause = new ExponentialBackOff(200, 2);
    pause.setMaxInterval(10_000);
    pause.setMaxElapsedTime(60_000);                                          // then it goes to the dead-letter topic
    container.setCommonErrorHandler(new DefaultErrorHandler(new DeadLetterPublishingRecoverer(kafka, (r, e) -> new TopicPartition(r.topic() + "-dlt", -1)), pause));
    return container;
  }

  private static byte[] bytes(String s) { return s.getBytes(StandardCharsets.UTF_8); }
  private static String header(ConsumerRecord<String, String> r, String name) {
    var h = r.headers().lastHeader(name);
    if (h == null) throw new IllegalArgumentException("header missing: " + name);
    return new String(h.value(), StandardCharsets.UTF_8);
  }
}`,

  // ── shop.order
  'OrderApplication.java': J`package shop.order;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication(scanBasePackages = {"shop.order", "shop.messaging"})
public class OrderApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }
  public static void main(String[] args) { SpringApplication.run(OrderApplication.class, args); }
}`,
  'OrderSaga.java': J`package shop.order;

import java.util.List;

/** What happens next with an order. A pure function: no database, no broker, no clock. */
final class OrderSaga {
  enum Step { RESERVING, PAYING, CONFIRMED, REJECTED, CANCELLED }
  enum Event { STOCK_RESERVED, STOCK_REJECTED, PAYMENT_TAKEN, PAYMENT_DECLINED, TIMEOUT }
  enum Command { RESERVE_STOCK, RELEASE_STOCK, TAKE_PAYMENT, REFUND_PAYMENT, ANNOUNCE }
  record Next(Step step, List<Command> commands) { }
  private OrderSaga() { }

  static Next start() { return new Next(Step.RESERVING, List.of(Command.RESERVE_STOCK)); }

  static Next next(Step now, Event event) {
    return switch (now) {
      case RESERVING -> switch (event) {
        case STOCK_RESERVED -> new Next(Step.PAYING, List.of(Command.TAKE_PAYMENT));
        case STOCK_REJECTED -> new Next(Step.REJECTED, List.of(Command.ANNOUNCE));
        case TIMEOUT -> new Next(Step.CANCELLED, List.of(Command.RELEASE_STOCK, Command.ANNOUNCE));
        case PAYMENT_TAKEN, PAYMENT_DECLINED -> stay(now);
      };
      case PAYING -> switch (event) {
        case PAYMENT_TAKEN -> new Next(Step.CONFIRMED, List.of(Command.ANNOUNCE));
        case PAYMENT_DECLINED -> new Next(Step.CANCELLED, List.of(Command.RELEASE_STOCK, Command.ANNOUNCE));
        case TIMEOUT -> new Next(Step.CANCELLED, List.of(Command.REFUND_PAYMENT, Command.RELEASE_STOCK, Command.ANNOUNCE));
        case STOCK_RESERVED, STOCK_REJECTED -> stay(now);
      };
      case CONFIRMED, REJECTED, CANCELLED -> stay(now);                       // late answers change nothing any more
    };
  }
  private static Next stay(Step now) { return new Next(now, List.of()); }
}`,
  'Prices.java': J`package shop.order;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import shop.messaging.Handler;
import shop.messaging.Message;
import tools.jackson.databind.json.JsonMapper;

record Price(String sku, String name, long price, long version) { }

/** Our own copy of what we need to know about products. The catalogue sends the whole product after every change. */
@Component
class Prices implements Handler {
  private final JdbcClient db;
  private final JsonMapper json;

  Prices(JdbcClient db, JsonMapper json) { this.db = db; this.json = json; }

  @Override public Set<String> topics() { return Set.of("products"); }
  @Override public void handle(Message m) { if (m.type().equals("ProductChanged")) store(json.readValue(m.body(), Price.class)); }

  /** Only a newer version wins. So repetitions and old messages do no harm, and no inbox is needed. */
  @Transactional
  public void store(Price p) {
    int isNew = db.sql("insert into price(sku, name, price, version) values (?, ?, ?, ?) on conflict do nothing").params(p.sku(), p.name(), p.price(), p.version()).update();
    if (isNew == 0) db.sql("update price set name = ?, price = ?, version = ? where sku = ? and version < ?").params(p.name(), p.price(), p.version(), p.sku(), p.version()).update();
  }

  Optional<Price> find(String sku) { return db.sql("select * from price where sku = ?").param(sku).query(Price.class).optional(); }
}`,
  'Orders.java': J`package shop.order;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import shop.messaging.*;
import shop.order.OrderSaga.*;
import tools.jackson.databind.json.JsonMapper;

/** Takes orders and leads each of them through its saga. */
@Service
public class Orders implements Handler {
  static final Duration PATIENCE = Duration.ofMinutes(2);
  public record Order(UUID id, String step, long total, Map<String, Integer> lines) { }
  public static class Refused extends RuntimeException { Refused(String message) { super(message); } }

  // the bodies of our messages: this is the contract with the others
  record ReserveStock(UUID order, Map<String, Integer> lines) { }
  record TakePayment(UUID order, long amount, String cardToken) { }
  record OrderRef(UUID order) { }
  record OrderFinished(UUID order, String email, long total, String result) { }

  private final JdbcClient db;
  private final Prices prices;
  private final Outbox outbox;
  private final Inbox inbox;
  private final TransactionTemplate tx;
  private final JsonMapper json;
  private final Clock clock;

  Orders(JdbcClient db, Prices prices, Outbox outbox, Inbox inbox, TransactionTemplate tx, JsonMapper json, Clock clock) {
    this.db = db; this.prices = prices; this.outbox = outbox; this.inbox = inbox; this.tx = tx; this.json = json; this.clock = clock;
  }

  /** Stores the order and the first command together. Nothing else is called, so nothing else can make this fail. */
  @Transactional
  public UUID place(String clientKey, String email, String cardToken, SortedMap<String, Integer> lines, long expectedTotal) {
    var price = new TreeMap<String, Long>();
    for (String sku : lines.keySet()) price.put(sku, prices.find(sku).orElseThrow(() -> new Refused("not for sale: " + sku)).price());
    long total = 0;
    for (var l : lines.entrySet()) total = Math.addExact(total, Math.multiplyExact(price.get(l.getKey()), (long) l.getValue()));

    UUID id = UUID.randomUUID();
    Next first = OrderSaga.start();
    int mine = db.sql("insert into orders(id, client_key, email, card_token, total, step, deadline) values (?, ?, ?, ?, ?, ?, ?) on conflict do nothing")
        .params(id, clientKey, email, cardToken, total, first.step().name(), OffsetDateTime.now(clock).plus(PATIENCE)).update();
    if (mine == 0) return db.sql("select id from orders where client_key = ?").param(clientKey).query(UUID.class).single();      // the same click again
    if (total != expectedTotal) throw new Refused("the total is now " + total + ", please confirm");
    lines.forEach((sku, n) -> db.sql("insert into order_line(order_id, sku, price, quantity) values (?, ?, ?, ?)").params(id, sku, price.get(sku), n).update());
    first.commands().forEach(c -> send(c, id));
    return id;
  }

  @Override public Set<String> topics() { return Set.of("stock-replies", "payment-replies"); }

  @Override public void handle(Message m) {
    Event event = switch (m.type()) {
      case "StockReserved" -> Event.STOCK_RESERVED;
      case "StockRejected" -> Event.STOCK_REJECTED;
      case "PaymentTaken" -> Event.PAYMENT_TAKEN;
      case "PaymentDeclined" -> Event.PAYMENT_DECLINED;
      default -> null;                                                       // new types may appear at any time
    };
    if (event != null) inbox.once(m.id(), () -> advance(json.readValue(m.body(), OrderRef.class).order(), event));
  }

  /** Orders that have waited too long. Two instances may run this at once, and an answer may arrive at the same moment. */
  public int expire() {
    var late = db.sql("select id from orders where step in ('RESERVING', 'PAYING') and deadline <= ?").param(OffsetDateTime.now(clock)).query(UUID.class).list();
    int n = 0;
    for (UUID id : late) if (Boolean.TRUE.equals(tx.execute(s -> {
      boolean stillLate = db.sql("select id from orders where id = ? and step in ('RESERVING', 'PAYING') and deadline <= ? for update")
          .params(id, OffsetDateTime.now(clock)).query(UUID.class).optional().isPresent();
      if (stillLate) advance(id, Event.TIMEOUT);
      return stillLate;
    }))) n++;
    return n;
  }

  /** The row lock puts all events of one order in line. Must run in a transaction. */
  private void advance(UUID id, Event event) {
    Step now = Step.valueOf(db.sql("select step from orders where id = ? for update").param(id).query(String.class).single());
    Next next = OrderSaga.next(now, event);
    if (next.step() == now) return;
    db.sql("update orders set step = ?, deadline = ? where id = ?").params(next.step().name(), OffsetDateTime.now(clock).plus(PATIENCE), id).update();
    next.commands().forEach(c -> send(c, id));
  }

  private void send(Command c, UUID id) {
    String key = id.toString();
    switch (c) {
      case RESERVE_STOCK -> outbox.add("stock-commands", key, "ReserveStock", new ReserveStock(id, get(id).lines()));
      case RELEASE_STOCK -> outbox.add("stock-commands", key, "ReleaseStock", new OrderRef(id));
      case TAKE_PAYMENT -> outbox.add("payment-commands", key, "TakePayment", new TakePayment(id, get(id).total(), column(id, "card_token")));
      case REFUND_PAYMENT -> outbox.add("payment-commands", key, "RefundPayment", new OrderRef(id));
      case ANNOUNCE -> outbox.add("order-events", key, "OrderFinished", new OrderFinished(id, column(id, "email"), get(id).total(), get(id).step()));
    }
  }

  public Order get(UUID id) {
    var lines = new TreeMap<String, Integer>();
    db.sql("select sku, quantity from order_line where order_id = ?").param(id).query((r, i) -> lines.put(r.getString(1), r.getInt(2))).list();
    return db.sql("select step, total from orders where id = ?").param(id).query((r, i) -> new Order(id, r.getString(1), r.getLong(2), lines)).optional()
        .orElseThrow(() -> new NoSuchElementException("no such order"));
  }
  private String column(UUID id, String name) { return db.sql("select " + name + " from orders where id = ?").param(id).query(String.class).single(); }
}`,
  'OrderController.java': J`package shop.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.net.URI;
import java.util.*;
import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;

record NewOrder(@NotBlank @Email String email, @NotBlank String cardToken, @NotEmpty TreeMap<String, @NotNull @Min(1) @Max(99) Integer> lines, long expectedTotal) { }

@RestController
@RequestMapping("/orders")
class OrderController {
  private final Orders orders;
  OrderController(Orders orders) { this.orders = orders; }

  /** 202: we have your order, and we do not know yet how it ends. The address says where to look. */
  @PostMapping
  ResponseEntity<Orders.Order> place(@RequestHeader("Idempotency-Key") String key, @Valid @RequestBody NewOrder in) {
    UUID id = orders.place(key, in.email(), in.cardToken(), in.lines(), in.expectedTotal());
    return ResponseEntity.accepted().location(URI.create("/orders/" + id)).body(orders.get(id));
  }

  @GetMapping("/{id}")
  Orders.Order one(@PathVariable UUID id) { return orders.get(id); }

  @ExceptionHandler ProblemDetail refused(Orders.Refused e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }
  @ExceptionHandler ProblemDetail unknown(NoSuchElementException e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
}

@Configuration
@Profile("!test")
class OrderJobs {
  private final Orders orders;
  OrderJobs(Orders orders) { this.orders = orders; }
  @Scheduled(fixedDelay = 5000) void expire() { orders.expire(); }
}`,

  // ── shop.stock
  'StockApplication.java': J`package shop.stock;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication(scanBasePackages = {"shop.stock", "shop.messaging"})
public class StockApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }
  public static void main(String[] args) { SpringApplication.run(StockApplication.class, args); }
}`,
  'Reservations.java': J`package shop.stock;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import shop.messaging.*;
import tools.jackson.databind.json.JsonMapper;

/** Promises goods to orders, and takes the promise back. */
@Service
public class Reservations implements Handler {
  record ReserveStock(UUID order, Map<String, Integer> lines) { }
  record ReleaseStock(UUID order) { }
  record StockReply(UUID order, String missing) { }

  private final JdbcClient db;
  private final Inbox inbox;
  private final Outbox outbox;
  private final JsonMapper json;

  Reservations(JdbcClient db, Inbox inbox, Outbox outbox, JsonMapper json) { this.db = db; this.inbox = inbox; this.outbox = outbox; this.json = json; }

  @Override public Set<String> topics() { return Set.of("stock-commands"); }

  @Override public void handle(Message m) {
    inbox.once(m.id(), () -> {
      switch (m.type()) {
        case "ReserveStock" -> { var c = json.readValue(m.body(), ReserveStock.class); reserve(c.order(), new TreeMap<>(c.lines())); }
        case "ReleaseStock" -> release(json.readValue(m.body(), ReleaseStock.class).order());
        default -> { }
      }
    });
  }

  /** All lines or none. The answer goes out in the same transaction. A refusal is an answer, not an exception. */
  private void reserve(UUID order, SortedMap<String, Integer> lines) {
    if (db.sql("insert into reservation(order_id, status) values (?, 'RESERVED') on conflict do nothing").param(order).update() == 0) return;   // released already, or known
    var available = new HashMap<String, Integer>();
    db.sql("select sku, available from stock where sku in (:skus) order by sku for update").param("skus", lines.keySet())
        .query((r, i) -> available.put(r.getString(1), r.getInt(2))).list();
    var missing = lines.keySet().stream().filter(sku -> available.getOrDefault(sku, 0) < lines.get(sku)).findFirst();
    if (missing.isPresent()) {
      db.sql("update reservation set status = 'REJECTED' where order_id = ?").param(order).update();
      outbox.add("stock-replies", order.toString(), "StockRejected", new StockReply(order, missing.get()));
      return;
    }
    lines.forEach((sku, n) -> {
      db.sql("update stock set available = available - ? where sku = ?").params(n, sku).update();
      db.sql("insert into reservation_line(order_id, sku, quantity) values (?, ?, ?)").params(order, sku, n).update();
    });
    outbox.add("stock-replies", order.toString(), "StockReserved", new StockReply(order, null));
  }

  /** May arrive for an order we have never heard of. Then we remember it, so that a late reservation comes to nothing. */
  private void release(UUID order) {
    int mine = db.sql("update reservation set status = 'RELEASED' where order_id = ? and status = 'RESERVED'").param(order).update();
    if (mine == 0) { db.sql("insert into reservation(order_id, status) values (?, 'RELEASED') on conflict do nothing").param(order).update(); return; }
    record Line(String sku, int quantity) { }
    for (Line l : db.sql("select sku, quantity from reservation_line where order_id = ? order by sku").param(order).query((r, i) -> new Line(r.getString(1), r.getInt(2))).list())
      db.sql("update stock set available = available + ? where sku = ?").params(l.quantity(), l.sku()).update();
  }

  public int available(String sku) { return db.sql("select available from stock where sku = ?").param(sku).query(Integer.class).optional().orElse(0); }

  @Transactional
  public void deliver(String sku, int n) {
    int rows = db.sql("update stock set available = available + ? where sku = ?").params(n, sku).update();
    if (rows == 0) db.sql("insert into stock(sku, available) values (?, ?)").params(sku, n).update();
  }
}`,

  // ── shop.payment
  'PaymentApplication.java': J`package shop.payment;

import java.time.Clock;
import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.core.env.Environment;

@SpringBootApplication(scanBasePackages = {"shop.payment", "shop.messaging"})
public class PaymentApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }
  @Bean GuardedProvider guarded(PaymentProvider provider, Environment env) {
    return new GuardedProvider(provider, env.getProperty("shop.provider.pause", Duration.class, Duration.ofSeconds(30)));
  }
  public static void main(String[] args) { SpringApplication.run(PaymentApplication.class, args); }
}`,
  'PaymentProvider.java': J`package shop.payment;

import java.util.UUID;

/** The company that moves the money. The order id is the idempotency key: the same id is charged once at most. */
public interface PaymentProvider {
  enum Outcome { TAKEN, DECLINED }

  /** IllegalArgumentException: our request was wrong. Any other exception: we do not know what happened. */
  Outcome charge(UUID order, long amount, String cardToken);

  /** Gives back whatever was taken for this order. Harmless if there was nothing, or if it is called twice. */
  void refund(UUID order);
}`,
  'GuardedProvider.java': J`package shop.payment;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import java.time.Duration;
import java.util.UUID;

/** Stops calling a provider that is obviously down. A declined card is an answer and says nothing about its health. */
class GuardedProvider {
  private final PaymentProvider provider;
  private final CircuitBreaker breaker;

  GuardedProvider(PaymentProvider provider, Duration wait) {
    this.provider = provider;
    this.breaker = CircuitBreaker.of("provider", CircuitBreakerConfig.custom()
        .slidingWindowSize(10).minimumNumberOfCalls(5).failureRateThreshold(50)
        .slowCallDurationThreshold(Duration.ofSeconds(3)).slowCallRateThreshold(80)
        .waitDurationInOpenState(wait).permittedNumberOfCallsInHalfOpenState(2)
        .ignoreExceptions(IllegalArgumentException.class)
        .build());
  }

  PaymentProvider.Outcome charge(UUID order, long amount, String cardToken) { return breaker.executeSupplier(() -> provider.charge(order, amount, cardToken)); }
  void refund(UUID order) { breaker.executeRunnable(() -> provider.refund(order)); }
  boolean available() { return breaker.getState() != CircuitBreaker.State.OPEN; }
}`,
  'Backoff.java': J`package shop.payment;

import java.time.Duration;
import java.util.Optional;
import java.util.random.RandomGenerator;

/** How long to wait before the next attempt. */
record Backoff(Duration first, Duration max, int attempts, Duration budget) {

  /** After attempt number failed (from 1). Empty: give up. retryAfter is what the server asked for, or null. */
  Optional<Duration> pause(int failed, Duration elapsed, Duration retryAfter, RandomGenerator random) {
    if (failed >= attempts) return Optional.empty();
    long ceiling = first.toMillis();
    for (int i = 1; i < failed && ceiling < max.toMillis(); i++) ceiling *= 2;
    long millis = random.nextLong(Math.min(ceiling, max.toMillis()) + 1);                  // “full jitter”: anything from 0 to the ceiling
    if (retryAfter != null) millis = Math.max(millis, retryAfter.toMillis());              // never earlier than the server wants
    if (elapsed.toMillis() + millis >= budget.toMillis()) return Optional.empty();         // nobody is waiting for the answer any more
    return Optional.of(Duration.ofMillis(millis));
  }
}`,
  'HttpPaymentProvider.java': J`package shop.payment;

import java.net.http.HttpClient;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.env.Environment;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;

/** The real provider over HTTP. Every call has a time limit, and repeating is safe because of the key. */
@Component
@ConditionalOnProperty("shop.provider.url")
class HttpPaymentProvider implements PaymentProvider {
  private static final Backoff BACKOFF = new Backoff(Duration.ofMillis(100), Duration.ofSeconds(1), 4, Duration.ofSeconds(8));
  private final RestClient http;

  HttpPaymentProvider(Environment env) { this(env.getRequiredProperty("shop.provider.url")); }
  HttpPaymentProvider(String url) {
    var factory = new JdkClientHttpRequestFactory(HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(1)).build());
    factory.setReadTimeout(Duration.ofSeconds(2));
    http = RestClient.builder().baseUrl(url).requestFactory(factory).build();
  }

  @Override public Outcome charge(UUID order, long amount, String cardToken) {
    return retry(() -> {
      var reply = http.post().uri("/charges").header("Idempotency-Key", order.toString()).body(Map.of("amount", amount, "card", cardToken)).retrieve().body(Reply.class);
      return Outcome.valueOf(reply.outcome());
    });
  }
  @Override public void refund(UUID order) {
    retry(() -> http.post().uri("/refunds").header("Idempotency-Key", order + "-refund").body(Map.of("charge", order)).retrieve().toBodilessEntity());
  }
  record Reply(String outcome) { }

  private static <T> T retry(java.util.function.Supplier<T> call) {
    long start = System.nanoTime();
    for (int failed = 1; ; failed++) {
      try { return call.get(); }
      catch (HttpClientErrorException e) {
        if (e.getStatusCode().value() != 429) throw new IllegalArgumentException("refused by the provider: " + e.getStatusCode());      // repeating does not help
        sleep(failed, start, e);
      }
      catch (HttpServerErrorException | ResourceAccessException e) { sleep(failed, start, e); }
    }
  }
  private static void sleep(int failed, long start, RestClientException e) {
    var pause = BACKOFF.pause(failed, Duration.ofNanos(System.nanoTime() - start), null, ThreadLocalRandom.current()).orElseThrow(() -> e);
    try { Thread.sleep(pause); }
    catch (InterruptedException i) { Thread.currentThread().interrupt(); throw e; }
  }
}`,
  'Payments.java': J`package shop.payment;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import shop.messaging.*;
import tools.jackson.databind.json.JsonMapper;

/** One payment per order: TAKEN, DECLINED, REFUNDED, or CANCELLED before anything was taken. */
@Service
public class Payments implements Handler {
  record TakePayment(UUID order, long amount, String cardToken) { }
  record RefundPayment(UUID order) { }
  record PaymentReply(UUID order) { }

  private final JdbcClient db;
  private final GuardedProvider provider;
  private final Outbox outbox;
  private final TransactionTemplate tx;
  private final JsonMapper json;

  Payments(JdbcClient db, GuardedProvider provider, Outbox outbox, TransactionTemplate tx, JsonMapper json) { this.db = db; this.provider = provider; this.outbox = outbox; this.tx = tx; this.json = json; }

  @Override public Set<String> topics() { return Set.of("payment-commands"); }

  @Override public void handle(Message m) {
    switch (m.type()) {
      case "TakePayment" -> { var c = json.readValue(m.body(), TakePayment.class); take(c.order(), c.amount(), c.cardToken()); }
      case "RefundPayment" -> refund(json.readValue(m.body(), RefundPayment.class).order());
      default -> { }
    }
  }

  /** The call to the provider is outside of any transaction. If anything fails, the message comes again, with the same order id. */
  private void take(UUID order, long amount, String cardToken) {
    if (status(order).isPresent()) return;                                   // done already; the answer was stored together with the row
    boolean taken = provider.charge(order, amount, cardToken) == PaymentProvider.Outcome.TAKEN;
    tx.executeWithoutResult(s -> {
      int mine = db.sql("insert into payment(order_id, amount, status) values (?, ?, ?) on conflict do nothing").params(order, amount, taken ? "TAKEN" : "DECLINED").update();
      if (mine == 1) outbox.add("payment-replies", order.toString(), taken ? "PaymentTaken" : "PaymentDeclined", new PaymentReply(order));
    });
  }

  /** Without a row, money may still have been taken: the answer of the provider could have been lost. So ask in any case. */
  private void refund(UUID order) {
    String status = status(order).orElse("NONE");
    if (Set.of("DECLINED", "REFUNDED", "CANCELLED").contains(status)) return;
    provider.refund(order);
    if (status.equals("TAKEN")) db.sql("update payment set status = 'REFUNDED' where order_id = ?").param(order).update();
    else db.sql("insert into payment(order_id, amount, status) values (?, 0, 'CANCELLED') on conflict do nothing").param(order).update();
  }

  public Optional<String> status(UUID order) { return db.sql("select status from payment where order_id = ?").param(order).query(String.class).optional(); }
}`,

  // ── shop.gateway
  'GatewayApplication.java': J`package shop.gateway;

import java.net.URI;
import java.net.http.HttpTimeoutException;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.core.annotation.Order;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.servlet.function.*;
import shop.messaging.Trace;
import static org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions.*;
import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions.http;
import static org.springframework.web.servlet.function.RequestPredicates.path;

/** The one address the world knows. Only what is listed here can be reached from outside. */
@SpringBootApplication
public class GatewayApplication {
  @Bean @Order(1) RouterFunction<ServerResponse> orders(Environment env) { return to("orders", "/api/orders/**", env.getRequiredProperty("shop.orders.url")); }
  @Bean @Order(2) RouterFunction<ServerResponse> monolith(Environment env) { return to("monolith", "/api/**", env.getRequiredProperty("shop.monolith.url")); }

  private static RouterFunction<ServerResponse> to(String id, String path, String url) {
    return route(id).route(path(path), http())
        .before(uri(url)).before(stripPrefix(1))
        .before(removeRequestHeader("X-User-Id"))                            // only we may say who somebody is
        .before(r -> ServerRequest.from(r).headers(h -> h.set("traceparent", Trace.start().header())).build())
        .after((request, response) -> {                                      // “/orders/7” is called “/api/orders/7” out here
          URI l = response.headers().getLocation();
          if (l != null && !l.isAbsolute()) response.headers().setLocation(URI.create("/api" + l));
          return response;
        })
        .onError(ResourceAccessException.class, (e, r) -> ServerResponse.status(e.getCause() instanceof HttpTimeoutException ? HttpStatus.GATEWAY_TIMEOUT : HttpStatus.SERVICE_UNAVAILABLE)
            .header("Retry-After", "5").body("please try again in a moment"))
        .build();
  }
  public static void main(String[] args) { SpringApplication.run(GatewayApplication.class, args); }
}`,

  // ── test support
  'TestClock.java': J`package shop;

import java.time.*;

public class TestClock extends Clock {
  private volatile Instant now = Instant.parse("2026-04-01T06:00:00Z");
  public void forward(Duration d) { now = now.plus(d); }
  @Override public Instant instant() { return now; }
  @Override public ZoneId getZone() { return ZoneOffset.UTC; }
  @Override public Clock withZone(ZoneId zone) { return Clock.fixed(now, zone); }
}`,
  'FakeBroker.java': J`package shop;

import java.util.*;
import java.util.function.Predicate;
import shop.messaging.*;

/** A broker with moods, in memory. It keeps the order per service and delivers at least once, like the real one. */
public class FakeBroker implements Publisher {
  private record Subscription(String service, Handler handler, Deque<Message> waiting) { }
  private final List<Subscription> subscriptions = new ArrayList<>();
  private final Set<String> stopped = new HashSet<>();
  /** Everything that was ever sent. */
  public final List<Message> log = new ArrayList<>();
  /** What a service could not handle after three attempts. */
  public final List<Message> dead = new ArrayList<>();
  /** 2: every message is delivered twice. */
  public int copies = 1;
  /** Messages for which there is no connection at the moment. */
  public Predicate<Message> refuse = m -> false;

  public synchronized void subscribe(String service, Handler handler) { subscriptions.add(new Subscription(service, handler, new ArrayDeque<>())); }
  public synchronized void stop(String service) { stopped.add(service); }
  public synchronized void start(String service) { stopped.remove(service); }

  @Override public synchronized void send(Message m) throws Exception {
    if (refuse.test(m)) throw new java.io.IOException("no connection to the broker");
    log.add(m);
    for (var s : subscriptions) if (s.handler().topics().contains(m.topic())) for (int i = 0; i < copies; i++) s.waiting().add(m);
  }

  /** Delivers what is waiting. Returns the number of deliveries. */
  public synchronized int deliver() {
    int n = 0;
    for (var s : subscriptions) {
      if (stopped.contains(s.service())) continue;
      for (Message m; (m = s.waiting().poll()) != null; n++) if (!handled(s.handler(), m)) dead.add(m);
    }
    return n;
  }
  private static boolean handled(Handler h, Message m) {
    for (int attempt = 1; attempt <= 3; attempt++) try { h.receive(m); return true; } catch (RuntimeException e) { pause(); }
    return false;
  }
  private static void pause() { try { Thread.sleep(3); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }
  public synchronized List<String> types(UUID order) { return log.stream().filter(m -> m.key().equals(order.toString())).map(Message::type).toList(); }
}`,
  'FakeProvider.java': J`package shop.payment;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/** “tok_ok” pays, “tok_no” is declined, “tok_lost” pays but the first answer gets lost, “tok_dead” pays and never answers. */
public class FakeProvider implements PaymentProvider {
  public final Map<UUID, Long> taken = new ConcurrentHashMap<>();
  public final Set<UUID> refunded = ConcurrentHashMap.newKeySet();
  public final Map<UUID, Integer> calls = new ConcurrentHashMap<>();
  public volatile boolean down;
  /** Runs at the beginning of each charge; tests use it to look around. */
  public volatile Runnable during = () -> { };

  @Override public Outcome charge(UUID order, long amount, String cardToken) {
    during.run();
    if (down) throw new IllegalStateException("connection refused");
    int call = calls.merge(order, 1, Integer::sum);
    if (cardToken.equals("tok_no")) return Outcome.DECLINED;
    taken.putIfAbsent(order, amount);
    if (cardToken.equals("tok_dead") || cardToken.equals("tok_lost") && call == 1) throw new IllegalStateException("read timed out");
    return Outcome.TAKEN;
  }
  @Override public void refund(UUID order) {
    if (down) throw new IllegalStateException("connection refused");
    if (taken.containsKey(order)) refunded.add(order);
  }
  /** What the customers have paid and not got back. */
  public long balance() { return taken.entrySet().stream().filter(e -> !refunded.contains(e.getKey())).mapToLong(Map.Entry::getValue).sum(); }
}`,
  'TestShop.java': J`package shop;

import java.sql.DriverManager;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.jdbc.core.simple.JdbcClient;
import shop.messaging.*;
import shop.order.*;
import shop.payment.*;
import shop.stock.*;

/** Test support: three real applications, each with its own database, and a broker between them that we control. */
public class TestShop implements AutoCloseable {
  private static int number;
  public final TestClock clock = new TestClock();
  public final FakeBroker broker = new FakeBroker();
  public final FakeProvider provider = new FakeProvider();
  public final ConfigurableApplicationContext order, stock, payment;

  public TestShop() {
    var o = CompletableFuture.supplyAsync(() -> start("order", OrderApplication.class, ORDER));
    var s = CompletableFuture.supplyAsync(() -> start("stock", StockApplication.class, STOCK));
    payment = start("payment", PaymentApplication.class, PAYMENT);
    order = o.join();
    stock = s.join();
  }

  private ConfigurableApplicationContext start(String name, Class<?> app, String tables) {
    String url = database(name, tables);
    var ctx = new SpringApplicationBuilder(app).web(WebApplicationType.NONE).profiles("test")
        .initializers(c -> {
          var beans = (GenericApplicationContext) c;
          beans.registerBean("testClock", Clock.class, () -> clock, d -> d.setPrimary(true));
          beans.registerBean("testBroker", Publisher.class, () -> broker);
          if (name.equals("payment")) beans.registerBean("testProvider", PaymentProvider.class, () -> provider);
        })
        .run("--spring.application.name=" + name, "--spring.datasource.url=" + url, "--spring.datasource.username=sa", "--shop.provider.pause=1ms");
    ctx.getBeansOfType(Handler.class).values().forEach(h -> broker.subscribe(name, h));
    return ctx;
  }

  /** A new, empty database for one service. */
  public static synchronized String database(String name, String tables) {
    String url = "jdbc:h2:mem:" + name + ++number + ";DB_CLOSE_DELAY=-1;MODE=PostgreSQL";
    try (var c = DriverManager.getConnection(url, "sa", ""); var s = c.createStatement()) {
      for (String sql : (MESSAGING + tables).split(";")) if (!sql.isBlank()) s.execute(sql);
    } catch (Exception e) { throw new IllegalStateException(e); }
    return url;
  }

  public Orders orders() { return order.getBean(Orders.class); }
  public Reservations reservations() { return stock.getBean(Reservations.class); }
  public Payments payments() { return payment.getBean(Payments.class); }
  public JdbcClient db(ConfigurableApplicationContext service) { return service.getBean(JdbcClient.class); }

  /** A product with a price and some stock. */
  public void product(String sku, long price, int available) throws Exception {
    price(sku, price, 1);
    reservations().deliver(sku, available);
    settle();
  }
  public void price(String sku, long price, long version) throws Exception {
    broker.send(new Message(UUID.randomUUID(), "products", sku, "ProductChanged", Trace.start().header(), "{\"sku\":\"" + sku + "\",\"name\":\"" + sku + "\",\"price\":" + price + ",\"version\":" + version + "}"));
  }
  public UUID place(String card, String sku, int quantity, long total) {
    return orders().place(UUID.randomUUID().toString(), "asha@corp.in", card, new TreeMap<>(Map.of(sku, quantity)), total);
  }
  public String step(UUID order) { return orders().get(order).step(); }

  /** Lets messages travel until nothing moves any more. */
  public void settle() { while (relay() + broker.deliver() > 0) { } }
  public int relay() {
    int n = 0;
    for (var ctx : List.of(order, stock, payment)) n += ctx.getBean(OutboxRelay.class).publish();
    return n;
  }
  @Override public void close() { payment.close(); stock.close(); order.close(); }

  static final String MESSAGING = """
${text(MESSAGING_SQL)}
      """;
  public static final String ORDER = """
${text(ORDER_SQL)}
      """;
  public static final String STOCK = """
${text(STOCK_SQL)}
      """;
  public static final String PAYMENT = """
${text(PAYMENT_SQL)}
      """;
}`,
};

const LIB = 'Spring Boot 4.2 + JDBC + Test Slices + Hikari (H2) + Spring Kafka 4.2 + Resilience4j 2.4 + Spring Cloud Gateway 5.1';
const KAFKA_LIB = LIB.replace('Spring Kafka 4.2', 'Spring Kafka 4.2 + Embedded Kafka 4.4');
const without = (...names) => Object.keys(files).filter(f => !names.includes(f));
const ALL = Object.keys(files);
const swap = (src, ...pairs) => pairs.reduce((s, [from, to]) => { if (s.split(from).length !== 2) throw new Error('starter: not found once: ' + from); return s.replace(from, () => to); }, src);
const between = (src, from, to, body) => { const a = src.indexOf(from), b = src.indexOf(to, a); if (a < 0 || b < 0) throw new Error('starter: ' + from); return src.slice(0, a) + body + src.slice(b); };
const VM = ['--sun-misc-unsafe-memory-access=allow', '--enable-native-access=ALL-UNNAMED'];

export default {
  min: 540,
  ref: 'Sam Newman “Building Microservices” · Chris Richardson “Microservices Patterns” · Kleppmann “Designing Data-Intensive Applications” · Apache Kafka 4.4, Spring for Apache Kafka 4.2, Spring Cloud Gateway 5.1, Resilience4j and Kubernetes documentation · W3C Trace Context',
  brief: 'The shop from P4 has been a success. Four teams now work on one application and wait for each other. You will take **orders, stock and payments** out into services of their own, and win back piece by piece what one database gave you for free: messages that do not get lost (outbox), that may arrive twice (inbox), an order that is completed or cleanly undone across three databases (saga), and a system that keeps selling while a part of it is down. At the end it runs over a real Kafka and behind a gateway, and you write the Kubernetes files for it. You should have done P4 or know its ideas: conditional updates, idempotency keys, an unreliable payment provider.',
  met: ['Services', 'Topics', 'Failures survived', 'Stage'],
  files, lib: LIB, pkg: 'shop',
  nodes: {
    cust: { k: 'user', x: 75, y: 130, l: 'Customer', n: 1 },
    gw: { x: 235, y: 130, l: 'Gateway', i: 'globe', sub: 'the only door', w: 140 },
    old: { x: 235, y: 330, l: 'Monolith', i: 'layers', sub: 'catalogue, cart', w: 150 },
    ord: { x: 420, y: 130, l: 'order', i: 'doc', sub: 'leads the saga', w: 150 },
    dbo: { k: 'db', x: 420, y: 240, l: 'orders DB', i: 'db', sub: 'orders, outbox', w: 150, h: 66 },
    mail: { x: 420, y: 345, l: 'mail', i: 'chat', sub: 'only listens', w: 150 },
    kafka: { x: 625, y: 190, l: 'Kafka', i: 'route', sub: 'keeps messages', w: 160, h: 290 },
    stk: { x: 860, y: 75, l: 'stock', i: 'grid', sub: 'how many left', w: 150 },
    dbs: { k: 'db', x: 860, y: 165, l: 'stock DB', i: 'db', sub: 'stock, inbox', w: 150, h: 62 },
    pay: { x: 860, y: 262, l: 'payment', i: 'lock', sub: 'who has paid', w: 150 },
    prov: { x: 860, y: 352, l: 'Provider', i: 'dollar', sub: 'takes the money', w: 160 },
    line: { k: 'chips', x: 500, y: 430, w: 900, l: 'STEP BY STEP', c: ['—'] },
    note: { k: 'text', x: 500, y: 492, w: 900, l: 'NOTE', t: '—' },
  },
  steps: [
    // ───────────── 1 · Why split?
    { ph: '1 · Why split?', n: 'Success', tag: 'SETUP', h: 'The shop works, and that is the problem',
      p: ['Two years after P4, the shop takes 40,000 orders a day. Four teams with 25 people work on one application. A release needs everybody’s approval and happens every second Thursday. During the last sale, the search pages used up all database connections, and nobody could pay any more, although payments had nothing to do with it.',
          'The modules from P4 are still clean, so we can cut along them. But every cut turns a method call into a message over a network. This project is about what that costs, and how to pay for it knowingly.'],
      c: ['key', 'Microservices solve a problem of organisation: teams that can release independently. The price is technical.'],
      show: ['cust', 'old', 'note'], f: [['cust', 'old', 'good', '']], o: { old: { l: 'The shop', sub: 'everything' }, note: { t: '25 people, one release every second Thursday' } }, m: ['1', '0', '0', 'problem'] },
    { ph: '1 · Why split?', n: 'Good reasons', h: 'Your turn: who has a reason?',
      p: ['Four teams present their arguments for getting a service of their own. Not all of them describe a problem that a service would solve.'],
      task: { k: 'multi', q: 'Which arguments are convincing? (select all that apply)',
        opts: ['“We want to release payment changes daily without waiting for the other teams”', '“When the search is overloaded, paying must still work”', '“Our code is a mess, as a service it will become clean”', '“Payments must be audited, and the auditors should not have to look at the whole shop”', '“A method call is slow, HTTP is faster”'],
        ans: [0, 1, 3], learn: [['b', 'monolith-to-microservices'], ['h', 'sys', 'microservices'], ['b', 'ddd-strategic']],
        hint: 'What exactly is separated by a service, and could it have been had more cheaply inside one application?',
        answer: 'Independent releases, separate failure and a small area for auditors: a process of its own really gives you these. A mess stays a mess, only now with a network in between, and harder to tidy up. And a method call takes nanoseconds, a call over the network about a million times as long. If only the overload had been the issue, a separate connection pool for the search (a bulkhead) would have done.' } },
    { ph: '1 · Why split?', n: 'The price', tag: 'CONCEPT', h: 'What one database gave us for free',
      p: ['In P4, placing an order was one transaction: read the price, reserve the goods, store the order. If anything went wrong, PostgreSQL undid all of it. With three databases there is no such thing. Each service can only promise something about its **own** data.',
          'Two-phase commit across services exists on paper. It holds locks while waiting for others, stops when the coordinator is gone, and neither Kafka nor our payment provider takes part in it. So we do it differently: small local transactions, connected by messages that are certain to arrive.'],
      table: [['In one application', 'Between services', 'Phase'], ['a transaction', 'a saga with compensations', 'Saga'], ['a method call', 'a message: late, twice, but not lost', 'Messages'], ['a join', 'an own copy of the data', 'Messages'], ['a stack trace', 'a trace over all services', 'See it'], ['it runs or it does not', 'some of it runs', 'Failures']],
      c: ['tip', 'Print this table and put it next to the slide with the advantages.'], learn: [['b', 'distributed-fundamentals'], ['h', 'sys', 'distributed-transactions'], ['h', 'sys', 'partial-failure']] },
    { ph: '1 · Why split?', n: 'A chain', h: 'Your turn: how often is it down?',
      p: ['First design on the whiteboard: to place an order, the order service calls catalogue, stock, payment and mail one after the other over HTTP and waits. With itself, five services have to work at the same moment. Each is available for 99.9 percent of the time, independently of the others.'],
      task: { k: 'num', q: 'For how many minutes in a month of 30 days can nobody order?', calc: '(1-Math.pow(0.999,5))*30*24*60', tol: 0.03, unit: 'minutes',
        learn: [['h', 'sys', 'availability-slos'], ['b', 'distributed-fundamentals'], ['h', 'sys', 'napkin-math']],
        ok: 'About three and a half hours.',
        hint: 'All five must work: multiply. A month has 43,200 minutes.',
        answer: '0.999⁵ = 0.995, so 0.5 percent of 43,200 minutes: about **216 minutes**, five times as much as with one service. A chain of synchronous calls is less reliable than its weakest link. It gets better when the order service needs nobody else at the moment of the click. It stores the wish and answers at once, and the rest follows by message.' } },
    { ph: '1 · Why split?', n: 'Roadmap', tag: 'SETUP', h: 'How this project works',
      p: ['You write the parts that everything else rests on: outbox, inbox, saga, compensations, circuit breaker, trace. Three code tasks are plain Java and run in your browser; the others are marked **Needs Spring Boot**: run them on your JDK and paste the last line back. The tests start three real applications, each with its own database, and between them a **fake broker with moods**: it delivers twice, stops services and loses connections on command.',
          'Later the same code runs unchanged over a real Kafka that lives inside the test process. In your own project, each service would be a build of its own; here all sources are in one tree, in the packages `shop.order`, `shop.stock`, `shop.payment`, `shop.gateway` and `shop.messaging`.'],
      table: [['Phase', 'Result'], ['Cut', 'three services, three databases'], ['Messages', 'outbox, inbox, own copy of prices'], ['Saga', 'an order over three databases'], ['Kafka', 'keys, partitions, dead letters'], ['Failures', 'gateway, retries, circuit breaker'], ['See it', 'traces and alarms'], ['Kubernetes', 'probes, scaling, shutdown']],
      learn: [['b', 'saga-outbox-cqrs-java'], ['b', 'spring-kafka'], ['h', 'kafka', 'sagas']] },

    // ───────────── 2 · Cut
    { ph: '2 · Cut', n: 'Where to cut', h: 'Your turn: which cut is right?',
      p: ['The modules of P4 are `catalog`, `cart`, `stock`, `orders`, `payments` and `notifications`. Every service must be able to do its job for a while when the others are gone.'],
      task: { k: 'mcq', q: 'How do you begin?',
        opts: ['Orders, stock and payments become services, one per team; catalogue and cart stay in the monolith for now', 'All six modules become services over the next weekend', 'One service for the database, one for the logic, one for the web pages', 'One service per table'],
        ans: 0, why: { 1: 'Six new services, and nobody has operated even one. If something goes wrong, you will not know which of the six cuts was the cause.', 2: 'Every change touches all three. That is a monolith with a network in it.', 3: 'Order and order line always change together. Whoever separates them needs a saga to store one order.' },
        learn: [['b', 'monolith-to-microservices'], ['b', 'ddd-strategic'], ['h', 'sys', 'microservices']],
        hint: 'What changes together and must be correct together belongs together. And where is the pain at the moment?',
        answer: 'Cut by **business capability**, and only where somebody benefits. Orders, stock and payments have different teams, different load and different auditors. Catalogue and cart can stay: a monolith with two services next to it is not a failure, but a perfectly good final state.',
        sol: { show: ['cust', 'gw', 'old', 'ord', 'stk', 'pay', 'note'], f: [], o: { old: { l: 'Monolith', sub: 'catalogue, cart' }, note: { t: 'Three teams, three services, and a monolith that has become smaller' } }, m: ['3', '0', '0', 'cut'] } } },
    { ph: '2 · Cut', n: 'Three databases', tag: 'CONCEPT', h: 'Whoever owns the table answers for it',
      p: ['Each service gets a database of its own, with its own user. It may be the same PostgreSQL server at first; what matters is that nobody has the password for the others. A “quick join” is then not forbidden, but impossible.',
          'Look at the tables of the order service. `price` is a **copy** of what the catalogue knows, only the columns we need. `orders` has no foreign key to a payment, because the payment is in another world. And `step` and `deadline` say how far the order has come and how long we are willing to wait.'],
      code: { title: 'SQL', name: 'order/V1__orders.sql', src: ORDER_SQL },
      c: ['key', 'A shared database is the tightest coupling there is: every column becomes part of the contract.'], learn: [['h', 'sys', 'microservices'], ['b', 'ddd-tactical-java'], ['b', 'service-contracts']],
      show: ['ord', 'dbo', 'stk', 'dbs', 'pay', 'note'], f: [['ord', 'dbo', 'good', ''], ['stk', 'dbs', 'good', '']], o: { note: { t: 'No line between the databases' } }, m: ['3', '0', '0', 'cut'] },
    { ph: '2 · Cut', n: 'Without a big bang', h: 'Your turn: move the stock out',
      p: ['The stock module lives in the monolith, and the shop is open around the clock. You want to move it into its own service without closing for a weekend, and you want to be able to go back at any time until you are sure.'],
      task: { k: 'order', q: 'Put the steps in the right order.',
        items: ['Hide the stock behind an interface in the monolith, so that there is exactly one place that is switched', 'Build the service and keep its data up to date with events from the monolith; nobody asks it yet', 'Ask both, answer with the old value, and log every difference', 'Switch over the reading, then the writing, first for 1 percent of the orders', 'Delete the old module and its tables'],
        learn: [['b', 'monolith-to-microservices'], ['b', 'deployment-strategies'], ['h', 'sys', 'deployments']],
        hint: 'After which step can you still go back without losing data? The irreversible one comes last.',
        answer: 'This is the *strangler fig* pattern: the new grows around the old until the old can go. The third step is the most valuable. It finds the rules that nobody remembered, such as the job that corrects the stock every night. And do take the last step: a half-finished migration means maintaining both for years.' } },
    { ph: '2 · Cut', n: 'A shared class', h: 'Your turn: one jar for everybody?',
      p: ['Order and stock both need `ReserveStock(order, lines)`. A colleague puts all message classes into a library `shop-events.jar` that every service uses. “Otherwise we write the same record twice.”'],
      task: { k: 'mcq', q: 'What do you say?',
        opts: ['Each service declares its own record with the fields it reads; the shared thing is the documented JSON, not the class', 'Good, duplicated code is always bad', 'Good, and let us put the entities in as well', 'Send serialised Java objects, then we need no JSON'],
        ans: 0, why: { 1: 'Two records with the same fields today have different reasons to change tomorrow.', 2: 'Then a new column in the stock forces a new version of the order service.', 3: 'This ties everybody to Java, to class names and versions, and opens a known security hole.' },
        learn: [['b', 'service-contracts'], ['h', 'kafka', 'event-design'], ['h', 'kafka', 'schema-registry']],
        hint: 'Who has to build and release when a field is added to the class in the library?',
        answer: 'With a shared jar, services that should be independent are released together again. So `Reservations` has a private record of its own, reads only what it needs and ignores the rest (*tolerant reader*). What you do share is a **schema** that a tool checks, for example JSON Schema or Avro in a registry. Our package `shop.messaging` is a different case: it is technology without business content, like a logging library.' } },

    // ───────────── 3 · Messages
    { ph: '3 · Messages', n: 'The price of a lamp', h: 'Your turn: ask or know?',
      p: ['When an order arrives, the order service needs the current price. The catalogue is still in the monolith, and it is under the greatest load exactly when many people order.'],
      task: { k: 'mcq', q: 'How does the order service get the price?',
        opts: ['It keeps its own copy, which the catalogue updates by event after every change', 'It calls the catalogue for every order', 'It reads the table `product` with a read-only user', 'It takes the price from the request of the customer'],
        ans: 0, why: { 1: 'That works until the catalogue is overloaded. Then nobody can order, although nobody wanted to look at the catalogue.', 2: 'Read-only is still coupled: the catalogue can never rename a column again.', 3: 'Compare with it, yes. Believe it, no.' },
        learn: [['b', 'saga-outbox-cqrs-java'], ['h', 'kafka', 'event-driven'], ['h', 'kafka', 'log-compaction']],
        hint: 'Which option still works while the catalogue is being restarted?',
        answer: 'The event contains the **whole** product (*event-carried state transfer*), so the receiver never has to ask back. The copy may be a few seconds old. We check that already: the customer sends the total they saw, and if it differs, the answer is 409. On a *compacted* topic, Kafka keeps the latest message for each sku forever, so a new service can fill its copy from the beginning.',
        sol: { show: ['old', 'ord', 'dbo', 'kafka', 'note'], f: [['old', 'kafka', 'good', ''], ['kafka', 'ord', 'good', 'price']], o: { note: { t: 'ProductChanged {sku, name, price, version}' } }, m: ['3', '1', '0', 'messages'] } } },
    { ph: '3 · Messages', n: 'Old news', h: 'Your turn: the newer one wins',
      p: ['Messages about one product arrive in order, normally. But after a crash the last ones come again, and sometimes somebody deliberately replays a whole topic. An old price must never replace a newer one. That is why the catalogue counts up a `version` with each change.'],
      task: { k: 'code', q: 'Write `store(p)`: a product we do not know is inserted, a known one is updated only by a **higher** version. It must also hold when several threads store the same product at once.',
        code: { lib: LIB, pkg: 'shop.order', imports: 'import shop.*;\nimport java.util.concurrent.*;', given: without('Prices.java'),
          starter: between(files['Prices.java'], '    int isNew', '  }\n\n  Optional', `    db.sql("delete from price where sku = ?").param(p.sku()).update();                        // TODO
    db.sql("insert into price(sku, name, price, version) values (?, ?, ?, ?)").params(p.sku(), p.name(), p.price(), p.version()).update();
`), tests: J`try (var s = new TestShop(); var pool = Executors.newFixedThreadPool(8)) {
  var prices = s.order.getBean(Prices.class);
  prices.store(new Price("lamp", "Lamp", 149900, 3));
  checkEq(149900L, prices.find("lamp").orElseThrow().price(), "a new product");
  prices.store(new Price("lamp", "Desk lamp", 159900, 4));
  checkEq(new Price("lamp", "Desk lamp", 159900, 4), prices.find("lamp").orElseThrow(), "a newer version replaces everything");
  prices.store(new Price("lamp", "Lamp", 99900, 2));
  checkEq(159900L, prices.find("lamp").orElseThrow().price(), "an old message changes nothing");
  prices.store(new Price("lamp", "Desk lamp", 1, 4));
  checkEq(159900L, prices.find("lamp").orElseThrow().price(), "the same version changes nothing");
  check(prices.find("pen").isEmpty(), "unknown stays unknown");

  for (int round = 0; round < 15; round++) {
    String sku = "p" + round;
    var start = new CountDownLatch(1);
    var all = new ArrayList<Future<?>>();
    for (int v = 1; v <= 8; v++) { var p = new Price(sku, "P", 100 * v, v); all.add(pool.submit(() -> { start.await(); prices.store(p); return null; })); }
    start.countDown();
    for (var f : all) f.get();
    checkEq(8L, prices.find(sku).orElseThrow().version(), "eight at once: the newest wins");
  }
  s.price("pen", 1500, 1);
  s.settle();
  checkEq(1500L, prices.find("pen").orElseThrow().price(), "and by message");
}`, solution: files['Prices.java'] },
        learn: [['h', 'sys', 'delivery-semantics'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'lost-updates-write-skew']],
        hint: 'First `insert … on conflict do nothing`. If it inserted nothing, the row exists for certain; then a conditional update: `… where sku = ? and version < ?`.',
        answer: 'The operation is idempotent by nature: whoever stores the same state again changes nothing. That is why it needs no inbox. The order matters. With “first update, then insert”, two threads could both update nothing, one inserts version 5 and the other loses version 8. Compare versions, not timestamps: the clocks of two servers differ, a counter in one row does not.' } },
    { ph: '3 · Messages', n: 'Two writes', tag: 'PROBLEM', h: 'Stored but not told, or told but not stored',
      p: ['The order service stores an order **and** tells the stock service about it. The database and Kafka are two systems, and between two lines of code a process can die at any time: a deployment, a full memory, a power cut.',
          'First commit, then send: if it dies in between, there is an order that nobody ever works on. First send, then commit: if the commit fails, goods are reserved for an order that does not exist. A `try/catch` does not help, because after a crash nobody is there to catch anything.'],
      code: { title: 'JAVA', name: 'TwoWrites.java', norun: true, src: J`orderRepository.save(order);          // commit
// ← the process ends here: an order without a message
kafka.send("stock-commands", key, command);` },
      c: ['warn', '`@Transactional` around both lines does not change this. Kafka takes no part in the transaction of the database.'], learn: [['h', 'kafka', 'outbox'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'sagas-outbox']],
      show: ['ord', 'dbo', 'kafka', 'stk', 'line', 'note'], f: [['ord', 'dbo', 'good', ''], ['ord', 'kafka', 'bad', 'lost']], o: { line: { l: 'A CRASH IN THE GAP', c: ['store order', 'commit', '⚡', 'send'] }, note: { t: 'Rare, silent, and nobody finds out until the customer calls' } }, m: ['3', '3', '0', 'messages'] },
    { ph: '3 · Messages', n: 'Ways out', h: 'Your turn: which ones close the gap?',
      p: ['Five proposals from the team. Imagine for each one that the power fails at the worst possible moment.'],
      task: { k: 'multi', q: 'Which ones guarantee that every stored order is also reported? (select all that apply)',
        opts: ['Store the message in a table in the same transaction, and let a second process send it', 'Repeat the sending three times', 'Read the changes from the log of the database and send them (change data capture, Debezium)', 'Send in an `@TransactionalEventListener` after the commit', 'Write “sending failed” into the log file'],
        ans: [0, 2], learn: [['h', 'kafka', 'outbox'], ['h', 'kafka', 'debezium-cdc'], ['b', 'events']],
        hint: 'What is left on the disk when the process dies right after the commit?',
        answer: 'Only what was committed **together with** the order survives. That is the message in a table (*transactional outbox*), or the log of the database itself, which Debezium reads. Often you see both: an outbox table, and Debezium instead of a job that asks for new rows. The listener after the commit is right for things that may get lost now and then, such as emptying the cart in P4.' } },
    { ph: '3 · Messages', n: 'The outbox', tag: 'SOLUTION', h: 'A message is a row like any other',
      p: ['`add` inserts a row into the table `outbox`. The transaction that stores the order also stores the message: both or none. `Propagation.MANDATORY` refuses to run without a transaction, so nobody can use it wrongly by accident.',
          'Two details. The `type` is a string from the contract, not `event.getClass().getName()`; otherwise renaming a class would break other services. And each message has an **id of its own** that never changes, however often it is sent. The receiver recognises repetitions by it.'],
      code: { file: 'Outbox.java' }, c: ['key', 'You cannot write to two systems atomically. So write to one, and derive the other from it.'], learn: [['b', 'saga-outbox-cqrs-java'], ['b', 'transactional-deep']],
      f: [['ord', 'dbo', 'good', ''], ['dbo', 'kafka', 'acc2', '']], o: { line: { l: 'ONE TRANSACTION, THEN THE RELAY', c: ['store order', 'store message', 'commit', 'relay sends', 'mark as sent'] }, note: { t: 'A crash at any point: at worst, a message is sent twice' } }, m: ['3', '3', '1', 'messages'] },
    { ph: '3 · Messages', n: 'The relay', h: 'Your turn: carry the mail',
      p: ['A job reads the rows that have not been sent, hands them to the broker and marks them. The service runs in several instances, so several relays wake up at the same time. The order must be kept: `ReleaseStock` must never overtake `ReserveStock` of the same order.'],
      task: { k: 'code', q: 'Write `publish()`: send up to 100 open rows in the order of `seq`, mark each one, return the number. If sending fails, **stop** there; what was sent before stays marked. If another instance is at work, return 0 at once: the row in `outbox_lock` and `for update skip locked` help.',
        code: { lib: LIB, pkg: 'shop.messaging', imports: 'import shop.*;\nimport java.util.concurrent.*;\nimport org.springframework.transaction.support.TransactionTemplate;', given: without('OutboxRelay.java'),
          starter: swap(files['OutboxRelay.java'], ['      if (db.sql("select id from outbox_lock where id = 1 for update skip locked").query(Integer.class).optional().isEmpty()) return 0;\n', ''], ['catch (Exception e) { break; }                                       // never skip one: the next one may belong to the same order', 'catch (Exception e) { continue; }                                    // TODO']),
          tests: J`try (var s = new TestShop(); var pool = Executors.newFixedThreadPool(4)) {
  var outbox = s.order.getBean(Outbox.class);
  var relay = s.order.getBean(OutboxRelay.class);
  var tx = s.order.getBean(TransactionTemplate.class);
  java.util.function.Consumer<String> add = type -> tx.executeWithoutResult(t -> outbox.add("test", "k", type, Map.of("a", 1)));
  java.util.function.Supplier<List<String>> sent = () -> s.broker.log.stream().map(Message::type).toList();
  for (int i = 1; i <= 5; i++) add.accept("E" + i);
  checkEq(5, relay.publish(), "five sent");
  checkEq(List.of("E1", "E2", "E3", "E4", "E5"), sent.get(), "in order");
  checkEq(0, relay.publish(), "nothing is sent twice");
  tx.executeWithoutResult(t -> { outbox.add("test", "k", "never", Map.of()); t.setRollbackOnly(); });
  checkEq(0, relay.publish(), "a transaction that was rolled back sends nothing");

  for (int i = 6; i <= 9; i++) add.accept("E" + i);
  s.broker.refuse = m -> m.type().equals("E8");
  checkEq(2, relay.publish(), "two before the connection breaks");
  checkEq(List.of("E1", "E2", "E3", "E4", "E5", "E6", "E7"), sent.get(), "E9 must not overtake E8");
  s.broker.refuse = m -> false;
  checkEq(2, relay.publish(), "the rest, later");
  checkEq(List.of("E8", "E9"), sent.get().subList(7, 9), "still in order");

  s.broker.log.clear();
  var want = new ArrayList<String>();
  for (int i = 0; i < 250; i++) { add.accept("R" + i); want.add("R" + i); }
  s.broker.refuse = m -> { try { Thread.sleep(1); } catch (InterruptedException e) { } return false; };
  for (int round = 0; round < 60 && s.broker.log.size() < 250; round++) {
    var all = new ArrayList<Future<Integer>>();
    for (int i = 0; i < 4; i++) all.add(pool.submit(relay::publish));
    for (var f : all) f.get();
  }
  checkEq(want, sent.get(), "four relays at once: each message once, in order");
}`, solution: files['OutboxRelay.java'] },
        learn: [['h', 'kafka', 'outbox'], ['h', 'sql', 'locking-deadlocks'], ['b', 'scheduling']],
        hint: 'Everything in one `tx.execute`. The first statement tries to lock the row in `outbox_lock`; if the result is empty, somebody else has it. `break`, not `continue`.',
        answer: 'If the process dies after sending and before the commit, the messages go out again: **at least once**. That cannot be avoided, and the receiver deals with it in the next task. Here a transaction stays open during calls to the broker, which we ruled out for customer requests in P4. For a single background job it is acceptable: one connection, not one per customer.' } },
    { ph: '3 · Messages', n: 'Four relays', h: 'Your turn: faster with a trick?',
      p: ['One relay sends about 500 messages a second, and a colleague wants to speed it up. Four relays shall work in parallel: `select … where sent_at is null order by seq limit 100 for update skip locked`. Each one locks its own rows and skips those of the others.'],
      task: { k: 'mcq', q: 'What is wrong with this?',
        opts: ['The order within one key gets lost: relay B can send row 102 before relay A has sent row 7 of the same order', 'Messages get lost', 'PostgreSQL does not know `skip locked`', 'Nothing, this is the standard solution'],
        ans: 0, why: { 1: 'No, every row is locked by somebody and sent by them.', 2: 'It has for many years, and it is made for work queues.', 3: 'For jobs that are independent of each other, yes. For messages that build on each other, no.' },
        learn: [['h', 'kafka', 'outbox'], ['b', 'messaging-fundamentals'], ['h', 'kafka', 'retries-ordering']],
        hint: 'Row 7 is `ReserveStock`, row 102 is `ReleaseStock` for the same order.',
        answer: 'Skipping is good for independent jobs and bad for sequences. If one relay is really too slow, first send in batches: start all sends and then wait for all answers, which is ten times as fast. After that, divide by **key**: relay 1 takes the orders with `hash(key) % 4 = 0`, and so on. Then each order still has only one messenger.' } },
    { ph: '3 · Messages', n: 'The inbox', h: 'Your turn: exactly once, for real',
      p: ['Messages arrive at least once. For “reserve two lamps”, twice is fatal. The receiver therefore remembers the ids of the messages it has handled, in the table `inbox`.'],
      task: { k: 'code', q: 'Write `once(messageId, action)`: runs the action if this id is new and returns `true`; for a repetition it returns `false`. If the action throws, the id must be free again. Two threads with the same id: one runs it, the other waits and gets `false`.',
        code: { lib: LIB, pkg: 'shop.messaging', imports: 'import shop.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;', given: without('Inbox.java'),
          starter: swap(between(files['Inbox.java'], '    int mine', '  }\n}', `    boolean known = db.sql("select message_id from inbox where message_id = ?").param(messageId).query(UUID.class).optional().isPresent();      // TODO
    if (known) return false;
    db.sql("insert into inbox(message_id, received_at) values (?, ?)").params(messageId, OffsetDateTime.now(clock)).update();
    action.run();
    return true;
`), ['  @Transactional\n', '']), tests: J`try (var s = new TestShop(); var pool = Executors.newFixedThreadPool(8)) {
  var inbox = s.stock.getBean(Inbox.class);
  var stock = s.reservations();
  stock.deliver("lamp", 1);
  UUID a = UUID.randomUUID(), b = UUID.randomUUID();
  check(inbox.once(a, () -> stock.deliver("lamp", 10)), "new");
  check(!inbox.once(a, () -> stock.deliver("lamp", 10)), "a repetition");
  checkEq(11, stock.available("lamp"), "carried out once");
  try { inbox.once(b, () -> { stock.deliver("lamp", 100); throw new IllegalStateException("database away"); }); check(false, "the exception got lost"); }
  catch (IllegalStateException e) { check(true, "passed on"); }
  checkEq(11, stock.available("lamp"), "the half-done work is undone");
  check(inbox.once(b, () -> stock.deliver("lamp", 100)), "the next attempt counts as new");
  checkEq(111, stock.available("lamp"), "and is carried out");

  for (int round = 0; round < 10; round++) {
    UUID id = UUID.randomUUID();
    var runs = new AtomicInteger();
    var start = new CountDownLatch(1);
    var all = new ArrayList<Future<Boolean>>();
    for (int i = 0; i < 8; i++) all.add(pool.submit(() -> { start.await(); return inbox.once(id, () -> { runs.incrementAndGet(); try { Thread.sleep(10); } catch (InterruptedException e) { } }); }));
    start.countDown();
    int yes = 0;
    for (var f : all) if (f.get()) yes++;
    checkEq(1, yes, "eight at once: one was first");
    checkEq(1, runs.get(), "carried out once");
  }
}`, solution: files['Inbox.java'] },
        learn: [['h', 'kafka', 'eos-external'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'delivery-semantics']],
        hint: 'It is `Idempotency.run` from P4 without the stored answer: insert first, then act, all in one `@Transactional` method.',
        answer: 'Nobody can **deliver** exactly once over a network. But at least once, plus a receiver that recognises repetitions, has the **effect** of exactly once. The condition is that the id and the effect are in the same transaction. This is why it works for our database, and not for a call to the payment provider. That one gets its own idempotency key.',
        sol: { show: ['ord', 'dbo', 'kafka', 'stk', 'dbs', 'line', 'note'], f: [['ord', 'dbo', 'good', ''], ['dbo', 'kafka', 'good', ''], ['kafka', 'stk', 'good', ''], ['stk', 'dbs', 'good', '']], o: { line: { l: 'OUTBOX + INBOX', c: ['order + message', 'at least once', 'id known?', 'effect + id'] }, note: { t: 'At least once on the way, exactly once in the effect' } }, m: ['3', '3', '2', 'messages'] } } },
    { ph: '3 · Messages', n: 'It keeps growing', h: 'Your turn: how big is the inbox?',
      p: ['The order service receives **2 replies** for each of the **40,000 orders** a day. A row in the inbox takes about 100 bytes with its index. Kafka keeps messages for 7 days, so after 7 days an old one cannot come back. You delete everything older than **8 days**.'],
      task: { k: 'num', q: 'How many megabytes does the inbox take at most (1 MB = 1,000,000 bytes)?', calc: '40000*2*8*100/1e6', tol: 0.02, unit: 'MB',
        learn: [['h', 'sys', 'napkin-math'], ['h', 'kafka', 'retention'], ['b', 'scheduling']],
        ok: '80,000 rows a day, for eight days.',
        hint: 'Rows per day × days × bytes.',
        answer: '640,000 rows, **64 MB**: nothing to worry about. The interesting part is the 8. The inbox must remember longer than a message can possibly come back. Whoever deletes after one day and then lets a consumer start again from three days ago handles two days’ worth of orders twice. Delete the rows of the outbox that have been sent, too.' } },

    // ───────────── 4 · Saga
    { ph: '4 · Saga', n: 'Who leads?', tag: 'CONCEPT', h: 'Dancing or conducting',
      p: ['An order needs several steps in different services. In a **choreography**, everybody listens and reacts: stock hears “order placed” and reserves, payment hears “stock reserved” and charges. There is no centre, and no place that knows how far an order has come.',
          'In an **orchestration**, one service leads: it sends commands (“reserve”), receives answers (“reserved”) and decides on the next step. The state of each order is a column in one table. We take this one, because we want to answer the question “where is my order?” and because there are ways back.'],
      table: [['', 'Choreography', 'Orchestration'], ['the process is', 'spread over all services', 'in one class'], ['a new step', 'several services change', 'one service changes'], ['who waits for an answer', 'nobody feels responsible', 'the leader, with a deadline'], ['fits', '2–3 steps, simple reactions', 'more steps, compensations']],
      c: ['tip', 'We use both: the saga is led, and at the end `OrderFinished` is published for everybody who is interested, such as mail and statistics.'], learn: [['h', 'kafka', 'sagas'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'sagas-outbox']],
      show: ['cust', 'ord', 'kafka', 'stk', 'pay', 'prov', 'line', 'note'], f: [['ord', 'kafka', 'good', ''], ['kafka', 'stk', 'good', ''], ['kafka', 'pay', 'good', ''], ['pay', 'prov', 'good', '']], o: { line: { l: 'TOPICS', c: ['stock-commands', 'stock-replies', 'payment-commands', 'payment-replies', 'order-events', 'products'] }, note: { t: 'Commands say what should be done, events say what has happened' } }, m: ['3', '6', '2', 'saga'] },
    { ph: '4 · Saga', n: 'Which first?', h: 'Your turn: stock or money?',
      p: ['An order needs a reservation and a payment. Both can fail, and whatever has been done already must then be undone.'],
      task: { k: 'mcq', q: 'In which order do you do it?',
        opts: ['Reserve first, then charge: a reservation is easy to undo, a payment is not', 'Charge first, then reserve: money is more important', 'Both at once, that is faster', 'It does not matter, everything can be compensated'],
        ans: 0, why: { 1: 'Then you give money back to everybody who was too late. That takes days, costs fees and annoys people.', 2: 'Half a second faster, and for every product that is sold out you pay for a charge and a refund.', 3: 'Technically yes. But the customer sees a charge on their account, and a mail that has been sent cannot be called back at all.' },
        learn: [['b', 'saga-outbox-cqrs-java'], ['h', 'kafka', 'sagas'], ['h', 'sys', 'distributed-transactions']],
        hint: 'Which of the two steps would a customer notice if it were undone?',
        answer: 'First the steps that can be undone without anybody noticing, then the one that decides (the *pivot*, here the payment), and after that only steps that cannot fail for good and are repeated until they work. The same thinking applies to the mail: it goes out only when the result is final.' } },
    { ph: '4 · Saga', n: 'The conductor', h: 'Your turn: what comes next?',
      p: ['The heart of the saga is a function: *state + event → new state + commands*. It has no database and no clock, so every path can be tested in a millisecond. The class runs in your browser.',
          'The normal path: `RESERVING` → (`STOCK_RESERVED`: take the payment) → `PAYING` → (`PAYMENT_TAKEN`) → `CONFIRMED`. When an order ends, in whatever way, the last command is `ANNOUNCE`.'],
      task: { k: 'code', q: 'Write `next`. Sold out: `REJECTED`. Card declined, or a timeout: `CANCELLED`, and everything that **may have happened** is undone, the payment before the stock. Events that do not fit the state change nothing: the same step, no commands.',
        code: { pkg: 'shop.order', imports: 'import shop.order.OrderSaga.*;\nimport static shop.order.OrderSaga.Command.*;\nimport static shop.order.OrderSaga.Event.*;\nimport static shop.order.OrderSaga.Step.*;',
          starter: between(files['OrderSaga.java'], '    return switch (now) {', '  }\n  private static Next stay', `    if (event == Event.STOCK_RESERVED) return new Next(Step.PAYING, List.of(Command.TAKE_PAYMENT));      // TODO
    return stay(now);
`), tests: J`checkEq(new Next(PAYING, List.of(TAKE_PAYMENT)), OrderSaga.next(RESERVING, STOCK_RESERVED), "reserved: now the money");
checkEq(new Next(CONFIRMED, List.of(ANNOUNCE)), OrderSaga.next(PAYING, PAYMENT_TAKEN), "paid: done");
checkEq(new Next(REJECTED, List.of(ANNOUNCE)), OrderSaga.next(RESERVING, STOCK_REJECTED), "sold out: nothing to undo");
checkEq(new Next(CANCELLED, List.of(RELEASE_STOCK, ANNOUNCE)), OrderSaga.next(PAYING, PAYMENT_DECLINED), "declined: the goods go back");
checkEq(new Next(CANCELLED, List.of(RELEASE_STOCK, ANNOUNCE)), OrderSaga.next(RESERVING, TIMEOUT), "no answer from the stock: it may have reserved");
checkEq(new Next(CANCELLED, List.of(REFUND_PAYMENT, RELEASE_STOCK, ANNOUNCE)), OrderSaga.next(PAYING, TIMEOUT), "no answer about the payment: it may have been taken");
for (Step end : List.of(CONFIRMED, REJECTED, CANCELLED)) for (Event e : Event.values())
  checkEq(new Next(end, List.of()), OrderSaga.next(end, e), end + " is final, " + e + " changes nothing");
checkEq(new Next(PAYING, List.of()), OrderSaga.next(PAYING, STOCK_RESERVED), "the same answer again must not charge twice");
checkEq(new Next(PAYING, List.of()), OrderSaga.next(PAYING, STOCK_REJECTED), "too late for that");
for (Event e : List.of(PAYMENT_TAKEN, PAYMENT_DECLINED)) checkEq(new Next(RESERVING, List.of()), OrderSaga.next(RESERVING, e), "a payment nobody asked for");
for (Step s : Step.values()) for (Event e : Event.values()) {
  Next n = OrderSaga.next(s, e);
  boolean ends = n.step() != s && List.of(CONFIRMED, REJECTED, CANCELLED).contains(n.step());
  checkEq(ends, n.commands().contains(ANNOUNCE), "announced exactly when it ends: " + s + " + " + e);
}`, solution: files['OrderSaga.java'] },
        learn: [['b', 'dp-state'], ['b', 'saga-outbox-cqrs-java'], ['b', 'enum-state-machines']],
        hint: 'A `switch` over the state, and inside it a `switch` over the event. Without `default`, the compiler reminds you of every combination.',
        answer: 'The most important line is the timeout in `PAYING`. No answer does **not** mean that no money was taken. So a refund is ordered “just in case”, and the payment service finds out whether there is something to give back. The second trap is `STOCK_RESERVED` in the state `PAYING`: whoever does not check the state charges a second time for a repeated message.',
        sol: { o: { line: { l: 'STATES OF AN ORDER', c: ['RESERVING', 'PAYING', 'CONFIRMED', 'REJECTED', 'CANCELLED'] }, note: { t: 'state + event → state + commands' } }, m: ['3', '6', '3', 'saga'] } } },
    { ph: '4 · Saga', n: 'Four customers', tag: 'SOLUTION', h: 'Every path once, from start to finish',
      p: ['`Orders` puts the pieces together: lock the row of the order, ask `OrderSaga` what comes next, store the new step, put the commands into the outbox. All of it is one local transaction. The program sends four customers through it, and **each message is delivered twice**.',
          'Read the last customer closely. The provider took the money but never answered. After two minutes the order service gives up, and the refund arrives although nobody knew for certain that there was something to refund. In the end, the books are right: two lamps sold, two lamps paid.'],
      code: { name: 'SagaDemo.java', lib: LIB, given: ALL, src: J`package shop;

import java.time.Duration;
import java.util.*;

class SagaDemo {
  public static void main(String[] args) throws Exception {
    try (var shop = new TestShop()) {
      shop.broker.copies = 2;                                                // a tiresome broker: everything arrives twice
      shop.product("lamp", 149900, 3);
      for (String card : List.of("tok_ok", "tok_no", "tok_lost", "tok_dead")) {
        UUID order = shop.place(card, "lamp", 1, 149900);
        shop.settle();
        String soFar = shop.step(order);
        shop.clock.forward(Duration.ofMinutes(2));
        shop.orders().expire();
        shop.settle();
        System.out.println(card + ": " + soFar + (soFar.equals(shop.step(order)) ? "" : ", two minutes later " + shop.step(order)));
        System.out.println("   " + String.join(" → ", shop.broker.types(order)));
      }
      UUID late = shop.place("tok_ok", "lamp", 2, 299800);
      shop.settle();
      System.out.println("two more: " + shop.step(late));
      System.out.println("left in stock " + shop.reservations().available("lamp") + ", customers have paid ₹" + shop.provider.balance() / 100);
    }
  }
}`, out: "tok_ok: CONFIRMED\n   ReserveStock → StockReserved → TakePayment → PaymentTaken → OrderFinished\ntok_no: CANCELLED\n   ReserveStock → StockReserved → TakePayment → PaymentDeclined → ReleaseStock → OrderFinished\ntok_lost: CONFIRMED\n   ReserveStock → StockReserved → TakePayment → PaymentTaken → OrderFinished\ntok_dead: PAYING, two minutes later CANCELLED\n   ReserveStock → StockReserved → TakePayment → RefundPayment → ReleaseStock → OrderFinished\ntwo more: REJECTED\nleft in stock 1, customers have paid ₹2998" },
      c: ['key', 'After every interruption there is exactly one question: which rows are committed? Everything else follows from them.'], learn: [['b', 'saga-outbox-cqrs-java'], ['b', 'testing-hard-things']] },
    { ph: '4 · Saga', n: 'Reserve and release', h: 'Your turn: the stock service',
      p: ['The stock service has two commands. `ReserveStock` answers with `StockReserved` or `StockRejected`. `ReleaseStock` gives the goods back and does not answer. Commands may be repeated, also **with a new message id**, for example when somebody presses “send again” in an admin tool. And a release may arrive before its reservation.'],
      task: { k: 'code', q: 'Write `reserve` and `release` (both run in the transaction of the inbox). All lines or none; an order is reserved at most once; goods come back at most once; after a release, a late reservation has no effect and gets no answer.',
        code: { lib: LIB, pkg: 'shop.stock', imports: 'import shop.*;\nimport shop.messaging.*;\nimport java.util.concurrent.*;', given: without('Reservations.java'),
          starter: between(between(files['Reservations.java'], '    if (db.sql("insert into reservation(', '  }\n\n  /** May arrive', `    lines.forEach((sku, n) -> {                                             // TODO: what if one of them is missing? what if this comes twice?
      db.sql("update stock set available = available - ? where sku = ?").params(n, sku).update();
    });
    outbox.add("stock-replies", order.toString(), "StockReserved", new StockReply(order, null));
`), '    int mine = db.sql("update reservation', '  }\n\n  public int available', `    // TODO
`), tests: J`try (var s = new TestShop(); var pool = Executors.newFixedThreadPool(8)) {
  var stock = s.reservations();
  var db = s.db(s.stock);
  stock.deliver("lamp", 5);
  stock.deliver("pen", 1);
  interface Command { void send(String type, UUID order, String lines); }
  Command cmd = (type, order, lines) -> stock.handle(new Message(UUID.randomUUID(), "stock-commands", order.toString(), type, Trace.start().header(),
      "{\"order\":\"" + order + "\"" + (lines == null ? "" : ",\"lines\":" + lines) + "}"));
  java.util.function.Function<UUID, List<String>> answers = o -> db.sql("select type from outbox where message_key = ? order by seq").param(o.toString()).query(String.class).list();
  UUID a = UUID.randomUUID(), b = UUID.randomUUID(), c = UUID.randomUUID(), d = UUID.randomUUID();

  cmd.send("ReserveStock", a, "{\"lamp\":2,\"pen\":1}");
  checkEq(3, stock.available("lamp"), "two lamps taken");
  checkEq(0, stock.available("pen"), "one pen taken");
  checkEq(List.of("StockReserved"), answers.apply(a), "answered");
  cmd.send("ReserveStock", a, "{\"lamp\":2,\"pen\":1}");
  checkEq(3, stock.available("lamp"), "the same order again takes nothing");

  cmd.send("ReserveStock", b, "{\"lamp\":1,\"pen\":1}");
  checkEq(3, stock.available("lamp"), "all or nothing: no lamp without the pen");
  checkEq(List.of("StockRejected"), answers.apply(b), "a refusal is an answer");
  cmd.send("ReserveStock", d, "{\"unicorn\":1}");
  checkEq(List.of("StockRejected"), answers.apply(d), "an unknown product as well");
  cmd.send("ReleaseStock", b, null);
  checkEq(3, stock.available("lamp"), "nothing was reserved, so nothing comes back");

  cmd.send("ReleaseStock", a, null);
  checkEq(5, stock.available("lamp"), "lamps are back");
  checkEq(1, stock.available("pen"), "the pen as well");
  cmd.send("ReleaseStock", a, null);
  checkEq(5, stock.available("lamp"), "but only once");
  cmd.send("ReserveStock", a, "{\"lamp\":2,\"pen\":1}");
  checkEq(5, stock.available("lamp"), "released is final");

  cmd.send("ReleaseStock", c, null);
  cmd.send("ReserveStock", c, "{\"lamp\":1}");
  checkEq(5, stock.available("lamp"), "a reservation that arrives after its release takes nothing");
  checkEq(List.of(), answers.apply(c), "and gets no answer");

  var all = new ArrayList<Future<?>>();
  for (int i = 0; i < 40; i++) all.add(pool.submit(() -> cmd.send("ReserveStock", UUID.randomUUID(), i(5))));
  for (var f : all) f.get();
  checkEq(0, stock.available("lamp"), "40 buyers, 5 lamps, none left");
  checkEq(5L, db.sql("select count(*) from outbox where type = 'StockReserved'").query(Long.class).single() - 1, "exactly five were lucky");
}`.replace('i(5)', J`"{\"lamp\":1}"`), solution: files['Reservations.java'] },
        learn: [['b', 'saga-outbox-cqrs-java'], ['h', 'sql', 'locking-deadlocks'], ['h', 'kafka', 'sagas']],
        hint: '`insert into reservation(order_id, status) … on conflict do nothing` decides whether this order is new. `release` changes `RESERVED` to `RELEASED`; if that hits no row, insert a row `RELEASED` as a reminder.',
        answer: 'The row for an order that was never reserved looks odd at first; it is called a **tombstone** and says: “should this ever arrive, ignore it”. For “sold out” we do not throw an exception. An exception means “bring it again later”, and the message would come back until it ends up among the dead letters. A business *no* is a result, not an error.' } },
    { ph: '4 · Saga', n: 'Take the money', h: 'Your turn: the payment service',
      p: ['`TakePayment` calls the provider, which accepts the order id as its idempotency key: the same id is charged once at most. The inbox cannot help here, because the provider is outside of our transaction. If the call throws, the message comes again.',
          '`RefundPayment` may arrive although we have no row for the order. For example, the answer of the provider got lost each time, and the message was finally given up.'],
      task: { k: 'code', q: 'Write `take` and `refund`. No transaction is open during a call to the provider; one answer per order; after a refund, a late `TakePayment` must not charge anything. States: `TAKEN`, `DECLINED`, `REFUNDED`, `CANCELLED` (refunded without a row).',
        code: { lib: LIB, pkg: 'shop.payment', imports: 'import shop.*;\nimport shop.messaging.*;\nimport org.springframework.transaction.support.TransactionSynchronizationManager;', given: without('Payments.java'),
          starter: between(between(files['Payments.java'], '    if (status(order).isPresent()) return;', '  }\n\n  /** Without a row', `    tx.executeWithoutResult(s -> {                                           // TODO
      boolean taken = provider.charge(order, amount, cardToken) == PaymentProvider.Outcome.TAKEN;
      db.sql("insert into payment(order_id, amount, status) values (?, ?, ?)").params(order, amount, taken ? "TAKEN" : "DECLINED").update();
      outbox.add("payment-replies", order.toString(), taken ? "PaymentTaken" : "PaymentDeclined", new PaymentReply(order));
    });
`), '    String status = status(order).orElse', '  }\n\n  public Optional', `    if (status(order).isEmpty()) return;                                     // TODO
    provider.refund(order);
    db.sql("update payment set status = 'REFUNDED' where order_id = ?").param(order).update();
`), tests: J`try (var s = new TestShop()) {
  var payments = s.payments();
  var provider = s.provider;
  var open = new ArrayList<Boolean>();
  provider.during = () -> open.add(TransactionSynchronizationManager.isActualTransactionActive());
  interface Command { void send(String type, UUID order, String card); }
  Command cmd = (type, order, card) -> {
    var m = new Message(UUID.randomUUID(), "payment-commands", order.toString(), type, Trace.start().header(),
        "{\"order\":\"" + order + "\"" + (card == null ? "" : ",\"amount\":5000,\"cardToken\":\"" + card + "\"") + "}");
    for (int i = 0; i < 3; i++) try { payments.handle(m); return; } catch (RuntimeException e) { try { Thread.sleep(3); } catch (InterruptedException x) { } }
  };
  java.util.function.Function<UUID, List<String>> answers = o -> s.db(s.payment).sql("select type from outbox where message_key = ? order by seq").param(o.toString()).query(String.class).list();
  UUID ok = UUID.randomUUID(), no = UUID.randomUUID(), lost = UUID.randomUUID(), dead = UUID.randomUUID(), early = UUID.randomUUID();

  cmd.send("TakePayment", ok, "tok_ok");
  checkEq("TAKEN", payments.status(ok).orElse("none"), "taken");
  check(!open.contains(true), "no transaction is open while we call the provider");
  cmd.send("TakePayment", ok, "tok_ok");
  checkEq(List.of("PaymentTaken"), answers.apply(ok), "one answer, even if the command is repeated");

  cmd.send("TakePayment", no, "tok_no");
  checkEq(List.of("PaymentDeclined"), answers.apply(no), "declined is an answer");
  cmd.send("RefundPayment", no, null);
  checkEq("DECLINED", payments.status(no).orElse("none"), "nothing to give back");

  cmd.send("TakePayment", lost, "tok_lost");
  checkEq(List.of("PaymentTaken"), answers.apply(lost), "the first answer was lost, the second attempt gets it");
  checkEq(10000L, provider.balance(), "two orders, charged once each");

  cmd.send("RefundPayment", ok, null);
  cmd.send("RefundPayment", ok, null);
  checkEq("REFUNDED", payments.status(ok).orElse("none"), "refunded");
  checkEq(5000L, provider.balance(), "the money is back");

  cmd.send("TakePayment", dead, "tok_dead");
  checkEq(List.of(), answers.apply(dead), "we never heard anything");
  checkEq(10000L, provider.balance(), "but the money is gone");
  cmd.send("RefundPayment", dead, null);
  checkEq(5000L, provider.balance(), "so ask for it back, even without a row");
  checkEq("CANCELLED", payments.status(dead).orElse("none"), "and remember it");

  cmd.send("RefundPayment", early, null);
  cmd.send("TakePayment", early, "tok_ok");
  checkEq(5000L, provider.balance(), "a charge that arrives after its refund takes nothing");
  checkEq(List.of(), answers.apply(early), "and gets no answer");
}`, solution: files['Payments.java'] },
        learn: [['h', 'sys', 'design-payment'], ['h', 'rest', 'idempotency-keys'], ['b', 'transactional-deep']],
        hint: 'Look at the status first, call without a transaction, then store the row and the answer together in one. For `refund`: which states mean that there is certainly nothing to do?',
        answer: 'Compare this with P4. There the uncertain state `PENDING` was resolved by a job; here the **broker** repeats the message until we know. The safety net is the same: one id per intention, which the provider knows. And the refund without a row is the kind of case that no demo ever shows. It costs somebody real money when it is missing.' } },
    { ph: '4 · Saga', n: 'Too late', h: 'Your turn: the deadline',
      p: ['A job looks for orders whose `deadline` has passed and cancels them. Two instances run it at the same time. And while it is running, the answer that everybody was waiting for may arrive after all: the order moves on to `PAYING` and gets a **new** deadline.'],
      task: { k: 'code', q: 'Write `expire()`: each late order is cancelled by exactly one caller, in a transaction of its own, by way of `advance(id, Event.TIMEOUT)`. An order that has moved on meanwhile stays untouched. The result is the number **this** call has cancelled.',
        code: { lib: LIB, pkg: 'shop.order', imports: 'import shop.*;\nimport shop.messaging.*;\nimport java.util.concurrent.*;', given: without('Orders.java'),
          starter: between(files['Orders.java'], '    for (UUID id : late) if (Boolean.TRUE', '    return n;\n  }', `    for (UUID id : late) {                                                   // TODO
      db.sql("update orders set step = 'CANCELLED' where id = ?").param(id).update();
      n++;
    }
`), tests: J`try (var s = new TestShop(); var pool = Executors.newFixedThreadPool(8)) {
  var orders = s.orders();
  s.product("lamp", 1000, 500);
  UUID paid = s.place("tok_ok", "lamp", 1, 1000);
  s.settle();
  s.broker.stop("payment");
  UUID waiting = s.place("tok_ok", "lamp", 1, 1000);
  s.settle();
  checkEq("PAYING", s.step(waiting), "nobody answers");
  checkEq(0, orders.expire(), "not late yet");
  s.clock.forward(Duration.ofMinutes(2));
  checkEq(1, orders.expire(), "one is late");
  checkEq(0, orders.expire(), "once is enough");
  s.broker.start("payment");
  s.settle();
  checkEq("CONFIRMED", s.step(paid), "a finished order is untouched");
  checkEq("CANCELLED", s.step(waiting), "cancelled");
  checkEq(499, s.reservations().available("lamp"), "its lamp is back");
  checkEq(1000L, s.provider.balance(), "and its money");
  checkEq(1L, s.broker.types(waiting).stream().filter("OrderFinished"::equals).count(), "announced once");

  for (int round = 0; round < 6; round++) {
    var ids = new ArrayList<UUID>();
    for (int i = 0; i < 8; i++) ids.add(s.place("tok_ok", "lamp", 1, 1000));
    s.relay();
    s.broker.deliver();                                                      // the stock has answered, the orders do not know it yet
    var replies = new ArrayList<Message>();
    for (UUID id : ids) replies.add(new Message(UUID.randomUUID(), "stock-replies", id.toString(), "StockReserved", Trace.start().header(), "{\"order\":\"" + id + "\"}"));
    s.clock.forward(Duration.ofMinutes(2));
    var start = new CountDownLatch(1);
    var jobs = new ArrayList<Future<Integer>>();
    for (int i = 0; i < 3; i++) jobs.add(pool.submit(() -> { start.await(); return orders.expire(); }));
    var late = pool.submit(() -> { start.await(); for (Message m : replies) orders.handle(m); return 0; });
    start.countDown();
    late.get();
    int cancelled = 0;
    for (var j : jobs) cancelled += j.get();
    long gone = ids.stream().filter(id -> s.step(id).equals("CANCELLED")).count();
    checkEq(gone, (long) cancelled, "each one is counted by exactly one job");
    var commands = s.db(s.order).sql("select type from outbox where sent_at is null").query(String.class).list();
    check(!commands.contains("RefundPayment"), "an order that has just moved on has a new deadline and must not be cancelled");
    s.settle();
  }
  checkEq(List.of(), s.broker.dead, "no dead letters");
}`, solution: files['Orders.java'] },
        learn: [['b', 'scheduling'], ['h', 'sys', 'lost-updates-write-skew'], ['b', 'transactional-deep']],
        hint: 'The list was read without a lock and may be out of date. So lock the row in the transaction and check the **same** condition again, deadline included, before calling `advance`.',
        answer: 'Without a deadline, an order waits forever as soon as one message ends up among the dead letters. So every saga needs one. How long? Longer than a normal restart of the other service, otherwise each deployment cancels orders. And note: *late* is only a guess. The work may still be done afterwards, and that is why both compensations also handle commands that arrive too late.',
        sol: { m: ['3', '6', '6', 'saga'] } } },
    { ph: '4 · Saga', n: 'What does the page say?', h: 'Your turn: an answer without a result',
      p: ['After `POST /orders`, only a row in our database exists. Whether there is enough stock and whether the card works will be known in about half a second, or in two minutes if something is down.'],
      task: { k: 'mcq', q: 'What do we answer, and what does the page do?',
        opts: ['202 with the address of the order; the page shows “we are checking” and asks every second, or is told by server-sent events', '201 and “Thank you for your purchase!”', 'We keep the request open until the saga has finished', '200 with an empty body'],
        ans: 0, why: { 1: 'For one customer in twenty that is a lie, because the card is declined.', 2: 'Then the slowest service determines the response time again, and during a disturbance all threads are waiting.', 3: 'The customer knows nothing, and neither does the page.' },
        learn: [['h', 'rest', 'long-running'], ['b', 'websockets-stomp'], ['h', 'sys', 'realtime-push']],
        hint: 'Which status code says “received, not finished”?',
        answer: '**202 Accepted** with `Location: /orders/{id}`. In 99 percent of the cases the page shows the result after the first or second question, and hardly anybody notices that it was asynchronous. The wording belongs to the design: “We have received your order” is true at once, “We have reserved the lamp for you” only later. Talk to the people who write the texts.' } },
    { ph: '4 · Saga', n: 'In between', h: 'Your turn: the missing “I”',
      p: ['Transactions are atomic, consistent, **isolated** and durable. A saga is not isolated: other people see its intermediate states. A lamp is reserved for an order that is cancelled ten seconds later.'],
      task: { k: 'text', q: 'Name two situations in our shop in which somebody sees such an intermediate state, and say for each whether it does harm and what you would do.',
        learn: [['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'weak-isolation'], ['h', 'sys', 'consistency-models']],
        hint: 'Think of the second buyer of the last lamp, of the support team looking at the order, and of a customer who wants to cancel in the middle of it.',
        answer: '**Sold out, but not really:** the last lamp is reserved for somebody whose card is about to be declined. The second buyer reads “sold out”, and a moment later it would be available. That is acceptable; you could write “currently reserved”.\n\n**Cancelling in the middle:** the customer cancels while the payment is under way. The step serves as a *semantic lock*: in `PAYING` a cancellation is not carried out, but noted, and applied as soon as the result is known.\n\n**Statistics:** a report that counts orders in `RESERVING` as sales is too high. It should count `OrderFinished` with the result `CONFIRMED`. The general approach: give intermediate states a name, show them, and decide for each reader what they mean.' } },

    // ───────────── 5 · Kafka
    { ph: '5 · Kafka', n: 'The key', h: 'Your turn: what goes where?',
      p: ['A topic consists of partitions. Kafka keeps the order only **within** one partition, and in each group exactly one consumer reads a partition. Messages with the same key go to the same partition.'],
      task: { k: 'mcq', q: 'Which key do the messages on `stock-commands` get?',
        opts: ['The order id: everything about one order stays in sequence, and the orders are spread evenly', 'No key, that spreads best', 'The sku, because the stock is counted per product', 'The date, so that old messages are easy to find'],
        ans: 0, why: { 1: 'Then `ReleaseStock` may overtake `ReserveStock`.', 2: 'An order has several skus, and on a sale day everybody buys the same lamp: one partition is overloaded and the others are idle.', 3: 'All messages of a day in one partition: only one consumer has work.' },
        learn: [['h', 'kafka', 'partitioners'], ['b', 'spring-kafka'], ['h', 'sys', 'rebalancing-hotspots']],
        hint: 'Between which messages does the order matter?',
        answer: 'The key is the thing whose history has to be told in sequence, usually the id of the aggregate. For `products` it is therefore the sku. Two orders for the same lamp may be handled at the same time by two consumers, and the row lock in the stock table sorts that out. Remember that the number of partitions decides where a key goes: if you increase it later, keys move, and the order is broken for a moment.',
        sol: { o: { line: { l: 'KEY = ORDER ID', c: ['p0: A reserve · A release', 'p1: B reserve', 'p2: C reserve · D reserve'] }, note: { t: 'Order within a partition, parallel work between them' } }, m: ['3', '6', '6', 'kafka'] } } },
    { ph: '5 · Kafka', n: 'How many partitions?', h: 'Your turn: plan for the sale',
      p: ['During the sale, **300 commands per second** arrive at the payment service. The provider needs **80 ms** for a charge, and a consumer handles one message after the other. Since a day like this must not be the limit, you plan for twice as much.'],
      task: { k: 'num', q: 'How many partitions does `payment-commands` need at least?', calc: '300*0.08*2', tol: 0.03, unit: 'partitions',
        learn: [['h', 'kafka', 'sizing'], ['h', 'kafka', 'consumer-groups'], ['b', 'spring-kafka']],
        ok: 'One consumer manages 12.5 a second.',
        hint: 'How many messages a second does one consumer manage? The largest useful number of consumers equals the number of partitions.',
        answer: '300 × 0.08 = 24 calls are under way at any moment, twice that is **48**. More consumers than partitions do nothing at all. For slow calls to others, the group is therefore a poor tool. Kafka 4 offers *share groups*, in which several consumers work on one partition, without a guaranteed order. For our stock service, which needs 3 ms per message, one partition would be enough.' } },
    { ph: '5 · Kafka', n: 'One class knows it', tag: 'SOLUTION', h: 'From the fake broker to the real one',
      p: ['So far, the services know only two interfaces: `Publisher` and `Handler`. This class connects them to Kafka. `acks=all` waits until all in-sync replicas have the message, and `get(10, SECONDS)` turns an error into an exception, so that the relay does not mark the row. The id, the type and the trace travel as headers.',
          'The group id is the name of the service. All instances of `stock` share the partitions; `mail` with its own group gets its own copy of everything, and nobody has to be told about it. The error handler waits a little longer after each failure and, after a minute, moves the message to `…-dlt`.'],
      code: { file: 'KafkaWiring.java' }, c: ['tip', 'With Boot’s Kafka starter, `spring.kafka.*` and `@KafkaListener` replace most of these lines. The decisions stay the same.'], learn: [['b', 'spring-kafka'], ['h', 'kafka', 'acks-min-isr'], ['h', 'kafka', 'idempotent-producer']],
      show: ['ord', 'dbo', 'mail', 'kafka', 'stk', 'dbs', 'pay', 'prov', 'line', 'note'], f: [['ord', 'dbo', 'good', ''], ['ord', 'kafka', 'good', ''], ['kafka', 'stk', 'good', ''], ['kafka', 'pay', 'good', ''], ['kafka', 'mail', 'acc2', ''], ['pay', 'prov', 'good', '']], o: { note: { t: 'A new listener is a new group. Nobody else has to change.' } } },
    { ph: '5 · Kafka', n: 'For real', tag: 'SOLUTION', h: 'Four applications, one Kafka, one lamp',
      p: ['Now without a net: a real Kafka broker in this process, three services with their relays, listeners and jobs, and in front of them the gateway, which you will see in the next phase. Two customers order the last lamp over HTTP, one after the other.',
          'The first answer is always `RESERVING`. The program then asks until the result is final, as the web page would. The last line asks for a cart: that is still the job of the monolith, which is not running here, and the gateway says so politely.'],
      code: { name: 'RealShop.java', lib: KAFKA_LIB, vm: VM, given: ALL, src: J`package shop;

import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.support.GenericApplicationContext;
import org.springframework.kafka.test.EmbeddedKafkaKraftBroker;
import shop.gateway.GatewayApplication;
import shop.messaging.*;
import shop.order.OrderApplication;
import shop.payment.*;
import shop.stock.*;
import tools.jackson.databind.json.JsonMapper;

class RealShop {
  static String kafka, api;
  static final HttpClient http = HttpClient.newHttpClient();

  static ConfigurableApplicationContext start(String name, Class<?> app, String... more) {
    var args = new ArrayList<>(List.of("--spring.application.name=" + name, "--server.port=0", "--server.address=127.0.0.1", "--shop.kafka=" + kafka));
    args.addAll(List.of(more));
    return new SpringApplicationBuilder(app).profiles("kafka")
        .initializers(c -> { if (name.equals("payment")) ((GenericApplicationContext) c).registerBean(PaymentProvider.class, FakeProvider::new); })
        .run(args.toArray(String[]::new));
  }
  static String database(String name, String tables) { return "--spring.datasource.url=" + TestShop.database(name, tables) + ";USER=sa"; }
  static String url(ConfigurableApplicationContext c) { return "http://127.0.0.1:" + ((WebServerApplicationContext) c).getWebServer().getPort(); }

  static HttpResponse<String> get(String path) throws Exception { return http.send(HttpRequest.newBuilder(URI.create(api + path)).build(), HttpResponse.BodyHandlers.ofString()); }
  static HttpResponse<String> order(String key) throws Exception {
    return http.send(HttpRequest.newBuilder(URI.create(api + "/api/orders")).header("Content-Type", "application/json").header("Idempotency-Key", key)
        .POST(HttpRequest.BodyPublishers.ofString("{\"email\":\"asha@corp.in\",\"cardToken\":\"tok_ok\",\"lines\":{\"lamp\":1},\"expectedTotal\":149900}")).build(), HttpResponse.BodyHandlers.ofString());
  }
  static String step(HttpResponse<String> r) { return JsonMapper.shared().readTree(r.body()).path("step").asString(); }

  static void demo() throws Exception {
    var stock = CompletableFuture.supplyAsync(() -> start("stock", StockApplication.class, database("stock", TestShop.STOCK)));
    var payment = CompletableFuture.supplyAsync(() -> start("payment", PaymentApplication.class, database("payment", TestShop.PAYMENT)));
    var order = start("order", OrderApplication.class, database("order", TestShop.ORDER));
    stock.join().getBean(Reservations.class).deliver("lamp", 1);
    payment.join();
    api = url(start("gateway", GatewayApplication.class, "--shop.orders.url=" + url(order), "--shop.monolith.url=http://127.0.0.1:1",
        "--spring.autoconfigure.exclude=org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration"));

    // the catalogue tells everybody about the lamp
    order.getBean(Publisher.class).send(new Message(UUID.randomUUID(), "products", "lamp", "ProductChanged", Trace.start().header(), "{\"sku\":\"lamp\",\"name\":\"Lamp\",\"price\":149900,\"version\":1}"));
    while (order("too-early").statusCode() == 409) Thread.sleep(100);        // until the price has arrived; the first success is customer 1
    for (String customer : List.of("too-early", "second")) {
      var r = order(customer);
      String where = r.headers().firstValue("Location").orElseThrow();
      System.out.print("ordered: " + r.statusCode() + ", ");
      String step = step(get(where));
      for (int i = 0; i < 200 && !Set.of("CONFIRMED", "REJECTED", "CANCELLED").contains(step); i++) { Thread.sleep(100); step = step(get(where)); }
      System.out.println("finally " + step);
    }
    System.out.println("lamps left: " + stock.join().getBean(Reservations.class).available("lamp"));
    var cart = get("/api/carts/7");
    System.out.println("cart: " + cart.statusCode() + " " + cart.body() + ", Retry-After " + cart.headers().firstValue("Retry-After").orElse("-"));
  }

  public static void main(String[] args) throws Exception {
    PrintStream out = System.out;
    System.setOut(new PrintStream(OutputStream.nullOutputStream()));         // the broker is talkative while it starts
    var broker = new EmbeddedKafkaKraftBroker(1, 3, "products", "stock-commands", "stock-replies", "payment-commands", "payment-replies", "order-events");
    broker.brokerProperty("group.initial.rebalance.delay.ms", "0");
    broker.afterPropertiesSet();
    System.setOut(out);
    kafka = broker.getBrokersAsString();
    try { demo(); System.exit(0); } catch (Throwable e) { e.printStackTrace(); System.exit(1); }
  }
}`, out: "ordered: 202, finally CONFIRMED\nordered: 202, finally REJECTED\nlamps left: 0\ncart: 503 please try again in a moment, Retry-After 5" },
      c: ['key', 'The logic was tested with a fake broker in seconds. The real one is needed to test the wiring, and for that, a few cases are enough.'], learn: [['b', 'spring-kafka'], ['b', 'testcontainers']] },
    { ph: '5 · Kafka', n: 'A poisoned message', h: 'Your turn: it fails every time',
      p: ['A message on `payment-commands` contains an amount of `"149.90"` instead of a whole number. Reading the JSON throws an exception. Behind it in the same partition, 4,000 good messages are waiting.'],
      task: { k: 'mcq', q: 'What should happen?',
        opts: ['No repetitions for errors that cannot heal: straight to the dead-letter topic, carry on with the next one, and raise an alarm', 'Repeat until it works', 'Catch the exception, write a log line and carry on', 'Stop the service until somebody has looked at it'],
        ans: 0, why: { 1: 'It will never work, and the 4,000 behind it wait forever.', 2: 'Then the payment is gone, and the only trace of it is a line that nobody reads.', 3: 'One wrong message stops the sales of the whole shop.' },
        learn: [['h', 'kafka', 'retries-dlq'], ['b', 'spring-kafka'], ['b', 'messaging-fundamentals']],
        hint: 'Divide the errors into two groups: those that go away by waiting, and those that do not.',
        answer: 'With Spring Kafka: `handler.addNotRetryableExceptions(…)` for errors in the content; everything else is repeated with growing pauses. The dead-letter topic is not a bin but an **inbox for people**: it needs an owner, an alarm from the first message on, and a tool that sends a message again after the bug has been fixed. That this is safe is thanks to your inbox.' } },
    { ph: '5 · Kafka', n: 'A dead refund', h: 'Your turn: Monday morning',
      p: ['You come into the office. On `payment-commands-dlt` there are three messages from Saturday night: two `TakePayment` and one `RefundPayment`. The provider was down for 40 minutes on Saturday.'],
      task: { k: 'text', q: 'What has happened to the three orders since then, and what do you do with each kind of message?',
        learn: [['h', 'kafka', 'retries-dlq'], ['b', 'production-readiness'], ['h', 'sys', 'design-payment']],
        hint: 'The saga has a deadline of two minutes. What did it do when no answer came? And who is still waiting for something today?',
        answer: '**`TakePayment`:** the saga gave up after two minutes, so the orders are cancelled and a refund was ordered for each. Sending these messages again would do nothing: the payment service has a tombstone `CANCELLED`. Check that, then close them.\n\n**`RefundPayment`:** this is the serious one. The order is cancelled, but the customer may have paid. Nobody else will notice it, since the saga considers itself finished. Send the message again; the refund can be repeated without harm.\n\nThe lesson for the design: commands *after* the decision must not be given up after a minute. Give refunds a topic of their own with much longer patience, and compare your payments with the list of the provider every night. This *reconciliation* finds whatever everybody has overlooked.' } },
    { ph: '5 · Kafka', n: 'Rename a field', h: 'Your turn: a small change',
      p: ['`TakePayment` has a field `amount` in paise. For the launch in Europe, it is to become `amountMinor` with a new field `currency`. Order and payment are released by two different teams, and Kafka still holds messages from last week.'],
      task: { k: 'order', q: 'Put the steps in an order in which nothing breaks at any moment.',
        items: ['Payment reads both: `amountMinor` with `currency` if present, otherwise `amount` in rupees; release it', 'Order sends all three fields; release it', 'Wait until no messages without the new fields are left in Kafka', 'Payment reads only the new fields; release it', 'Order stops sending `amount`; release it'],
        learn: [['b', 'service-contracts'], ['h', 'kafka', 'compatibility'], ['h', 'sys', 'schema-evolution']],
        hint: 'The receiver must understand something before the sender sends it, and nobody may still read something when the sender drops it.',
        answer: '*Expand and contract*, the same pattern as for a database column. Adding an optional field is always possible; removing, renaming and changing the meaning never is, in one step. The most dangerous change is the one that no parser notices: the same field suddenly means euros instead of rupees. A schema registry refuses incompatible schemas before they are used, and contract tests check it in the build.' } },

    // ───────────── 6 · Failures
    { ph: '6 · Failures', n: 'The front door', tag: 'CONCEPT', h: 'One address for the outside world',
      p: ['The browser should not know that there are services, let alone which. The gateway takes `/api/orders/**` to the order service and everything else to the monolith. If the catalogue moves out next year, one more route is added above the last one, and no client notices.',
          'Four lines are easy to overlook. `removeRequestHeader("X-User-Id")` deletes what a client claims to be. `traceparent` is set anew, so that every journey begins here. `onError` turns a dead service into a proper 503. And `after` corrects the address in `Location`, because the services do not know the prefix `/api`.'],
      code: { file: 'GatewayApplication.java' }, c: ['warn', 'The order of the routes counts: the first one that fits wins. The general one belongs at the end.'], learn: [['b', 'api-gateway'], ['h', 'rest', 'api-gateway'], ['b', 'monolith-to-microservices']],
      show: ['cust', 'gw', 'old', 'ord', 'dbo', 'kafka', 'stk', 'pay', 'prov', 'line', 'note'], f: [['cust', 'gw', 'good', ''], ['gw', 'ord', 'good', ''], ['gw', 'old', 'good', ''], ['ord', 'dbo', 'good', ''], ['ord', 'kafka', 'good', ''], ['kafka', 'stk', 'good', ''], ['kafka', 'pay', 'good', ''], ['pay', 'prov', 'good', '']], o: { line: { l: 'ROUTES', c: ['/api/orders/** → order', '/api/** → monolith'] }, note: { t: 'Stock and payment have no route: nobody outside can reach them' } }, m: ['3 + gateway', '6', '6', 'failures'] },
    { ph: '6 · Failures', n: 'What belongs there', h: 'Your turn: the gateway grows',
      p: ['The gateway is so convenient that every team wants to put something into it. In half a year it would be the new monolith.'],
      task: { k: 'multi', q: 'What belongs in the gateway? (select all that apply)',
        opts: ['Checking the signature of the access token', 'A limit of requests per customer', 'The rule that orders above ₹50,000 need an approval', 'TLS and headers for security', 'Calculating the discount, so that all services get the same one'],
        ans: [0, 1, 3], learn: [['b', 'api-gateway'], ['h', 'sys', 'rate-limiting'], ['h', 'rest', 'cdn-gateway-cache']],
        hint: 'Which of these would you have to change when the business changes?',
        answer: 'Technical matters that apply to **every** request belong there. Business rules belong to the service that owns the data. And even though the gateway has checked the token, each service checks it again and decides for itself *who may do what*. Otherwise, whoever gets past the gateway, by mistake or on purpose, may do anything.' } },
    { ph: '6 · Failures', n: 'Try again', h: 'Your turn: patience with a limit',
      p: ['The connection to the provider breaks. Trying again after 100 ms often works. But if 500 clients all try again after exactly 100, 200 and 400 ms, they hit a service that is just recovering in waves, at the same moment each time. So the pause is chosen **at random** between 0 and the ceiling (*full jitter*). The class runs in your browser.'],
      task: { k: 'code', q: 'Write `pause`. The ceiling doubles from `first` and never exceeds `max`; the pause is `random.nextLong(ceiling + 1)` milliseconds. If the server has sent `Retry-After`, wait at least that long. Empty after `attempts` attempts, or if the pause would use up the `budget`.',
        code: { pkg: 'shop.payment', imports: 'import java.util.random.RandomGenerator;', starter: between(files['Backoff.java'], '    if (failed >= attempts)', '  }\n}', `    return Optional.of(first);                                             // TODO
`), tests: J`RandomGenerator most = new RandomGenerator() {
  @Override public long nextLong() { return 0; }
  @Override public long nextLong(long bound) { return bound - 1; }
}, least = () -> 0;
var b = new Backoff(Duration.ofMillis(100), Duration.ofSeconds(1), 6, Duration.ofSeconds(10));
var longest = new ArrayList<Long>();
for (int failed = 1; failed <= 5; failed++) longest.add(b.pause(failed, Duration.ZERO, null, most).orElseThrow().toMillis());
checkEq(List.of(100L, 200L, 400L, 800L, 1000L), longest, "the ceilings");
check(b.pause(6, Duration.ZERO, null, most).isEmpty(), "six attempts, then it is over");
checkEq(Duration.ZERO, b.pause(3, Duration.ZERO, null, least).orElseThrow(), "with luck, no pause at all");
checkEq(Duration.ofSeconds(3), b.pause(1, Duration.ZERO, Duration.ofSeconds(3), most).orElseThrow(), "the server wants 3 seconds");
checkEq(Duration.ofMillis(100), b.pause(1, Duration.ZERO, Duration.ofMillis(20), most).orElseThrow(), "longer than the server wants is fine");
check(b.pause(1, Duration.ZERO, Duration.ofSeconds(60), most).isEmpty(), "nobody waits a minute: give up at once");
check(b.pause(2, Duration.ofMillis(9_800), null, most).isEmpty(), "9.8 s gone, 0.2 s pause: nothing left for the attempt");
check(b.pause(2, Duration.ofMillis(9_799), null, most).isPresent(), "just in time");
var patient = new Backoff(Duration.ofMillis(100), Duration.ofSeconds(30), 200, Duration.ofDays(1));
checkEq(Duration.ofSeconds(30), patient.pause(150, Duration.ZERO, null, most).orElseThrow(), "no overflow after 150 attempts");
var random = new Random(7);
var seen = new TreeSet<Long>();
for (int i = 0; i < 500; i++) seen.add(b.pause(3, Duration.ZERO, null, random).orElseThrow().toMillis());
check(seen.first() < 40 && seen.last() > 360 && seen.last() <= 400 && seen.size() > 200, "spread over the whole range");`, solution: files['Backoff.java'] },
        learn: [['b', 'resilience4j'], ['h', 'sys', 'timeouts-retries'], ['h', 'rest', 'timeouts-retries']],
        hint: 'Double in a loop that stops at `max`; `first << 150` would overflow. Then `Math.max` with `retryAfter`, and at the end the comparison with the budget.',
        answer: 'The budget is the part that most implementations forget. A customer looks at the page for perhaps ten seconds; everything after that is work for nobody. And only repeat what may be repeated: timeouts, 503 and 429, with an idempotency key. A 400 will still be a 400 the next time.' } },
    { ph: '6 · Failures', n: 'Everybody helps', h: 'Your turn: a storm of repetitions',
      p: ['The gateway tries **3 times**. The order service behind it calls another service and also tries 3 times. That one calls the provider, again 3 times. The provider is overloaded and answers every request with an error.'],
      task: { k: 'num', q: 'How many calls reach the provider for a single click?', ans: 27, tol: 0, unit: 'calls',
        learn: [['h', 'sys', 'timeouts-retries'], ['b', 'resilience4j'], ['h', 'sys', 'backpressure']],
        ok: '3 × 3 × 3.',
        hint: 'Each attempt at the top causes all attempts below it.',
        answer: '**27.** At the moment when the provider can bear the least, it gets 27 times the load. So the rule is: repeat in **one** place, as close as possible to the error, and let everybody above pass the error on. A second protection is a *retry budget*: repetitions may make up at most 10 percent of all calls. The third is the circuit breaker.' } },
    { ph: '6 · Failures', n: 'The breaker', h: 'Your turn: stop calling',
      p: ['If the provider is down, every payment waits for three seconds and fails. A **circuit breaker** counts: if at least half of the last calls went wrong, it opens and refuses further calls at once, without a network. After a pause it lets two through as a test.'],
      task: { k: 'code', q: 'Write the constructor and the three methods with Resilience4j: a window of 10 calls, a decision after at least 5, a threshold of 50 percent, the given `wait` when open, then 2 test calls. An `IllegalArgumentException` (our own mistake) does not count, and neither does a declined card.',
        code: { lib: LIB, pkg: 'shop.payment', imports: 'import shop.*;\nimport io.github.resilience4j.circuitbreaker.CallNotPermittedException;', given: without('GuardedProvider.java'), starter: J`package shop.payment;

import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerConfig;
import java.time.Duration;
import java.util.UUID;

/** Stops calling a provider that is obviously down. A declined card is an answer and says nothing about its health. */
class GuardedProvider {
  private final PaymentProvider provider;

  GuardedProvider(PaymentProvider provider, Duration wait) { this.provider = provider; }       // TODO

  PaymentProvider.Outcome charge(UUID order, long amount, String cardToken) { return provider.charge(order, amount, cardToken); }
  void refund(UUID order) { provider.refund(order); }
  boolean available() { return true; }
}`, tests: J`class Counting extends FakeProvider {
  int calls;
  @Override public Outcome charge(UUID order, long amount, String card) {
    calls++;
    if (card.equals("bad")) throw new IllegalArgumentException("400");
    return super.charge(order, amount, card);
  }
}
var provider = new Counting();
var guard = new GuardedProvider(provider, Duration.ofMillis(400));
java.util.function.Function<String, String> pay = card -> {
  try { return guard.charge(UUID.randomUUID(), 100, card).name(); }
  catch (CallNotPermittedException e) { return "refused"; }
  catch (IllegalArgumentException e) { return "our mistake"; }
  catch (RuntimeException e) { return "failed"; }
};
for (int i = 0; i < 20; i++) checkEq("DECLINED", pay.apply("tok_no"), "declined is an answer");
for (int i = 0; i < 20; i++) checkEq("our mistake", pay.apply("bad"), "passed on");
check(guard.available(), "neither of them says anything about the provider");

var fresh = new Counting();
var g2 = new GuardedProvider(fresh, Duration.ofMillis(400));
fresh.down = true;
var results = new ArrayList<String>();
for (int i = 0; i < 9; i++) try { g2.charge(UUID.randomUUID(), 100, "tok_ok"); results.add("ok"); } catch (CallNotPermittedException e) { results.add("refused"); } catch (IllegalStateException e) { results.add("failed"); }
checkEq(List.of("failed", "failed", "failed", "failed", "failed", "refused", "refused", "refused", "refused"), results, "after five failures it opens");
checkEq(5, fresh.calls, "the provider is left in peace");
check(!g2.available(), "open");
try { g2.refund(UUID.randomUUID()); check(false, "refunds are guarded as well"); } catch (CallNotPermittedException e) { check(true, "refused"); }
Thread.sleep(600);
fresh.down = false;
checkEq(PaymentProvider.Outcome.TAKEN, g2.charge(UUID.randomUUID(), 100, "tok_ok"), "the first test call");
checkEq(PaymentProvider.Outcome.TAKEN, g2.charge(UUID.randomUUID(), 100, "tok_ok"), "the second");
check(g2.available(), "closed again");
fresh.down = true;
for (int i = 0; i < 4; i++) try { g2.charge(UUID.randomUUID(), 100, "tok_ok"); } catch (IllegalStateException e) { }
check(g2.available(), "four are not enough to judge");`, solution: files['GuardedProvider.java'] },
        learn: [['b', 'resilience4j'], ['h', 'sys', 'circuit-breakers'], ['b', 'retry-resilience-spring']],
        hint: '`CircuitBreaker.of(name, CircuitBreakerConfig.custom()….build())`, then `breaker.executeSupplier(…)` and `executeRunnable(…)`. `ignoreExceptions` for our own mistakes.',
        answer: 'The breaker protects **both** sides: the provider gets time to recover, and our threads do not wait for something hopeless. The usual mistake is to count business results as errors. Then a fraudster with 20 stolen cards switches off the payments for everybody. Slow calls count too in our solution: a service that answers after 20 seconds is as good as down.' } },
    { ph: '6 · Failures', n: 'Over the wire', tag: 'SOLUTION', h: 'A provider that has a bad day',
      p: ['`HttpPaymentProvider` is the real implementation: one second to connect, two seconds for the answer, up to four attempts with your `Backoff`. **Without a time limit**, a call may wait for minutes; many clients have none by default, and that is the most frequent cause of a standstill.',
          'The small server in the example first answers 503 twice. Then it takes the money but needs three seconds for the answer, which is too long for us. The second attempt has the same key, so it gets the stored result. At the end, it rejects a request for good.'],
      code: { name: 'ProviderDemo.java', lib: LIB, given: ALL, src: J`package shop.payment;

import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.util.*;
import java.util.concurrent.*;

class ProviderDemo {
  static final Map<String, Integer> charged = new ConcurrentHashMap<>();
  static final List<String> log = new CopyOnWriteArrayList<>();
  static int bad = 2;

  public static void main(String[] args) throws Exception {
    var server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
    server.setExecutor(Executors.newCachedThreadPool());
    server.createContext("/charges", x -> {
      String body = new String(x.getRequestBody().readAllBytes()), key = x.getRequestHeaders().getFirst("Idempotency-Key");
      int status = 200;
      if (body.contains("tok_broken")) status = 400;
      else if (bad-- > 0) status = 503;
      else if (charged.merge(key, 1, (a, b) -> a) == 1 && body.contains("tok_slow") && !log.contains("took the money, slow answer")) {
        log.add("took the money, slow answer");
        try { Thread.sleep(3000); } catch (InterruptedException e) { return; }
        x.close();
        return;
      }
      log.add(String.valueOf(status));
      byte[] answer = "{\"outcome\":\"TAKEN\"}".getBytes();
      x.getResponseHeaders().add("Content-Type", "application/json");
      x.sendResponseHeaders(status, answer.length);
      x.getResponseBody().write(answer);
      x.close();
    });
    server.start();
    var provider = new HttpPaymentProvider("http://127.0.0.1:" + server.getAddress().getPort());
    for (String card : List.of("tok_ok", "tok_slow", "tok_broken")) {
      log.clear();
      String result;
      try { result = provider.charge(UUID.randomUUID(), 149900, card).name(); } catch (IllegalArgumentException e) { result = e.getMessage(); }
      System.out.println(card + ": " + result + "   server: " + log);
    }
    System.out.println("charges: " + charged.size());
    System.exit(0);
  }
}`, out: "tok_ok: TAKEN   server: [503, 503, 200]\ntok_slow: TAKEN   server: [took the money, slow answer, 200]\ntok_broken: refused by the provider: 400 BAD_REQUEST   server: [400]\ncharges: 2" },
      learn: [['b', 'client-load-balancing'], ['h', 'rest', 'timeouts-retries'], ['b', 'http-client']] },
    { ph: '6 · Failures', n: 'Twenty minutes', h: 'Your turn: the provider stays down',
      p: ['The provider has announced a disturbance of 20 minutes. The circuit breaker is open. In the topic there are more and more `TakePayment` commands, and each one that we fetch fails at once.'],
      task: { k: 'mcq', q: 'What should the payment service do?',
        opts: ['Stop fetching (pause the listener) until the breaker lets calls through again; the messages wait safely in Kafka', 'Fetch them, fail, and move everything to the dead-letter topic', 'Answer every order with `PaymentDeclined`', 'Collect the messages in a list in memory'],
        ans: 0, why: { 1: 'After 20 minutes there are 20,000 messages there that were perfectly fine.', 2: 'That is not true: the card was fine. And the customers will not come back.', 3: 'A restart, and they are gone. We have a broker for that.' },
        learn: [['b', 'spring-kafka'], ['h', 'sys', 'backpressure'], ['h', 'sys', 'graceful-degradation']],
        hint: 'Which part of our system was built for keeping messages?',
        answer: 'React to the event of the breaker: `OPEN` → `container.pause()`, `HALF_OPEN` → `container.resume()`. A paused container keeps its partitions. So that this helps, the **deadline of the saga** must fit: with two minutes, all orders are cancelled meanwhile. Many shops therefore decide in such a case to extend the deadline and tell the customer: “Your order is confirmed as soon as the payment has gone through.” That is a business decision, and somebody should make it *before* the disturbance.' } },
    { ph: '6 · Failures', n: 'A service is gone', tag: 'SOLUTION', h: 'The shop keeps selling',
      p: ['Remember the chain with 216 minutes of standstill a month? Here the stock service is switched off, and three customers order nevertheless. Then the connection to the broker breaks as well, and a fourth orders. Nobody gets an error.',
          'When everything is back, the work continues where it had stopped, in the right order and without anybody having to start something by hand. The outbox kept what could not be sent, and Kafka kept what could not be received.'],
      code: { name: 'OutageDemo.java', lib: LIB, given: ALL, src: J`package shop;

import java.util.*;
import java.util.stream.Collectors;

class OutageDemo {
  public static void main(String[] args) throws Exception {
    try (var shop = new TestShop()) {
      shop.product("lamp", 149900, 3);
      shop.broker.stop("stock");
      var orders = new ArrayList<UUID>();
      for (int i = 0; i < 3; i++) orders.add(shop.place("tok_ok", "lamp", 1, 149900));
      shop.settle();
      show("stock is down", shop, orders);

      shop.broker.refuse = m -> true;
      orders.add(shop.place("tok_ok", "lamp", 1, 149900));
      shop.settle();
      show("broker too", shop, orders);

      shop.broker.refuse = m -> false;
      shop.broker.start("stock");
      shop.settle();
      show("all back", shop, orders);
      System.out.println("lamps left " + shop.reservations().available("lamp") + ", dead letters " + shop.broker.dead.size());
    }
  }
  static void show(String when, TestShop shop, List<UUID> orders) {
    long waiting = shop.db(shop.order).sql("select count(*) from outbox where sent_at is null").query(Long.class).single();
    System.out.println(when + ": " + orders.stream().map(shop::step).collect(Collectors.joining(", ")) + "   (outbox " + waiting + ")");
  }
}`, out: "stock is down: RESERVING, RESERVING, RESERVING   (outbox 0)\nbroker too: RESERVING, RESERVING, RESERVING, RESERVING   (outbox 1)\nall back: CONFIRMED, CONFIRMED, CONFIRMED, REJECTED   (outbox 0)\nlamps left 0, dead letters 0" },
      c: ['key', 'Loose coupling in time: the other side does not have to be there now, only at some point.'], learn: [['h', 'sys', 'graceful-degradation'], ['h', 'kafka', 'event-driven']], m: ['3 + gateway', '6', '9', 'failures'] },

    // ───────────── 7 · See it
    { ph: '7 · See it', n: 'One journey', h: 'Your turn: a number for the whole trip',
      p: ['A customer calls: “My order is stuck.” In four services there are log files with thousands of lines per second. What is needed is one number that every service writes into its lines: the **trace id**. The standard for it is the header `traceparent`: `00-<trace id: 32 hex>-<span id: 16 hex>-<flags>`. The last bit of the flags says whether this trace is recorded. The class runs in your browser.'],
      task: { k: 'code', q: 'Write `parse`, `child` and `run`. `parse` accepts only valid headers (small hex letters, neither id all zeros). `child` keeps the trace id and the sampling and gets a new span id. `run` makes a trace the current one and puts the previous one back afterwards, also after an exception.',
        code: { pkg: 'shop.messaging', starter: swap(between(between(files['Trace.java'], '    if (header == null', '  }\n\n  public static Trace start', `    String[] parts = header.split("-");                                      // TODO
    return Optional.of(new Trace(parts[1], parts[2], true));
`), '    Trace before = CURRENT.get();', '  }\n\n  private static String hex', `    CURRENT.set(trace);
    action.run();
`), ['return new Trace(traceId, hex(), sampled);', 'return start();']), tests: J`String t = "4bf92f3577b34da6a3ce929d0e0e4736", s = "00f067aa0ba902b7";
checkEq(new Trace(t, s, true), Trace.parse("00-" + t + "-" + s + "-01").orElseThrow(), "a valid header");
check(!Trace.parse("00-" + t + "-" + s + "-00").orElseThrow().sampled(), "not sampled");
check(Trace.parse("00-" + t + "-" + s + "-03").orElseThrow().sampled(), "only the last bit counts");
check(!Trace.parse("00-" + t + "-" + s + "-02").orElseThrow().sampled(), "02: another flag");
var bad = new ArrayList<String>(List.of("", "hello", "00-" + t + "-" + s, "00-" + t.toUpperCase() + "-" + s + "-01", "00-" + "0".repeat(32) + "-" + s + "-01", "00-" + t + "-" + "0".repeat(16) + "-01",
    "00-" + t + "-" + s + "-1", "00-" + t.substring(1) + "-" + s + "-01", "00-" + t + "-" + s + "-01\n", " 00-" + t + "-" + s + "-01", "00-" + t + "-" + s + "-zz"));
bad.add(null);
for (String h : bad) check(Trace.parse(h).isEmpty(), "not valid: " + h);

Trace a = Trace.parse("00-" + t + "-" + s + "-00").orElseThrow(), child = a.child();
checkEq(t, child.traceId(), "the same journey");
check(!child.spanId().equals(s), "a new step");
check(!child.sampled(), "the decision about recording is passed on");
var ids = new HashSet<String>();
for (int i = 0; i < 1000; i++) {
  Trace x = Trace.start();
  ids.add(x.traceId());
  checkEq(Optional.of(x), Trace.parse(x.header()), "what we send, we can read");
}
checkEq(1000, ids.size(), "every journey has its own number");

check(Trace.current().isEmpty(), "nothing at the beginning");
var seen = new ArrayList<Trace>();
Trace.run(a, () -> { seen.add(Trace.current().orElseThrow()); Trace.run(child, () -> seen.add(Trace.current().orElseThrow())); seen.add(Trace.current().orElseThrow()); });
checkEq(List.of(a, child, a), seen, "inside, and back again");
check(Trace.current().isEmpty(), "tidied up");
try { Trace.run(a, () -> { throw new IllegalStateException("x"); }); } catch (IllegalStateException e) { }
check(Trace.current().isEmpty(), "also after an exception: the thread goes back to a pool");`, solution: files['Trace.java'] },
        learn: [['b', 'tracing-otel'], ['b', 'threadlocal'], ['b', 'regex']],
        hint: 'One regular expression for the form, `matches("0+")` for the zeros, `& 1` for the bit. In `run`: remember, set, `try … finally`.',
        answer: 'In your own project you do not write this class: Micrometer Tracing with OpenTelemetry does it for HTTP and Kafka and measures the times as well. But now you know why traces **break**: a client that you built yourself without the header, a thread pool that does not know the `ThreadLocal`, an outbox that does not store the header. That is why our table `outbox` has the column `trace`.' } },
    { ph: '7 · See it', n: 'Following an order', tag: 'SOLUTION', h: 'Five messages, three services, one id',
      p: ['`Outbox.add` stores the current trace with the message, and `Handler.receive` makes it the current one on the other side. In between lie a database, a relay and a broker, perhaps an hour, and the thread is a different one. The number is still the same.',
          'With it, one search in the log finds everything about an order across all services. Write it into the logging context (MDC), and return it to the customer in case of an error: “Please give us this number.” That saves the support team half an hour per case.'],
      code: { name: 'TraceDemo.java', lib: LIB, given: ALL, src: J`package shop;

import java.util.*;
import java.util.stream.Collectors;
import shop.messaging.*;

class TraceDemo {
  public static void main(String[] args) throws Exception {
    try (var shop = new TestShop()) {
      shop.product("lamp", 149900, 3);
      Trace journey = Trace.parse("00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01").orElseThrow();      // from the gateway
      var ids = new ArrayList<UUID>();
      Trace.run(journey, () -> ids.add(shop.place("tok_ok", "lamp", 1, 149900)));
      shop.place("tok_ok", "lamp", 1, 149900);                               // somebody else, at the same time
      shop.settle();

      var mine = shop.broker.log.stream().filter(m -> m.trace().contains(journey.traceId())).toList();
      for (Message m : mine) System.out.println(m.trace().substring(3, 11) + "…  " + "%-17s".formatted(m.topic()) + m.type());
      System.out.println("only this order: " + mine.stream().allMatch(m -> m.key().equals(ids.get(0).toString())));
      System.out.println("different steps: " + mine.stream().map(m -> m.trace().substring(36, 52)).collect(Collectors.toSet()).size());
    }
  }
}`, out: "4bf92f35…  stock-commands   ReserveStock\n4bf92f35…  stock-replies    StockReserved\n4bf92f35…  payment-commands TakePayment\n4bf92f35…  payment-replies  PaymentTaken\n4bf92f35…  order-events     OrderFinished\nonly this order: true\ndifferent steps: 5" },
      c: ['tip', 'Log the order id as well. People know their order number, not their trace id.'], learn: [['b', 'tracing-otel'], ['b', 'logging'], ['h', 'sys', 'observability']],
      o: { line: { l: 'TRACE 4bf92f35…', c: ['gateway', 'order', 'stock', 'order', 'payment', 'order'] }, note: { t: 'One number, from the click to the mail' } }, m: ['3 + gateway', '6', '9', 'see it'] },
    { ph: '7 · See it', n: 'Which alarm?', h: 'Your turn: who gets woken up?',
      p: ['Every service has green lights: processor, memory, no errors in the log. Nevertheless, no order has been confirmed for ten minutes, because a consumer hangs. In an asynchronous system, a standstill is **silent**.'],
      task: { k: 'multi', q: 'Which alarms would have noticed it? (select all that apply)',
        opts: ['The oldest message in the topic that has not been handled is older than 60 seconds', 'The number of confirmed orders per minute is far below the usual value for this time of day', 'The processor load is above 80 percent', 'The oldest row in an outbox that has not been sent is older than 60 seconds', 'A pod has been restarted'],
        ans: [0, 1, 3], learn: [['h', 'kafka', 'consumer-lag'], ['b', 'slos-alerting'], ['b', 'metrics-micrometer']],
        hint: 'What does a consumer that hangs look like from the outside? Its processor has nothing to do.',
        answer: 'Measure the **age**, not the number: 10,000 waiting messages can be two seconds of work or two hours. The first question of the night is always: does it reach the customer? That is why the alarm on confirmed orders is the most important one. Load and restarts belong on a dashboard, not on a phone. And add: every message in a dead-letter topic.' } },

    // ───────────── 8 · Kubernetes
    { ph: '8 · Kubernetes', n: 'One file per service', tag: 'CONCEPT', h: 'What the cluster needs to know',
      p: ['Four applications in several instances, restarted when they crash, distributed over machines, updated without a gap: that is the job of Kubernetes. For each service we describe the wanted state. The interesting lines are not the image and the port, but the promises about health, resources and shutdown.',
          '`requests` is what the scheduler reserves, `limits.memory` is where the kernel ends the process. There is deliberately no limit for the processor, since it would slow down the start of the JVM. The secret with the database password comes from outside and is not in Git. The files of this phase have not been run on a cluster for this course: try them first with `kubectl apply --dry-run=server`.'],
      code: { title: 'YAML', name: 'k8s/order.yaml', src: `apiVersion: apps/v1
kind: Deployment
metadata: { name: order }
spec:
  replicas: 3
  selector: { matchLabels: { app: order } }
  strategy: { rollingUpdate: { maxUnavailable: 0, maxSurge: 1 } }
  template:
    metadata: { labels: { app: order } }
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: order
          image: registry.example.com/shop/order:1.42.0        # never "latest"
          ports: [{ containerPort: 8080 }]
          env:
            - { name: SPRING_PROFILES_ACTIVE, value: kafka }
            - { name: SHOP_KAFKA, value: "kafka-bootstrap:9092" }
            - { name: JAVA_TOOL_OPTIONS, value: "-XX:MaxRAMPercentage=70" }
          envFrom: [{ secretRef: { name: order-db } }]
          resources:
            requests: { cpu: 500m, memory: 768Mi }
            limits: { memory: 768Mi }
          startupProbe:   { httpGet: { path: /actuator/health/liveness, port: 8080 }, periodSeconds: 3, failureThreshold: 40 }
          livenessProbe:  { httpGet: { path: /actuator/health/liveness, port: 8080 }, periodSeconds: 10 }
          readinessProbe: { httpGet: { path: /actuator/health/readiness, port: 8080 }, periodSeconds: 5 }
---
apiVersion: v1
kind: Service
metadata: { name: order }
spec:
  selector: { app: order }
  ports: [{ port: 80, targetPort: 8080 }]` },
      c: ['tip', 'Eureka is not needed here: `http://order` works everywhere in the namespace, because the cluster has its own DNS.'], learn: [['b', 'kubernetes-core'], ['b', 'kubernetes-config'], ['b', 'jvm-in-containers']],
      o: { gw: { sub: '2 pods' }, ord: { sub: '3 pods' }, stk: { sub: '2 pods' }, pay: { sub: '4 pods' }, line: { l: 'WANTED STATE', c: ['3 × order', '2 × stock', '4 × payment', '2 × gateway', 'secrets', 'probes'] }, note: { t: 'kubectl apply -f k8s/' } }, m: ['3 + gateway', '6', '9', 'cluster'] },
    { ph: '8 · Kubernetes', n: 'Am I alive?', h: 'Your turn: a well-meant check',
      p: ['A colleague extends the **liveness** probe: it now also checks whether Kafka and the database can be reached. “If Kafka is gone, the service cannot do anything anyway.” On Tuesday, Kafka is away for 90 seconds.'],
      task: { k: 'mcq', q: 'What happens?',
        opts: ['Kubernetes restarts all pods of all services, again and again, and makes a short disturbance into a long one', 'Nothing, that is what it is for', 'The pods get no more requests until Kafka is back', 'Kafka is restarted'],
        ans: 0, why: { 1: 'Liveness means: “Would a restart help me?” For a missing Kafka it would not.', 2: 'That would be readiness. Even there you have to think twice.', 3: 'The probe belongs to our pod, and only that one is restarted.' },
        learn: [['b', 'probes-scaling'], ['b', 'kubernetes-core'], ['h', 'sys', 'redundancy-failover']],
        hint: 'What does Kubernetes do when a liveness probe fails several times?',
        answer: 'Liveness checks only the process itself. Boot separates the two for this reason: `/liveness` and `/readiness`, and neither includes the database or Kafka unless you ask for it. Even readiness should not simply depend on Kafka: our order service can take orders without Kafka, thanks to the outbox. If all pods report “not ready”, the gateway has nobody left, and you have switched off the shop yourself.' } },
    { ph: '8 · Kubernetes', n: 'More pods', h: 'Your turn: the autoscaler and the topic',
      p: ['The topic `stock-commands` has **6 partitions**, and the stock service runs in 2 pods with one consumer each. During the sale the backlog grows. The autoscaler starts pods until there are **10**.'],
      task: { k: 'mcq', q: 'How many of the 10 pods handle messages?',
        opts: ['6: each partition has exactly one consumer in the group, 4 pods are idle', '10, they share the work', '2, because the others arrived later', '1, because the order must be kept'],
        ans: 0, why: { 1: 'Within a consumer group, a partition is never shared.', 2: 'When somebody joins, the group distributes the partitions again.', 3: 'The order is kept per partition, not for the whole topic.' },
        learn: [['h', 'kafka', 'consumer-groups'], ['b', 'probes-scaling'], ['h', 'kafka', 'rebalancing']],
        hint: 'Think of the calculation with 48 partitions.',
        answer: 'Set the maximum of the autoscaler to the number of partitions. And scale by the **backlog**, not by the processor: a consumer that waits for a slow provider has hardly any load. The usual tool is KEDA, which reads the lag of the group. Note that each new pod triggers a rebalance; an autoscaler that constantly starts and stops pods slows down the very thing it wants to speed up.' } },
    { ph: '8 · Kubernetes', n: 'Leaving politely', h: 'Your turn: a pod is stopped',
      p: ['At each deployment, every old pod is stopped. It receives `SIGTERM` and has 60 seconds before it is killed. At that moment it is answering three requests, handling a message and relaying from the outbox.'],
      task: { k: 'order', q: 'What is the right sequence?',
        items: ['Report “not ready” and wait for a few seconds until the gateway sends nothing more', 'Finish the running requests, accept no new ones', 'Finish the current message, commit the offset, leave the consumer group', 'Close the connection pool of the database', 'End the process, before the 60 seconds are over'],
        learn: [['b', 'deployment-strategies'], ['b', 'probes-scaling'], ['b', 'kubernetes-core']],
        hint: 'First keep new work away, then finish the old, then take away the tools.',
        answer: 'Boot does steps two to five by itself: the web server shuts down gracefully by default, and listener containers and pools are closed in the right order. The first needs `preStop: sleep 5` in the deployment, because the news that a pod is leaving travels through the cluster with a delay. And if it does crash in the middle? Then a request gets lost, but no order: outbox, inbox and offset see to that. A graceful shutdown is for convenience, correctness must not depend on it.' } },
    { ph: '8 · Kubernetes', n: 'Was it worth it?', h: 'Your turn: the bill',
      p: ['Half a year later. Payments are released daily, and during the last sale the shop kept selling although the search was down. On the other side: four pipelines, a Kafka cluster, a tracing system, on-call duty for each team, and a new colleague needs three weeks instead of one.'],
      task: { k: 'text', q: 'A friend with a team of five and 300 orders a day asks whether they should do the same. What do you advise, and which **three things from this project** would you take over even in a monolith?',
        learn: [['b', 'monolith-to-microservices'], ['h', 'sys', 'microservices'], ['b', 'aws-foundations']],
        hint: 'Which problems from the first step does your friend have? And where does a monolith talk to others, too?',
        answer: '**No.** Five people can agree over coffee, and one database gives them transactions, joins and one log for free. The bill for independence is worth paying only when somebody needs independence.\n\nWhat I would take over at once, since every monolith also talks to the outside world: the **outbox**, for everything that must be reported reliably, such as mails, webhooks and invoices. **Idempotency keys and an inbox** for everything that arrives from outside. And **time limits, jitter and a circuit breaker** for every call to a foreign service. On top of that, the state machine as a pure function: it makes any process with steps testable, whether there is one database or four.' } },
    { ph: '8 · Kubernetes', n: 'What next', tag: 'RECAP', h: 'What you built, and where it leads',
      p: ['An order now travels through three databases, and at any moment you may pull any plug: it is completed or undone. You did not get there with a clever framework, but with four small ideas: a message is a row, a repetition is recognised, every step has a way back, and every wait has an end.',
          'Next, try to add a **shipping** service: it reserves a courier after the payment and may refuse. Which steps does the saga get, and which compensation belongs to it? If you only have to change `OrderSaga`, `Orders.send` and the new service, your design is good. In P6 we leave the shop and teach a computer to read the company’s handbook.'],
      table: [['Problem', 'Your answer'], ['two systems, one truth', 'outbox + relay'], ['delivered twice', 'inbox, versions, idempotency key'], ['a transaction over three databases', 'saga with compensations'], ['no answer', 'deadline, then undo what may have happened'], ['arrives too late', 'tombstone'], ['the provider is down', 'time limit, backoff with jitter, breaker, pause'], ['where is my order?', 'state in one table, trace id everywhere'], ['a change in the contract', 'expand, wait, contract']],
      c: ['key', 'In a distributed system, “I do not know” is a normal answer. Design for it, and the rest is craft.'], learn: [['b', 'saga-outbox-cqrs-java'], ['h', 'kafka', 'capstone-design'], ['h', 'sys', 'sagas-outbox']] },
  ],
};
