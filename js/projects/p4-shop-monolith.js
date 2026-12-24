// Guided project P4: a shop as a modular monolith. Cart in Redis, stock under load, idempotent orders and payments, Docker.
const J = String.raw;      // Java sources keep their backslashes; no backticks or ${ inside

const V1 = `create table product (
  sku     varchar(40)  primary key,
  name    varchar(200) not null,
  price   bigint       not null check (price > 0),
  active  boolean      not null
);

create table stock (
  sku        varchar(40) primary key references product(sku),
  available  int         not null check (available >= 0)
);

create table orders (
  id          uuid         primary key,
  email       varchar(254) not null,
  status      varchar(20)  not null,
  subtotal    bigint       not null,
  discount    bigint       not null,
  shipping    bigint       not null,
  total       bigint       not null check (total > 0),
  created_at  timestamp with time zone not null,
  pay_until   timestamp with time zone not null
);
create index orders_unpaid on orders(status, pay_until);

create table order_line (
  order_id  uuid         not null references orders(id),
  sku       varchar(40)  not null,
  name      varchar(200) not null,
  price     bigint       not null,
  quantity  int          not null check (quantity > 0),
  discount  bigint       not null,
  primary key (order_id, sku)
);

create table payment (
  id            uuid         primary key,
  order_id      uuid         not null references orders(id),
  client_key    varchar(100) not null,
  amount        bigint       not null,
  status        varchar(20)  not null,
  active_order  uuid,
  created_at    timestamp with time zone not null,
  constraint payment_key unique (order_id, client_key),
  constraint payment_one_active unique (active_order)
);

create table idempotency_key (
  scope         varchar(40)  not null,
  client_key    varchar(100) not null,
  request_hash  char(64)     not null,
  response      text,
  created_at    timestamp with time zone not null,
  primary key (scope, client_key)
);`;

/* ---------- the finished project files (all compiled together by tools/verify-projects.mjs) ---------- */
const files = {
  'ShopApplication.java': J`package shop;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.boot.context.properties.bind.DefaultValue;
import org.springframework.context.annotation.Bean;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.jedis.JedisConnectionFactory;
import org.springframework.data.redis.core.StringRedisTemplate;

@SpringBootApplication
@ConfigurationPropertiesScan
public class ShopApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }

  // spring-boot-starter-data-redis brings these two beans by itself; written out here to show what they are
  @Bean RedisConnectionFactory redis(RedisSettings s) { return new JedisConnectionFactory(new RedisStandaloneConfiguration(s.host(), s.port())); }
  @Bean StringRedisTemplate redisTemplate(RedisConnectionFactory f) { return new StringRedisTemplate(f); }

  public static void main(String[] args) { SpringApplication.run(ShopApplication.class, args); }
}

@ConfigurationProperties("shop.redis")
record RedisSettings(@DefaultValue("localhost") String host, @DefaultValue("6379") int port) { }`,
  'ApiErrors.java': J`package shop;

import java.util.TreeSet;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import shop.shared.ShopException;

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
  @ExceptionHandler
  ProblemDetail refused(ShopException e) {
    HttpStatus status = switch (e.kind()) {
      case INVALID -> HttpStatus.BAD_REQUEST;
      case UNKNOWN -> HttpStatus.NOT_FOUND;
      case CONFLICT -> HttpStatus.CONFLICT;
      case REFUSED -> HttpStatus.UNPROCESSABLE_CONTENT;
    };
    return ProblemDetail.forStatusAndDetail(status, e.getMessage());
  }

  @Override
  protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
    var fields = new TreeSet<String>();
    ex.getBindingResult().getFieldErrors().forEach(f -> fields.add(f.getField()));
    ex.getBody().setDetail("not valid: " + String.join(", ", fields));
    return handleExceptionInternal(ex, ex.getBody(), headers, status, request);
  }
}`,
  'ShopException.java': J`package shop.shared;

/** The request cannot be carried out. The message is meant for the client. */
public class ShopException extends RuntimeException {
  public enum Kind { INVALID, UNKNOWN, CONFLICT, REFUSED }
  private final Kind kind;

  private ShopException(Kind kind, String message) { super(message); this.kind = kind; }
  public Kind kind() { return kind; }

  public static ShopException invalid(String message) { return new ShopException(Kind.INVALID, message); }
  public static ShopException unknown(String what) { return new ShopException(Kind.UNKNOWN, "no such " + what); }
  public static ShopException conflict(String message) { return new ShopException(Kind.CONFLICT, message); }
  public static ShopException refused(String message) { return new ShopException(Kind.REFUSED, message); }
}`,
  'Money.java': J`package shop.shared;

import java.util.*;

/** An amount in paise. One currency, whole numbers, never a double. */
public record Money(long paise) implements Comparable<Money> {
  public static final Money ZERO = new Money(0);

  public static Money rupees(long rupees) { return new Money(Math.multiplyExact(rupees, 100L)); }
  public static Money sum(Collection<Money> all) { return all.stream().reduce(ZERO, Money::plus); }

  public Money plus(Money o) { return new Money(Math.addExact(paise, o.paise)); }
  public Money minus(Money o) { return new Money(Math.subtractExact(paise, o.paise)); }
  public Money times(int n) { return new Money(Math.multiplyExact(paise, (long) n)); }
  public Money percent(int p) { return new Money((Math.multiplyExact(paise, (long) p) + 50) / 100); }       // half up, for amounts from 0
  public Money min(Money o) { return compareTo(o) <= 0 ? this : o; }

  /** Splits this amount in proportion to the weights. The parts always add up to the whole, to the last paisa. */
  public List<Money> split(List<Money> weights) {
    long all = sum(weights).paise(), given = 0;
    long[] part = new long[weights.size()], rest = new long[weights.size()];
    for (int i = 0; i < part.length; i++) {
      long product = Math.multiplyExact(paise, weights.get(i).paise());
      part[i] = product / all;
      rest[i] = product % all;
      given += part[i];
    }
    List<Integer> byRest = new ArrayList<>();
    for (int i = 0; i < part.length; i++) byRest.add(i);
    byRest.sort(Comparator.comparingLong((Integer i) -> rest[i]).reversed());        // stable: the earlier one wins a tie
    for (int k = 0; k < paise - given; k++) part[byRest.get(k)]++;
    return Arrays.stream(part).mapToObj(Money::new).toList();
  }

  @Override public int compareTo(Money o) { return Long.compare(paise, o.paise); }
  @Override public String toString() { return "₹%d.%02d".formatted(paise / 100, paise % 100); }
}`,
  'Idempotency.java': J`package shop.shared;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import java.util.function.Supplier;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

/** Runs an action once per key. A repetition gets the stored answer. For actions that only touch our database. */
@Service
public class Idempotency {
  public record Reply(String json, boolean replayed) { }
  record Stored(String requestHash, String response) { }

  private final JdbcClient db;
  private final Clock clock;
  private final JsonMapper json;

  Idempotency(JdbcClient db, Clock clock, JsonMapper json) { this.db = db; this.clock = clock; this.json = json; }

  /** Key, action and answer are one transaction: either all of them exist afterwards, or none. */
  @Transactional
  public Reply run(String scope, String key, Object request, Supplier<?> action) {
    if (key == null || key.isBlank() || key.length() > 100) throw ShopException.invalid("send an Idempotency-Key of 1 to 100 characters");
    String hash = sha256(json.writeValueAsString(request));
    int mine = db.sql("insert into idempotency_key(scope, client_key, request_hash, created_at) values (?, ?, ?, ?) on conflict do nothing")
        .params(scope, key, hash, OffsetDateTime.now(clock)).update();       // waits while another transaction holds the same key
    if (mine == 0) {
      Stored s = db.sql("select request_hash, response from idempotency_key where scope = ? and client_key = ?").params(scope, key).query(Stored.class).single();
      if (!s.requestHash().equals(hash)) throw ShopException.refused("this Idempotency-Key was used for a different request");
      return new Reply(s.response(), true);
    }
    String response = json.writeValueAsString(action.get());
    db.sql("update idempotency_key set response = ? where scope = ? and client_key = ?").params(response, scope, key).update();
    return new Reply(response, false);
  }

  private static String sha256(String text) {
    try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8))); }
    catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }
}`,
  'Product.java': J`package shop.catalog;

import shop.shared.Money;

public record Product(String sku, String name, Money price, boolean active) { }`,
  'Catalog.java': J`package shop.catalog;

import java.util.*;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import shop.shared.Money;
import shop.shared.ShopException;

/** What we sell, and for how much today. */
@Service
public class Catalog {
  private static final RowMapper<Product> ROW = (r, i) -> new Product(r.getString("sku"), r.getString("name"), new Money(r.getLong("price")), r.getBoolean("active"));
  private final JdbcClient db;

  Catalog(JdbcClient db) { this.db = db; }

  public Product get(String sku) {
    return db.sql("select * from product where sku = ?").param(sku).query(ROW).optional().orElseThrow(() -> ShopException.unknown("product: " + sku));
  }

  /** All of them with one query. Unknown ones are missing in the result. */
  public Map<String, Product> find(Collection<String> skus) {
    if (skus.isEmpty()) return Map.of();
    var found = new HashMap<String, Product>();
    db.sql("select * from product where sku in (:skus)").param("skus", skus).query(ROW).list().forEach(p -> found.put(p.sku(), p));
    return found;
  }

  /** Keyset paging: “the next ones after this sku”. */
  public List<Product> page(String after, int size) {
    return db.sql("select * from product where active and sku > ? order by sku limit ?").params(after, Math.clamp(size, 1, 100)).query(ROW).list();
  }

  public void add(Product p) {
    db.sql("insert into product(sku, name, price, active) values (?, ?, ?, ?)").params(p.sku(), p.name(), p.price().paise(), p.active()).update();
  }
  public void changePrice(String sku, Money price) { db.sql("update product set price = ? where sku = ?").params(price.paise(), sku).update(); }
}

@RestController
class CatalogController {
  private final Catalog catalog;
  CatalogController(Catalog catalog) { this.catalog = catalog; }

  @GetMapping("/products")
  List<Product> page(@RequestParam(defaultValue = "") String after, @RequestParam(defaultValue = "20") int size) { return catalog.page(after, size); }

  @GetMapping("/products/{sku}")
  Product one(@PathVariable String sku) { return catalog.get(sku); }
}`,
  'Stock.java': J`package shop.stock;

import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import shop.shared.ShopException;

/** How many of each product can still be promised to somebody. */
@Service
public class Stock {
  private final JdbcClient db;

  Stock(JdbcClient db) { this.db = db; }

  /** All or nothing, inside the transaction of the caller. Always in the order of the skus, so that two orders cannot deadlock. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void reserve(Map<String, Integer> quantities) {
    new TreeMap<>(quantities).forEach((sku, n) -> {
      int rows = db.sql("update stock set available = available - ? where sku = ? and available >= ?").params(n, sku, n).update();
      if (rows == 0) throw ShopException.refused("not enough in stock: " + sku);
    });
  }

  @Transactional(propagation = Propagation.MANDATORY)
  public void release(Map<String, Integer> quantities) {
    new TreeMap<>(quantities).forEach((sku, n) -> db.sql("update stock set available = available + ? where sku = ?").params(n, sku).update());
  }

  public int available(String sku) { return db.sql("select available from stock where sku = ?").param(sku).query(Integer.class).optional().orElse(0); }

  @Transactional
  public void deliver(String sku, int n) {
    int rows = db.sql("update stock set available = available + ? where sku = ?").params(n, sku).update();
    if (rows == 0) db.sql("insert into stock(sku, available) values (?, ?)").params(sku, n).update();
  }
}`,
  'Carts.java': J`package shop.cart;

import java.time.Duration;
import java.util.*;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import shop.shared.ShopException;

/** A cart is a Redis hash: cart:<id> → { sku: quantity }. It disappears 14 days after the last change. */
@Service
public class Carts {
  static final int MAX_QUANTITY = 99, MAX_LINES = 50;
  static final Duration LIFETIME = Duration.ofDays(14);
  private final StringRedisTemplate redis;

  Carts(StringRedisTemplate redis) { this.redis = redis; }

  /** Sorted by sku. Empty for a cart that does not exist: nobody can tell the difference, and nobody has to. */
  public SortedMap<String, Integer> lines(UUID cart) {
    var lines = new TreeMap<String, Integer>();
    redis.<String, String>opsForHash().entries(key(cart)).forEach((sku, n) -> lines.put(sku, Integer.valueOf(n)));
    return lines;
  }

  /** Sets the quantity instead of adding to it, so that a repeated request changes nothing. 0 removes the line. */
  public void set(UUID cart, String sku, int quantity) {
    if (quantity < 0 || quantity > MAX_QUANTITY) throw ShopException.refused("a quantity from 0 to " + MAX_QUANTITY + ", please");
    var hash = redis.<String, String>opsForHash();
    if (quantity == 0) { hash.delete(key(cart), sku); return; }
    if (hash.size(key(cart)) >= MAX_LINES && !hash.hasKey(key(cart), sku)) throw ShopException.refused("the cart is full");
    hash.put(key(cart), sku, String.valueOf(quantity));
    redis.expire(key(cart), LIFETIME);
  }

  public void clear(UUID cart) { redis.delete(key(cart)); }

  static String key(UUID cart) { return "cart:" + cart; }
}`,
  'CartController.java': J`package shop.cart;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.*;
import org.springframework.web.bind.annotation.*;
import shop.catalog.*;
import shop.shared.Money;

record Quantity(@NotNull Integer quantity) { }
record CartLine(String sku, String name, Money price, int quantity, Money total) { }
record CartView(UUID id, List<CartLine> lines, Money subtotal) { }

@RestController
@RequestMapping("/carts/{id}")
class CartController {
  private final Carts carts;
  private final Catalog catalog;

  CartController(Carts carts, Catalog catalog) { this.carts = carts; this.catalog = catalog; }

  /** Names and prices come from the catalogue, today's. The cart stores only what somebody wants. */
  @GetMapping
  CartView view(@PathVariable UUID id) {
    var wanted = carts.lines(id);
    Map<String, Product> products = catalog.find(wanted.keySet());
    var lines = wanted.entrySet().stream().filter(e -> products.containsKey(e.getKey())).map(e -> {
      Product p = products.get(e.getKey());
      return new CartLine(p.sku(), p.name(), p.price(), e.getValue(), p.price().times(e.getValue()));
    }).toList();
    return new CartView(id, lines, Money.sum(lines.stream().map(CartLine::total).toList()));
  }

  @PutMapping("/items/{sku}")
  CartView set(@PathVariable UUID id, @PathVariable String sku, @Valid @RequestBody Quantity in) {
    catalog.get(sku);                                    // 404 for something we do not have
    carts.set(id, sku, in.quantity());
    return view(id);
  }
}`,
  'OrderStatus.java': J`package shop.orders;

import java.util.EnumSet;
import java.util.Set;

public enum OrderStatus {
  PENDING_PAYMENT, PAID, SHIPPED, DELIVERED, CANCELLED, REFUNDED;

  private Set<OrderStatus> next() {
    return switch (this) {
      case PENDING_PAYMENT -> EnumSet.of(PAID, CANCELLED);
      case PAID -> EnumSet.of(SHIPPED, REFUNDED);
      case SHIPPED -> EnumSet.of(DELIVERED);
      case DELIVERED -> EnumSet.of(REFUNDED);
      case CANCELLED, REFUNDED -> EnumSet.noneOf(OrderStatus.class);
    };
  }
  public boolean canBecome(OrderStatus to) { return next().contains(to); }
  public boolean isFinal() { return next().isEmpty(); }
}`,
  'Pricing.java': J`package shop.orders;

import java.util.*;
import shop.shared.Money;
import shop.shared.ShopException;

/** From lines and a coupon to the amount on the invoice. Pure functions, no database. */
final class Pricing {
  static final Money SHIPPING = Money.rupees(49), FREE_FROM = Money.rupees(999);
  record Coupon(int percent, Money max) { }
  static final Map<String, Coupon> COUPONS = Map.of("WELCOME10", new Coupon(10, Money.rupees(200)), "DIWALI25", new Coupon(25, Money.rupees(500)));

  record Totals(Money subtotal, Money discount, List<Money> lineDiscounts, Money shipping, Money total) { }
  private Pricing() { }

  static Totals of(List<Money> lines, String coupon) {
    Money subtotal = Money.sum(lines), discount = Money.ZERO;
    if (coupon != null && !coupon.isBlank()) {
      Coupon c = COUPONS.get(coupon.strip().toUpperCase(Locale.ROOT));
      if (c == null) throw ShopException.refused("unknown coupon: " + coupon.strip());
      discount = subtotal.percent(c.percent()).min(c.max());
    }
    Money goods = subtotal.minus(discount);
    Money shipping = goods.compareTo(FREE_FROM) >= 0 ? Money.ZERO : SHIPPING;
    return new Totals(subtotal, discount, discount.split(lines), shipping, goods.plus(shipping));
  }
}`,
  'Order.java': J`package shop.orders;

import java.time.OffsetDateTime;
import java.util.*;
import shop.shared.Money;

/** Everything as it was at the moment of ordering. Later changes in the catalogue do not reach it. */
public record Order(UUID id, String email, OrderStatus status, List<Line> lines, Money subtotal, Money discount, Money shipping, Money total, OffsetDateTime payUntil) {
  public record Line(String sku, String name, Money price, int quantity, Money discount) { }

  Map<String, Integer> quantities() {
    var q = new TreeMap<String, Integer>();
    lines.forEach(l -> q.put(l.sku(), l.quantity()));
    return q;
  }
}`,
  'OrderPaid.java': J`package shop.orders;

import java.util.UUID;
import shop.shared.Money;

/** Published in the transaction that marks the order as paid. */
public record OrderPaid(UUID order, String email, Money total) { }`,
  'Orders.java': J`package shop.orders;

import java.time.*;
import java.util.*;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.support.TransactionTemplate;
import shop.cart.Carts;
import shop.catalog.Catalog;
import shop.catalog.Product;
import shop.shared.Money;
import shop.shared.ShopException;
import shop.stock.Stock;

record OrderPlaced(UUID cart) { }

@Service
public class Orders {
  static final Duration TIME_TO_PAY = Duration.ofMinutes(15);
  private final JdbcClient db;
  private final Carts carts;
  private final Catalog catalog;
  private final Stock stock;
  private final ApplicationEventPublisher events;
  private final TransactionTemplate tx;
  private final Clock clock;

  Orders(JdbcClient db, Carts carts, Catalog catalog, Stock stock, ApplicationEventPublisher events, TransactionTemplate tx, Clock clock) {
    this.db = db; this.carts = carts; this.catalog = catalog; this.stock = stock; this.events = events; this.tx = tx; this.clock = clock;
  }

  /** Checks the price the customer saw, reserves the goods and stores a copy of everything. One transaction. */
  @Transactional
  public Order place(UUID cart, String email, String coupon, Money expected) {
    Map<String, Integer> wanted = carts.lines(cart);
    if (wanted.isEmpty()) throw ShopException.refused("the cart is empty");
    Map<String, Product> products = catalog.find(wanted.keySet());
    var amounts = new ArrayList<Money>();
    wanted.forEach((sku, n) -> {
      Product p = products.get(sku);
      if (p == null || !p.active()) throw ShopException.refused("no longer for sale: " + sku);
      amounts.add(p.price().times(n));
    });
    var totals = Pricing.of(amounts, coupon);
    if (!totals.total().equals(expected)) throw ShopException.conflict("the total is now " + totals.total() + ", please confirm");

    stock.reserve(wanted);
    var lines = new ArrayList<Order.Line>();
    wanted.forEach((sku, n) -> lines.add(new Order.Line(sku, products.get(sku).name(), products.get(sku).price(), n, totals.lineDiscounts().get(lines.size()))));
    var now = OffsetDateTime.now(clock);
    var order = new Order(UUID.randomUUID(), email, OrderStatus.PENDING_PAYMENT, lines, totals.subtotal(), totals.discount(), totals.shipping(), totals.total(), now.plus(TIME_TO_PAY));
    insert(order, now);
    events.publishEvent(new OrderPlaced(cart));
    return order;
  }

  @Transactional(readOnly = true)
  public Order get(UUID id) {
    var lines = db.sql("select * from order_line where order_id = ? order by sku").param(id)
        .query((r, i) -> new Order.Line(r.getString("sku"), r.getString("name"), new Money(r.getLong("price")), r.getInt("quantity"), new Money(r.getLong("discount")))).list();
    return db.sql("select * from orders where id = ?").param(id)
        .query((r, i) -> new Order(id, r.getString("email"), OrderStatus.valueOf(r.getString("status")), lines, new Money(r.getLong("subtotal")), new Money(r.getLong("discount")),
            new Money(r.getLong("shipping")), new Money(r.getLong("total")), r.getObject("pay_until", OffsetDateTime.class)))
        .optional().orElseThrow(() -> ShopException.unknown("order"));
  }

  /** False if the order is no longer waiting for money: cancelled meanwhile, or paid already. */
  @Transactional
  public boolean markPaid(UUID id) {
    if (!move(id, OrderStatus.PENDING_PAYMENT, OrderStatus.PAID)) return false;
    Order o = get(id);
    events.publishEvent(new OrderPaid(id, o.email(), o.total()));
    return true;
  }

  /** Orders nobody paid for give their goods back. Each in its own transaction; two instances may run this at once. */
  public int cancelUnpaid() {
    var late = db.sql("select id from orders where status = 'PENDING_PAYMENT' and pay_until <= ?").param(OffsetDateTime.now(clock)).query(UUID.class).list();
    int cancelled = 0;
    for (UUID id : late) if (Boolean.TRUE.equals(tx.execute(s -> {
      if (!move(id, OrderStatus.PENDING_PAYMENT, OrderStatus.CANCELLED)) return false;
      stock.release(get(id).quantities());
      return true;
    }))) cancelled++;
    return cancelled;
  }

  /** The where clause decides: only one of several callers gets “true”. */
  private boolean move(UUID id, OrderStatus from, OrderStatus to) {
    if (!from.canBecome(to)) throw new IllegalArgumentException(from + " cannot become " + to);
    return db.sql("update orders set status = ? where id = ? and status = ?").params(to.name(), id, from.name()).update() == 1;
  }

  private void insert(Order o, OffsetDateTime now) {
    db.sql("insert into orders(id, email, status, subtotal, discount, shipping, total, created_at, pay_until) values (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .params(o.id(), o.email(), o.status().name(), o.subtotal().paise(), o.discount().paise(), o.shipping().paise(), o.total().paise(), now, o.payUntil()).update();
    for (var l : o.lines())
      db.sql("insert into order_line(order_id, sku, name, price, quantity, discount) values (?, ?, ?, ?, ?, ?)")
          .params(o.id(), l.sku(), l.name(), l.price().paise(), l.quantity(), l.discount().paise()).update();
  }
}

/** Redis takes no part in our transaction, so the cart is emptied only after the commit. */
@Component
class CartCleaner {
  private final Carts carts;
  CartCleaner(Carts carts) { this.carts = carts; }

  @TransactionalEventListener
  void on(OrderPlaced e) { carts.clear(e.cart()); }
}`,
  'OrderController.java': J`package shop.orders;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.UUID;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import shop.shared.Idempotency;
import shop.shared.Money;

/** expectedTotal is the amount the customer saw on the last page. */
record NewOrder(@NotNull UUID cart, @NotBlank @Email @Size(max = 254) String email, @Size(max = 40) String coupon, @NotNull Money expectedTotal) { }

@RestController
@RequestMapping("/orders")
class OrderController {
  private final Orders orders;
  private final Idempotency idempotency;

  OrderController(Orders orders, Idempotency idempotency) { this.orders = orders; this.idempotency = idempotency; }

  @PostMapping
  ResponseEntity<String> place(@RequestHeader(name = "Idempotency-Key", required = false) String key, @Valid @RequestBody NewOrder in) {
    var r = idempotency.run("orders", key, in, () -> orders.place(in.cart(), in.email(), in.coupon(), in.expectedTotal()));
    return ResponseEntity.status(HttpStatus.CREATED).contentType(MediaType.APPLICATION_JSON)
        .header("Idempotency-Replayed", String.valueOf(r.replayed())).body(r.json());
  }

  @GetMapping("/{id}")
  Order one(@PathVariable UUID id) { return orders.get(id); }
}`,
  'PaymentGateway.java': J`package shop.payments;

import java.util.Optional;
import java.util.UUID;
import shop.shared.Money;

/** What we need from a payment provider. Our payment id is its idempotency key: the same id is charged once at most. */
public interface PaymentGateway {
  enum Outcome { CAPTURED, DECLINED }

  /** Any exception means: we do not know what happened. */
  Outcome charge(UUID payment, Money amount, String cardToken);

  /** Empty if the provider has never heard of this payment. */
  Optional<Outcome> find(UUID payment);

  void refund(UUID payment);
}`,
  'Payments.java': J`package shop.payments;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import shop.orders.Order;
import shop.orders.OrderStatus;
import shop.orders.Orders;
import shop.shared.Money;
import shop.shared.ShopException;

/** PENDING means “we do not know yet”, and that is a state like any other. */
enum PaymentStatus { PENDING, CAPTURED, FAILED, REFUND_DUE, REFUNDED }

record Payment(UUID id, UUID orderId, Money amount, PaymentStatus status) { }

@Service
class Payments {
  static final Duration ASK_AFTER = Duration.ofMinutes(1), GIVE_UP_AFTER = Duration.ofMinutes(10);
  private final JdbcClient db;
  private final Orders orders;
  private final PaymentGateway gateway;
  private final TransactionTemplate tx;
  private final Clock clock;

  Payments(JdbcClient db, Orders orders, PaymentGateway gateway, TransactionTemplate tx, Clock clock) {
    this.db = db; this.orders = orders; this.gateway = gateway; this.tx = tx; this.clock = clock;
  }

  /** Remember the intention, call the provider, store the result. No transaction is open during the call. */
  Payment pay(UUID orderId, String key, String cardToken) {
    if (key == null || key.isBlank() || key.length() > 100) throw ShopException.invalid("send an Idempotency-Key of 1 to 100 characters");
    UUID id = UUID.randomUUID();
    Order order = orders.get(orderId);
    if (!begin(id, order, key)) return repeated(order, key);
    try { finish(id, gateway.charge(id, order.total(), cardToken)); }
    catch (ShopException e) { throw e; }
    catch (RuntimeException e) { /* timeout or broken connection: the payment stays PENDING until reconcile() or the webhook knows more */ }
    return get(id);
  }

  /** False if this key was used before, or if another payment for the order is under way or done. */
  private boolean begin(UUID id, Order order, String key) {
    return Boolean.TRUE.equals(tx.execute(s -> {
      int mine = db.sql("insert into payment(id, order_id, client_key, amount, status, active_order, created_at) values (?, ?, ?, ?, 'PENDING', ?, ?) on conflict do nothing")
          .params(id, order.id(), key, order.total().paise(), order.id(), OffsetDateTime.now(clock)).update();
      if (mine == 1 && orders.get(order.id()).status() != OrderStatus.PENDING_PAYMENT) throw ShopException.conflict("this order cannot be paid any more");
      return mine == 1;
    }));
  }

  private Payment repeated(Order order, String key) {
    return db.sql("select id from payment where order_id = ? and client_key = ?").params(order.id(), key).query(UUID.class).optional().map(this::get)
        .orElseThrow(() -> ShopException.conflict("there is already a payment for this order"));
  }

  /** Whoever comes first decides: the answer, the webhook or the job. All later calls change nothing. */
  void finish(UUID id, PaymentGateway.Outcome outcome) {
    tx.executeWithoutResult(s -> {
      boolean captured = outcome == PaymentGateway.Outcome.CAPTURED;
      int first = db.sql("update payment set status = ?, active_order = case when ? then active_order end where id = ? and status = 'PENDING'")
          .params(captured ? "CAPTURED" : "FAILED", captured, id).update();
      if (first == 1 && captured && !orders.markPaid(get(id).orderId()))                    // the order was cancelled meanwhile
        db.sql("update payment set status = 'REFUND_DUE' where id = ?").param(id).update();
    });
  }

  /** Asks the provider about one payment. Called by the webhook and by the job. */
  void refresh(UUID id) {
    Payment p = get(id);
    if (p.status() == PaymentStatus.PENDING) gateway.find(id).ifPresent(o -> finish(id, o));
  }

  /** Every minute: clears up what was left open. */
  void reconcile() {
    var now = OffsetDateTime.now(clock);
    for (UUID id : db.sql("select id from payment where status = 'PENDING' and created_at <= ?").param(now.minus(ASK_AFTER)).query(UUID.class).list()) refresh(id);
    for (UUID id : db.sql("select id from payment where status = 'PENDING' and created_at <= ?").param(now.minus(GIVE_UP_AFTER)).query(UUID.class).list())
      finish(id, PaymentGateway.Outcome.DECLINED);                                          // the provider has never heard of it
    for (UUID id : db.sql("select id from payment where status = 'REFUND_DUE'").query(UUID.class).list()) {
      gateway.refund(id);
      db.sql("update payment set status = 'REFUNDED' where id = ? and status = 'REFUND_DUE'").param(id).update();
    }
  }

  Payment get(UUID id) {
    return db.sql("select * from payment where id = ?").param(id)
        .query((r, i) -> new Payment(id, r.getObject("order_id", UUID.class), new Money(r.getLong("amount")), PaymentStatus.valueOf(r.getString("status"))))
        .optional().orElseThrow(() -> ShopException.unknown("payment"));
  }
}`,
  'WebhookSignature.java': J`package shop.payments;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

/** The provider signs "timestamp.body" and sends  t=1775023200,v1=<hex>  in the header. */
final class WebhookSignature {
  static final Duration TOLERANCE = Duration.ofMinutes(5);
  private WebhookSignature() { }

  static String sign(String body, long timestamp, String secret) {
    try {
      Mac mac = Mac.getInstance("HmacSHA256");
      mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
      return "t=" + timestamp + ",v1=" + HexFormat.of().formatHex(mac.doFinal((timestamp + "." + body).getBytes(StandardCharsets.UTF_8)));
    } catch (GeneralSecurityException e) { throw new IllegalStateException(e); }
  }

  static boolean valid(String header, String body, String secret, Instant now) {
    if (header == null || !header.matches("t=\\d{1,12},v1=[0-9a-f]{64}")) return false;
    long t = Long.parseLong(header.substring(2, header.indexOf(',')));
    if (Duration.between(Instant.ofEpochSecond(t), now).abs().compareTo(TOLERANCE) > 0) return false;
    return MessageDigest.isEqual(sign(body, t, secret).getBytes(StandardCharsets.UTF_8), header.getBytes(StandardCharsets.UTF_8));
  }
}`,
  'PaymentController.java': J`package shop.payments;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import java.time.Clock;
import java.util.UUID;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import tools.jackson.databind.json.JsonMapper;

record PayWith(@NotBlank String cardToken) { }

/** No default: without the secret the application must not start. */
@ConfigurationProperties("shop.payments")
record PaymentSettings(String webhookSecret) {
  PaymentSettings { if (webhookSecret == null || webhookSecret.isBlank()) throw new IllegalArgumentException("shop.payments.webhook-secret is missing"); }
}

@RestController
class PaymentController {
  private final Payments payments;
  private final PaymentSettings settings;
  private final Clock clock;
  private final JsonMapper json;

  PaymentController(Payments payments, PaymentSettings settings, Clock clock, JsonMapper json) { this.payments = payments; this.settings = settings; this.clock = clock; this.json = json; }

  @PostMapping("/orders/{id}/payments")
  ResponseEntity<Payment> pay(@PathVariable UUID id, @RequestHeader(name = "Idempotency-Key", required = false) String key, @Valid @RequestBody PayWith in) {
    Payment p = payments.pay(id, key, in.cardToken());
    HttpStatus status = switch (p.status()) {
      case PENDING -> HttpStatus.ACCEPTED;                 // ask again: GET /payments/{id}
      case FAILED -> HttpStatus.PAYMENT_REQUIRED;
      case CAPTURED, REFUND_DUE, REFUNDED -> HttpStatus.CREATED;
    };
    return ResponseEntity.status(status).body(p);
  }

  @GetMapping("/payments/{id}")
  Payment one(@PathVariable UUID id) { return payments.get(id); }

  /** The raw body is needed for the signature. The content is only a hint: we ask the provider ourselves. */
  @PostMapping("/payments/webhook")
  ResponseEntity<Void> webhook(@RequestHeader(name = "Gateway-Signature", required = false) String signature, @RequestBody String body) {
    if (!WebhookSignature.valid(signature, body, settings.webhookSecret(), clock.instant())) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
    payments.refresh(UUID.fromString(json.readTree(body).path("payment").asString()));
    return ResponseEntity.noContent().build();
  }
}`,
  'OrderMails.java': J`package shop.notifications;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import shop.orders.OrderPaid;

/** Hears about paid orders. The orders module does not know that this module exists. */
@Component
class OrderMails {
  private final Mailer mailer;
  OrderMails(Mailer mailer) { this.mailer = mailer; }

  @TransactionalEventListener
  void on(OrderPaid e) { mailer.send(e.email(), "Thank you for your order", "We have received " + e.total() + "."); }
}`,
  'Mailer.java': J`package shop.notifications;

public interface Mailer { void send(String to, String subject, String text); }`,
  'Jobs.java': J`package shop.payments;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import shop.orders.Orders;

/** Safe on several instances at once: every step is decided by a conditional update. */
@Configuration
@EnableScheduling
@Profile("!test")
class Jobs {
  private final Payments payments;
  private final Orders orders;
  Jobs(Payments payments, Orders orders) { this.payments = payments; this.orders = orders; }

  @Scheduled(fixedDelayString = "PT1M") void reconcile() { payments.reconcile(); }
  @Scheduled(fixedDelayString = "PT1M") void cancelUnpaid() { orders.cancelUnpaid(); }
}`,
  'TestApp.java': J`package shop;

import com.github.fppt.jedismock.RedisServer;
import java.net.URI;
import java.net.http.*;
import java.sql.DriverManager;
import java.time.*;
import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import shop.catalog.Catalog;
import shop.catalog.Product;
import shop.shared.Money;
import shop.stock.Stock;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Test support: a fresh database, a small Redis inside this process, the real application on a free port. */
public class TestApp implements AutoCloseable {
  public record Reply(int status, String body, HttpHeaders headers) {
    public String header(String name) { return headers.firstValue(name).orElse(null); }
    public JsonNode json() { return JsonMapper.shared().readTree(body); }
  }
  public static final String SECRET = "whsec_test";
  private static int databases;
  private final RedisServer redis;
  public final ConfigurableApplicationContext ctx;
  public final TestClock clock;
  public final FakeGateway gateway;
  public final List<String> mails;
  private final HttpClient http = HttpClient.newHttpClient();

  public TestApp() {
    String url = "jdbc:h2:mem:shop" + ++databases + ";DB_CLOSE_DELAY=-1;MODE=PostgreSQL";
    try (var c = DriverManager.getConnection(url, "sa", ""); var s = c.createStatement()) {
      for (String sql : V1.split(";")) if (!sql.isBlank()) s.execute(sql);
      redis = RedisServer.newRedisServer().start();
    } catch (Exception e) { throw new IllegalStateException(e); }
    ctx = SpringApplication.run(ShopApplication.class, "--server.port=0", "--server.address=127.0.0.1", "--spring.datasource.url=" + url, "--spring.datasource.username=sa",
        "--spring.profiles.active=test", "--shop.redis.host=127.0.0.1", "--shop.redis.port=" + redis.getBindPort(), "--shop.payments.webhook-secret=" + SECRET);
    clock = bean(TestClock.class);
    gateway = bean(FakeGateway.class);
    mails = gateway.mails;
  }

  public <T> T bean(Class<T> type) { return ctx.getBean(type); }
  public JdbcClient db() { return bean(JdbcClient.class); }

  /** A product with stock. */
  public void product(String sku, String name, long rupees, int available) {
    bean(Catalog.class).add(new Product(sku, name, Money.rupees(rupees), true));
    bean(Stock.class).deliver(sku, available);
  }

  public Reply send(String method, String path, String json, String... headers) throws Exception {
    int port = ((WebServerApplicationContext) ctx).getWebServer().getPort();
    var r = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path))
        .method(method, json == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json));
    if (json != null) r.header("Content-Type", "application/json");
    if (headers.length > 0) r.headers(headers);
    var res = http.send(r.build(), HttpResponse.BodyHandlers.ofString());
    return new Reply(res.statusCode(), res.body(), res.headers());
  }
  public Reply put(UUID cart, String sku, int quantity) throws Exception { return send("PUT", "/carts/" + cart + "/items/" + sku, "{\"quantity\":" + quantity + "}"); }
  public Reply order(UUID cart, String key, long expectedPaise) throws Exception {
    return send("POST", "/orders", "{\"cart\":\"" + cart + "\",\"email\":\"asha@corp.in\",\"expectedTotal\":{\"paise\":" + expectedPaise + "}}", "Idempotency-Key", key);
  }
  public Reply pay(String order, String key, String card) throws Exception {
    return send("POST", "/orders/" + order + "/payments", "{\"cardToken\":\"" + card + "\"}", "Idempotency-Key", key);
  }

  @Override public void close() {
    ctx.close();
    try { redis.stop(); } catch (java.io.IOException e) { throw new java.io.UncheckedIOException(e); }
  }

  static final String V1 = """
${V1.split('\n').map(l => l ? '      ' + l : '').join('\n')}
      """;
}

@Configuration
class TestBeans {
  @Bean @Primary TestClock testClock() { return new TestClock(); }
  @Bean FakeGateway fakeGateway() { return new FakeGateway(); }
}`,
  'TestClock.java': J`package shop;

import java.time.*;

public class TestClock extends Clock {
  private volatile Instant now = Instant.parse("2026-04-01T06:00:00Z");
  public void forward(Duration d) { now = now.plus(d); }
  @Override public Instant instant() { return now; }
  @Override public ZoneId getZone() { return ZoneOffset.UTC; }
  @Override public Clock withZone(ZoneId zone) { return Clock.fixed(now, zone); }
}`,
  'FakeGateway.java': J`package shop;

import java.util.*;
import java.util.concurrent.*;
import shop.notifications.Mailer;
import shop.payments.PaymentGateway;
import shop.shared.Money;

/** A provider with moods. Card “tok_ok” pays, “tok_no” is declined, “tok_lost” pays but the answer gets lost, “tok_down” never arrives. */
public class FakeGateway implements PaymentGateway, Mailer {
  public final Map<UUID, Outcome> known = new ConcurrentHashMap<>();
  public final List<UUID> refunds = new CopyOnWriteArrayList<>();
  public final List<String> mails = new CopyOnWriteArrayList<>();
  /** Runs while a charge is under way; tests use it to look at the state in the middle. */
  public volatile Runnable during = () -> { };

  @Override public Outcome charge(UUID payment, Money amount, String cardToken) {
    during.run();
    if (cardToken.equals("tok_down")) throw new IllegalStateException("connection refused");
    Outcome o = known.computeIfAbsent(payment, p -> cardToken.equals("tok_no") ? Outcome.DECLINED : Outcome.CAPTURED);
    if (cardToken.equals("tok_lost")) throw new IllegalStateException("read timed out");
    return o;
  }
  @Override public Optional<Outcome> find(UUID payment) { return Optional.ofNullable(known.get(payment)); }
  @Override public void refund(UUID payment) { if (!refunds.contains(payment)) refunds.add(payment); }
  @Override public void send(String to, String subject, String text) { mails.add(to + ": " + text); }

  public long charged() { return known.values().stream().filter(o -> o == Outcome.CAPTURED).count(); }
}`,
};

const LIB = 'Spring Boot 4.2 + JDBC + Test Slices + Hikari (H2) + Spring Data Redis 4.2 + Jedis';

const without = (...names) => Object.keys(files).filter(f => !names.includes(f));
const ALL = Object.keys(files);

export default {
  min: 480,
  ref: 'Kleppmann “Designing Data-Intensive Applications” · Stripe API reference (idempotent requests, webhooks) · Spring Boot 4.2, Spring Data Redis and Spring Modulith reference documentation · Docker documentation',
  brief: 'A small company sells lamps and pens and wants its own **online shop**. One team, one application, but real money: two customers must not buy the last lamp, a double click must not order twice, and a payment must never be charged a second time because an answer got lost. You will build a **modular monolith**: a catalogue, a cart in Redis, stock that stays correct under load, orders with prices that do not change afterwards, payments through an unreliable provider, and at the end a Docker setup that starts everything. You need basic Java, SQL and Spring.',
  met: ['Modules', 'Tables', 'Promises kept', 'Stage'],
  files, lib: LIB, pkg: 'shop',
  nodes: {
    bot: { k: 'user', x: 85, y: 75, l: 'Another buyer', n: 1 },
    cust: { k: 'user', x: 85, y: 190, l: 'Customer', n: 1 },
    prov: { x: 85, y: 305, l: 'Provider', i: 'dollar', sub: 'takes the money', w: 160 },
    cart: { x: 320, y: 75, l: 'cart', i: 'folder', sub: 'what I want', w: 150 },
    ord: { x: 320, y: 190, l: 'orders', i: 'doc', sub: 'what was agreed', w: 150 },
    pay: { x: 320, y: 305, l: 'payments', i: 'lock', sub: 'who has paid', w: 150 },
    redis: { k: 'db', x: 550, y: 75, l: 'Redis', i: 'bolt', sub: 'expires', w: 140, h: 66 },
    cat: { x: 550, y: 190, l: 'catalog', i: 'grid', sub: 'what, how much', w: 150 },
    stk: { x: 550, y: 305, l: 'stock', i: 'layers', sub: 'how many left', w: 150 },
    mails: { x: 820, y: 75, l: 'notifications', i: 'chat', sub: 'thank you', w: 165 },
    pg: { k: 'db', x: 820, y: 245, l: 'PostgreSQL', i: 'db', sub: 'one database', w: 170, h: 76 },
    line: { k: 'chips', x: 500, y: 410, w: 900, l: 'STEP BY STEP', c: ['—'] },
    note: { k: 'text', x: 500, y: 490, w: 900, l: 'NOTE', t: '—' },
  },
  steps: [
    // ───────────── 1 · The problem
    { ph: '1 · The problem', n: 'Real money', tag: 'SETUP', h: 'A shop is easy until two people click at once',
      p: ['Products in a table, a button, an order: you could have that on Friday. The interesting part begins on Saturday. Two people buy the last lamp in the same second. Somebody clicks “Buy” twice because the page is slow. The payment provider takes the money, and the connection breaks before we hear about it.',
          'None of this is rare. With a thousand orders a day, something that happens “once in ten thousand” happens every ten days, and each time a person has paid too much or gets nothing. This project is about these moments.'],
      c: ['key', 'A shop is not judged by the normal case. It is judged by what happens to the money when something goes wrong.'],
      show: ['bot', 'cust', 'ord', 'stk', 'pg', 'prov', 'note'], f: [['bot', 'ord', 'bad', ''], ['cust', 'ord', 'good', 'buy'], ['ord', 'prov', 'bad', ''], ['stk', 'pg', 'good', '']], o: { note: { t: 'One lamp left, two buyers, and a provider that sometimes does not answer' } }, m: ['0', '0', '0', 'problem'] },
    { ph: '1 · The problem', n: 'Three promises', tag: 'CONCEPT', h: 'What the shop guarantees',
      p: ['Before we talk about technology, let us write down what must **always** be true, whatever happens. These sentences can be checked by a test and understood by the owner of the shop.',
          'Everything else may fail once in a while. A cart may get lost, a mail may arrive late, a page may be slow. Knowing what may fail is as valuable as knowing what may not, because guarantees cost effort and speed.'],
      table: [['Promise', 'Kept by', 'Phase'], ['We never sell more than we have', 'a conditional update', 'Stock'], ['One click, one order, however often it arrives', 'an idempotency key', 'Orders'], ['Nobody pays twice, and nobody pays for nothing', 'states, unique keys, reconciliation', 'Payments'], ['The customer pays the price they saw', 'comparison and snapshot', 'Orders']],
      c: ['tip', 'In an interview, ask for the invariants first. They decide the design; the number of users only decides its size.'], learn: [['h', 'rest', 'payments-api'], ['b', 'lld-shopping-cart'], ['h', 'sys', 'design-payment']] },
    { ph: '1 · The problem', n: 'One or many', h: 'Your turn: how many services?',
      p: ['Four developers, a new product, a few hundred orders a day to begin with. A new colleague suggests eight microservices, “so that we do not have to rebuild it later”.'],
      task: { k: 'mcq', q: 'What do you recommend?',
        opts: ['One application with clearly separated modules, and splitting only when there is a concrete reason', 'Eight services, because rebuilding later is impossible', 'One application without any structure, it is only a small shop', 'One service per developer'],
        ans: 0, why: { 1: 'The borders between the parts are guesswork at this point. Between services, a wrong border is expensive to move.', 2: 'In a year, everything depends on everything.', 3: 'Teams change, and so do the responsibilities. The product should not follow the seating plan.' },
        learn: [['b', 'monolith-to-microservices'], ['h', 'sys', 'microservices'], ['b', 'clean-hexagonal']],
        hint: 'Placing an order touches cart, prices, stock and orders. What makes sure that all or nothing happens, in one application, and between eight?',
        answer: 'A **modular monolith**. Reserving goods and storing the order is one database transaction here. Between services, the same thing is a saga with compensations; you will build one in P5, and then you will know what you were spared. The modules keep the door open: whoever has clean borders inside one application can cut along them later.' } },
    { ph: '1 · The problem', n: 'Roadmap', tag: 'SETUP', h: 'How this project works',
      p: ['Each phase makes one promise true. Three code tasks are plain Java and run in your browser. The others are marked **Needs Spring Boot**: run them on your JDK and paste the last line back. In our examples, H2 plays PostgreSQL and a small Redis runs inside the test process, so you need no installation; the last phase puts the real ones into containers.',
          'To follow along: start.spring.io with *Spring Web, JDBC API, Spring Data Redis (Jedis), Validation, Flyway, PostgreSQL* and *Docker Compose Support*. The files go into packages, one per module: `shop.catalog`, `shop.cart` and so on.'],
      table: [['Phase', 'Result'], ['Modules', 'borders that a test checks'], ['Money & catalogue', 'amounts that add up'], ['Cart', 'a Redis hash that expires'], ['Stock', 'no overselling'], ['Orders', 'snapshot, idempotency, time limit'], ['Payments', 'three outcomes, webhook, reconciliation'], ['Ship it', 'image, compose, monitoring']],
      learn: [['b', 'boot-basics'], ['b', 'redis-java']] },

    // ───────────── 2 · Modules
    { ph: '2 · Modules', n: 'Six parts', tag: 'CONCEPT', h: 'A module is a package with a small door',
      p: ['Each module owns its tables, and nobody else reads or writes them. Its door is a class or two that are `public`; everything else is package-private. Java itself then prevents that somebody “quickly” uses the inside from elsewhere: it does not compile.',
          'Cut by **business area**, not by layer. With `controllers`, `services` and `repositories` as packages, every change touches all three and everything must be public. With `cart` and `payments`, a change usually stays in one place.'],
      table: [['Module', 'Owns', 'Public'], ['`catalog`', '`product`', '`Catalog`, `Product`'], ['`stock`', '`stock`', '`Stock`'], ['`cart`', 'Redis `cart:*`', '`Carts`'], ['`orders`', '`orders`, `order_line`', '`Orders`, `Order`, `OrderPaid`'], ['`payments`', '`payment`', '`PaymentGateway`'], ['`notifications`', 'nothing', '`Mailer`'], ['`shared`', '`idempotency_key`', '`Money`, `Idempotency`, `ShopException`']],
      c: ['key', 'If everything is public, you have packages, not modules.'], learn: [['b', 'access-packages'], ['b', 'coupling-cohesion'], ['b', 'ddd-strategic']],
      show: ['cust', 'cart', 'ord', 'pay', 'cat', 'stk', 'mails', 'note'], f: [['cart', 'cat', 'good', ''], ['ord', 'cart', 'good', ''], ['ord', 'cat', 'good', ''], ['ord', 'stk', 'good', ''], ['pay', 'ord', 'good', '']], o: { note: { t: 'An arrow means “uses”. There is no circle.' } }, m: ['6 + shared', '0', '0', 'modules'] },
    { ph: '2 · Modules', n: 'The wrong arrow', h: 'Your turn: who tells whom?',
      p: ['When an order has been paid, the customer gets a mail. The simplest way: the class `Orders` calls `mailer.send(…)`. Next month the accounting wants to know about paid orders as well, then the warehouse, then the bonus programme.'],
      task: { k: 'mcq', q: 'How do you connect them so that `orders` does not have to change each time?',
        opts: ['`orders` publishes the event `OrderPaid`, and whoever is interested listens', '`orders` calls every interested module in turn', 'The other modules look into the table `orders` every minute', 'All modules share one class with global variables'],
        ans: 0, why: { 1: 'Then the most important module depends on all the less important ones, and an error in the bonus programme stops the orders.', 2: 'Now everybody depends on our columns, and nobody knows it.', 3: 'Impossible to test, and wrong as soon as two requests run at the same time.' },
        learn: [['b', 'events'], ['b', 'dp-observer'], ['b', 'design-principles']],
        hint: 'Which of the two could exist without the other: an order without a mail, or a thank-you mail without an order?',
        answer: 'The arrow points from the unimportant to the important: `notifications` knows `orders`, not the other way round. An event says **what has happened**, in the past tense, and not what somebody should do. The listener runs after the commit, so nobody is thanked for an order that has been rolled back.',
        sol: { fa: [['mails', 'ord', 'acc2', 'listens']] } } },
    { ph: '2 · Modules', n: 'Borders with a test', tag: 'SOLUTION', h: 'Let the build watch over it',
      p: ['Package-private classes stop the crudest violations. They do not stop circles: `catalog` could start using `orders` tomorrow, because `Orders` is public. After that, neither can be understood or taken out without the other.',
          'Spring Modulith reads the compiled classes and knows the convention: each package directly below the application is a module. The program lists who uses whom and calls `verify()`, which fails for circles and for access to the inside of another module. In your project, this is a test of three lines.'],
      code: { name: 'ModulesDemo.java', lib: LIB + ' + Spring Modulith 2.2 + ArchUnit', given: ALL, src: J`package shop;

import java.util.*;
import java.util.stream.Collectors;
import org.springframework.modulith.core.ApplicationModules;

class ModulesDemo {
  public static void main(String[] args) {
    var modules = ApplicationModules.of(ShopApplication.class);
    modules.stream().sorted(Comparator.comparing(m -> m.getIdentifier().toString())).forEach(m -> {
      var uses = m.getDirectDependencies(modules).stream().map(d -> d.getTargetModule().getIdentifier().toString()).collect(Collectors.toCollection(TreeSet::new));
      System.out.println(m.getIdentifier() + " uses " + uses);
    });
    modules.verify();
    System.out.println("no circles, no access to the inside");
  }
}`, out: "cart uses [catalog, shared]\ncatalog uses [shared]\nnotifications uses [orders]\norders uses [cart, catalog, shared, stock]\npayments uses [orders, shared]\nshared uses []\nstock uses [shared]\nno circles, no access to the inside" },
      c: ['tip', 'Look at `stock` and `catalog`: they use nothing but `shared`. These would be the easiest ones to take out one day.'], learn: [['b', 'monolith-to-microservices'], ['b', 'testing-hard-things']] },
    { ph: '2 · Modules', n: 'One join away', h: 'Your turn: the quick query',
      p: ['A list of orders should show the number still in stock. All tables are in the same database, and a colleague writes one SQL statement in `orders` that joins `order_line` with `stock`. It is fast and correct.'],
      task: { k: 'mcq', q: 'What do you say in the review?',
        opts: ['`orders` now depends on the columns of `stock`: ask the module through its class, with one call for all skus', 'Fine, a database is made for joins', 'Joins are always slower than several queries', 'Put all tables into one module, then the problem is gone'],
        ans: 0, why: { 1: 'It is. The question is who has to be asked when a column changes.', 2: 'The opposite is usually true.', 3: 'Then there are no modules any more.' },
        learn: [['b', 'monolith-to-microservices'], ['b', 'coupling-cohesion'], ['b', 'n-plus-one']],
        hint: 'What happens to this query when `stock` gets a column for each warehouse?',
        answer: 'The database is the back door through which modules grow together unnoticed, because no compiler sees it. So the rule is: **own tables only**. `Catalog.find(skus)` shows how to do it without a query per row: ask for many at once. For large reports, which really need everything, build a separate read model instead of making an exception for everybody.' } },

    // ───────────── 3 · Money & catalogue
    { ph: '3 · Money & catalogue', n: 'No double', h: 'Your turn: how do you store ₹19.90?',
      p: ['`0.1 + 0.2` gives `0.30000000000000004` in Java, because a `double` stores binary fractions, and 0.1 is not one. An amount consists of a number and a currency, and there is a smallest unit.'],
      task: { k: 'mcq', q: 'Which representation do we choose for prices in one currency?',
        opts: ['A record `Money` with a `long` in the smallest unit: 1990 paise', '`double`, rounded for display', '`float`, because prices are small', 'A `String`, exactly as it was typed'],
        ans: 0, why: { 1: 'The error is then in the sum, and one day the invoice does not match its own lines.', 2: 'Even less precise: a `float` cannot count every single paisa beyond ₹1,67,772.16.', 3: 'You cannot calculate with it, and `9` is larger than `10`.' },
        learn: [['b', 'floating-point'], ['b', 'bigdecimal-biginteger'], ['b', 'records']],
        hint: 'Which numbers does a computer always calculate exactly?',
        answer: 'Whole numbers in the smallest unit are exact, small and fast, and payment providers use them as well. `BigDecimal` is equally correct and better for tax rates and exchange rates. The **type** matters more than the representation: a `Money` cannot be added to a quantity by accident, and the overflow check (`addExact`) lives in one place.' } },
    { ph: '3 · Money & catalogue', n: 'Share out', h: 'Your turn: ₹100 for three',
      p: ['A discount of ₹100 applies to an order with three lines. When somebody returns one of them, we have to know **its** share. A third of ₹100 is ₹33.33, three times that is ₹99.99, and one paisa has disappeared. Over a year, the accounting looks for a few hundred rupees that nobody took.'],
      task: { k: 'code', q: 'Write `split(weights)`: divide the amount in proportion to the weights and round **down**; then give the missing paise, one each, to the parts with the largest remainder (in case of a tie, the earlier one). The parts always add up to the whole.',
        code: { pkg: 'shop.shared', starter: files['Money.java'].replace(/    long all = sum\(weights\)[\s\S]*?toList\(\);\n  }\n\n  @Override public int/, `    long all = sum(weights).paise();
    return weights.stream().map(w -> new Money(Math.round((double) paise * w.paise() / all))).toList();      // TODO
  }

  @Override public int`), tests: J`List<Money> three = List.of(Money.rupees(5), Money.rupees(5), Money.rupees(5));
checkEq(List.of(new Money(3334), new Money(3333), new Money(3333)), Money.rupees(100).split(three), "₹100 for three equal lines");
checkEq(List.of(new Money(2), new Money(1), new Money(0)), new Money(3).split(List.of(new Money(60), new Money(30), new Money(10))), "3 paise: the shares are 1.8, 0.9 and 0.3");
checkEq(List.of(new Money(0), new Money(1)), new Money(1).split(List.of(new Money(1), new Money(2))), "one paisa goes to the larger part");
checkEq(List.of(Money.ZERO, Money.ZERO), Money.ZERO.split(List.of(new Money(1), new Money(2))), "nothing to share");
checkEq(List.of(Money.rupees(7)), Money.rupees(7).split(List.of(new Money(3))), "one line gets everything");
var random = new Random(42);
for (int i = 0; i < 2000; i++) {
  var weights = new ArrayList<Money>();
  for (int k = 0, n = 1 + random.nextInt(8); k < n; k++) weights.add(new Money(1 + random.nextInt(500_000)));
  Money amount = new Money(random.nextInt(100_000));
  var parts = amount.split(weights);
  checkEq(amount, Money.sum(parts), "the parts add up to the whole");
  long all = Money.sum(weights).paise();
  for (int k = 0; k < parts.size(); k++) {
    double exact = (double) amount.paise() * weights.get(k).paise() / all;
    check(Math.abs(parts.get(k).paise() - exact) < 1.000001, "nobody is off by more than one paisa");
  }
}`, solution: files['Money.java'] },
        learn: [['b', 'operators-precedence'], ['b', 'comparable-comparator'], ['b', 'bigdecimal-biginteger']],
        hint: 'With whole numbers: `amount * weight / all` is the part, and `amount * weight % all` is its remainder. Count what is missing, sort the positions by remainder, and hand it out.',
        answer: 'This is the *largest remainder method*, which is also used to turn votes into seats. Note the test with random numbers: it does not know the results, but it knows what must **always** be true. Such a property test finds cases that you would not have thought of.',
        sol: { m: ['6 + shared', '1', '0', 'money'] } } },
    { ph: '3 · Money & catalogue', n: 'The catalogue', tag: 'SOLUTION', h: 'Many readers, few changes',
      p: ['The catalogue is read a thousand times for every change. `page` uses **keyset paging**: “the next 20 after this sku” instead of “skip 4,000 and give me 20”, so page 200 is as fast as page 1. `find` fetches many products with one query, which the cart and the orders need.',
          'A product is never deleted, only set to `active = false`. Orders from last year still refer to it, and so does the invoice in the customer’s mailbox.'],
      code: { file: 'Catalog.java' }, learn: [['b', 'pagination-sorting'], ['h', 'rest', 'pagination'], ['b', 'jooq-mybatis-jdbc-client']],
      show: ['cust', 'cat', 'pg', 'note'], f: [['cust', 'cat', 'good', 'GET /products'], ['cat', 'pg', 'good', '']], o: { note: { t: 'GET /products?after=lamp&size=20' } }, m: ['6 + shared', '1', '0', 'catalogue'] },
    { ph: '3 · Money & catalogue', n: 'Would a cache help?', h: 'Your turn: do the numbers',
      p: ['During a sale, the product pages are requested **2,000 times per second**. PostgreSQL can do that, but it also has to handle the orders. With a cache in Redis, 97 percent of the requests find the product there.'],
      task: { k: 'num', q: 'How many requests per second still reach the database?', calc: '2000*0.03', tol: 0.01, unit: 'requests/s',
        learn: [['h', 'sys', 'caching-basics'], ['h', 'sys', 'cache-patterns'], ['b', 'spring-cache']],
        ok: '3 percent of 2,000.',
        hint: 'Count the misses, not the hits.',
        answer: '**60 per second.** Look at the misses: from 97 to 98 percent sounds like nothing, but it takes a third of the load away. The danger is the moment when the cache is empty, after a restart or when a popular entry expires: then all 2,000 hit the database at once (*cache stampede*). Let one request load it while the others wait, and vary the lifetimes a little. We leave the cache out until measurements ask for it.' } },
    { ph: '3 · Money & catalogue', n: 'An old price', h: 'Your turn: where may a price be cached?',
      p: ['Suppose the product pages come from a cache that lives for 60 seconds. The price of the lamp is raised from ₹1,499 to ₹1,799. For up to a minute, customers see the old one.'],
      task: { k: 'mcq', q: 'Which rule keeps the shop correct nevertheless?',
        opts: ['Pages may show a cached price; placing the order reads the price from the database and compares it with the one the customer saw', 'Never cache prices', 'Place the order with the price from the cache, then it matches the page', 'Take the price from the request, the customer has seen it after all'],
        ans: 0, why: { 1: 'Safe, but it gives up the largest saving because of one moment that can be checked.', 2: 'The cache may have expired in between, and two instances may see different prices.', 3: 'Then the customer sets the price. Somebody will send ₹1.' },
        learn: [['h', 'sys', 'cache-invalidation'], ['b', 'spring-cache'], ['b', 'lld-shopping-cart']],
        hint: 'At which moment does a price become binding?',
        answer: 'Being out of date is fine for **showing** and not for **deciding**. The order reads fresh values within its transaction. The request contains `expectedTotal`, not to calculate with it, but to notice a difference: then we answer 409, and the customer confirms the new price. Never trust an amount from the client, but do compare with it.' } },

    // ───────────── 4 · Cart
    { ph: '4 · Cart', n: 'Where does it live?', h: 'Your turn: choose a place for the cart',
      p: ['Carts are changed all the time, mostly by people who never buy. They belong to somebody without a login, should survive the weekend, and after two weeks nobody misses them. Several instances of the application serve the same customer.'],
      task: { k: 'mcq', q: 'Which place fits best?',
        opts: ['Redis, with an expiry date that moves with every change', 'A `HashMap` in the application', 'The HTTP session in Tomcat’s memory', 'PostgreSQL, in the same transaction as the orders'],
        ans: 0, why: { 1: 'It is gone at every release, and the second instance does not know it.', 2: 'The same problem under another name.', 3: 'Possible, and the right choice if you want to analyse abandoned carts. But then you clean up millions of rows that nobody needs.' },
        learn: [['b', 'redis-java'], ['b', 'nosql-landscape'], ['h', 'sys', 'stateless-tier']],
        hint: 'What happens at a deployment, and who removes the abandoned ones?',
        answer: '**Redis**: shared by all instances, fast, and it deletes by itself. The price is that a cart can get lost if Redis fails, and we have allowed exactly that: it is not among our promises. The moment the customer clicks “Buy”, everything goes into PostgreSQL.',
        sol: { show: ['cust', 'cart', 'redis', 'cat', 'pg', 'note'], f: [['cust', 'cart', 'good', 'PUT'], ['cart', 'redis', 'good', ''], ['cart', 'cat', 'good', ''], ['cat', 'pg', 'good', '']], o: { note: { t: 'The cart may be lost. The order may not.' } } } } },
    { ph: '4 · Cart', n: 'A hash', tag: 'CONCEPT', h: 'One key per cart, one field per product',
      p: ['Redis stores values under keys, and a value can be more than a text. A **hash** is a small map: the field is the sku, the value is the quantity. One line can be changed without reading and writing the whole cart, so two browser tabs do not overwrite each other.',
          'With the cart as one JSON text, each change would be “read, modify, write back”, and the slower of two tabs would win: the lost update from P2 again. The names and prices are not in there on purpose. The cart says what somebody **wants**; what it costs is decided by the catalogue.'],
      code: { title: 'SHELL', name: 'redis-cli', src: `> HSET cart:7f3a lamp 1
(integer) 1
> HSET cart:7f3a pen 3
(integer) 1
> EXPIRE cart:7f3a 1209600
(integer) 1
> HGETALL cart:7f3a
1) "lamp"
2) "1"
3) "pen"
4) "3"` },
      c: ['key', 'Choose the structure so that a change touches only what has changed.'], learn: [['b', 'redis-java'], ['b', 'spring-data-redis-mongo'], ['h', 'sys', 'lost-updates-write-skew']], m: ['6 + shared', '1', '0', 'cart'] },
    { ph: '4 · Cart', n: 'Add or set', h: 'Your turn: one more pen',
      p: ['The customer clicks “+” and the quantity goes from 2 to 3. On the train the connection breaks, and the browser sends the request again.'],
      task: { k: 'mcq', q: 'Which request survives the repetition?',
        opts: ['`PUT /carts/7f3a/items/pen` with `{"quantity": 3}`', '`POST /carts/7f3a/items/pen/increment`', '`POST /carts/7f3a/items` with `{"sku": "pen", "add": 1}`', '`GET /carts/7f3a/add?sku=pen`'],
        ans: 0, why: { 1: 'Sent twice, it adds two.', 2: 'The same problem: a difference instead of a result.', 3: 'And here even a preview in a chat program adds a pen.' },
        learn: [['h', 'rest', 'safe-idempotent'], ['b', 'idempotency-etags']],
        hint: 'What is the state after the request has been carried out twice?',
        answer: 'Send the **result**, not the change. “The quantity is 3” can arrive as often as it likes. Whenever you can phrase an operation in this way, you need no further protection against repetitions. For placing an order it does not work, because each order is something new; that is why it needs a key later on.' } },
    { ph: '4 · Cart', n: 'Set a quantity', h: 'Your turn: write to Redis',
      p: ['`redis.opsForHash()` offers `put`, `delete`, `size`, `hasKey` and `entries`; `redis.expire(key, duration)` sets the expiry. The key is `cart:<id>`.'],
      task: { k: 'code', q: 'Write `set(cart, sku, quantity)`. From 0 to 99, otherwise `ShopException.refused`. 0 removes the line. At most 50 different products, but changing one that is already in there always works. After each change, the cart lives for another 14 days.',
        code: { lib: LIB, pkg: 'shop.cart', imports: 'import shop.*;\nimport shop.shared.*;\nimport org.springframework.data.redis.core.StringRedisTemplate;', given: without('Carts.java'), starter: files['Carts.java'].replace(/    if \(quantity < 0[\s\S]*?LIFETIME\);\n/, `    redis.<String, String>opsForHash().increment(key(cart), sku, quantity);      // TODO
`), tests: J`try (var app = new TestApp()) {
  var carts = app.bean(Carts.class);
  var redis = app.bean(StringRedisTemplate.class);
  UUID id = UUID.randomUUID();
  String key = "cart:" + id;
  checkEq(Map.of(), carts.lines(id), "an unknown cart is an empty one");
  carts.set(id, "pen", 2);
  carts.set(id, "pen", 3);
  carts.set(id, "pen", 3);
  checkEq(Map.of("pen", 3), carts.lines(id), "set, not add: a repetition changes nothing");
  checkEq("3", redis.opsForHash().get(key, "pen"), "a hash with the sku as field");
  long ttl = redis.getExpire(key);
  check(ttl > 14 * 86400 - 60 && ttl <= 14 * 86400, "lives for 14 days: " + ttl);
  redis.expire(key, Duration.ofMinutes(1));
  carts.set(id, "lamp", 1);
  check(redis.getExpire(key) > 13 * 86400, "every change prolongs it");
  carts.set(id, "pen", 0);
  checkEq(Map.of("lamp", 1), carts.lines(id), "0 removes the line");
  checkEq(false, redis.opsForHash().hasKey(key, "pen"), "really removed, not stored as 0");
  for (int bad : new int[] {-1, 100}) {
    try { carts.set(id, "lamp", bad); check(false, "accepted " + bad); } catch (ShopException e) { checkEq(ShopException.Kind.REFUSED, e.kind(), "refused"); }
  }
  carts.set(id, "lamp", 99);
  for (int i = 1; i < 50; i++) carts.set(id, "p" + i, 1);
  try { carts.set(id, "one-too-many", 1); check(false, "51 products accepted"); } catch (ShopException e) { check(true, "full"); }
  carts.set(id, "p7", 5);
  checkEq(5, carts.lines(id).get("p7"), "a product in a full cart can still be changed");
  checkEq(50, carts.lines(id).size(), "50 products");
}`, solution: files['Carts.java'] },
        learn: [['b', 'redis-java'], ['b', 'spring-data-redis-mongo']],
        hint: 'Check the quantity first. Delete for 0. Ask `size` and `hasKey` before you `put`, and call `expire` at the end.',
        answer: 'Between the question about the size and the `put` there is a gap: with two simultaneous requests, a cart can end up with 51 lines. Here that does no harm, so we leave it. If it mattered, a small **Lua script** would do both in Redis in one step. Between `put` and `expire` there is a gap too: if the process dies there, a new cart lives forever. Decide consciously which gaps you accept, and write it down.' } },
    { ph: '4 · Cart', n: 'The cart at work', tag: 'SOLUTION', h: 'Today’s price, not yesterday’s',
      p: ['The controller fetches the quantities from Redis and **all** products with a single query, and calculates. When the price in the catalogue changes, the cart shows the new one at the next request.',
          'The id of the cart is a random `UUID` that the browser keeps. Whoever knows it can change the cart, which is acceptable for pens. As soon as an address or an account is involved, you need the login from P3.'],
      code: { name: 'CartDemo.java', lib: LIB, given: ALL, src: J`package shop;

import java.util.UUID;
import shop.catalog.Catalog;
import shop.shared.Money;

class CartDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      app.product("lamp", "Desk lamp", 1499, 5);
      app.product("pen", "Pen", 20, 100);
      UUID cart = UUID.randomUUID();
      app.put(cart, "lamp", 1);
      show("lamp and pens ", app.put(cart, "pen", 3));
      show("sent again    ", app.put(cart, "pen", 3));
      app.bean(Catalog.class).changePrice("lamp", Money.rupees(1799));
      show("new price     ", app.send("GET", "/carts/" + cart, null));
      var r = app.put(cart, "sofa", 1);
      System.out.println("a sofa         " + r.status() + " " + r.json().get("detail").asString());
      System.out.println("100 pens       " + app.put(cart, "pen", 100).json().get("detail").asString());
    }
  }
  static void show(String what, TestApp.Reply r) {
    var line = new StringBuilder(what);
    r.json().get("lines").forEach(l -> line.append(' ').append(l.get("quantity")).append(" × ").append(l.get("sku").asString()).append(','));
    System.out.println(line + " subtotal " + new Money(r.json().at("/subtotal/paise").asLong()));
  }
}`, out: "lamp and pens  1 × lamp, 3 × pen, subtotal ₹1559.00\nsent again     1 × lamp, 3 × pen, subtotal ₹1559.00\nnew price      1 × lamp, 3 × pen, subtotal ₹1859.00\na sofa         404 no such product: sofa\n100 pens       a quantity from 0 to 99, please" },
      c: ['tip', 'Tell the customer when a price has changed since they put the product into the cart. It is honest, and it prevents surprises at the end.'], learn: [['b', 'dtos-mapping'], ['b', 'n-plus-one']] },
    { ph: '4 · Cart', n: 'Redis is full', h: 'Your turn: what does Redis throw away?',
      p: ['Redis keeps everything in memory. When the limit is reached, a setting decides what happens. The same Redis is later to hold a product cache as well, which can be rebuilt at any time.'],
      task: { k: 'mcq', q: 'The operations team has set `maxmemory-policy allkeys-lru`: remove whatever has not been used for the longest time. What does that mean for us?',
        opts: ['Carts can disappear although their 14 days are not over; keep cache and carts in separate instances', 'Nothing: keys with an expiry are never removed early', 'Redis stops accepting writes', 'Only the product cache is affected'],
        ans: 0, why: { 1: 'An expiry is a latest date, not a guarantee.', 2: 'That would be `noeviction`.', 3: 'Redis does not know what is a cache and what is a cart.' },
        learn: [['h', 'sys', 'eviction-policies'], ['b', 'redis-java']],
        hint: '`allkeys`: which keys does that include?',
        answer: 'One Redis with two jobs has one policy for both. For a **cache**, removing old entries is right. For **data**, you want `noeviction`, an alarm at 80 percent of the memory, and persistence (AOF) so that a restart does not empty the carts. Two small instances are cheaper than the explanation to the customers.' } },

    // ───────────── 5 · Stock
    { ph: '5 · Stock', n: 'The last lamp', tag: 'PROBLEM', h: 'Read, check, write: three steps with two gaps',
      p: ['The obvious code reads the number, checks it in Java, and writes the new one. Asha’s request reads “1 left”. Ravi’s request reads “1 left”. Both check, both are satisfied, both write 0. Two orders, one lamp.',
          'A transaction alone does **not** prevent that. At the usual level `READ COMMITTED`, both transactions may read the same value, and nothing contradicts the second write. `synchronized` does not help either as soon as there are two instances of the application.'],
      code: { title: 'JAVA', norun: true, name: 'looks right, is wrong', src: J`@Transactional
void reserve(String sku, int n) {
  int left = db.sql("select available from stock where sku = ?").param(sku).query(Integer.class).single();
  if (left < n) throw ShopException.refused("not enough in stock: " + sku);
  db.sql("update stock set available = ? where sku = ?").params(left - n, sku).update();       // based on an old value
}` },
      c: ['warn', '`@Transactional` means “all or nothing”. It does not mean “alone in the world”.'], learn: [['h', 'sys', 'lost-updates-write-skew'], ['h', 'sql', 'isolation-levels'], ['b', 'transaction-pitfalls']],
      show: ['bot', 'cust', 'ord', 'stk', 'pg', 'line', 'note'], f: [['bot', 'ord', 'bad', ''], ['cust', 'ord', 'bad', 'buy'], ['ord', 'stk', 'bad', ''], ['stk', 'pg', 'bad', '']], o: { line: { c: ['A reads 1', 'B reads 1', 'A writes 0', 'B writes 0', 'two lamps sold'], l: 'WHO IS FIRST?' }, note: { t: 'Between reading and writing, the world goes on' } }, m: ['6 + shared', '2', '0', 'stock'] },
    { ph: '5 · Stock', n: 'Ways out', h: 'Your turn: which ones work?',
      p: ['Five suggestions from the team. The application runs in two instances.'],
      task: { k: 'multi', q: 'Which of them reliably prevent overselling? (select all that apply)',
        opts: ['`update stock set available = available - ? where sku = ? and available >= ?`, then look at the number of rows', '`select … for update` before checking', 'A `version` column as in P2, with a retry', '`synchronized` on the method', 'Check twice, once before and once after the write'],
        ans: [0, 1, 2], learn: [['b', 'caching-locking'], ['h', 'sql', 'locking-deadlocks'], ['h', 'sys', 'lost-updates-write-skew']],
        hint: 'Who has to decide so that it holds for two instances?',
        answer: 'The first three let the **database** decide. `for update` locks the row early and holds the lock longer. The version column makes everybody but one repeat, and for a popular lamp nearly everybody is a loser. The conditional `update` is the shortest: question and change in one statement, and the lock lasts from there to the commit. `synchronized` only knows its own process. And the `check (available >= 0)` in the table is the safety net below all of them.' } },
    { ph: '5 · Stock', n: 'Reserve', h: 'Your turn: all or nothing, without a deadlock',
      p: ['An order has several lines. If the third is not available, the first two must be given back; the transaction of the caller does that, if you throw an exception. A second danger: order A takes the lamp and then the pen, order B the pen and then the lamp. Each holds what the other needs: a **deadlock**.'],
      task: { k: 'code', q: 'Write `reserve(quantities)` with one conditional update per product. Throw `ShopException.refused` if there is not enough. Make sure that two orders with the same products in a different order cannot block each other.',
        code: { lib: LIB, pkg: 'shop.stock', imports: 'import shop.*;\nimport shop.shared.*;\nimport java.util.concurrent.*;\nimport org.springframework.transaction.support.TransactionTemplate;', given: without('Stock.java'), starter: files['Stock.java'].replace(/    new TreeMap<>\(quantities\)\.forEach\(\(sku, n\) -> \{\n[\s\S]*?\n    \}\);\n/, `    quantities.forEach((sku, n) -> {                       // TODO
      if (available(sku) < n) throw ShopException.refused("not enough in stock: " + sku);
      db.sql("update stock set available = available - ? where sku = ?").params(n, sku).update();
    });
`).replace('Always in the order of the skus, so that two orders cannot deadlock.', ''), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var stock = app.bean(Stock.class);
  var tx = app.bean(TransactionTemplate.class);
  interface Order { boolean place(Map<String, Integer> q); }
  Order order = q -> { try { tx.executeWithoutResult(s -> stock.reserve(q)); return true; } catch (ShopException e) { return false; } };
  app.product("lamp", "Lamp", 1499, 5);
  app.product("pen", "Pen", 20, 10);
  check(order.place(Map.of("lamp", 2, "pen", 10)), "enough of both");
  checkEq(3, stock.available("lamp"), "lamps left");
  check(!order.place(Map.of("lamp", 1, "pen", 1)), "no pens left");
  checkEq(3, stock.available("lamp"), "the lamp was given back");
  check(!order.place(Map.of("sofa", 1)), "an unknown product");
  check(order.place(Map.of("lamp", 3)), "exactly the rest");
  try { stock.reserve(Map.of("lamp", 1)); check(false, "worked without a transaction"); } catch (org.springframework.transaction.IllegalTransactionStateException e) { check(true, "only inside a transaction"); }

  app.product("a", "A", 10, 1000);
  app.product("b", "B", 10, 1000);
  app.product("last", "Last", 10, 30);
  var ab = new LinkedHashMap<String, Integer>(); ab.put("a", 1); ab.put("b", 1);
  var ba = new LinkedHashMap<String, Integer>(); ba.put("b", 1); ba.put("a", 1);
  var results = new ArrayList<Future<Boolean>>();
  for (int i = 0; i < 400; i++) { var q = i % 2 == 0 ? ab : ba; results.add(pool.submit(() -> order.place(q))); }
  for (var r : results) check(r.get(), "all of these can be fulfilled");
  checkEq(600, stock.available("a"), "nothing lost, nothing sold twice");
  checkEq(600, stock.available("b"), "the same for b");
  results.clear();
  for (int i = 0; i < 200; i++) results.add(pool.submit(() -> order.place(Map.of("last", 1))));
  int sold = 0;
  for (var r : results) if (r.get()) sold++;
  checkEq(30, sold, "200 buyers, 30 pieces");
  checkEq(0, stock.available("last"), "all gone");
}`, solution: files['Stock.java'] },
        learn: [['h', 'sql', 'locking-deadlocks'], ['b', 'liveness'], ['b', 'treemap-navigable']],
        hint: 'Everybody has to take the locks in the **same order**. Which collection sorts by key? And put `available >= ?` into the `where`.',
        answer: 'A fixed order makes the circle impossible: whoever has the lamp may wait for the pen, but nobody who has the pen still wants the lamp. That is the general recipe against deadlocks, in databases as well as with Java locks. `Propagation.MANDATORY` says: only as part of a larger transaction. Called on its own, the method would reserve goods for an order that does not exist.',
        sol: { f: [['bot', 'ord', 'good', ''], ['cust', 'ord', 'good', 'buy'], ['ord', 'stk', 'good', ''], ['stk', 'pg', 'good', '']], o: { line: { c: ['A: 1 row', 'B waits', 'A commits', 'B: 0 rows', 'one lamp sold'] }, note: { t: 'The database asks and changes in one step' } }, m: ['6 + shared', '2', '1', 'stock'] } } },
    { ph: '5 · Stock', n: 'When to reserve', h: 'Your turn: at which moment is it taken?',
      p: ['Goods can be taken out of the stock when somebody puts them into the cart, when the order is placed, or when the money has arrived.'],
      task: { k: 'mcq', q: 'Which moment do we choose, and what does it cost?',
        opts: ['When the order is placed, with a time limit: unpaid orders give their goods back after 15 minutes', 'In the cart: then nobody is ever disappointed', 'After the payment: then nothing is blocked in vain', 'Not at all; whoever comes too late gets an apology'],
        ans: 0, why: { 1: 'Most carts are abandoned. A single visitor could empty the shop without paying.', 2: 'Two people pay for the last lamp, and one gets the money back and an apology.', 3: 'Some large shops do that with goods they can reorder. For the last lamp it breaks our first promise.' },
        learn: [['b', 'lld-order-and-inventory-management'], ['b', 'lld-bookmyshow'], ['h', 'sys', 'design-hotel-booking']],
        hint: 'Which moment shows a serious intention, and lies before the money moves?',
        answer: '**At the order, for a limited time.** It is the same idea as with cinema seats that are held for ten minutes. The cost is a job that cancels unpaid orders, and a new race: the payment can arrive in the very second in which the time runs out. We will meet it again.' } },

    // ───────────── 6 · Orders
    { ph: '6 · Orders', n: 'States', h: 'Your turn: what may follow what?',
      p: ['An order goes through states: `PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`. The allowed steps are part of the business, so they belong in one place and not in `if`s all over the code.'],
      task: { k: 'multi', q: 'Which steps should be allowed? (select all that apply)',
        opts: ['`PENDING_PAYMENT` → `CANCELLED`', '`PAID` → `SHIPPED`', '`DELIVERED` → `REFUNDED`', '`CANCELLED` → `PAID`', '`PENDING_PAYMENT` → `SHIPPED`'],
        ans: [0, 1, 2], learn: [['b', 'enum-state-machines'], ['b', 'dp-state'], ['b', 'switch-evolution']],
        hint: 'After `CANCELLED`, the goods are back on the shelf and perhaps sold to somebody else.',
        answer: 'Nothing follows `CANCELLED`: the goods are gone. If money arrives nevertheless, it must be **paid back**, instead of waking up the order. The enum in the project has a `switch` without `default`: whoever adds a new state gets a compiler error until they have decided what may follow it.' },
      code: { file: 'OrderStatus.java' } },
    { ph: '6 · Orders', n: 'A photograph', h: 'Your turn: what does an order store?',
      p: ['`order_line` has columns for the name and the price, although both are already in `product`. A colleague who has learned about normal forms wants to remove them: “stored twice, that is redundant”.'],
      task: { k: 'mcq', q: 'What do you answer?',
        opts: ['They are different facts: the price **today**, and the price that was **agreed** on that day', 'You are right, a join is enough', 'Copies are faster to read, that is the only reason', 'Then `product` should not have a price'],
        ans: 0, why: { 1: 'After the next price change, last year’s invoice shows a new amount.', 2: 'It is faster too, but we would need it even if it were slower.', 3: 'Then the catalogue would not know what anything costs.' },
        learn: [['h', 'sql', 'denormalization'], ['b', 'immutable-classes'], ['h', 'rest', 'orders-api']],
        hint: 'What should be on the invoice if somebody opens it in a year?',
        answer: 'An order is a **photograph** of an agreement: name, price, discount and shipping as they were. Redundancy means storing the same fact twice; these two only look alike at the beginning. The same goes for the delivery address, which must not change when the customer moves.' } },
    { ph: '6 · Orders', n: 'The invoice', h: 'Your turn: calculate the total',
      p: ['`Pricing.of(lines, coupon)` receives the amount of each line and returns `Totals`. A coupon gives a percentage of the subtotal, up to a maximum: `WELCOME10` is 10 percent, at most ₹200; `DIWALI25` is 25 percent, at most ₹500. Shipping costs ₹49 and is free if the goods cost ₹999 or more **after** the discount.'],
      task: { k: 'code', q: 'Write `of`. The coupon may be `null` or blank (none), in any case and with spaces around it; an unknown one is `ShopException.refused`. `lineDiscounts` shares the discount among the lines with `split`.',
        code: { pkg: 'shop.orders', imports: 'import shop.shared.*;', given: ['Money.java', 'ShopException.java'], starter: files['Pricing.java'].replace(/    Money subtotal = Money\.sum\(lines\), discount[\s\S]*?goods\.plus\(shipping\)\);\n/, `    Money subtotal = Money.sum(lines);
    return new Totals(subtotal, Money.ZERO, List.of(), SHIPPING, subtotal.plus(SHIPPING));      // TODO
`), tests: J`interface Of { List<Money> rupees(long... r); }
Of of = r -> Arrays.stream(r).mapToObj(Money::rupees).toList();
var plain = Pricing.of(of.rupees(200, 300), null);
checkEq(Money.rupees(549), plain.total(), "500 and shipping");
checkEq(List.of(Money.ZERO, Money.ZERO), plain.lineDiscounts(), "no discount, but one entry per line");
checkEq(Money.ZERO, Pricing.of(of.rupees(999), "").shipping(), "free from exactly 999");
checkEq(Money.rupees(49), Pricing.of(List.of(new Money(99899)), " ").shipping(), "998.99 is not enough");
var ten = Pricing.of(of.rupees(1000), " welcome10 ");
checkEq(Money.rupees(100), ten.discount(), "10 percent");
checkEq(Money.rupees(949), ten.total(), "after the discount it is 900, so shipping is due again");
var max = Pricing.of(of.rupees(3000, 1000), "DIWALI25");
checkEq(Money.rupees(500), max.discount(), "at most 500");
checkEq(of.rupees(375, 125), max.lineDiscounts(), "shared in proportion");
checkEq(Money.rupees(3500), max.total(), "4000 - 500, free shipping");
checkEq(Money.sum(max.lineDiscounts()), max.discount(), "the shares add up");
var odd = Pricing.of(List.of(new Money(333), new Money(333), new Money(333)), "WELCOME10");
checkEq(new Money(100), odd.discount(), "99.9 paise are rounded to 100");
checkEq(new Money(100), Money.sum(odd.lineDiscounts()), "and shared without a loss");
try { Pricing.of(of.rupees(100), "FREE100"); check(false, "unknown coupon accepted"); } catch (ShopException e) { checkEq(ShopException.Kind.REFUSED, e.kind(), "refused"); }`, solution: files['Pricing.java'] },
        learn: [['b', 'dp-strategy'], ['b', 'records'], ['b', 'tdd']],
        hint: 'In this order: subtotal, discount (`percent`, then `min`), goods = subtotal − discount, shipping depending on the goods, total.',
        answer: 'Pure functions: amounts in, amounts out, no database, no clock. You can test a hundred cases in a millisecond, and that is worth a lot here, because every argument with a customer is about such an edge. Questions like “free shipping before or after the discount?” are decided by the business and not by the programmer; write the answer into a test.' } },
    { ph: '6 · Orders', n: 'Placing the order', tag: 'SOLUTION', h: 'One transaction, one exception to it',
      p: ['`place` reads the cart, fetches fresh prices, calculates, compares with the amount the customer saw, reserves, stores, and publishes an event. If anything fails, PostgreSQL undoes all of it, including the reservation. This is the transaction we would have to give up with separate services.',
          'Redis is not part of it. If we emptied the cart inside `place` and the commit failed afterwards, the customer would have no order **and** no cart. So a listener empties it after the commit. If the process dies in between, the cart stays full, which is annoying, but harmless.'],
      code: { file: 'Orders.java' }, c: ['key', 'With two stores, choose the order of steps so that an interruption in between does the smaller damage.'], learn: [['b', 'transactional-deep'], ['b', 'events'], ['h', 'sys', 'distributed-transactions']],
      show: ['cust', 'cart', 'redis', 'ord', 'cat', 'stk', 'pg', 'line', 'note'], f: [['cust', 'ord', 'good', 'buy'], ['ord', 'cart', 'good', ''], ['cart', 'redis', 'good', ''], ['ord', 'cat', 'good', ''], ['ord', 'stk', 'good', ''], ['cat', 'pg', 'good', ''], ['stk', 'pg', 'good', '']], o: { line: { c: ['read cart', 'fresh prices', 'same total?', 'reserve', 'store', 'commit', 'empty cart'], l: 'ONE ORDER' }, note: { t: 'Everything up to “commit” happens completely or not at all' } }, m: ['6 + shared', '4', '2', 'orders'] },
    { ph: '6 · Orders', n: 'Clicked twice', tag: 'PROBLEM', h: 'The server cannot see the difference',
      p: ['`POST /orders` arrives twice. Was it a double click? A browser that has repeated the request after a timeout? Or does somebody really want two lamps? The two requests look the same, down to the last byte. A disabled button helps against the finger, not against the network.',
          'Only the client knows, so it has to tell us. It invents a random **Idempotency-Key** when the page with the button is opened, and sends the same key with each attempt. A new intention gets a new key. For the server the rule is then simple: the same key, the same order.'],
      c: ['key', 'A repeated request needs a name that was given before the first attempt.'], learn: [['h', 'rest', 'idempotency-keys'], ['b', 'idempotency-etags'], ['h', 'sys', 'delivery-semantics']] },
    { ph: '6 · Orders', n: 'Once per key', h: 'Your turn: the most useful class of the project',
      p: ['The table `idempotency_key` has the primary key `(scope, client_key)`. `run` executes the action and stores its answer as JSON; a repetition gets the stored answer. Two requests with the same key may arrive **at the same time**: “look, then insert” has a gap again.',
          'It helps to know how `insert … on conflict do nothing` behaves: if another transaction has inserted the same key but not committed yet, the statement **waits**. After a commit it reports 0 rows, after a rollback it inserts.'],
      task: { k: 'code', q: 'Write the body of `run`: a different request with the same key is `ShopException.refused`; if the action throws, the key must be free again. The checks of the key and the hash are given.',
        code: { lib: LIB, pkg: 'shop.shared', imports: 'import shop.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;', given: without('Idempotency.java'), starter: files['Idempotency.java'].replace(/  @Transactional\n  public Reply run/, '  public Reply run').replace(/    int mine = db[\s\S]*?return new Reply\(response, false\);\n/, `    var stored = db.sql("select request_hash, response from idempotency_key where scope = ? and client_key = ?").params(scope, key).query(Stored.class).optional();
    if (stored.isPresent()) return new Reply(stored.get().response(), true);                        // TODO
    String response = json.writeValueAsString(action.get());
    db.sql("insert into idempotency_key(scope, client_key, request_hash, response, created_at) values (?, ?, ?, ?, ?)")
        .params(scope, key, hash, response, OffsetDateTime.now(clock)).update();
    return new Reply(response, false);
`).replace('  /** Key, action and answer are one transaction: either all of them exist afterwards, or none. */\n', ''), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var idem = app.bean(Idempotency.class);
  var runs = new AtomicInteger();
  var first = idem.run("orders", "k1", "two lamps", () -> Map.of("order", runs.incrementAndGet()));
  checkEq("{\"order\":1}", first.json(), "the answer as JSON");
  check(!first.replayed(), "the first time it is carried out");
  var second = idem.run("orders", "k1", "two lamps", () -> Map.of("order", runs.incrementAndGet()));
  checkEq(first.json(), second.json(), "the same answer");
  check(second.replayed(), "replayed");
  checkEq(1, runs.get(), "carried out once");
  idem.run("refunds", "k1", "two lamps", () -> Map.of("refund", runs.incrementAndGet()));
  checkEq(2, runs.get(), "another scope is another key");
  try { idem.run("orders", "k1", "three lamps", () -> 0); check(false, "another request with the same key"); } catch (ShopException e) { checkEq(ShopException.Kind.REFUSED, e.kind(), "refused"); }

  app.product("lamp", "Lamp", 1499, 5);
  try {
    idem.run("orders", "k2", "x", () -> { app.db().sql("update product set price = 1").update(); throw ShopException.refused("not enough in stock"); });
    check(false, "the exception got lost");
  } catch (ShopException e) { check(true, "passed on"); }
  checkEq(149900L, app.db().sql("select price from product").query(Long.class).single(), "the work of a failed action is undone");
  check(!idem.run("orders", "k2", "x", () -> "now it works").replayed(), "after a failure the key is free");

  for (int round = 0; round < 10; round++) {
    String key = "race" + round;
    var count = new AtomicInteger();
    var start = new CountDownLatch(1);
    var all = new ArrayList<Future<Idempotency.Reply>>();
    for (int i = 0; i < 8; i++) all.add(pool.submit(() -> { start.await(); return idem.run("orders", key, "x", () -> { try { Thread.sleep(20); } catch (InterruptedException e) { } return count.incrementAndGet(); }); }));
    start.countDown();
    int fresh = 0;
    for (var f : all) { checkEq("1", f.get().json(), "everybody gets the same answer"); if (!f.get().replayed()) fresh++; }
    checkEq(1, fresh, "one was first");
    checkEq(1, count.get(), "eight at once, carried out once");
  }
}`, solution: files['Idempotency.java'] },
        learn: [['h', 'rest', 'idempotency-keys'], ['b', 'transactional-deep'], ['h', 'sql', 'acid']],
        hint: 'Insert the key **first**, without a response, then carry out the action, then add the response. All of it in one `@Transactional` method. 0 inserted rows: read what is stored.',
        answer: 'The key, the action and the answer are **one** transaction, and that is the trick: there is no moment at which the order exists but the key does not. The hash of the request catches a client that uses one key for everything. Errors are not stored on purpose: whoever tries again with the same key after “not enough in stock” should get a new chance. And delete old keys after a few days.',
        sol: { m: ['6 + shared', '5', '3', 'orders'] } } },
    { ph: '6 · Orders', n: 'Orders at work', tag: 'SOLUTION', h: 'Repeated, changed, and a rush',
      p: ['First the everyday mishaps: a price that has changed while the page was open, a repeated request, a key used for something else. Then the rush: 100 customers, each with their own cart, order one of 10 lamps at the same time, from 16 threads.',
          'The numbers at the end are the promises from the beginning, measured: exactly 10 orders, none left, nobody disappointed after paying.'],
      code: { name: 'OrderDemo.java', lib: LIB, given: ALL, src: J`package shop;

import java.util.*;
import java.util.concurrent.*;
import shop.catalog.Catalog;
import shop.shared.Money;
import shop.stock.Stock;

class OrderDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(16)) {
      app.product("lamp", "Desk lamp", 1499, 11);
      UUID cart = UUID.randomUUID();
      app.put(cart, "lamp", 1);
      app.bean(Catalog.class).changePrice("lamp", Money.rupees(1599));
      var changed = app.order(cart, "key-1", 149900);
      System.out.println("old price    " + changed.status() + " " + changed.json().get("detail").asString());
      var first = app.order(cart, "key-1", 159900);
      var again = app.order(cart, "key-1", 159900);
      System.out.println("confirmed    " + first.status() + " " + first.json().get("status").asString());
      System.out.println("sent again   " + again.status() + ", the same order: " + first.body().equals(again.body()) + ", replayed: " + again.header("Idempotency-Replayed"));
      System.out.println("other order  " + app.order(cart, "key-1", 100).json().get("detail").asString());
      System.out.println("cart         " + app.send("GET", "/carts/" + cart, null).json().get("lines"));

      var answers = new ArrayList<Future<Integer>>();
      for (int i = 0; i < 100; i++) answers.add(pool.submit(() -> {
        UUID mine = UUID.randomUUID();
        app.put(mine, "lamp", 1);
        return app.order(mine, "key-" + mine, 159900).status();
      }));
      var count = new TreeMap<Integer, Integer>();
      for (var a : answers) count.merge(a.get(), 1, Integer::sum);
      System.out.println("the rush     " + count + ", lamps left: " + app.bean(Stock.class).available("lamp"));
    }
  }
}`, out: "old price    409 the total is now ₹1599.00, please confirm\nconfirmed    201 PENDING_PAYMENT\nsent again   201, the same order: true, replayed: true\nother order  this Idempotency-Key was used for a different request\ncart         []\nthe rush     {201=10, 422=90}, lamps left: 0" },
      c: ['tip', 'Run such a rush in your tests, not just once by hand. A race that is lost once in fifty times will otherwise be found by your customers.'], learn: [['b', 'testing-concurrency'], ['b', 'load-testing-capacity']] },
    { ph: '6 · Orders', n: 'Nobody paid', h: 'Your turn: give the goods back',
      p: ['Every minute, a job cancels the orders whose `pay_until` has passed and returns their goods to the stock. The application runs in **two instances**, so two jobs start in the same second and find the same orders. And while the job is running, a customer may just be paying.'],
      task: { k: 'code', q: 'Write `cancelUnpaid()`. It returns how many orders **this** call has cancelled. Goods are returned exactly once, orders that have been paid meanwhile stay untouched. `move(id, from, to)` returns `true` only for the caller who really changed the state; `tx.execute(…)` runs a transaction.',
        code: { lib: LIB, pkg: 'shop.orders', imports: 'import shop.*;\nimport shop.stock.*;\nimport java.util.concurrent.*;', given: without('Orders.java'), starter: files['Orders.java'].replace(/    for \(UUID id : late\) if \(Boolean[\s\S]*?cancelled\+\+;\n/, `    for (UUID id : late) {                                             // TODO
      stock.release(get(id).quantities());
      db.sql("update orders set status = 'CANCELLED' where id = ?").param(id).update();
      cancelled++;
    }
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var orders = app.bean(Orders.class);
  var stock = app.bean(Stock.class);
  app.product("lamp", "Lamp", 1499, 100);
  interface Place { UUID one() throws Exception; }
  Place place = () -> { UUID cart = UUID.randomUUID(); app.put(cart, "lamp", 2); return UUID.fromString(app.order(cart, "k" + cart, 299800).json().get("id").asString()); };
  UUID unpaid = place.one(), paid = place.one();
  checkEq(96, stock.available("lamp"), "four are reserved");
  check(orders.markPaid(paid), "one is paid");
  checkEq(0, orders.cancelUnpaid(), "nothing is due yet");
  app.clock.forward(Duration.ofMinutes(15));
  checkEq(1, orders.cancelUnpaid(), "one is due");
  checkEq(OrderStatus.CANCELLED, orders.get(unpaid).status(), "cancelled");
  checkEq(OrderStatus.PAID, orders.get(paid).status(), "the paid one is untouched");
  checkEq(98, stock.available("lamp"), "two came back");
  checkEq(0, orders.cancelUnpaid(), "once is enough");
  check(!orders.markPaid(unpaid), "a cancelled order cannot be paid any more");

  for (int round = 0; round < 5; round++) {
    var ids = new ArrayList<UUID>();
    for (int i = 0; i < 6; i++) ids.add(place.one());
    app.clock.forward(Duration.ofMinutes(15));
    var start = new CountDownLatch(1);
    var jobs = new ArrayList<Future<Integer>>();
    for (int i = 0; i < 4; i++) jobs.add(pool.submit(() -> { start.await(); return orders.cancelUnpaid(); }));
    var payments = new ArrayList<Future<Boolean>>();
    for (int i = 0; i < 2; i++) { UUID id = ids.get(i); payments.add(pool.submit(() -> { start.await(); return orders.markPaid(id); })); }
    int before = stock.available("lamp");
    start.countDown();
    int cancelled = 0, paidNow = 0;
    for (var j : jobs) cancelled += j.get();
    for (var p : payments) if (p.get()) paidNow++;
    checkEq(6, cancelled + paidNow, "each order is either cancelled or paid, by exactly one");
    checkEq(before + 2 * cancelled, stock.available("lamp"), "goods come back once per cancelled order");
  }
}`, solution: files['Orders.java'] },
        learn: [['b', 'scheduling'], ['b', 'transactional-deep'], ['h', 'sys', 'lost-updates-write-skew']],
        hint: 'First decide, then act: only whoever gets `true` from `move` releases the goods, in the same transaction.',
        answer: 'One transaction **per order**: if one of a thousand causes an error, the other 999 are still done, and no lock is held for long. A distributed lock such as ShedLock would save the second job some work, but the correctness must not depend on it, because locks can expire. The conditional update is what guarantees it. Why `TransactionTemplate`? `this.cancel(id)` with `@Transactional` would go past the proxy, as in P2.' } },

    // ───────────── 7 · Payments
    { ph: '7 · Payments', n: 'Three outcomes', tag: 'CONCEPT', h: 'Yes, no, and no idea',
      p: ['A call within our program either works or throws an exception. A call over the network has a third result: **we do not know**. A timeout can mean that the request never arrived, that the provider is still working on it, or that the money has moved and only the answer got lost.',
          'Whoever treats “no idea” as “no” charges the customer twice. Whoever treats it as “yes” ships lamps for free. So it becomes a state of its own, `PENDING`, that is stored and visible, and that is resolved later by asking.'],
      code: { file: 'PaymentGateway.java' }, c: ['key', 'A timeout is not an error. It is a question that is still open.'], learn: [['h', 'sys', 'partial-failure'], ['h', 'rest', 'timeouts-retries'], ['h', 'sys', 'design-payment']],
      show: ['cust', 'prov', 'ord', 'pay', 'pg', 'line', 'note'], f: [['cust', 'ord', 'good', ''], ['pay', 'ord', 'good', ''], ['pay', 'prov', 'bad', ''], ['pay', 'pg', 'good', '']], o: { line: { c: ['CAPTURED', 'FAILED', 'PENDING = nobody knows yet'], l: 'ONE PAYMENT' }, note: { t: 'We only know what has been answered' } }, m: ['6 + shared', '5', '3', 'payments'] },
    { ph: '7 · Payments', n: 'No card numbers', h: 'Your turn: what does our server see?',
      p: ['The customer enters a card number. Our API receives `{"cardToken": "tok_…"}`.'],
      task: { k: 'mcq', q: 'Why do we let the provider’s form collect the card number, and only receive a token?',
        opts: ['Then card numbers never touch our servers, logs or backups, and the strict rules for card data (PCI DSS) hardly concern us', 'Tokens are shorter than card numbers', 'The provider is faster at checking the number', 'Otherwise the card number would have to be encrypted, which Java cannot do'],
        ans: 0, why: { 1: 'Not even that is true.', 2: 'That may be so, but it is not the point.', 3: 'Java can do that very well. You should still not want to store it.' },
        learn: [['b', 'owasp-java'], ['h', 'rest', 'payments-api'], ['b', 'threat-modelling']],
        hint: 'What can be stolen from a server that has never seen it?',
        answer: 'The safest data is the data you do not have. The browser sends the number directly to the provider and gets a token that only our merchant account can use. The confirmation by the bank (3-D Secure) also happens there, which is one more reason why a payment can take minutes and needs the state `PENDING`.' } },
    { ph: '7 · Payments', n: 'Ten connections', h: 'Your turn: the slow provider',
      p: ['A first version calls the provider **inside** the transaction: `@Transactional pay()` stores the payment, calls, and stores the result. The connection pool has 10 connections. On a bad day, the provider needs **2 seconds** per call.'],
      task: { k: 'num', q: 'How many payments per second can one instance handle at most?', calc: '10/2', tol: 0.01, unit: 'payments/s',
        learn: [['b', 'connection-pooling'], ['b', 'transaction-pitfalls'], ['b', 'tuning-the-stack']],
        ok: 'Ten connections, each blocked for two seconds.',
        hint: 'How long is a connection busy per payment, and how many are there?',
        answer: '**5 per second**, and worse: while all ten connections wait for the provider, **nobody else** gets one. The catalogue does not load, the carts are stuck, and the whole shop is down because of a foreign system. A larger pool moves the limit, but does not remove it. The rule: never wait for the network while a transaction is open.' } },
    { ph: '7 · Payments', n: 'The right order', h: 'Your turn: sort the steps',
      p: ['Without a surrounding transaction, the process can die between any two steps. At each point, enough must be stored to sort things out afterwards.'],
      task: { k: 'order', q: 'Order the steps of a payment.',
        items: ['invent our own payment id', 'store the payment as `PENDING`, together with the customer’s key, and commit', 'call the provider, with our payment id as its idempotency key', 'store the result in a second transaction, together with the order as `PAID`', 'after the commit, send the mail'],
        learn: [['h', 'rest', 'idempotency-keys'], ['h', 'sys', 'design-payment'], ['b', 'saga-outbox-cqrs-java']],
        hint: 'Suppose the power fails directly after the call. What do you need to have in the database to be able to ask the provider about it?',
        answer: 'First write down the **intention**, then act. If the process dies after the call, there is a row `PENDING` with an id that the provider knows as well. In the other order, money would have been charged, and nothing in our house would tell us about it.' } },
    { ph: '7 · Payments', n: 'Pay', h: 'Your turn: write the payment',
      p: ['You have `begin(id, order, key)`: it commits a `PENDING` payment and returns `false` if the key has been used already or another payment for this order is active. `repeated(order, key)` returns the payment of a repeated key, or throws a conflict. `finish(id, outcome)` stores the result.'],
      task: { k: 'code', q: 'Write `pay`. No transaction may be open during `gateway.charge`. If the provider throws, the payment stays `PENDING` and is returned like that. A repeated key must not lead to a second call.',
        code: { lib: LIB, pkg: 'shop.payments', imports: 'import shop.*;\nimport shop.orders.*;\nimport shop.shared.*;\nimport java.util.concurrent.*;\nimport org.springframework.transaction.support.TransactionSynchronizationManager;', given: without('Payments.java'), starter: files['Payments.java'].replace(/    if \(!begin\(id, order, key\)\)[\s\S]*?    return get\(id\);\n/, `    PaymentGateway.Outcome outcome = gateway.charge(id, order.total(), cardToken);      // TODO
    begin(id, order, key);
    finish(id, outcome);
    return get(id);
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var payments = app.bean(Payments.class);
  var orders = app.bean(Orders.class);
  app.product("lamp", "Lamp", 1499, 100);
  interface Place { UUID one() throws Exception; }
  Place place = () -> { UUID cart = UUID.randomUUID(); app.put(cart, "lamp", 1); return UUID.fromString(app.order(cart, "k" + cart, 149900).json().get("id").asString()); };

  UUID a = place.one();
  var state = new ArrayList<String>();
  app.gateway.during = () -> {
    state.add(TransactionSynchronizationManager.isActualTransactionActive() ? "in a transaction" : "no transaction");
    state.addAll(app.db().sql("select status from payment").query(String.class).list());
  };
  Payment ok = payments.pay(a, "p1", "tok_ok");
  app.gateway.during = () -> { };
  checkEq(List.of("no transaction", "PENDING"), state, "during the call: no transaction, and the intention is stored");
  checkEq(PaymentStatus.CAPTURED, ok.status(), "paid");
  checkEq(Money.rupees(1499), ok.amount(), "the amount comes from the order");
  checkEq(OrderStatus.PAID, orders.get(a).status(), "and so is the order");
  checkEq(ok, payments.pay(a, "p1", "tok_ok"), "the same key: the same payment");
  try { payments.pay(a, "p2", "tok_ok"); check(false, "a second payment for a paid order"); } catch (ShopException e) { checkEq(ShopException.Kind.CONFLICT, e.kind(), "conflict"); }
  checkEq(1L, app.gateway.charged(), "charged once");

  UUID b = place.one();
  checkEq(PaymentStatus.FAILED, payments.pay(b, "p1", "tok_no").status(), "declined");
  checkEq(PaymentStatus.CAPTURED, payments.pay(b, "p2", "tok_ok").status(), "a second attempt with another card");

  UUID c = place.one();
  checkEq(PaymentStatus.PENDING, payments.pay(c, "p1", "tok_lost").status(), "the answer got lost: we do not know");
  checkEq(PaymentStatus.PENDING, payments.pay(c, "p1", "tok_lost").status(), "still unknown, and no second call");
  try { payments.pay(c, "p2", "tok_ok"); check(false, "another payment while one is open"); } catch (ShopException e) { check(true, "conflict"); }
  checkEq(OrderStatus.PENDING_PAYMENT, orders.get(c).status(), "the order still waits");
  checkEq(3L, app.gateway.charged(), "three orders, three charges");

  UUID d = place.one();
  var all = new ArrayList<Future<Boolean>>();
  for (int i = 0; i < 16; i++) { String key = "k" + i % 4; all.add(pool.submit(() -> { try { payments.pay(d, key, "tok_ok"); return true; } catch (ShopException e) { return false; } })); }
  for (var f : all) f.get();
  checkEq(4L, app.gateway.charged(), "16 requests with four keys: one charge");
  checkEq(OrderStatus.PAID, orders.get(d).status(), "and the order is paid");
}`, solution: files['Payments.java'] },
        learn: [['b', 'transaction-pitfalls'], ['h', 'rest', 'payments-api'], ['b', 'exception-best-practices']],
        hint: '`begin` first; if it says no, return `repeated(order, key)`. Then `charge` in a `try`; on success `finish`, and for a `RuntimeException` do nothing at all. At the end, read the payment again.',
        answer: 'An empty `catch` looks like a mistake, and usually is one. Here it is the point: the state `PENDING` is stored already and says exactly what we know. In real life, add a log line. The column `active_order` with its unique constraint allows only one payment per order that is open or successful; for a failed one it is set to `null`, and `null` values do not collide with each other.',
        sol: { m: ['6 + shared', '6', '3', 'payments'] } } },
    { ph: '7 · Payments', n: 'Store the result', h: 'Your turn: whoever comes first decides',
      p: ['The result can arrive in three ways: as the answer to the call, through a webhook, or through the job that asks. Sometimes all three come. And it can be too late: the order was cancelled a second ago, and the lamp has been sold to somebody else.'],
      task: { k: 'code', q: 'Write `finish(id, outcome)`. Only the first call for a `PENDING` payment has an effect. Declined: `FAILED`, and `active_order` becomes `null`. Captured: `CAPTURED`, and the order is marked as paid; if `orders.markPaid` returns `false`, the payment becomes `REFUND_DUE`. All of it in one transaction.',
        code: { lib: LIB, pkg: 'shop.payments', imports: 'import shop.*;\nimport shop.orders.*;\nimport java.util.concurrent.*;', given: without('Payments.java'), starter: files['Payments.java'].replace(/    tx\.executeWithoutResult\(s -> \{\n      boolean captured[\s\S]*?\n    \}\);\n/, `    db.sql("update payment set status = ? where id = ?").params(outcome == PaymentGateway.Outcome.CAPTURED ? "CAPTURED" : "FAILED", id).update();   // TODO
    if (outcome == PaymentGateway.Outcome.CAPTURED) orders.markPaid(get(id).orderId());
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var payments = app.bean(Payments.class);
  var orders = app.bean(Orders.class);
  app.product("lamp", "Lamp", 1499, 100);
  interface Place { UUID one() throws Exception; }
  Place place = () -> { UUID cart = UUID.randomUUID(); app.put(cart, "lamp", 1); return UUID.fromString(app.order(cart, "k" + cart, 149900).json().get("id").asString()); };

  UUID a = place.one();
  Payment lost = payments.pay(a, "p1", "tok_lost");
  payments.reconcile();
  checkEq(PaymentStatus.PENDING, payments.get(lost.id()).status(), "the job waits a minute before it asks");
  app.clock.forward(Duration.ofMinutes(1));
  payments.reconcile();
  checkEq(PaymentStatus.CAPTURED, payments.get(lost.id()).status(), "the job has asked");
  checkEq(OrderStatus.PAID, orders.get(a).status(), "the order is paid");
  payments.finish(lost.id(), PaymentGateway.Outcome.DECLINED);
  checkEq(PaymentStatus.CAPTURED, payments.get(lost.id()).status(), "a later message changes nothing");
  payments.finish(lost.id(), PaymentGateway.Outcome.CAPTURED);
  checkEq(PaymentStatus.CAPTURED, payments.get(lost.id()).status(), "the same message again: no refund by mistake");
  checkEq(1, app.mails.size(), "one mail");

  UUID b = place.one();
  Payment down = payments.pay(b, "p1", "tok_down");
  app.clock.forward(Duration.ofMinutes(10));
  payments.reconcile();
  checkEq(PaymentStatus.FAILED, payments.get(down.id()).status(), "the provider never heard of it");
  checkEq(PaymentStatus.CAPTURED, payments.pay(b, "p2", "tok_ok").status(), "so a new attempt is possible");

  UUID c = place.one();
  app.gateway.during = () -> { app.clock.forward(Duration.ofMinutes(15)); orders.cancelUnpaid(); };
  Payment late = payments.pay(c, "p1", "tok_ok");
  app.gateway.during = () -> { };
  checkEq(PaymentStatus.REFUND_DUE, late.status(), "the money arrived for a cancelled order");
  checkEq(OrderStatus.CANCELLED, orders.get(c).status(), "which stays cancelled");
  payments.reconcile();
  payments.reconcile();
  checkEq(PaymentStatus.REFUNDED, payments.get(late.id()).status(), "paid back");
  checkEq(List.of(late.id()), app.gateway.refunds, "once");

  for (int round = 0; round < 10; round++) {
    Payment p = payments.pay(place.one(), "p1", "tok_lost");
    var start = new CountDownLatch(1);
    var all = new ArrayList<Future<?>>();
    for (int i = 0; i < 8; i++) all.add(pool.submit(() -> { start.await(); payments.finish(p.id(), PaymentGateway.Outcome.CAPTURED); return null; }));
    int mails = app.mails.size();
    start.countDown();
    for (var f : all) f.get();
    checkEq(PaymentStatus.CAPTURED, payments.get(p.id()).status(), "eight messages at once");
    checkEq(mails + 1, app.mails.size(), "one mail");
  }
}`, solution: files['Payments.java'] },
        learn: [['h', 'sys', 'delivery-semantics'], ['b', 'transactional-deep'], ['h', 'rest', 'webhooks']],
        hint: 'A conditional `update … where status = \'PENDING\'` again. Everything else depends on whether it changed one row. In SQL, `case when ? then active_order end` gives `null` otherwise.',
        answer: 'You have now used the same pattern for links, refresh tokens, stock, orders and payments: **an update with the expected state in the `where` clause**. If you take one thing from P3 and P4, take this. The late payment is a race that nobody can prevent, because the provider and we do not share a transaction. So we detect it and put it right: that is called a *compensation*, and in P5 it becomes the main topic.',
        sol: { m: ['6 + shared', '6', '4', 'payments'] } } },
    { ph: '7 · Payments', n: 'A lost answer', tag: 'SOLUTION', h: 'The customer pays once, whatever happens',
      p: ['The provider takes the money, and the answer gets lost. The customer sees “we are checking your payment” (202) and, being impatient, clicks again: the same key, the same open payment, no second charge. A new attempt with another card is refused as long as the first is open.',
          'A minute later, the job asks the provider and learns the truth. The mail goes out once.'],
      code: { name: 'PaymentDemo.java', lib: LIB, given: ALL, src: J`package shop.payments;

import java.time.Duration;
import java.util.UUID;
import shop.TestApp;

class PaymentDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      app.product("lamp", "Desk lamp", 1499, 5);
      UUID cart = UUID.randomUUID();
      app.put(cart, "lamp", 1);
      String order = app.order(cart, "order-1", 149900).json().get("id").asString();

      show("declined card  ", app.pay(order, "pay-1", "tok_no"));
      show("answer is lost ", app.pay(order, "pay-2", "tok_lost"));
      show("clicked again  ", app.pay(order, "pay-2", "tok_lost"));
      show("another card   ", app.pay(order, "pay-3", "tok_ok"));
      System.out.println("order           " + app.send("GET", "/orders/" + order, null).json().get("status").asString());

      app.clock.forward(Duration.ofMinutes(1));
      app.bean(Payments.class).reconcile();
      show("after the job  ", app.pay(order, "pay-2", "tok_lost"));
      System.out.println("order           " + app.send("GET", "/orders/" + order, null).json().get("status").asString());
      System.out.println("charged " + app.gateway.charged() + " time, mails " + app.mails);
    }
  }
  static void show(String what, TestApp.Reply r) {
    System.out.println(what + " " + r.status() + " " + r.json().path(r.status() == 409 ? "detail" : "status").asString());
  }
}`, out: "declined card   402 FAILED\nanswer is lost  202 PENDING\nclicked again   202 PENDING\nanother card    409 there is already a payment for this order\norder           PENDING_PAYMENT\nafter the job   201 CAPTURED\norder           PAID\ncharged 1 time, mails [asha@corp.in: We have received ₹1499.00.]" },
      c: ['key', 'The provider prevents double charges only if we send the same id. Our database makes sure that we do.'], learn: [['h', 'sys', 'design-payment'], ['b', 'retry-resilience-spring']] },
    { ph: '7 · Payments', n: 'The webhook', h: 'Your turn: somebody calls',
      p: ['Instead of asking every minute, we can be called: the provider sends `POST /payments/webhook` as soon as something happens. The address is public. The body says `{"payment": "6adf…", "status": "captured"}`.'],
      task: { k: 'multi', q: 'What does the endpoint have to take into account? (select all that apply)',
        opts: ['Anybody can call it: check the signature', 'The same message can arrive several times', 'Messages can arrive late, in the wrong order, or not at all', 'It must answer 500 to messages it knows already, so that they stop', 'It needs the customer’s login'],
        ans: [0, 1, 2], learn: [['h', 'rest', 'webhooks'], ['h', 'sys', 'delivery-semantics'], ['b', 'service-contracts']],
        hint: 'What does the provider do if it gets no answer, or an error?',
        answer: 'Check the signature, tolerate repetitions, and do not rely on the order. For an error, the provider sends the message **again**, so known messages are answered with 2xx. Our endpoint goes one step further: it takes the message only as a **hint** and asks the provider itself what is true. So even a genuine but old message can do no harm. And the job remains, for the messages that never arrive.' } },
    { ph: '7 · Payments', n: 'The signature', h: 'Your turn: genuine and fresh',
      p: ['The provider and we share a secret. The header is `t=1775023200,v1=<64 hexadecimal digits>`: the time in seconds, and the HMAC-SHA-256 of the text `timestamp.body`. The time is part of the signature so that nobody can send a recorded message again next week.'],
      task: { k: 'code', q: 'Write `valid(header, body, secret, now)`: the header has exactly this form, the time differs from `now` by at most 5 minutes in either direction, and the signature is right. It never throws, whatever the header contains (also `null`).',
        code: { pkg: 'shop.payments', starter: files['WebhookSignature.java'].replace(/    if \(header == null \|\|[\s\S]*?UTF_8\)\);\n/, `    long t = Long.parseLong(header.substring(2, header.indexOf(',')));
    return sign(body, t, secret).equals(header);                          // TODO
`), tests: J`String body = "{\"payment\":\"6adf\",\"status\":\"captured\"}", secret = "whsec_1";
Instant now = Instant.ofEpochSecond(1775023200);
String good = WebhookSignature.sign(body, 1775023200, secret);
check(WebhookSignature.valid(good, body, secret, now), "genuine and fresh");
check(!WebhookSignature.valid(good, body.replace("6adf", "7bce"), secret, now), "a changed body");
check(!WebhookSignature.valid(good, body, "whsec_2", now), "another secret");
check(!WebhookSignature.valid(good.replace("t=1775023200", "t=1775023201"), body, secret, now), "a changed time");
check(WebhookSignature.valid(good, body, secret, now.plusSeconds(300)), "5 minutes old");
check(!WebhookSignature.valid(good, body, secret, now.plusSeconds(301)), "too old: recorded and sent again");
check(!WebhookSignature.valid(good, body, secret, now.minusSeconds(301)), "from the future");
var bad = new ArrayList<String>(List.of("", "t=", "v1=", "t=1775023200", "t=1775023200,v1=", "t=x,v1=" + good.substring(good.indexOf("v1=") + 3), good + "0", " " + good, "t=99999999999999999999,v1=" + "a".repeat(64), "t=-1,v1=" + "a".repeat(64)));
bad.add(null);
for (String h : bad) check(!WebhookSignature.valid(h, body, secret, now), "nonsense: " + h);`, solution: files['WebhookSignature.java'] },
        learn: [['b', 'jca-crypto'], ['h', 'rest', 'webhooks'], ['b', 'regex']],
        hint: 'Check the form with a regular expression before you take it apart; `\\\\d{1,12}` also prevents an overflow. `Duration.between(…).abs()`. Compare with `MessageDigest.isEqual`.',
        answer: 'Two practical traps. The signature covers the **raw bytes** of the body: if Spring turns it into an object first and you write it as JSON again, a space is different and nothing fits. That is why the controller takes a `String`. And give it an address of its own in the security configuration: without a login, but with this check.',
        sol: { fa: [['prov', 'pay', 'acc2', '']], o: { note: { t: 'Answer, webhook, job: three ways to the same conditional update' } } } } },

    // ───────────── 8 · Ship it
    { ph: '8 · Ship it', n: 'Everything at once', tag: 'CONCEPT', h: 'One file that describes the whole system',
      p: ['So far, H2 and a small Redis lived inside the test. Now come the real ones. `compose.yaml` describes three containers with their settings; `docker compose up` starts them on every laptop in the same way, and a new colleague is working after ten minutes instead of two days.',
          'The Dockerfile is the one from P2: unpack into layers, do not run as root. Boot translates environment variables into settings: `SHOP_REDIS_HOST` becomes `shop.redis.host`. A dash disappears, so `shop.payments.webhook-secret` is written `SHOP_PAYMENTS_WEBHOOKSECRET`.'],
      code: { title: 'YAML', name: 'compose.yaml', src: `services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/shop
      SPRING_DATASOURCE_USERNAME: shop
      SPRING_DATASOURCE_PASSWORD: \${DB_PASSWORD}            # from .env, which is not in Git
      SHOP_REDIS_HOST: redis
      SHOP_PAYMENTS_WEBHOOKSECRET: \${WEBHOOK_SECRET}
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_healthy }

  db:
    image: postgres:18
    environment: { POSTGRES_DB: shop, POSTGRES_USER: shop, POSTGRES_PASSWORD: "\${DB_PASSWORD}" }
    volumes: ["pgdata:/var/lib/postgresql"]
    healthcheck: { test: ["CMD-SHELL", "pg_isready -U shop"], interval: 5s, retries: 10 }

  redis:
    image: redis:8
    command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy noeviction
    volumes: ["redisdata:/data"]
    healthcheck: { test: ["CMD", "redis-cli", "ping"], interval: 5s, retries: 10 }

volumes: { pgdata: {}, redisdata: {} }` },
      c: ['tip', 'Only `app` has a `ports` entry. Nobody outside needs to reach the database.'], learn: [['b', 'dockerize-spring'], ['h', 'docker', 'compose-basics'], ['b', 'externalized-config']],
      show: ['cust', 'prov', 'cart', 'ord', 'pay', 'redis', 'cat', 'stk', 'mails', 'pg', 'line', 'note'], f: [['cust', 'ord', 'good', 'HTTPS'], ['ord', 'cart', 'good', ''], ['cart', 'redis', 'good', ''], ['ord', 'cat', 'good', ''], ['ord', 'stk', 'good', ''], ['cat', 'pg', 'good', ''], ['stk', 'pg', 'good', ''], ['pay', 'ord', 'good', ''], ['pay', 'prov', 'good', ''], ['mails', 'ord', 'acc2', '']], o: { line: { c: ['app', 'db: postgres:18', 'redis: redis:8'], l: 'CONTAINERS' }, note: { t: 'docker compose up --build' } }, m: ['6 + shared', '6', '4', 'ship'] },
    { ph: '8 · Ship it', n: 'Connection refused', h: 'Your turn: it worked on my machine',
      p: ['A colleague has written `jdbc:postgresql://localhost:5432/shop` into the environment of the container `app`. From the laptop, `psql -h localhost` works if the port is published. In the container, the application says “connection refused”.'],
      task: { k: 'mcq', q: 'Why?',
        opts: ['In a container, `localhost` is the container itself; the database is reachable under its service name `db`', 'PostgreSQL needs longer to start', 'The port 5432 is blocked by the firewall of the laptop', 'The driver is missing in the image'],
        ans: 0, why: { 1: 'That happens as well, but then it works a moment later. `service_healthy` is there for that.', 2: 'The containers talk to each other in a network of their own.', 3: 'That would be a different message: “no suitable driver”.' },
        learn: [['h', 'docker', 'container-networking'], ['h', 'docker', 'compose-deps'], ['b', 'dockerize-spring']],
        hint: 'Who is “I” inside a container?',
        answer: 'Every container has its own network interface, and its `localhost` contains only itself. Compose puts all services into one network and gives each a DNS name: its **service name**. `depends_on` alone waits only until the container has been *started*; with `service_healthy` it waits until the database answers. Even so, the application must be able to cope with a database that goes away for a moment later on.' } },
    { ph: '8 · Ship it', n: 'Which tests', tag: 'CONCEPT', h: 'Each promise has its test',
      p: ['Prices are pure functions and are tested by the hundred. The promises from the beginning need the real application and several threads. And since conditional updates, locks and `on conflict` are the job of the **database**, run these tests against PostgreSQL in a container, not only against H2.',
          'The fake provider with its moods is worth more than any mock here. Most bugs in payment code are in the paths that a friendly test system never shows: declined, lost, late, twice.'],
      table: [['Promise', 'Test'], ['never oversell', '200 buyers, 30 pieces, 8 threads'], ['one click, one order', '8 requests with one key at once'], ['never charge twice', '16 requests with four keys: one charge'], ['never pay for nothing', 'payment after the cancellation: refund'], ['the price they saw', 'price change between cart and order: 409'], ['borders', '`ApplicationModules.verify()`']],
      c: ['tip', 'Write the promise into the name of the test. Then the report reads like the contract.'], learn: [['b', 'testcontainers'], ['b', 'testing-concurrency'], ['b', 'test-pyramid']] },
    { ph: '8 · Ship it', n: 'What to watch', h: 'Your turn: how do you notice?',
      p: ['The shop is running. You can have three alarms that wake somebody at night.'],
      task: { k: 'multi', q: 'Which three do you choose? (select three)',
        opts: ['Payments that have been `PENDING` for more than 15 minutes', 'No order for 30 minutes during the day', 'Share of requests answered with 5xx above 2 percent', 'CPU above 70 percent', 'A single customer’s card was declined'],
        ans: [0, 1, 2], learn: [['b', 'slos-alerting'], ['b', 'metrics-micrometer'], ['h', 'rest', 'slos-monitoring']],
        hint: 'Which of them mean that customers have a problem **now** and that somebody can do something about it?',
        answer: 'Alarms belong to **symptoms** that customers feel. The first means that reconciliation is not working and money is hanging in the air. The second finds everything that nobody thought of, for example a button that has disappeared: no error, no order. A busy CPU is a figure for the working day, and declined cards are normal. Add a report that compares our payments with the provider’s list every night; it is the last net for money.' } },
    { ph: '8 · Ship it', n: 'Deploy at noon', h: 'Your turn: what happens to a running payment?',
      p: ['A new version is rolled out in the middle of the day. An instance receives the signal to stop while it is waiting for the provider’s answer.'],
      task: { k: 'text', q: 'What should happen, step by step, and what happens if the process is simply killed?',
        learn: [['b', 'probes-scaling'], ['b', 'deployment-strategies'], ['h', 'docker', 'zero-downtime-docker']],
        hint: 'Boot has a “graceful shutdown”. And what does the database contain if it does not get that far?',
        answer: 'First the instance is no longer **ready**, so that the load balancer sends no new requests. Then it finishes the running ones; Boot does that by default since version 3.4, for up to 30 seconds, and Docker must allow it that time (`stop_grace_period`, the default is only 10 seconds). If it is killed nevertheless, the payment remains `PENDING`, and the job of **another** instance asks the provider a minute later. The customer sees an error page, clicks again with the same key, and is told how it stands. So the careful shutdown is for comfort. The correctness comes from the stored state, and it also survives a power failure.' } },
    { ph: '8 · Ship it', n: 'What is missing', h: 'Your turn: an honest look',
      p: ['Our service is small, and some things were left out on purpose.'],
      task: { k: 'multi', q: 'Which gaps would you close before opening the shop? (select all that apply)',
        opts: ['Customers without a login can read any order whose id they know: P3 has the answer', 'A mail can get lost if the process dies right after the commit', 'Prices without tax: an invoice needs the GST per line', 'The modules should be distributed over several databases', 'Redis should be replaced by a second PostgreSQL'],
        ans: [0, 1, 2], learn: [['b', 'authorization'], ['b', 'saga-outbox-cqrs-java'], ['b', 'production-readiness']],
        hint: 'Think of data protection, of messages between two systems, and of the tax office.',
        answer: 'The order contains an email address, so “whoever knows the link” is not enough. The mail needs an **outbox**: a row written in the same transaction as `PAID`, and a job that sends it. Spring Modulith can do exactly that for `@ApplicationModuleListener`; P5 builds it by hand. The tax per line can be calculated from what is stored, thanks to the share of the discount in each line. More databases would solve a problem we do not have.' } },
    { ph: '8 · Ship it', n: 'When to split', h: 'Your turn: defend the monolith',
      p: ['Two years later the shop has 40 developers and is successful. In the interview: “When would you take a module out, which one first, and what would you lose?”'],
      task: { k: 'text', q: 'Answer in a few sentences, with reference to our modules.',
        learn: [['b', 'monolith-to-microservices'], ['b', 'interview-microservices-system'], ['h', 'sys', 'sagas-outbox']],
        hint: 'Good reasons are different load, different release rhythm, different requirements for security, or teams that get in each other’s way. Then look at the arrows between the modules.',
        answer: 'Not because of the number of lines, but for a **concrete** reason. `catalog` is a good candidate: it uses nobody, is mostly read, and has a quite different load. `notifications` is even easier, since it only listens to an event. `payments` could be separated for reasons of security. I would keep `orders` and `stock` together as long as possible, because they share the one transaction that prevents overselling. If they are separated, reserving becomes a message, and the order needs a saga with compensation, an outbox, and a state “being checked” for the customer. I would lose the simple transaction, simple debugging and the one deployment, and gain independent teams. With 40 developers, that can be worth it; with four, it was not.' } },
    { ph: '8 · Ship it', n: 'What next', tag: 'RECAP', h: 'What you built, and where it leads',
      p: ['A shop that keeps its promises even when requests arrive twice, answers get lost and a hundred people want the last lamp. The means were surprisingly simple: unique keys, conditional updates, stored states, and the right order of steps.',
          'P5 takes this shop apart. Stock and payments become services of their own, Kafka carries the events, and everything one transaction gave you for free, you will have to build: outbox, saga, retries, tracing. You will then know the price of both ways.'],
      table: [['Principle', 'Where you used it'], ['Expected state in the `where`', 'stock, orders, payments'], ['A name for each intention', 'Idempotency-Key, payment id'], ['First write down, then act', '`PENDING` before the call'], ['No network inside a transaction', '`pay`'], ['Events after the commit', 'cart, mail'], ['Being out of date is fine for showing, not for deciding', 'cart and order'], ['Borders that a test checks', 'Spring Modulith']],
      c: ['key', 'Exactly once does not exist on a network. “At least once, and the second time without effect” does.'], learn: [['b', 'saga-outbox-cqrs-java'], ['b', 'monolith-to-microservices']], o: { note: { t: 'Next: P5 · Microservices Commerce' } }, m: ['6 + shared', '6', '4', 'done'] },
  ],
};
