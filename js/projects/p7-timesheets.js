// Guided project P7 (capstone): a timesheet platform. Calendar days in time zones, approvals, a ledger that is never edited,
// month end, invoices, an audit chain, reminders, an AI helper, and then operating it: migration, flags, SLO, runbooks.
const J = String.raw;      // Java sources keep their backslashes; no backticks or ${ inside

const V1 = `create table employee (
  id          uuid         primary key,
  login       varchar(100) not null unique,
  number      varchar(10)  not null unique,
  name        varchar(200) not null,
  email       varchar(254) not null,
  zone_id     varchar(50)  not null,
  manager_id  uuid         references employee(id),
  active      boolean      not null
);

create table delegation (
  manager_id  uuid  not null references employee(id),
  deputy_id   uuid  not null references employee(id),
  from_day    date  not null,
  to_day      date  not null,
  check (from_day <= to_day),
  primary key (manager_id, deputy_id, from_day)
);

create table project (
  code      varchar(20)  primary key,
  client    varchar(100) not null,
  name      varchar(200) not null,
  billable  boolean      not null
);

create table rate (
  project     varchar(20) not null references project(code),
  valid_from  date        not null,
  per_hour    bigint      not null check (per_hour > 0),
  primary key (project, valid_from)
);

create table assignment (
  employee_id  uuid         not null references employee(id),
  project      varchar(20)  not null references project(code),
  from_day     date         not null,
  to_day       date         not null,
  primary key (employee_id, project, from_day)
);

create table sheet (
  id           uuid         primary key,
  employee_id  uuid         not null references employee(id),
  week_start   date         not null,
  status       varchar(10)  not null,
  version      int          not null,
  reason       varchar(500),
  unique (employee_id, week_start)
);

create table sheet_entry (
  sheet_id  uuid          not null references sheet(id),
  work_day  date          not null,
  project   varchar(20)   not null references project(code),
  minutes   int           not null check (minutes between 1 and 1440),
  note      varchar(500)  not null,
  primary key (sheet_id, work_day, project)
);

create table ledger_month (
  id         varchar(7)  primary key,
  closed_at  timestamp with time zone
);

create table posting (
  id           bigint generated always as identity primary key,
  sheet_id     uuid         not null references sheet(id),
  employee_id  uuid         not null references employee(id),
  work_day     date         not null,
  project      varchar(20)  not null references project(code),
  minutes      int          not null check (minutes <> 0),
  booked_in    varchar(7)   not null references ledger_month(id),
  posted_at    timestamp with time zone not null
);
create index posting_sheet on posting(sheet_id);
create index posting_month on posting(booked_in, project);

create table audit_head (
  id    int       primary key,
  seq   bigint    not null,
  hash  char(64)  not null
);
insert into audit_head(id, seq, hash) values (1, 0, '0000000000000000000000000000000000000000000000000000000000000000');

create table audit_event (
  seq          bigint        primary key,
  happened_at  varchar(30)   not null,
  actor        varchar(254)  not null,
  action       varchar(30)   not null,
  subject      varchar(100)  not null,
  detail       varchar(1000) not null,
  hash         char(64)      not null
);

create table outbox (
  id          bigint generated always as identity primary key,
  topic       varchar(100) not null,
  message_key varchar(100) not null,
  payload     text         not null,
  sent_at     timestamp with time zone
);

create table reminder (
  employee_id  uuid  not null references employee(id),
  week_start   date  not null,
  primary key (employee_id, week_start)
);`;

/* ---------- the finished project files (all compiled together by tools/verify-projects.mjs) ---------- */
const files = {
  'TempoApplication.java': J`package tempo;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class TempoApplication {
  @Bean Clock clock() { return Clock.systemUTC(); }

  public static void main(String[] args) { SpringApplication.run(TempoApplication.class, args); }
}`,
  'SecurityConfig.java': J`package tempo;

import jakarta.servlet.DispatcherType;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;

/** Tokens come from the auth service (P3). Coarse rules by path are here; “whose sheet?” is decided in the modules. */
@Configuration
class SecurityConfig {
  @Bean
  SecurityFilterChain api(HttpSecurity http) throws Exception {
    var roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthoritiesClaimName("roles");
    roles.setAuthorityPrefix("ROLE_");
    var converter = new JwtAuthenticationConverter();
    converter.setJwtGrantedAuthoritiesConverter(roles);
    return http.sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
        .csrf(c -> c.disable())                                  // no cookies are read here
        .authorizeHttpRequests(a -> a.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()
            .requestMatchers("/months/**", "/payroll/**", "/invoices/**").hasRole("FINANCE")
            .anyRequest().authenticated())
        .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(converter)))
        .build();
  }
}`,
  'ApiErrors.java': J`package tempo;

import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import tempo.shared.TempoException;

@RestControllerAdvice
class ApiErrors extends ResponseEntityExceptionHandler {
  @ExceptionHandler
  ProblemDetail refused(TempoException e) {
    HttpStatus status = switch (e.kind()) {
      case INVALID -> HttpStatus.BAD_REQUEST;
      case FORBIDDEN -> HttpStatus.FORBIDDEN;
      case UNKNOWN -> HttpStatus.NOT_FOUND;
      case CONFLICT -> HttpStatus.CONFLICT;
      case REFUSED -> HttpStatus.UNPROCESSABLE_CONTENT;
    };
    return ProblemDetail.forStatusAndDetail(status, e.getMessage());
  }
}`,
  'TempoException.java': J`package tempo.shared;

/** The request cannot be carried out. The message is meant for the person who sent it. */
public class TempoException extends RuntimeException {
  public enum Kind { INVALID, FORBIDDEN, UNKNOWN, CONFLICT, REFUSED }
  private final Kind kind;

  private TempoException(Kind kind, String message) { super(message); this.kind = kind; }
  public Kind kind() { return kind; }

  public static TempoException invalid(String message) { return new TempoException(Kind.INVALID, message); }
  public static TempoException forbidden(String message) { return new TempoException(Kind.FORBIDDEN, message); }
  public static TempoException unknown(String what) { return new TempoException(Kind.UNKNOWN, "no such " + what); }
  public static TempoException conflict(String message) { return new TempoException(Kind.CONFLICT, message); }
  public static TempoException refused(String message) { return new TempoException(Kind.REFUSED, message); }
}`,
  'Money.java': J`package tempo.shared;

/** An amount in paise. It may be negative: a correction gives money back. */
public record Money(long paise) {
  public static final Money ZERO = new Money(0);
  public static Money rupees(long rupees) { return new Money(Math.multiplyExact(rupees, 100L)); }
  public Money plus(Money o) { return new Money(Math.addExact(paise, o.paise)); }
  @Override public String toString() { return (paise < 0 ? "-" : "") + "₹%d.%02d".formatted(Math.abs(paise) / 100, Math.abs(paise) % 100); }
}`,
  'Week.java': J`package tempo.shared;

import java.time.*;
import java.time.temporal.TemporalAdjusters;

/** Seven calendar days from a Monday on. It has no time zone: the same week begins at different moments in different places. */
public record Week(LocalDate monday) {
  public Week {
    if (monday.getDayOfWeek() != DayOfWeek.MONDAY) throw TempoException.invalid("a week starts on a Monday: " + monday);
  }
  public static Week of(LocalDate day) { return new Week(day.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))); }
  public Week previous() { return new Week(monday.minusWeeks(1)); }
  public LocalDate sunday() { return monday.plusDays(6); }
  public boolean contains(LocalDate day) { return !day.isBefore(monday) && !day.isAfter(sunday()); }
  @Override public String toString() { return monday.toString(); }
}`,
  'DayCut.java': J`package tempo.shared;

import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

/** Cuts a stretch of real time into the calendar days of the place where somebody works. */
public final class DayCut {
  private DayCut() { }

  public static SortedMap<LocalDate, Integer> minutes(Instant from, Instant to, ZoneId zone) {
    Instant start = from.truncatedTo(ChronoUnit.MINUTES), end = to.truncatedTo(ChronoUnit.MINUTES);
    if (!start.isBefore(end)) throw TempoException.invalid("the end must be after the start");
    var result = new TreeMap<LocalDate, Integer>();
    while (start.isBefore(end)) {
      LocalDate day = LocalDate.ofInstant(start, zone);
      Instant nextDay = day.plusDays(1).atStartOfDay(zone).toInstant();       // not “plus 24 hours”
      Instant stop = nextDay.isBefore(end) ? nextDay : end;
      result.put(day, Math.toIntExact(Duration.between(start, stop).toMinutes()));
      start = stop;
    }
    return result;
  }
}`,
  'AuditChain.java': J`package tempo.audit;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;

/** Each event contains the fingerprint of the one before it. Pure functions, usable by an auditor without our database. */
public final class AuditChain {
  public static final String START = "0".repeat(64);
  public record Event(long seq, String happenedAt, String actor, String action, String subject, String detail, String hash) { }
  private AuditChain() { }

  /** Every field is preceded by its length, so that “ab”+“c” and “a”+“bc” have different fingerprints. */
  static String hash(String previous, long seq, String happenedAt, String actor, String action, String subject, String detail) {
    var text = new StringBuilder();
    for (String field : List.of(previous, String.valueOf(seq), happenedAt, actor, action, subject, detail)) text.append(field.length()).append(':').append(field);
    try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.toString().getBytes(StandardCharsets.UTF_8))); }
    catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }

  /** The number of the first event that is missing or does not fit, or empty if all is well. expected: number and hash of the last event, kept elsewhere. */
  public static OptionalLong firstBroken(List<Event> events, long expectedSeq, String expectedHash) {
    String previous = START;
    long next = 1;
    for (Event e : events) {
      if (e.seq() != next || !e.hash().equals(hash(previous, e.seq(), e.happenedAt(), e.actor(), e.action(), e.subject(), e.detail()))) return OptionalLong.of(next);
      if (next == expectedSeq && !e.hash().equals(expectedHash)) return OptionalLong.of(next);
      previous = e.hash();
      next++;
    }
    return next <= expectedSeq ? OptionalLong.of(next) : OptionalLong.empty();
  }
}`,
  'AuditLog.java': J`package tempo.audit;

import java.time.Clock;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

/** Who did what, when. Written in the transaction of the deed: no deed without a record, no record without a deed. */
@Service
public class AuditLog {
  record Head(long seq, String hash) { }
  private final JdbcClient db;
  private final Clock clock;

  AuditLog(JdbcClient db, Clock clock) { this.db = db; this.clock = clock; }

  /** Call it last: the row in audit_head stays locked until the commit, and everybody else waits for it. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void record(String actor, String action, String subject, String detail) {
    Head head = db.sql("select seq, hash from audit_head where id = 1 for update").query(Head.class).single();
    long seq = head.seq() + 1;
    String at = clock.instant().truncatedTo(ChronoUnit.MILLIS).toString();
    String hash = AuditChain.hash(head.hash(), seq, at, actor, action, subject, detail);
    db.sql("insert into audit_event(seq, happened_at, actor, action, subject, detail, hash) values (?, ?, ?, ?, ?, ?, ?)")
        .params(seq, at, actor, action, subject, detail, hash).update();
    db.sql("update audit_head set seq = ?, hash = ? where id = 1").params(seq, hash).update();
  }

  public List<AuditChain.Event> all() { return db.sql("select * from audit_event order by seq").query(AuditChain.Event.class).list(); }
}`,
  'Outbox.java': J`package tempo.outbox;

import java.time.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import tools.jackson.databind.json.JsonMapper;

/** The outbox from P5: a message is a row, written together with the change it reports. */
@Service
public class Outbox {
  /** Kafka in production, a list in the tests. */
  public interface Publisher { void publish(String topic, String key, String json); }
  record Row(long id, String topic, String messageKey, String payload) { }

  private final JdbcClient db;
  private final JsonMapper json;
  private final Publisher publisher;
  private final Clock clock;

  Outbox(JdbcClient db, JsonMapper json, Publisher publisher, Clock clock) { this.db = db; this.json = json; this.publisher = publisher; this.clock = clock; }

  @Transactional(propagation = Propagation.MANDATORY)
  public void send(String topic, String key, Object message) {
    db.sql("insert into outbox(topic, message_key, payload) values (?, ?, ?)").params(topic, key, json.writeValueAsString(message)).update();
  }

  /** At least once: if the process dies between publish and commit, the message goes out again. */
  @Transactional
  public int relay() {
    var rows = db.sql("select id, topic, message_key, payload from outbox where sent_at is null order by id limit 100 for update").query(Row.class).list();
    for (Row r : rows) {
      publisher.publish(r.topic(), r.messageKey(), r.payload());
      db.sql("update outbox set sent_at = ? where id = ?").params(OffsetDateTime.now(clock), r.id()).update();
    }
    return rows.size();
  }
}`,
  'Employee.java': J`package tempo.people;

import java.time.*;
import java.util.UUID;

public record Employee(UUID id, String number, String name, String email, ZoneId zone) {
  /** “Today” is a question of place. */
  public LocalDate today(Clock clock) { return LocalDate.ofInstant(clock.instant(), zone); }
}`,
  'People.java': J`package tempo.people;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import tempo.shared.TempoException;

/** Who works here, where, and who decides for whom. */
@Service
public class People {
  private static final RowMapper<Employee> ROW = (r, i) -> new Employee(r.getObject("id", UUID.class), r.getString("number"), r.getString("name"), r.getString("email"), ZoneId.of(r.getString("zone_id")));
  private final JdbcClient db;

  People(JdbcClient db) { this.db = db; }

  /** login is the subject of the token. A valid token of somebody who has left opens nothing. */
  public Employee byLogin(String login) {
    return db.sql("select * from employee where login = ? and active").param(login).query(ROW).optional().orElseThrow(() -> TempoException.forbidden("no active employee for this login"));
  }

  public Employee get(UUID id) {
    return db.sql("select * from employee where id = ?").param(id).query(ROW).optional().orElseThrow(() -> TempoException.unknown("employee"));
  }

  /** The direct manager, that manager’s manager, or somebody the direct manager has appointed for today. Never oneself. */
  public boolean mayDecide(UUID actor, UUID employee, LocalDate today) {
    if (actor.equals(employee)) return false;
    return db.sql("""
        select count(*) from employee e left join employee m on m.id = e.manager_id
        where e.id = :employee and (e.manager_id = :actor or m.manager_id = :actor
           or exists (select 1 from delegation d where d.manager_id = e.manager_id and d.deputy_id = :actor and :today between d.from_day and d.to_day))
        """).param("employee", employee).param("actor", actor).param("today", today).query(Integer.class).single() > 0;
  }

  /** Whose sheets appear in my list: my own people, and those I stand in for today. */
  public List<UUID> teamOf(UUID actor, LocalDate today) {
    return db.sql("""
        select e.id from employee e where e.id <> :actor and (e.manager_id = :actor
           or exists (select 1 from delegation d where d.manager_id = e.manager_id and d.deputy_id = :actor and :today between d.from_day and d.to_day))
        order by e.number""").param("actor", actor).param("today", today).query(UUID.class).list();
  }

  public List<ZoneId> zones() { return db.sql("select distinct zone_id from employee where active order by zone_id").query(String.class).list().stream().map(ZoneId::of).toList(); }

  public List<Employee> activeIn(ZoneId zone) { return db.sql("select * from employee where active and zone_id = ? order by number").param(zone.getId()).query(ROW).list(); }
}`,
  'Assignment.java': J`package tempo.projects;

import java.time.LocalDate;

/** Somebody may book on a project from the first to the last day, both included. */
public record Assignment(String project, LocalDate from, LocalDate to) {
  public boolean covers(LocalDate day) { return !day.isBefore(from) && !day.isAfter(to); }
}`,
  'RateTable.java': J`package tempo.projects;

import java.time.LocalDate;
import java.util.*;
import tempo.shared.Money;
import tempo.shared.TempoException;

/** What an hour costs, and since when. A new price is a new row; the old one stays, because old work keeps its price. */
public final class RateTable {
  private final NavigableMap<LocalDate, Money> from = new TreeMap<>();

  public RateTable(Map<LocalDate, Money> validFrom) { from.putAll(validFrom); }

  public Money at(LocalDate day) {
    var e = from.floorEntry(day);
    if (e == null) throw TempoException.refused("no rate agreed for " + day);
    return e.getValue();
  }
}`,
  'Projects.java': J`package tempo.projects;

import java.time.LocalDate;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import tempo.shared.Money;

@Service
public class Projects {
  private final JdbcClient db;

  Projects(JdbcClient db) { this.db = db; }

  public List<Assignment> assignmentsOf(UUID employee) {
    return db.sql("select project, from_day, to_day from assignment where employee_id = ? order by project, from_day").param(employee)
        .query((r, i) -> new Assignment(r.getString(1), r.getObject(2, LocalDate.class), r.getObject(3, LocalDate.class))).list();
  }

  /** Code and rates of all projects that this client pays for. */
  public SortedMap<String, RateTable> billableOf(String client) {
    var rates = new TreeMap<String, Map<LocalDate, Money>>();
    db.sql("select p.code, r.valid_from, r.per_hour from project p left join rate r on r.project = p.code where p.client = ? and p.billable").param(client).query(r -> {
      var ofProject = rates.computeIfAbsent(r.getString(1), c -> new HashMap<>());
      if (r.getObject(2) != null) ofProject.put(r.getObject(2, LocalDate.class), new Money(r.getLong(3)));
    });
    var result = new TreeMap<String, RateTable>();
    rates.forEach((code, table) -> result.put(code, new RateTable(table)));
    return result;
  }
}`,
  'Entry.java': J`package tempo.sheets;

import java.time.LocalDate;

/** Work on one project on one day. The note is never null. */
public record Entry(LocalDate day, String project, int minutes, String note) {
  public Entry { note = note == null ? "" : note.strip(); }
}`,
  'SheetStatus.java': J`package tempo.sheets;

public enum SheetStatus {
  DRAFT, SUBMITTED, APPROVED, REJECTED;

  public boolean canBecome(SheetStatus to) {
    return switch (this) {
      case DRAFT -> to == SUBMITTED;
      case SUBMITTED -> to == APPROVED || to == REJECTED;
      case REJECTED, APPROVED -> to == DRAFT;                  // corrected and submitted again
    };
  }
}`,
  'Sheet.java': J`package tempo.sheets;

import java.util.*;
import tempo.shared.Week;

/** One week of one person. Version 0 means: nothing has been saved yet. */
public record Sheet(UUID id, UUID employee, Week week, SheetStatus status, int version, String reason, List<Entry> entries) {
  public int minutes() { return entries.stream().mapToInt(Entry::minutes).sum(); }
}`,
  'SheetRules.java': J`package tempo.sheets;

import java.time.LocalDate;
import java.util.*;
import tempo.projects.Assignment;
import tempo.shared.Week;

/** What can be true about a week. Reports everything at once, in the order of the entries. */
public final class SheetRules {
  static final int STEP = 15, MAX_PER_DAY = 16 * 60;
  private SheetRules() { }

  public static List<String> problems(Week week, List<Entry> entries, List<Assignment> assignments, LocalDate today) {
    var problems = new ArrayList<String>();
    var seen = new HashSet<String>();
    var perDay = new TreeMap<LocalDate, Integer>();
    for (Entry e : entries) {
      String at = e.day() + " " + e.project() + ": ";
      if (!week.contains(e.day())) problems.add(at + "not in this week");
      else if (e.day().isAfter(today)) problems.add(at + "this day has not come yet");
      if (e.minutes() <= 0 || e.minutes() % STEP != 0) problems.add(at + "minutes must be a multiple of " + STEP);
      if (!seen.add(e.day() + "|" + e.project())) problems.add(at + "entered twice");
      if (assignments.stream().noneMatch(a -> a.project().equals(e.project()) && a.covers(e.day()))) problems.add(at + "not assigned to this project");
      perDay.merge(e.day(), Math.max(0, Math.min(e.minutes(), 1440)), Integer::sum);
    }
    perDay.forEach((day, minutes) -> { if (minutes > MAX_PER_DAY) problems.add(day + ": more than " + MAX_PER_DAY / 60 + " hours"); });
    return problems;
  }
}`,
  'Sheets.java': J`package tempo.sheets;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import tempo.audit.AuditLog;
import tempo.people.Employee;
import tempo.projects.Projects;
import tempo.shared.*;

/** The weeks and their life. Every change names the version it is based on. */
@Service
public class Sheets {
  private final JdbcClient db;
  private final Projects projects;
  private final AuditLog audit;
  private final Clock clock;

  Sheets(JdbcClient db, Projects projects, AuditLog audit, Clock clock) { this.db = db; this.projects = projects; this.audit = audit; this.clock = clock; }

  /** A week nobody has touched is an empty draft, not an error. */
  public Sheet of(UUID employee, Week week) {
    return db.sql("select id from sheet where employee_id = ? and week_start = ?").params(employee, week.monday()).query(UUID.class).optional().map(this::get)
        .orElseGet(() -> new Sheet(null, employee, week, SheetStatus.DRAFT, 0, null, List.of()));
  }

  public Sheet get(UUID id) {
    var entries = db.sql("select work_day, project, minutes, note from sheet_entry where sheet_id = ? order by work_day, project").param(id)
        .query((r, i) -> new Entry(r.getObject(1, LocalDate.class), r.getString(2), r.getInt(3), r.getString(4))).list();
    return db.sql("select * from sheet where id = ?").param(id)
        .query((r, i) -> new Sheet(id, r.getObject("employee_id", UUID.class), new Week(r.getObject("week_start", LocalDate.class)), SheetStatus.valueOf(r.getString("status")), r.getInt("version"), r.getString("reason"), entries))
        .optional().orElseThrow(() -> TempoException.unknown("sheet"));
  }

  /** Replaces the whole week. Nothing is stored if somebody else was faster, or if the week cannot be true. */
  @Transactional
  public Sheet save(Employee who, Week week, int version, List<Entry> entries) {
    check(who, week, entries);
    int rows = version == 0
        ? db.sql("insert into sheet(id, employee_id, week_start, status, version) values (?, ?, ?, 'DRAFT', 1) on conflict do nothing").params(UUID.randomUUID(), who.id(), week.monday()).update()
        : db.sql("update sheet set status = 'DRAFT', version = version + 1 where employee_id = ? and week_start = ? and version = ? and status in ('DRAFT', 'REJECTED')")
            .params(who.id(), week.monday(), version).update();
    if (rows == 0) throw refusal(of(who.id(), week), version);
    UUID id = of(who.id(), week).id();
    db.sql("delete from sheet_entry where sheet_id = ?").param(id).update();
    for (Entry e : entries)
      db.sql("insert into sheet_entry(sheet_id, work_day, project, minutes, note) values (?, ?, ?, ?, ?)").params(id, e.day(), e.project(), e.minutes(), e.note()).update();
    return get(id);
  }

  @Transactional
  public Sheet submit(Employee who, Week week, int version) {
    Sheet s = of(who.id(), week);
    if (s.entries().isEmpty()) throw TempoException.refused("an empty week cannot be submitted");
    check(who, week, s.entries());                             // an assignment may have ended since the draft was saved
    move(s.id(), version, SheetStatus.DRAFT, SheetStatus.SUBMITTED, null);
    audit.record(who.email(), "SUBMITTED", "sheet/" + s.id(), s.week() + ", " + s.minutes() + " min");
    return get(s.id());
  }

  /** An approved week was wrong. What has been booked stays booked until the corrected version is approved. */
  @Transactional
  public Sheet reopen(Employee who, Week week, int version, String reason) {
    if (reason == null || reason.isBlank()) throw TempoException.invalid("please give a reason");
    Sheet s = of(who.id(), week);
    if (s.id() == null) throw TempoException.unknown("sheet");
    move(s.id(), version, SheetStatus.APPROVED, SheetStatus.DRAFT, reason.strip());
    audit.record(who.email(), "REOPENED", "sheet/" + s.id(), reason.strip());
    return get(s.id());
  }

  /** One conditional update: the expected state and version are in the where clause. */
  @Transactional(propagation = Propagation.MANDATORY)
  public void move(UUID id, int version, SheetStatus from, SheetStatus to, String reason) {
    if (!from.canBecome(to)) throw new IllegalArgumentException(from + " cannot become " + to);
    int rows = db.sql("update sheet set status = ?, reason = ?, version = version + 1 where id = ? and version = ? and status = ?").params(to.name(), reason, id, version, from.name()).update();
    if (rows == 0) throw refusal(get(id), version);
  }

  public List<Sheet> waiting(Collection<UUID> employees) {
    if (employees.isEmpty()) return List.of();
    return db.sql("select id from sheet where status = 'SUBMITTED' and employee_id in (:ids) order by week_start, employee_id").param("ids", employees).query(UUID.class).list().stream().map(this::get).toList();
  }

  /** Those who have handed in this week already. */
  public Set<UUID> handedIn(Week week) {
    return Set.copyOf(db.sql("select employee_id from sheet where week_start = ? and status in ('SUBMITTED', 'APPROVED')").param(week.monday()).query(UUID.class).list());
  }

  private void check(Employee who, Week week, List<Entry> entries) {
    var problems = SheetRules.problems(week, entries, projects.assignmentsOf(who.id()), who.today(clock));
    if (!problems.isEmpty()) throw TempoException.refused(String.join("; ", problems));
  }

  private static TempoException refusal(Sheet now, int version) {
    return now.version() != version ? TempoException.conflict("somebody has changed this week: it is now version " + now.version()) : TempoException.refused("not possible for a week that is " + now.status());
  }
}`,
  'SheetController.java': J`package tempo.sheets;

import java.time.LocalDate;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tempo.people.People;
import tempo.shared.Week;

record SaveWeek(int version, List<Entry> entries) { }
record Reopen(int version, String reason) { }

/** Always my own week. There is no employee id in the path that somebody could change. */
@RestController
@RequestMapping("/me/weeks/{monday}")
class SheetController {
  private final Sheets sheets;
  private final People people;

  SheetController(Sheets sheets, People people) { this.sheets = sheets; this.people = people; }

  @GetMapping
  Sheet view(@AuthenticationPrincipal Jwt jwt, @PathVariable LocalDate monday) { return sheets.of(people.byLogin(jwt.getSubject()).id(), new Week(monday)); }

  @PutMapping
  Sheet save(@AuthenticationPrincipal Jwt jwt, @PathVariable LocalDate monday, @RequestBody SaveWeek in) {
    return sheets.save(people.byLogin(jwt.getSubject()), new Week(monday), in.version(), in.entries() == null ? List.of() : in.entries());
  }

  @PostMapping("/submit")
  Sheet submit(@AuthenticationPrincipal Jwt jwt, @PathVariable LocalDate monday, @RequestParam int version) { return sheets.submit(people.byLogin(jwt.getSubject()), new Week(monday), version); }

  @PostMapping("/reopen")
  Sheet reopen(@AuthenticationPrincipal Jwt jwt, @PathVariable LocalDate monday, @RequestBody Reopen in) { return sheets.reopen(people.byLogin(jwt.getSubject()), new Week(monday), in.version(), in.reason()); }
}`,
  'Slot.java': J`package tempo.ledger;

import java.time.LocalDate;
import java.util.Comparator;

/** Where minutes belong: a day and a project. */
public record Slot(LocalDate day, String project) implements Comparable<Slot> {
  private static final Comparator<Slot> ORDER = Comparator.comparing(Slot::day).thenComparing(Slot::project);
  @Override public int compareTo(Slot o) { return ORDER.compare(this, o); }
}`,
  'Difference.java': J`package tempo.ledger;

import java.util.*;

/** What has to be booked so that the ledger says what the sheet says. */
public final class Difference {
  private Difference() { }

  public static SortedMap<Slot, Integer> between(Map<Slot, Integer> booked, Map<Slot, Integer> wanted) {
    var result = new TreeMap<Slot, Integer>(wanted);
    booked.forEach((slot, minutes) -> result.merge(slot, -minutes, Integer::sum));
    result.values().removeIf(m -> m == 0);
    return result;
  }
}`,
  'Months.java': J`package tempo.ledger;

import java.time.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import tempo.audit.AuditLog;
import tempo.shared.TempoException;

/** A closed month never changes again. Everybody who books or closes holds the row of the month while doing so. */
@Service
public class Months {
  private final JdbcClient db;
  private final AuditLog audit;
  private final Clock clock;

  Months(JdbcClient db, AuditLog audit, Clock clock) { this.db = db; this.audit = audit; this.clock = clock; }

  /** The month itself, or the next one that is still open. It stays open until the caller’s transaction ends. */
  @Transactional(propagation = Propagation.MANDATORY)
  public YearMonth openFor(YearMonth month) {
    while (lockAndAsk(month)) month = month.plusMonths(1);
    return month;
  }

  @Transactional
  public void close(YearMonth month, String actor) {
    if (!month.isBefore(YearMonth.from(LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC)))) throw TempoException.refused(month + " is not over yet");
    if (lockAndAsk(month)) throw TempoException.conflict(month + " is closed already");
    db.sql("update ledger_month set closed_at = ? where id = ?").params(OffsetDateTime.now(clock), month.toString()).update();
    audit.record(actor, "MONTH_CLOSED", "month/" + month, "");
  }

  public boolean isClosed(YearMonth month) {
    return db.sql("select count(*) from ledger_month where id = ? and closed_at is not null").param(month.toString()).query(Integer.class).single() > 0;
  }

  /** Waits for whoever has the row, then says whether the month is closed. */
  private boolean lockAndAsk(YearMonth month) {
    db.sql("insert into ledger_month(id) values (?) on conflict do nothing").param(month.toString()).update();
    return db.sql("select closed_at is not null from ledger_month where id = ? for update").param(month.toString()).query(Boolean.class).single();
  }
}`,
  'Ledger.java': J`package tempo.ledger;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;

/** The approved hours. Rows are added and never changed; the truth is the sum. */
@Service
public class Ledger {
  private final JdbcClient db;
  private final Months months;
  private final Clock clock;

  Ledger(JdbcClient db, Months months, Clock clock) { this.db = db; this.months = months; this.clock = clock; }

  /** Books what is missing between the ledger and this version of the sheet. The first time that is everything. Returns the number of rows. */
  @Transactional(propagation = Propagation.MANDATORY)
  public int book(UUID sheet, UUID employee, Map<Slot, Integer> wanted) {
    var difference = Difference.between(of(sheet), wanted);
    difference.forEach((slot, minutes) -> db.sql("insert into posting(sheet_id, employee_id, work_day, project, minutes, booked_in, posted_at) values (?, ?, ?, ?, ?, ?, ?)")
        .params(sheet, employee, slot.day(), slot.project(), minutes, months.openFor(YearMonth.from(slot.day())).toString(), OffsetDateTime.now(clock)).update());
    return difference.size();
  }

  public SortedMap<Slot, Integer> of(UUID sheet) { return sum("sheet_id = ?", sheet); }

  /** What was booked in this month for a project, by the day of the work: corrections of earlier months are among them. */
  public SortedMap<Slot, Integer> of(YearMonth month, String project) { return sum("booked_in = ? and project = ?", month.toString(), project); }

  public Map<UUID, Integer> perEmployee(YearMonth month) {
    var result = new HashMap<UUID, Integer>();
    db.sql("select employee_id, sum(minutes) from posting where booked_in = ? group by employee_id").param(month.toString()).query(r -> { result.put(r.getObject(1, UUID.class), r.getInt(2)); });
    return result;
  }

  private SortedMap<Slot, Integer> sum(String where, Object... params) {
    var result = new TreeMap<Slot, Integer>();
    db.sql("select work_day, project, sum(minutes) from posting where " + where + " group by work_day, project having sum(minutes) <> 0").params(params)
        .query(r -> { result.put(new Slot(r.getObject(1, LocalDate.class), r.getString(2)), r.getInt(3)); });
    return result;
  }
}`,
  'Decisions.java': J`package tempo.approvals;

import java.time.Clock;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tempo.audit.AuditLog;
import tempo.ledger.*;
import tempo.outbox.Outbox;
import tempo.people.*;
import tempo.sheets.*;
import tempo.shared.TempoException;

/** A yes has four consequences: the status, the ledger, the message to others, the record. All of them, or none. */
@Service
public class Decisions {
  private final Sheets sheets;
  private final People people;
  private final Ledger ledger;
  private final Outbox outbox;
  private final AuditLog audit;
  private final Clock clock;

  Decisions(Sheets sheets, People people, Ledger ledger, Outbox outbox, AuditLog audit, Clock clock) {
    this.sheets = sheets; this.people = people; this.ledger = ledger; this.outbox = outbox; this.audit = audit; this.clock = clock;
  }

  public List<Sheet> waitingFor(Employee actor) { return sheets.waiting(people.teamOf(actor.id(), actor.today(clock))); }

  /** version is the one the manager had on the screen. */
  @Transactional
  public Sheet approve(Employee actor, UUID id, int version) {
    requireRight(actor, sheets.get(id).employee());
    sheets.move(id, version, SheetStatus.SUBMITTED, SheetStatus.APPROVED, null);
    Sheet s = sheets.get(id);                                  // read after the update: from here on nobody can change it
    var wanted = new TreeMap<Slot, Integer>();
    s.entries().forEach(e -> wanted.put(new Slot(e.day(), e.project()), e.minutes()));
    int rows = ledger.book(id, s.employee(), wanted);
    outbox.send("timesheets.approved", s.employee().toString(), Map.of("sheet", id, "week", s.week().toString(), "minutes", s.minutes()));
    audit.record(actor.email(), "APPROVED", "sheet/" + id, "version " + version + ", " + rows + " postings");
    return s;
  }

  @Transactional
  public Sheet reject(Employee actor, UUID id, int version, String reason) {
    if (reason == null || reason.isBlank()) throw TempoException.invalid("please give a reason");
    requireRight(actor, sheets.get(id).employee());
    sheets.move(id, version, SheetStatus.SUBMITTED, SheetStatus.REJECTED, reason.strip());
    audit.record(actor.email(), "REJECTED", "sheet/" + id, reason.strip());
    return sheets.get(id);
  }

  private void requireRight(Employee actor, UUID employee) {
    if (!people.mayDecide(actor.id(), employee, actor.today(clock))) throw TempoException.forbidden("you do not decide about this sheet");
  }
}`,
  'DecisionController.java': J`package tempo.approvals;

import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import tempo.people.People;
import tempo.sheets.Sheet;

record Reject(int version, String reason) { }

@RestController
@RequestMapping("/approvals")
class DecisionController {
  private final Decisions decisions;
  private final People people;

  DecisionController(Decisions decisions, People people) { this.decisions = decisions; this.people = people; }

  @GetMapping
  List<Sheet> waiting(@AuthenticationPrincipal Jwt jwt) { return decisions.waitingFor(people.byLogin(jwt.getSubject())); }

  @PostMapping("/{sheet}/approve")
  Sheet approve(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID sheet, @RequestParam int version) { return decisions.approve(people.byLogin(jwt.getSubject()), sheet, version); }

  @PostMapping("/{sheet}/reject")
  Sheet reject(@AuthenticationPrincipal Jwt jwt, @PathVariable UUID sheet, @RequestBody Reject in) { return decisions.reject(people.byLogin(jwt.getSubject()), sheet, in.version(), in.reason()); }
}`,
  'Invoice.java': J`package tempo.finance;

import java.util.*;
import tempo.ledger.Slot;
import tempo.projects.RateTable;
import tempo.shared.Money;

/** From minutes to money. Rounded once per line, and the total is the sum of the lines that the client can see. */
public record Invoice(List<Line> lines, Money total) {
  public record Line(String project, Money rate, int minutes, Money amount) { }

  /** One line per project and rate, sorted by project, then by rate. */
  static Invoice of(Map<Slot, Integer> minutes, Map<String, RateTable> rates) {
    var grouped = new TreeMap<String, TreeMap<Long, Integer>>();
    minutes.forEach((slot, m) -> grouped.computeIfAbsent(slot.project(), p -> new TreeMap<>()).merge(rates.get(slot.project()).at(slot.day()).paise(), m, Integer::sum));
    var lines = new ArrayList<Line>();
    grouped.forEach((project, perRate) -> perRate.forEach((rate, m) -> { if (m != 0) lines.add(new Line(project, new Money(rate), m, amount(rate, m))); }));
    return new Invoice(lines, lines.stream().map(Line::amount).reduce(Money.ZERO, Money::plus));
  }

  /** Half a paisa is rounded away from zero, so that minus ten minutes cost exactly minus what ten minutes cost. */
  static Money amount(long paisePerHour, int minutes) {
    long exact = Math.multiplyExact(paisePerHour, (long) Math.abs(minutes));
    return new Money(Integer.signum(minutes) * ((exact + 30) / 60));
  }
}`,
  'PayrollFile.java': J`package tempo.finance;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.YearMonth;
import java.util.*;

/** The file for the payroll provider. The same month always gives the same bytes. */
public final class PayrollFile {
  public record Row(String number, int minutes) { }
  private PayrollFile() { }

  /** A header, one line per person sorted by number, and a last line with count, sum and SHA-256 of everything before it. */
  public static String of(YearMonth month, Collection<Row> rows) {
    var text = new StringBuilder("H;tempo;" + month + "\n");
    rows.stream().filter(r -> r.minutes() != 0).sorted(Comparator.comparing(Row::number)).forEach(r -> text.append("R;").append(r.number()).append(';').append(r.minutes()).append('\n'));
    long count = rows.stream().filter(r -> r.minutes() != 0).count(), sum = rows.stream().mapToLong(Row::minutes).sum();
    return text + "T;" + count + ";" + sum + ";" + sha256(text.toString()) + "\n";
  }

  static String sha256(String text) {
    try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8))); }
    catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }
}`,
  'Finance.java': J`package tempo.finance;

import java.time.YearMonth;
import java.util.*;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.*;
import tempo.ledger.*;
import tempo.people.People;
import tempo.projects.Projects;
import tempo.shared.TempoException;

/** Reads the ledger, never the sheets. Only closed months leave the house. */
@Service
public class Finance {
  private final Ledger ledger;
  private final Months months;
  private final People people;
  private final Projects projects;

  Finance(Ledger ledger, Months months, People people, Projects projects) { this.ledger = ledger; this.months = months; this.people = people; this.projects = projects; }

  public String payroll(YearMonth month) {
    requireClosed(month);
    return PayrollFile.of(month, ledger.perEmployee(month).entrySet().stream().map(e -> new PayrollFile.Row(people.get(e.getKey()).number(), e.getValue())).toList());
  }

  public Invoice invoice(YearMonth month, String client) {
    requireClosed(month);
    var rates = projects.billableOf(client);
    var minutes = new TreeMap<Slot, Integer>();
    rates.keySet().forEach(project -> minutes.putAll(ledger.of(month, project)));
    return Invoice.of(minutes, rates);
  }

  private void requireClosed(YearMonth month) { if (!months.isClosed(month)) throw TempoException.refused("close " + month + " first"); }
}

@RestController
class FinanceController {
  private final Finance finance;
  private final Months months;
  private final People people;

  FinanceController(Finance finance, Months months, People people) { this.finance = finance; this.months = months; this.people = people; }

  @PostMapping("/months/{month}/close")
  void close(@AuthenticationPrincipal Jwt jwt, @PathVariable YearMonth month) { months.close(month, people.byLogin(jwt.getSubject()).email()); }

  @GetMapping(path = "/payroll/{month}", produces = MediaType.TEXT_PLAIN_VALUE)
  String payroll(@PathVariable YearMonth month) { return finance.payroll(month); }

  @GetMapping("/invoices/{month}/{client}")
  Invoice invoice(@PathVariable YearMonth month, @PathVariable String client) { return finance.invoice(month, client); }
}`,
  'Reminders.java': J`package tempo.reminders;

import java.time.*;
import java.util.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tempo.outbox.Outbox;
import tempo.people.*;
import tempo.projects.*;
import tempo.sheets.Sheets;
import tempo.shared.Week;

/** Monday, 9 o’clock where you are: last week is still missing. Runs every 15 minutes, reminds once. */
@Service
public class Reminders {
  static final LocalTime TIME = LocalTime.of(9, 0);
  private final JdbcClient db;
  private final People people;
  private final Projects projects;
  private final Sheets sheets;
  private final Outbox outbox;
  private final Clock clock;

  Reminders(JdbcClient db, People people, Projects projects, Sheets sheets, Outbox outbox, Clock clock) {
    this.db = db; this.people = people; this.projects = projects; this.sheets = sheets; this.outbox = outbox; this.clock = clock;
  }

  /** Returns how many people were reminded by this call. */
  @Transactional
  public int run() {
    int sent = 0;
    for (ZoneId zone : people.zones()) {
      LocalDateTime there = LocalDateTime.ofInstant(clock.instant(), zone);
      if (there.getDayOfWeek() != DayOfWeek.MONDAY || there.toLocalTime().isBefore(TIME)) continue;
      Week last = Week.of(there.toLocalDate()).previous();
      Set<UUID> done = sheets.handedIn(last);
      for (Employee e : people.activeIn(zone)) {
        if (done.contains(e.id()) || !hadWork(e, last)) continue;
        int first = db.sql("insert into reminder(employee_id, week_start) values (?, ?) on conflict do nothing").params(e.id(), last.monday()).update();
        if (first == 0) continue;
        outbox.send("mail.reminder", e.id().toString(), Map.of("to", e.email(), "week", last.toString()));
        sent++;
      }
    }
    return sent;
  }

  private boolean hadWork(Employee e, Week week) {
    return projects.assignmentsOf(e.id()).stream().anyMatch(a -> !a.from().isAfter(week.sunday()) && !a.to().isBefore(week.monday()));
  }
}`,
  'Suggested.java': J`package tempo.assist;

/** What a language model has read out of a sentence. Any field can be missing, wrong or invented. */
public record Suggested(String day, String project, Double hours, String note) { }`,
  'TextModel.java': J`package tempo.assist;

import java.util.List;
import tempo.shared.Week;

/** The language model, seen from our side. */
public interface TextModel { List<Suggested> read(String sentence, Week week, List<String> projects); }`,
  'Suggestions.java': J`package tempo.assist;

import java.time.*;
import java.util.*;
import tempo.projects.Assignment;
import tempo.sheets.*;
import tempo.shared.Week;

/** Turns guesses into entries, or into questions for the person. Never throws, never saves. */
final class Suggestions {
  record Checked(List<Entry> entries, List<String> problems) { }
  private Suggestions() { }

  static Checked check(List<Suggested> guesses, Week week, List<Assignment> assignments, LocalDate today) {
    var entries = new ArrayList<Entry>();
    var problems = new ArrayList<String>();
    for (Suggested s : guesses == null ? List.<Suggested>of() : guesses) {
      if (s == null) continue;
      Entry e = entry(s);
      if (e == null) { problems.add("not understood: " + s.day() + ", " + s.project() + ", " + s.hours() + " h"); continue; }
      var together = new ArrayList<>(entries);
      together.add(e);
      var wrong = SheetRules.problems(week, together, assignments, today);          // the same rules as for typing
      if (wrong.isEmpty()) entries.add(e); else problems.addAll(wrong);
    }
    return new Checked(entries, problems);
  }

  /** null if a field is missing or nonsense. Rounding 1.1 hours to something we like is not our decision. */
  private static Entry entry(Suggested s) {
    if (s.day() == null || s.project() == null || s.hours() == null) return null;
    double minutes = s.hours() * 60;
    if (!(minutes > 0 && minutes <= 1440) || Math.abs(minutes - Math.rint(minutes)) > 1e-6) return null;
    try { return new Entry(LocalDate.parse(s.day()), s.project(), (int) Math.rint(minutes), s.note()); }
    catch (java.time.format.DateTimeParseException e) { return null; }
  }
}`,
  'Assist.java': J`package tempo.assist;

import java.time.Clock;
import java.util.List;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;
import tempo.people.Employee;
import tempo.projects.*;
import tempo.shared.*;

/** “3 hours on Apollo yesterday” becomes a proposal on the screen. The person checks it and presses Save. */
@Service
public class Assist {
  private final ObjectProvider<TextModel> model;
  private final Projects projects;
  private final Clock clock;

  Assist(ObjectProvider<TextModel> model, Projects projects, Clock clock) { this.model = model; this.projects = projects; this.clock = clock; }

  Suggestions.Checked propose(Employee who, Week week, String sentence) {
    if (sentence == null || sentence.isBlank() || sentence.length() > 1000) throw TempoException.invalid("1 to 1000 characters, please");
    List<Assignment> mine = projects.assignmentsOf(who.id());
    TextModel m = model.getIfAvailable();
    if (m == null) throw TempoException.refused("the assistant is switched off, please fill in the week by hand");
    return Suggestions.check(m.read(sentence, week, mine.stream().map(Assignment::project).distinct().toList()), week, mine, who.today(clock));
  }
}`,
  'Jobs.java': J`package tempo;

import org.springframework.context.annotation.*;
import org.springframework.scheduling.annotation.*;
import tempo.outbox.Outbox;
import tempo.reminders.Reminders;

/** Every pod runs these. Rows in the database decide who does the work, not luck. */
@Configuration
@EnableScheduling
@Profile("!test")
class Jobs {
  private final Reminders reminders;
  private final Outbox outbox;
  Jobs(Reminders reminders, Outbox outbox) { this.reminders = reminders; this.outbox = outbox; }

  @Scheduled(cron = "0 */15 * * * *") void remind() { reminders.run(); }
  @Scheduled(fixedDelayString = "PT1S") void relay() { outbox.relay(); }
}`,
  'Backfill.java': J`package tempo.ops;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.support.TransactionTemplate;

/** Fills the new column sheet.total_minutes for old rows, a few at a time, while everybody goes on working. */
public class Backfill {
  private final JdbcClient db;
  private final TransactionTemplate tx;
  private final Runnable pause;

  public Backfill(JdbcClient db, TransactionTemplate tx, Runnable pause) { this.db = db; this.tx = tx; this.pause = pause; }

  /** Each batch is a transaction of its own, followed by a pause. Can be stopped and started again at any time. Returns the number of rows filled. */
  public int run(int size) {
    int all = 0;
    while (true) {
      int n = tx.execute(s -> db.sql("""
          update sheet set total_minutes = (select coalesce(sum(e.minutes), 0) from sheet_entry e where e.sheet_id = sheet.id)
          where id in (select id from sheet where total_minutes is null order by id limit ?)""").param(size).update());
      if (n == 0) return all;
      all += n;
      pause.run();
    }
  }
}`,
  'Flags.java': J`package tempo.ops;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.UUID;

/** Shows a new feature to some percent of the people, always the same ones. */
public final class Flags {
  private Flags() { }

  public static boolean on(String flag, UUID person, int percent) { return bucket(flag, person) < percent; }

  /** 0 to 99. The name of the flag is part of it, so that it is not always the same people who get the unfinished things. */
  static int bucket(String flag, UUID person) {
    try {
      byte[] hash = MessageDigest.getInstance("SHA-256").digest((flag + ":" + person).getBytes(StandardCharsets.UTF_8));
      return Integer.remainderUnsigned(ByteBuffer.wrap(hash).getInt(), 100);
    } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
  }
}`,
  'BurnRate.java': J`package tempo.ops;

/** How fast do we use up the errors we have allowed ourselves? 1 means: exactly used up at the end of the 30 days. */
public final class BurnRate {
  public record Window(long failed, long all) { }
  private BurnRate() { }

  static double of(Window w, double slo) { return w.all() == 0 ? 0 : (double) w.failed() / w.all() / (1 - slo); }

  /** Fast: 14.4 over an hour and still so in the last 5 minutes. Slow: 6 over six hours and still so in the last 30 minutes. */
  static boolean wakeSomebody(Window hour, Window fiveMinutes, Window sixHours, Window halfHour, double slo) {
    return of(hour, slo) >= 14.4 && of(fiveMinutes, slo) >= 14.4 || of(sixHours, slo) >= 6 && of(halfHour, slo) >= 6;
  }
}`,
  'TestApp.java': J`package tempo;

import com.nimbusds.jose.jwk.*;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import java.net.URI;
import java.net.http.*;
import java.sql.DriverManager;
import java.time.*;
import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.web.server.context.WebServerApplicationContext;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.context.annotation.*;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.oauth2.jwt.*;
import tempo.outbox.Outbox;
import tempo.people.*;
import tempo.sheets.Entry;
import tempo.shared.Money;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Test support: a fresh database, the real application on a free port, tokens for everybody, a clock to turn. */
public class TestApp implements AutoCloseable {
  public record Reply(int status, String body) {
    public JsonNode json() { return JsonMapper.shared().readTree(body); }
    /** The status and, for a refusal, the explanation. */
    @Override public String toString() { return status < 400 ? String.valueOf(status) : status + (body.isEmpty() ? "" : " " + json().path("detail").asString()); }
  }
  private static int databases;
  private final HttpClient http = HttpClient.newHttpClient();
  private int numbers = 1000;
  public final ConfigurableApplicationContext ctx;
  public final TestClock clock;
  /** Messages that have left the outbox: "topic json". */
  public final List<String> published;

  public TestApp() {
    String url = "jdbc:h2:mem:tempo" + ++databases + ";DB_CLOSE_DELAY=-1;MODE=PostgreSQL;LOCK_TIMEOUT=10000";
    try (var c = DriverManager.getConnection(url, "sa", ""); var s = c.createStatement()) {
      for (String sql : V1.split(";")) if (!sql.isBlank()) s.execute(sql);
    } catch (java.sql.SQLException e) { throw new IllegalStateException(e); }
    ctx = SpringApplication.run(TempoApplication.class, "--server.port=0", "--server.address=127.0.0.1", "--spring.datasource.url=" + url, "--spring.datasource.username=sa", "--spring.profiles.active=test");
    clock = bean(TestClock.class);
    published = bean(TestBus.class).messages;
  }

  public <T> T bean(Class<T> type) { return ctx.getBean(type); }
  public JdbcClient db() { return bean(JdbcClient.class); }

  /** login = the name in lower case. */
  public Employee employee(String name, String zone, Employee manager) {
    String login = name.toLowerCase(Locale.ROOT);
    db().sql("insert into employee(id, login, number, name, email, zone_id, manager_id, active) values (?, ?, ?, ?, ?, ?, ?, true)")
        .params(UUID.randomUUID(), login, "E" + ++numbers, name, login + "@corp.in", zone, manager == null ? null : manager.id()).update();
    return bean(People.class).byLogin(login);
  }
  public void project(String code, String client, boolean billable) { db().sql("insert into project(code, client, name, billable) values (?, ?, ?, ?)").params(code, client, code, billable).update(); }
  public void rate(String project, String from, long rupees) { db().sql("insert into rate(project, valid_from, per_hour) values (?, ?, ?)").params(project, LocalDate.parse(from), Money.rupees(rupees).paise()).update(); }
  public void assign(Employee e, String project, String from, String to) { db().sql("insert into assignment(employee_id, project, from_day, to_day) values (?, ?, ?, ?)").params(e.id(), project, LocalDate.parse(from), LocalDate.parse(to)).update(); }
  public void delegate(Employee manager, Employee deputy, String from, String to) { db().sql("insert into delegation(manager_id, deputy_id, from_day, to_day) values (?, ?, ?, ?)").params(manager.id(), deputy.id(), LocalDate.parse(from), LocalDate.parse(to)).update(); }

  /** entries("2026-04-06 APOLLO 480", …) */
  public static List<Entry> entries(String... lines) {
    return Arrays.stream(lines).map(l -> l.split(" ")).map(p -> new Entry(LocalDate.parse(p[0]), p[1], Integer.parseInt(p[2]), "")).toList();
  }
  public static String week(int version, String... lines) { return JsonMapper.shared().writeValueAsString(Map.of("version", version, "entries", entries(lines))); }

  /** Sends a request as this person, with a token like the ones from the auth service. as = null: without a token. */
  public Reply send(String as, String method, String path, String json, String... roles) throws Exception {
    int port = ((WebServerApplicationContext) ctx).getWebServer().getPort();
    var r = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + path)).method(method, json == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(json));
    if (json != null) r.header("Content-Type", "application/json");
    if (as != null) {
      var claims = JwtClaimsSet.builder().subject(as).claim("roles", List.of(roles)).expiresAt(Instant.now().plusSeconds(600)).build();
      r.header("Authorization", "Bearer " + bean(JwtEncoder.class).encode(JwtEncoderParameters.from(claims)).getTokenValue());
    }
    var res = http.send(r.build(), HttpResponse.BodyHandlers.ofString());
    return new Reply(res.statusCode(), res.body());
  }

  @Override public void close() { ctx.close(); }

  static final String V1 = """
${V1.split('\n').map(l => l ? '      ' + l : '').join('\n')}
      """;
}

class TestBus implements Outbox.Publisher {
  final List<String> messages = new CopyOnWriteArrayList<>();
  @Override public void publish(String topic, String key, String json) { messages.add(topic + " " + json); }
}

@Configuration
class TestBeans {
  private final RSAKey key;
  TestBeans() throws Exception { key = new RSAKeyGenerator(2048).keyID("test").generate(); }

  @Bean @Primary TestClock testClock() { return new TestClock(); }
  @Bean TestBus testBus() { return new TestBus(); }
  @Bean JwtEncoder jwtEncoder() { return new NimbusJwtEncoder(new ImmutableJWKSet<>(new JWKSet(key))); }
  @Bean JwtDecoder jwtDecoder() throws Exception { return NimbusJwtDecoder.withPublicKey(key.toRSAPublicKey()).build(); }     // in production: the issuer’s address
}`,
  'TestClock.java': J`package tempo;

import java.time.*;

/** Starts on Monday, 13 April 2026, at 06:00 UTC. */
public class TestClock extends Clock {
  private volatile Instant now = Instant.parse("2026-04-13T06:00:00Z");
  public void set(String instant) { now = Instant.parse(instant); }
  public void forward(Duration d) { now = now.plus(d); }
  @Override public Instant instant() { return now; }
  @Override public ZoneId getZone() { return ZoneOffset.UTC; }
  @Override public Clock withZone(ZoneId zone) { return Clock.fixed(now, zone); }
}`,
};

const LIB = 'Spring Boot 4.2 + Spring Security 7.2 + OAuth2 + JDBC + Test Slices + Hikari (H2)';

const without = (...names) => Object.keys(files).filter(f => !names.includes(f));
const ALL = Object.keys(files);

export default {
  min: 600,
  ref: 'Beyer et al. “Site Reliability Engineering” and “The Site Reliability Workbook” (Google) · Kleppmann “Designing Data-Intensive Applications” · Java documentation of java.time · PostgreSQL documentation (explicit locking, continuous archiving) · Spring Boot 4.2 and Spring Security 7.2 reference documentation',
  brief: 'An IT company with 3,000 people in Hyderabad, Berlin and New York lives on hours: they decide about salaries and about invoices worth crores every month. Today they are in spreadsheets, and every month end is a drama. You will design and build the **timesheet platform**: weeks across time zones, approvals with deputies, a ledger in which nothing is ever overwritten, closing a month while people keep working, invoices, a tamper-evident audit log and an AI helper. And then you do what most courses leave out: you **operate** it, with a pipeline, migrations without downtime, alarms, runbooks and a bad night. This is the capstone, so you should know P2 to P4 and the ideas of P5 and P6.',
  met: ['Modules', 'Promises kept', 'Runbooks', 'Stage'],
  files, lib: LIB, pkg: 'tempo',
  nodes: {
    emp: { k: 'user', x: 85, y: 75, l: 'Employee', n: 1 },
    mgr: { k: 'user', x: 85, y: 190, l: 'Manager', n: 1 },
    fin: { k: 'user', x: 85, y: 305, l: 'Finance', n: 1 },
    sheets: { x: 320, y: 75, l: 'sheets', i: 'doc', sub: 'what I say', w: 150 },
    appr: { x: 320, y: 190, l: 'approvals', i: 'check', sub: 'who agrees', w: 150 },
    money: { x: 320, y: 305, l: 'finance', i: 'dollar', sub: 'what follows', w: 150 },
    proj: { x: 550, y: 75, l: 'projects', i: 'folder', sub: 'where, how much', w: 160 },
    led: { x: 550, y: 190, l: 'ledger', i: 'layers', sub: 'what counts', w: 150 },
    aud: { x: 550, y: 305, l: 'audit', i: 'eye', sub: 'who did it', w: 150 },
    ai: { x: 820, y: 75, l: 'assist', i: 'sparkle', sub: 'only proposes', w: 160 },
    box: { x: 820, y: 190, l: 'outbox', i: 'chat', sub: 'tells the others', w: 160 },
    pg: { k: 'db', x: 820, y: 305, l: 'PostgreSQL', i: 'db', sub: 'one truth', w: 160, h: 76 },
    team: { k: 'user', x: 85, y: 75, l: 'Our team', n: 1 },
    call: { k: 'user', x: 85, y: 305, l: 'On call', n: 1 },
    ci: { x: 320, y: 75, l: 'pipeline', i: 'gear', sub: 'builds, tests', w: 150 },
    mon: { x: 320, y: 305, l: 'monitoring', i: 'chart', sub: 'metrics, alarms', w: 160 },
    podA: { x: 550, y: 75, l: 'pods, old', i: 'server', sub: 'version 41', w: 150 },
    podB: { x: 550, y: 190, l: 'pods, new', i: 'server', sub: 'version 42', w: 150 },
    bak: { k: 'db', x: 550, y: 305, l: 'Backup', i: 'lock', sub: 'elsewhere', w: 150, h: 76 },
    line: { k: 'chips', x: 500, y: 410, w: 900, l: 'STEP BY STEP', c: ['—'] },
    note: { k: 'text', x: 500, y: 490, w: 900, l: 'NOTE', t: '—' },
  },
  steps: [
    // ───────────── 1 · The brief
    { ph: '1 · The brief', n: 'Friday, 6 p.m.', tag: 'SETUP', h: 'Everybody hates it, and everything depends on it',
      p: ['Nobody has ever joined a company because of its timesheets. Yet on Friday evening 3,000 people fill in theirs, and from these numbers come the salaries of all of them and the invoices to forty clients. If 1 percent of the hours is wrong or missing, it costs this company more per year than the team that builds the software.',
          'The technology is familiar to you: Spring Boot, a relational database, tokens, messages. What is new is the **weight of time**. A week belongs to a place. An approval has consequences that cannot be taken back. A closed month must stay as it is, even though people discover mistakes afterwards.'],
      c: ['key', 'A form that saves numbers takes a weekend. A system whose numbers still hold in court after three years is this project.'],
      show: ['emp', 'mgr', 'fin', 'sheets', 'appr', 'money', 'note'], f: [['emp', 'sheets', 'good', 'hours'], ['mgr', 'appr', 'good', 'yes or no'], ['fin', 'money', 'good', 'month end']], o: { note: { t: '3,000 people, 3 time zones, 40 clients, 12 month ends a year' } }, m: ['0', '0', '0', 'brief'] },
    { ph: '1 · The brief', n: 'Five promises', tag: 'CONCEPT', h: 'What must be true on every day of the year',
      p: ['We talked to an employee, a manager, the head of finance and an auditor. Each of them told us stories about what went wrong with the spreadsheets. From the stories we made five sentences that a test can check.',
          'Notice what is **not** in the list: a beautiful calendar, an app, a chat. All of that would be nice. None of it is a reason to replace the spreadsheets.'],
      table: [['Promise', 'Who asked for it', 'Kept in phase'], ['A working day is the day where you are', 'the team in New York', 'Time'], ['Nobody decides about their own hours', 'the auditor', 'Approval'], ['A closed month never changes', 'finance', 'Ledger & money'], ['Every rupee on an invoice leads back to approved hours', 'the clients', 'Ledger & money'], ['Every decision is recorded, and tampering is noticed', 'the auditor', 'Approval']],
      c: ['tip', 'Ask for stories, not for features. “In March we paid Ravi twice” is worth more than “we need a workflow engine”.'], learn: [['b', 'lld-approach'], ['b', 'paradigms-sdlc'], ['h', 'sys', 'interview-framework']] },
    { ph: '1 · The brief', n: 'Which wish is dangerous?', h: 'Your turn: requirements that shape the design',
      p: ['Some requirements cost an afternoon at any time. Others decide about tables and transactions, and adding them later means rebuilding. An experienced engineer spots the second kind in the first meeting.'],
      task: { k: 'multi', q: 'Which of these must be known before the data model is designed? (select all that apply)',
        opts: ['Hours can still be corrected after the month has been closed', 'The hourly rate of a project can change in the middle of a month', 'An auditor must be able to see who changed what', 'Finance wants the list as an Excel file as well', 'The submit button should be green'],
        ans: [0, 1, 2], learn: [['b', 'lld-approach'], ['h', 'sql', 'er-modeling'], ['b', 'enterprise-architecture']],
        hint: 'For which of them is a table with one row per week, overwritten at each change, not enough?',
        answer: 'The first three are about the **past**: what was valid when, and who changed it. If you only store the current state, the past is gone, and no later version can bring it back. Excel is one more way to print something that exists. In interviews, listen for the words “afterwards”, “from the first of the month” and “who”: they mean history, and history belongs in the model from the first day.' } },
    { ph: '1 · The brief', n: 'Monday morning', h: 'Your turn: how big is it really?',
      p: ['The deadline is Monday, 12:00. Suppose the worst: 2,400 people in Hyderabad fill in their week in the same hour, between 11 and 12, and each of them causes 12 requests.'],
      task: { k: 'num', q: 'How many requests per second is that on average during this hour?', calc: '2400*12/3600', tol: 0.02, unit: 'requests/s',
        learn: [['h', 'sys', 'napkin-math'], ['b', 'load-testing-capacity'], ['h', 'sys', 'latency-percentiles']],
        ok: '28,800 requests in 3,600 seconds.',
        hint: 'All requests, divided by the seconds of an hour.',
        answer: '**8 per second.** Even with a peak of ten times the average, one instance handles it. So we do not need microservices, shards or a cache, and it would be a mistake to draw them just because the word “enterprise” was used. The difficulty here is **correctness over time**, not size. We will run three instances nevertheless, but for availability.' } },
    { ph: '1 · The brief', n: 'Roadmap', h: 'How this project works',
      p: ['First you build it, then you run it. The code tasks marked **Needs Spring Boot** run on your JDK, and you paste the last line back; the others are plain Java and run in your browser. H2 plays PostgreSQL. The files for containers, Kubernetes and the pipeline are shown and explained, but this course has not run them on a cluster.',
          'What you know from earlier projects is used without explaining it again: conditional updates (P4), tokens (P3), the outbox (P5), checked model answers (P6). If one of them feels strange, go back for half an hour; it pays off here.'],
      table: [['Phase', 'Result'], ['Design', 'nine modules, one database, two kinds of data'], ['Time', 'days that are right in every zone'], ['Sheets', 'weeks that cannot overwrite each other'], ['Approval', 'the right people, and a record of it'], ['Ledger & money', 'closed months, corrections, invoices'], ['Around it', 'reminders, messages, an AI helper'], ['Ship it', 'pipeline, migration, flags'], ['Run it', 'alarms, runbooks, a bad night'], ['Wrap-up', 'the interview version of all this']],
      learn: [['b', 'boot-basics'], ['b', 'saga-outbox-cqrs-java'], ['b', 'production-readiness']] },

    // ───────────── 2 · Design
    { ph: '2 · Design', n: 'Nine modules', tag: 'CONCEPT', h: 'Again one application, again with borders',
      p: ['Each module owns its tables and has a small public door, as in P4. The arrows run from what changes often to what changes rarely: the assistant knows the sheets, the sheets know the projects, and the projects know nobody.',
          'Look at `finance`: it reads the `ledger` and **not** the sheets. A sheet is what somebody says; the ledger is what has been agreed. Mixing the two up is the origin of most of the drama at month end.'],
      code: { name: 'ModulesDemo.java', lib: LIB + ' + Spring Modulith 2.2 + ArchUnit', given: ALL, src: J`package tempo;

import java.util.*;
import java.util.stream.Collectors;
import org.springframework.modulith.core.ApplicationModules;

class ModulesDemo {
  public static void main(String[] args) {
    var modules = ApplicationModules.of(TempoApplication.class);
    modules.stream().sorted(Comparator.comparing(m -> m.getIdentifier().toString())).forEach(m -> {
      var uses = m.getDirectDependencies(modules).stream().map(d -> d.getTargetModule().getIdentifier().toString())
          .filter(n -> !n.equals("shared")).collect(Collectors.toCollection(TreeSet::new));
      System.out.println(m.getIdentifier() + " uses " + uses);
    });
    modules.verify();
    System.out.println("no circles, no access to the inside");
  }
}`, out: "approvals uses [audit, ledger, outbox, people, sheets]\nassist uses [people, projects, sheets]\naudit uses []\nfinance uses [ledger, people, projects]\nledger uses [audit]\nops uses []\noutbox uses []\npeople uses []\nprojects uses []\nreminders uses [outbox, people, projects, sheets]\nshared uses []\nsheets uses [audit, people, projects]\nno circles, no access to the inside" },
      c: ['key', 'Three kinds of data, three modules: claims (`sheets`), facts (`ledger`), and calculations (`finance`), which can be repeated at any time.'], learn: [['b', 'monolith-to-microservices'], ['b', 'ddd-strategic'], ['b', 'enterprise-architecture']],
      show: ['sheets', 'appr', 'money', 'proj', 'led', 'aud', 'ai', 'box', 'note'], f: [['ai', 'proj', 'good', ''], ['sheets', 'proj', 'good', ''], ['appr', 'sheets', 'good', ''], ['appr', 'led', 'good', ''], ['money', 'led', 'good', ''], ['appr', 'aud', 'good', '']], o: { note: { t: 'Not drawn: people, reminders, and shared. Everybody uses shared.' } }, m: ['9 + shared', '0', '0', 'design'] },
    { ph: '2 · Design', n: 'What do we store?', h: 'Your turn: hours, or start and end?',
      p: ['A colleague suggests storing every piece of work as `start` and `end`, “because the hours can be calculated from it, but not the other way round”. The employees say: “I worked about six hours on Apollo and two on support.”'],
      task: { k: 'mcq', q: 'What does the sheet store?',
        opts: ['Per day and project the minutes, as a whole number; a stopwatch can be offered as a help that fills them in', 'Start and end as timestamps, always', 'Hours as a `double`, for example 7.5', 'A text such as “7:30”'],
        ans: 0, why: { 1: 'Then people invent times that they do not know, and we have stored precise nonsense. If the law requires start and end, that is a separate record.', 2: '7.5 works, but twenty minutes are 0.333…, and the sums do not add up any more.', 3: 'Nobody can add up texts, and “7:30” could also mean the time of day.' },
        learn: [['b', 'java-time'], ['b', 'duration-period-zones'], ['b', 'floating-point']],
        hint: 'What does the person really know, and what does the invoice need?',
        answer: 'Store what people **know** in the form in which it is **used**. Contracts and salaries count hours per day and project. Minutes as an `int` are exact and can be added. A stopwatch is a comfort feature: it measures two moments, and `DayCut` in the next phase turns them into minutes per day. One warning: some countries require the start and end of the working day by law. That is a requirement to ask about, not to guess.' } },
    { ph: '2 · Design', n: 'The tables', tag: 'SOLUTION', h: 'A schema that remembers',
      p: ['Three details deserve attention. `rate` and `assignment` have validity dates, so the past stays answerable. `sheet` has a `version`, which protects against two browser tabs. And `posting` is a **ledger**: rows are added, never changed; `minutes` may be negative.',
          '`booked_in` says in which month a row counts, and `work_day` says when the work took place. Usually both agree. For a correction they do not, and this pair of columns is the whole secret of a peaceful month end.'],
      code: { title: 'SQL', name: 'V1__tempo.sql (excerpt)', src: `create table rate (
  project     varchar(20) not null references project(code),
  valid_from  date        not null,          -- until the next row begins
  per_hour    bigint      not null check (per_hour > 0),
  primary key (project, valid_from)
);

create table sheet (
  id           uuid         primary key,
  employee_id  uuid         not null references employee(id),
  week_start   date         not null,
  status       varchar(10)  not null,
  version      int          not null,
  reason       varchar(500),
  unique (employee_id, week_start)           -- one week, one sheet
);

create table posting (                       -- insert only
  id           bigint generated always as identity primary key,
  sheet_id     uuid         not null references sheet(id),
  employee_id  uuid         not null references employee(id),
  work_day     date         not null,        -- when the work was done
  project      varchar(20)  not null references project(code),
  minutes      int          not null check (minutes <> 0),
  booked_in    varchar(7)   not null references ledger_month(id),   -- '2026-04': where it counts
  posted_at    timestamp with time zone not null
);` },
      c: ['tip', 'In PostgreSQL, take the right away: `revoke update, delete on posting from tempo_app`. Then “insert only” is not a habit but a fact.'], learn: [['h', 'sql', 'er-modeling'], ['b', 'migrations'], ['h', 'sys', 'cdc-event-sourcing']],
      show: ['sheets', 'appr', 'money', 'led', 'pg', 'note'], f: [['appr', 'sheets', 'good', ''], ['appr', 'led', 'good', 'books'], ['money', 'led', 'good', ''], ['led', 'pg', 'good', '']], o: { note: { t: 'work_day: when it happened. booked_in: where it counts.' } } },
    { ph: '2 · Design', n: 'The life of a week', h: 'Your turn: which steps are allowed?',
      p: ['A sheet is `DRAFT`, `SUBMITTED`, `APPROVED` or `REJECTED`. The employee writes and submits, the manager decides. And people discover mistakes, sometimes after weeks.'],
      task: { k: 'multi', q: 'Which transitions do we allow? (select all that apply)',
        opts: ['`SUBMITTED` → `REJECTED`, with a reason', '`REJECTED` → `DRAFT`, when the employee corrects it', '`APPROVED` → `DRAFT`, with a reason, and it needs a new approval', '`DRAFT` → `APPROVED`, for managers in a hurry', '`APPROVED` → deleted, if the whole week was wrong'],
        ans: [0, 1, 2], learn: [['b', 'enum-state-machines'], ['b', 'dp-state'], ['b', 'errors-in-practice']],
        hint: 'Would the auditor be able to follow what happened?',
        answer: 'The third is the interesting one. If an approved week could never be opened again, people would write their corrections into some later week, and the data would become wrong **on purpose**. So we allow it, with a reason, and the consequences are cleaned up by the ledger. Skipping the submission would mean that the manager decides about hours that the employee never confirmed. And deleting is not a transition: a wrong week is corrected to zero hours, and its history remains.' } },
    { ph: '2 · Design', n: 'Write it down', h: 'Your turn: an architecture decision record',
      p: ['In two years somebody will ask: “Why on earth is there a separate ledger? The hours are in the sheets!” By then you may work elsewhere. An **ADR** is a page in the repository for this moment: context, decision, consequences.'],
      task: { k: 'text', q: 'Write the ADR “Approved hours are copied into an append-only ledger” in a few sentences. Include at least one disadvantage.',
        learn: [['b', 'enterprise-architecture'], ['b', 'git-collaboration'], ['b', 'clean-hexagonal']],
        hint: 'What would happen to the March invoice if finance read the sheets directly and somebody corrected a day in March on 10 April?',
        answer: '**Context.** Invoices and salaries are based on approved hours. Sheets can be corrected after the month has been closed. If finance read the sheets, an invoice that has already been sent could not be reproduced.\n**Decision.** When a sheet is approved, the difference between the ledger and the sheet is added to the ledger as new rows. Rows are never changed or deleted. Each row names the open month in which it counts. Finance reads only the ledger.\n**Consequences.** Every report of a closed month can be repeated exactly. Corrections appear as visible rows in the current month. In return, the same information exists twice, so we need a nightly check that the sum of the ledger equals the approved sheets; and people must learn that a correction for March shows up in April.\nAn ADR without a disadvantage is an advertisement. The disadvantages are what the reader is looking for.' } },

    // ───────────── 3 · Time
    { ph: '3 · Time', n: 'What day is it?', tag: 'PROBLEM', h: 'The same moment, two different days',
      p: ['It is Tuesday, 01:30 in Hyderabad. In New York it is still Monday afternoon, and the server in Frankfurt runs on UTC, where it is Monday evening. If the server asks its own clock for “today”, Asha cannot enter the work she has just finished: “this day has not come yet”.',
          'A moment and a calendar day are different things. `Instant` is a point on the time line, the same for everybody. `LocalDate` is a square in a calendar, and to get from one to the other you need a **place**. That is why `Employee` has a time zone and `today` takes the clock.'],
      code: { name: 'WhatDay.java', src: J`import java.time.*;

class WhatDay {
  public static void main(String[] args) {
    Instant now = Instant.parse("2026-04-13T20:00:00Z");
    for (String zone : new String[] {"Asia/Kolkata", "Europe/Berlin", "America/New_York", "UTC"}) {
      ZonedDateTime there = now.atZone(ZoneId.of(zone));
      System.out.printf("%-17s %s %s, %s%n", zone, there.toLocalDate(), there.toLocalTime(), there.getDayOfWeek());
    }
  }
}`, out: "Asia/Kolkata      2026-04-14 01:30, TUESDAY\nEurope/Berlin     2026-04-13 22:00, MONDAY\nAmerica/New_York  2026-04-13 16:00, MONDAY\nUTC               2026-04-13 20:00, MONDAY" },
      c: ['key', 'Moments are stored as `Instant`, working days as `LocalDate`. And “today” always needs a zone.'], learn: [['b', 'java-time'], ['b', 'duration-period-zones'], ['b', 'java-8']],
      show: ['emp', 'sheets', 'line', 'note'], f: [['emp', 'sheets', 'good', 'Tuesday']], o: { emp: { l: 'Asha' }, line: { l: '2026-04-13T20:00Z', c: ['Hyderabad: Tue 01:30', 'Berlin: Mon 22:00', 'New York: Mon 16:00'] }, note: { t: 'One moment. Which day it is depends on who is asking.' } }, m: ['9 + shared', '0', '0', 'time'] },
    { ph: '3 · Time', n: 'The night shift', h: 'Your turn: cut time into days',
      p: ['The operations team in Berlin works from 22:00 to 06:00 and uses the stopwatch. The minutes before midnight belong to one day, the rest to the next. In the night to 29 March 2026 the clocks jump from 02:00 to 03:00, so the shift takes 7 hours; in the night to 25 October it takes 9. They are paid for what they work, not for what the clock on the wall suggests.'],
      task: { k: 'code', q: 'Write `minutes(from, to, zone)`: how many minutes fall on which calendar day in this zone? Seconds are cut off at both ends first. If the end is not after the start, throw `TempoException.invalid`.',
        code: { pkg: 'tempo.shared', given: ['TempoException.java'], starter: files['DayCut.java'].replace(/    Instant start = [\s\S]*?return result;\n/, `    var result = new TreeMap<LocalDate, Integer>();
    LocalDateTime start = LocalDateTime.ofInstant(from, zone), end = LocalDateTime.ofInstant(to, zone);
    result.put(start.toLocalDate(), (int) Duration.between(start, end).toMinutes());      // TODO
    return result;
`), tests: J`ZoneId berlin = ZoneId.of("Europe/Berlin"), kolkata = ZoneId.of("Asia/Kolkata");
checkEq("{2026-04-13=450}", DayCut.minutes(Instant.parse("2026-04-13T03:30:00Z"), Instant.parse("2026-04-13T11:00:00Z"), kolkata).toString(), "09:00 to 16:30 in Hyderabad");
checkEq("{2026-04-13=120, 2026-04-14=360}", DayCut.minutes(Instant.parse("2026-04-13T20:00:00Z"), Instant.parse("2026-04-14T04:00:00Z"), berlin).toString(), "an ordinary night");
checkEq("{2026-03-28=120, 2026-03-29=300}", DayCut.minutes(Instant.parse("2026-03-28T21:00:00Z"), Instant.parse("2026-03-29T04:00:00Z"), berlin).toString(), "clocks forward: 7 hours");
checkEq("{2026-10-24=120, 2026-10-25=420}", DayCut.minutes(Instant.parse("2026-10-24T20:00:00Z"), Instant.parse("2026-10-25T05:00:00Z"), berlin).toString(), "clocks back: 9 hours");
checkEq("{2026-10-24=60, 2026-10-25=1500, 2026-10-26=60}", DayCut.minutes(Instant.parse("2026-10-24T21:00:00Z"), Instant.parse("2026-10-26T00:00:00Z"), berlin).toString(), "a day with 25 hours in between");
checkEq("{2026-04-13=60}", DayCut.minutes(Instant.parse("2026-04-13T21:00:00Z"), Instant.parse("2026-04-13T22:00:00Z"), berlin).toString(), "ends exactly at midnight: no empty day");
checkEq("{2026-04-13=2}", DayCut.minutes(Instant.parse("2026-04-13T08:00:50Z"), Instant.parse("2026-04-13T08:02:10Z"), berlin).toString(), "10:00 to 10:02 on the watch");
for (String end : List.of("2026-04-13T08:00:00Z", "2026-04-13T08:00:59Z", "2026-04-13T07:00:00Z")) {
  try { DayCut.minutes(Instant.parse("2026-04-13T08:00:00Z"), Instant.parse(end), berlin); check(false, "accepted an end at " + end); }
  catch (TempoException e) { checkEq(TempoException.Kind.INVALID, e.kind(), "not a stretch of time"); }
}
var random = new Random(7);
for (int i = 0; i < 300; i++) {
  Instant a = Instant.parse("2026-01-01T00:00:00Z").plusSeconds(60L * random.nextInt(500_000)), b = a.plusSeconds(60L * (1 + random.nextInt(6000)));
  int sum = DayCut.minutes(a, b, berlin).values().stream().mapToInt(Integer::intValue).sum();
  checkEq((int) Duration.between(a, b).toMinutes(), sum, "no minute is lost or invented");
}`, solution: files['DayCut.java'] },
        learn: [['b', 'duration-period-zones'], ['b', 'java-time'], ['b', 'treemap-navigable']],
        hint: 'Work with `Instant`s in a loop. The day of the current moment is `LocalDate.ofInstant(start, zone)`, and it ends at `day.plusDays(1).atStartOfDay(zone).toInstant()`.',
        answer: 'Two traps. The difference between two `LocalDateTime`s ignores the change of the clocks; the difference between two `Instant`s is real time. And a day is not 24 hours, so “plus 24 hours” is wrong twice a year. `atStartOfDay(zone)` also knows the places where midnight itself does not exist, because the clocks jump at that moment. The random test states the rule that must always hold: the parts add up to the whole.',
        sol: { m: ['9 + shared', '1', '0', 'time'] } } },
    { ph: '3 · Time', n: 'Which offset?', h: 'Your turn: what do we store about a place?',
      p: ['For each employee we need to know where they are. Three suggestions are on the table: `+02:00`, `CEST` and `Europe/Berlin`.'],
      task: { k: 'mcq', q: 'What goes into the column `zone_id`?',
        opts: ['`Europe/Berlin`: the name of a region with all its rules, past and future', '`+02:00`, it is the most precise', '`CEST`, everybody knows it', 'Nothing: the browser sends its offset with every request'],
        ans: 0, why: { 1: 'In November Berlin has +01:00. An offset is the result of the rules at one moment, not the rules.', 2: 'Abbreviations are ambiguous: IST is India, Ireland or Israel.', 3: 'The reminder at 9 o’clock is sent when no browser is open. And on a business trip, the laptop would change your working days.' },
        learn: [['b', 'duration-period-zones'], ['b', 'formatting-parsing'], ['b', 'i18n']],
        hint: 'Which of the three still gives the right answer next winter?',
        answer: 'The region name points to the time-zone database, which contains every change of the rules, also those of the past. Governments change them at short notice, so the database is updated several times a year and arrives with JDK updates: one more reason not to run a JDK that is two years old. For **future** appointments, store the local time and the zone rather than an `Instant`, because the rules may change before the day comes.' } },
    { ph: '3 · Time', n: 'A week in two months', h: 'Your turn: 30 March to 5 April',
      p: ['The week of 30 March 2026 has two days in March and five in April. Sheets are weekly because people think in weeks. Salaries and invoices are monthly.'],
      task: { k: 'mcq', q: 'How do we deal with this week?',
        opts: ['The sheet stays one week; each booked row belongs to the month of its **day**', 'The week belongs to the month in which it begins', 'Two sheets for such weeks, one per month', 'Months are redefined as four or five whole weeks'],
        ans: 0, why: { 1: 'Then five days of April are on the March invoice, with the March rate.', 2: 'That confuses people twelve times a year, and there are two deadlines in one week.', 3: 'Some companies really do that. But our clients and the tax office use the ordinary calendar.' },
        learn: [['b', 'java-time'], ['h', 'sql', 'string-date-functions'], ['b', 'ddd-tactical-java']],
        hint: 'What is the smallest unit in our data?',
        answer: 'If you store the smallest unit, the **day**, you can group by weeks for people and by months for finance, and neither has to give in. The mistake would be to store “week 14” and to wonder later how much of it belongs to April. A consequence that we have to live with: March can only be closed when the week that reaches into April has been approved, or its hours will be booked into April. Finance knows this and closes on the third working day.',
        sol: { o: { line: { l: 'WEEK OF 30 MARCH', c: ['Mon 30 Mar', 'Tue 31 Mar', '│', 'Wed 1 Apr', 'Thu 2 Apr', 'Fri 3 Apr', 'Sat 4 Apr', 'Sun 5 Apr'] }, note: { t: 'One sheet for people, two months for finance' } } } } },

    // ───────────── 4 · Sheets
    { ph: '4 · Sheets', n: 'Can this be true?', h: 'Your turn: the rules of a week',
      p: ['A week arrives with up to a few dozen entries. Refusing it at the first mistake and at the next attempt showing the second one drives people mad. So we collect **all** problems and say precisely where they are.'],
      task: { k: 'code', q: 'Write `problems(week, entries, assignments, today)`. For each entry, in this order: `not in this week`, or else `this day has not come yet`; `minutes must be a multiple of 15` (0 and negative are wrong as well); `entered twice` (same day and project as an earlier entry); `not assigned to this project`. Each begins with `<day> <project>: `. At the end, for each day over 16 hours: `<day>: more than 16 hours`.',
        code: { pkg: 'tempo.sheets', imports: 'import tempo.projects.*;\nimport tempo.shared.*;', given: ['TempoException.java', 'Week.java', 'Assignment.java', 'Entry.java'], starter: files['SheetRules.java'].replace(/    var problems = [\s\S]*?return problems;\n/, `    for (Entry e : entries)
      if (!week.contains(e.day())) return List.of(e.day() + " " + e.project() + ": not in this week");      // TODO: and all the others
    return List.of();
`), tests: J`Week week = new Week(LocalDate.parse("2026-04-06"));
LocalDate friday = LocalDate.parse("2026-04-10");
var mine = List.of(new Assignment("APOLLO", LocalDate.parse("2026-01-01"), LocalDate.parse("2026-04-08")), new Assignment("APOLLO", LocalDate.parse("2026-04-10"), LocalDate.parse("2026-12-31")), new Assignment("GAIA", LocalDate.parse("2026-04-01"), LocalDate.parse("2026-04-30")));
Function<String, List<String>> ask = text -> SheetRules.problems(week, Arrays.stream(text.split(", ")).map(l -> l.split(" ")).map(p -> new Entry(LocalDate.parse("2026-04-" + p[0]), p[1], Integer.parseInt(p[2]), null)).toList(), mine, friday);
checkEq(List.of(), ask.apply("06 APOLLO 480, 07 APOLLO 240, 07 GAIA 240, 10 APOLLO 15"), "a good week");
checkEq(List.of(), SheetRules.problems(week, List.of(), mine, friday), "an empty draft is fine");
checkEq(List.of("2026-04-13 APOLLO: not in this week"), ask.apply("13 APOLLO 60"), "the week after: one message, not two");
checkEq(List.of("2026-04-05 GAIA: not in this week"), ask.apply("05 GAIA 60"), "the Sunday before");
checkEq(List.of("2026-04-11 APOLLO: this day has not come yet"), ask.apply("11 APOLLO 60"), "tomorrow");
for (int bad : new int[] {0, -15, 7, 481}) checkEq(List.of("2026-04-06 APOLLO: minutes must be a multiple of 15"), ask.apply("06 APOLLO " + bad), bad + " minutes");
checkEq(List.of("2026-04-06 APOLLO: entered twice"), ask.apply("06 APOLLO 60, 06 GAIA 60, 06 APOLLO 60"), "twice");
checkEq(List.of("2026-04-09 APOLLO: not assigned to this project"), ask.apply("08 APOLLO 60, 09 APOLLO 60, 10 APOLLO 60"), "a gap of one day between two assignments");
checkEq(List.of("2026-04-06 ZEUS: not assigned to this project"), ask.apply("06 ZEUS 60"), "an unknown project");
checkEq(List.of(), ask.apply("06 APOLLO 480, 06 GAIA 480"), "exactly 16 hours");
checkEq(List.of("2026-04-06: more than 16 hours"), ask.apply("06 APOLLO 480, 06 GAIA 495"), "a quarter too much");
checkEq(List.of("2026-04-07 ZEUS: minutes must be a multiple of 15", "2026-04-07 ZEUS: not assigned to this project", "2026-04-12 GAIA: this day has not come yet", "2026-04-06: more than 16 hours"),
    ask.apply("07 ZEUS 10, 12 GAIA 60, 06 APOLLO 975"), "everything at once, days at the end");
checkEq(List.of("2026-04-06 APOLLO: minutes must be a multiple of 15", "2026-04-06 GAIA: minutes must be a multiple of 15", "2026-04-06: more than 16 hours"), ask.apply("06 APOLLO 2147483647, 06 GAIA 2147483647"), "huge numbers do not overflow");`, solution: files['SheetRules.java'] },
        learn: [['b', 'validation'], ['b', 'java-time'], ['b', 'exception-best-practices']],
        hint: 'One list for the messages, a `HashSet` for “seen”, a `TreeMap` for the sum per day. Limit each value before you add it, then nothing can overflow.',
        answer: 'It is a pure function: no database, no clock, `today` comes in as a parameter. Therefore thirteen tests take a few milliseconds, and the AI helper can use the **same** rules later on. That is worth remembering: rules that live in a controller can only be used by this controller. Note also the assignment that ends on 8 April and begins again on the 10th. Real data has such gaps, and `anyMatch` over several periods handles them without a special case.',
        sol: { show: ['emp', 'sheets', 'proj', 'pg', 'note'], f: [['emp', 'sheets', 'good', 'my week'], ['sheets', 'proj', 'good', 'may I?']], o: { emp: null, note: { t: 'All problems at once, each with day and project' } }, m: ['9 + shared', '1', '0', 'sheets'] } } },
    { ph: '4 · Sheets', n: 'Two tabs', tag: 'PROBLEM', h: 'The phone overwrites the laptop',
      p: ['Asha begins her week on the laptop, adds a day on the phone in the train, and on Friday presses “Save” on the laptop, where the old page is still open. Thursday is gone, and she notices it when her salary arrives.',
          'You know the remedy from P2: a **version**. The page sends the number it is based on, and the update has it in the `where` clause. If it does not match, nothing is written and she gets a 409. New here is the first save: there is no row yet that could be updated, so two tabs could both insert. The unique constraint on person and week decides that race.'],
      code: { title: 'SQL', name: 'what happens on save', src: `-- first time (version 0): one of two tabs wins, the other one changes 0 rows
insert into sheet(id, employee_id, week_start, status, version)
values (?, ?, ?, 'DRAFT', 1) on conflict do nothing;

-- later: only from the version I have seen, and only while it may be changed
update sheet set status = 'DRAFT', version = version + 1
where employee_id = ? and week_start = ? and version = ?
  and status in ('DRAFT', 'REJECTED');

-- 1 row: replace the entries, in the same transaction
delete from sheet_entry where sheet_id = ?;
insert into sheet_entry(sheet_id, work_day, project, minutes, note) values (?, ?, ?, ?, ?);` },
      c: ['key', 'The version is not only for the entries. Status changes raise it too, so a manager can only approve what they have seen.'], learn: [['b', 'idempotency-etags'], ['h', 'rest', 'optimistic-locking'], ['b', 'caching-locking']],
      show: ['emp', 'sheets', 'pg', 'line', 'note'], f: [['emp', 'sheets', 'bad', 'version 1'], ['sheets', 'pg', 'good', '']], o: { line: { l: 'VERSIONS', c: ['laptop: 1', 'phone: 1 → 2', 'laptop: 1 ≠ 2 → 409'] }, note: { t: 'The slower one is told, not overwritten' } } },
    { ph: '4 · Sheets', n: 'Save', h: 'Your turn: save a week',
      p: ['`check` calls your rules and throws; `of(employee, week)` reads the current state; `refusal(sheet, version)` builds the right exception for “somebody was faster” or “not in this status”.'],
      task: { k: 'code', q: 'Write `save(who, week, version, entries)` as described: version 0 inserts, every other version updates conditionally. If no row has changed, throw `refusal(…)`. Then replace the entries and return the stored sheet.',
        code: { lib: LIB, pkg: 'tempo.sheets', imports: 'import java.util.concurrent.*;\nimport tempo.*;\nimport tempo.people.*;\nimport tempo.shared.*;', given: without('Sheets.java'), starter: files['Sheets.java'].replace(/    int rows = version == 0\n[\s\S]*?version\).update\(\);\n    if \(rows == 0\) throw refusal\(of\(who\.id\(\), week\), version\);\n/, `    if (of(who.id(), week).id() == null)
      db.sql("insert into sheet(id, employee_id, week_start, status, version) values (?, ?, ?, 'DRAFT', 1)").params(UUID.randomUUID(), who.id(), week.monday()).update();      // TODO
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var sheets = app.bean(Sheets.class);
  Employee asha = app.employee("Asha", "Asia/Kolkata", null), ben = app.employee("Ben", "Europe/Berlin", null);
  app.project("APOLLO", "Orbit", true);
  for (var e : List.of(asha, ben)) app.assign(e, "APOLLO", "2026-01-01", "2026-12-31");
  Week week = new Week(LocalDate.parse("2026-04-06"));

  Sheet one = sheets.save(asha, week, 0, TestApp.entries("2026-04-07 APOLLO 480", "2026-04-06 APOLLO 450"));
  checkEq(1, one.version(), "the first version");
  checkEq(SheetStatus.DRAFT, one.status(), "a draft");
  checkEq(930, one.minutes(), "both days");
  Sheet two = sheets.save(asha, week, 1, TestApp.entries("2026-04-06 APOLLO 60"));
  checkEq(2, two.version(), "the second version");
  checkEq(one.id(), two.id(), "still the same sheet");
  checkEq(60, two.minutes(), "replaced, not added");
  for (int old : new int[] {0, 1, 3}) {
    try { sheets.save(asha, week, old, List.of()); check(false, "saved on top of version 2 although based on " + old); }
    catch (TempoException e) { checkEq(TempoException.Kind.CONFLICT, e.kind(), "based on version " + old); }
  }
  checkEq(60, sheets.of(asha.id(), week).minutes(), "nothing lost");
  try { sheets.save(asha, week, 2, TestApp.entries("2026-04-06 APOLLO 7")); check(false, "7 minutes accepted"); }
  catch (TempoException e) { checkEq(TempoException.Kind.REFUSED, e.kind(), "the rules apply"); }
  checkEq(2, sheets.of(asha.id(), week).version(), "a refused save changes nothing");
  checkEq(0, sheets.of(ben.id(), week).version(), "Ben has a week of his own");

  sheets.submit(asha, week, 2);
  try { sheets.save(asha, week, 3, List.of()); check(false, "changed after submitting"); }
  catch (TempoException e) { checkEq(TempoException.Kind.REFUSED, e.kind(), "submitted: hands off"); }

  for (int round = 0; round < 6; round++) {
    Week w = new Week(LocalDate.parse("2026-01-05").plusWeeks(round));
    for (int version = 0; version < 2; version++) {
      int based = version;
      var start = new CountDownLatch(1);
      var all = new ArrayList<Future<Boolean>>();
      for (int i = 1; i <= 8; i++) {
        int minutes = 15 * i;
        all.add(pool.submit(() -> {
          start.await();
          try { sheets.save(ben, w, based, List.of(new Entry(w.monday(), "APOLLO", minutes, ""))); return true; } catch (TempoException e) { return false; }
        }));
      }
      start.countDown();
      int won = 0;
      for (var f : all) if (f.get()) won++;
      checkEq(1, won, "eight tabs based on version " + based + ": one wins");
      checkEq(1, sheets.of(ben.id(), w).entries().size(), "and its entry is there");
    }
  }
}`, solution: files['Sheets.java'] },
        learn: [['b', 'jooq-mybatis-jdbc-client'], ['b', 'transactional-deep'], ['h', 'sys', 'lost-updates-write-skew']],
        hint: 'The two statements are on the previous page. Both return the number of changed rows; put it into one variable and test it once.',
        answer: 'Everything after the conditional update is safe, because the row of the sheet is now **locked** by your transaction until the commit: nobody can delete or insert entries in between. The order matters: first win the race, then write. If the class had read the version, compared it in Java and then updated, there would be the same gap as with the last lamp in P4.',
        sol: { m: ['9 + shared', '1', '0', 'sheets'] } } },
    { ph: '4 · Sheets', n: 'My week', h: 'Your turn: what is wrong with this address?',
      p: ['The first draft of the API had `PUT /employees/{employeeId}/weeks/{monday}`. The controller checks that there is a valid token. A tester changes one character in the address.'],
      task: { k: 'mcq', q: 'What do we do?',
        opts: ['Take the person from the token: `PUT /me/weeks/{monday}` has no id that could be exchanged', 'Use random UUIDs as ids, then nobody can guess them', 'Hide the address in the user interface', 'Compare the id with the token in each of the controller methods'],
        ans: 0, why: { 1: 'They appear in links, logs and lists. An id is a name, not a key.', 2: 'The tester did not use the interface.', 3: 'Correct, but it has to be remembered in every new method. The first one that forgets it is the hole.' },
        learn: [['h', 'rest', 'owasp-api'], ['b', 'authorization'], ['b', 'owasp-java']],
        hint: 'The safest check is the one that is not needed.',
        answer: 'This hole, *broken object level authorization*, has been number one on the OWASP list for APIs for years. A design in which the question cannot even be asked beats every check. Where an id is unavoidable, as in `POST /approvals/{sheet}/approve`, the check belongs in the **service**, next to the change, so that every way in passes through it.' } },
    { ph: '4 · Sheets', n: 'Sheets at work', tag: 'SOLUTION', h: 'One week, seen from outside',
      p: ['The token only says who it is; `People.byLogin` finds the employee for the token’s `sub` and refuses people who have left. Then the week goes through all the situations of this phase.',
          'Read the refusals as the person who receives them. “422” helps nobody. “2026-04-09 APOLLO: not assigned to this project” tells Asha whom to call.'],
      code: { name: 'SheetsDemo.java', lib: LIB, given: ALL, src: J`package tempo;

class SheetsDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      var ravi = app.employee("Ravi", "Asia/Kolkata", null);
      var asha = app.employee("Asha", "Asia/Kolkata", ravi);
      app.project("APOLLO", "Orbit", true);
      app.assign(asha, "APOLLO", "2026-01-01", "2026-04-08");
      String week = "/me/weeks/2026-04-06";

      System.out.println("without a token   " + app.send(null, "GET", week, null));
      System.out.println("untouched week    " + app.send("asha", "GET", week, null).json().get("version"));
      System.out.println("from the laptop   " + app.send("asha", "PUT", week, TestApp.week(0, "2026-04-06 APOLLO 480")));
      System.out.println("from the phone    " + app.send("asha", "PUT", week, TestApp.week(0, "2026-04-07 APOLLO 60")));
      System.out.println("three mistakes    " + app.send("asha", "PUT", week, TestApp.week(1, "2026-04-06 APOLLO 485", "2026-04-09 APOLLO 480", "2026-04-13 APOLLO 480")));
      System.out.println("corrected         " + app.send("asha", "PUT", week, TestApp.week(1, "2026-04-06 APOLLO 480", "2026-04-07 APOLLO 450")));
      System.out.println("submitted         " + app.send("asha", "POST", week + "/submit?version=2", null).json().get("status").asString());
      System.out.println("changed again     " + app.send("asha", "PUT", week, TestApp.week(3, "2026-04-06 APOLLO 600")));
      System.out.println("a Tuesday         " + app.send("asha", "GET", "/me/weeks/2026-04-07", null));
    }
  }
}`, out: "without a token   401\nuntouched week    0\nfrom the laptop   200\nfrom the phone    409 somebody has changed this week: it is now version 1\nthree mistakes    422 2026-04-06 APOLLO: minutes must be a multiple of 15; 2026-04-09 APOLLO: not assigned to this project; 2026-04-13 APOLLO: not in this week; 2026-04-13 APOLLO: not assigned to this project\ncorrected         200\nsubmitted         SUBMITTED\nchanged again     422 not possible for a week that is SUBMITTED\na Tuesday         400 a week starts on a Monday: 2026-04-07" },
      c: ['tip', 'An untouched week answers with version 0 instead of 404. The client then needs no special case for “not there yet”.'], learn: [['b', 'jwt-resource-server'], ['b', 'error-handling'], ['h', 'rest', 'error-format']],
      show: ['emp', 'sheets', 'proj', 'pg', 'note'], f: [['emp', 'sheets', 'good', 'token, week'], ['sheets', 'proj', 'good', ''], ['sheets', 'pg', 'good', '']], o: { note: { t: 'GET, PUT, submit: always /me' } } },
    { ph: '4 · Sheets', n: 'Tests for tokens', h: 'Your turn: the token of somebody who has left',
      p: ['Dev left the company on Friday. His account in the auth service was locked at once, but the access token on his laptop is still valid for eleven minutes, with a correct signature.'],
      task: { k: 'mcq', q: 'What does our platform do with a request with this token?',
        opts: ['It refuses, because `byLogin` finds no **active** employee', 'It accepts, the signature is correct', 'It asks the auth service for every request', 'It cannot know, that is the price of JWT'],
        ans: 0, why: { 1: 'The signature proves who issued the token, not that the person still works here.', 2: 'Possible (*introspection*), but then every request depends on another service.', 3: 'We read the employee from our own database anyway, so we do know.' },
        learn: [['b', 'jwt-resource-server'], ['b', 'authorization'], ['h', 'rest', 'jwt']],
        hint: 'Look at the `where` clause of `byLogin`.',
        answer: 'A token answers “who is it?”. The question “may they?” is answered with **our** data, and `and active` costs nothing because the row is read anyway. How does our database learn that Dev has left? Through an event from the HR system, or a nightly comparison as a safety net. Note the link: we match `sub`, not the email address, since an address can be given to somebody else later on (P3).' } },

    // ───────────── 5 · Approval
    { ph: '5 · Approval', n: 'Who decides?', h: 'Your turn: the right to say yes',
      p: ['Usually the direct manager approves. When Ravi is on holiday, he appoints a deputy for some days. If nobody is there, Ravi’s own manager can step in. And **nobody ever** decides about their own hours, not even if they have been appointed as the deputy of their own manager, which happens more often than you would think.'],
      task: { k: 'code', q: 'Write `mayDecide(actor, employee, today)` with these rules. The deputy may decide from the first to the last day of the delegation, both included, and only for the direct reports of the one who appointed them.',
        code: { lib: LIB, pkg: 'tempo.people', imports: 'import tempo.*;', given: without('People.java'), starter: files['People.java'].replace(/    if \(actor\.equals\(employee\)\) return false;\n    return db\.sql\([\s\S]*?single\(\) > 0;\n/, `    return db.sql("select count(*) from employee where id = ? and manager_id = ?").params(employee, actor).query(Integer.class).single() > 0;      // TODO
`), tests: J`try (var app = new TestApp()) {
  var people = app.bean(People.class);
  Employee mira = app.employee("Mira", "Asia/Kolkata", null), ravi = app.employee("Ravi", "Asia/Kolkata", mira), tom = app.employee("Tom", "Europe/Berlin", mira);
  Employee asha = app.employee("Asha", "Asia/Kolkata", ravi), ben = app.employee("Ben", "Europe/Berlin", ravi), eva = app.employee("Eva", "Europe/Berlin", tom);
  LocalDate day = LocalDate.parse("2026-04-13");
  check(people.mayDecide(ravi.id(), asha.id(), day), "the direct manager");
  check(people.mayDecide(mira.id(), asha.id(), day), "the manager’s manager");
  check(!people.mayDecide(tom.id(), asha.id(), day), "another manager");
  check(!people.mayDecide(asha.id(), ravi.id(), day), "not upwards");
  check(!people.mayDecide(ben.id(), asha.id(), day), "a colleague");
  check(!people.mayDecide(mira.id(), mira.id(), day), "not oneself, even at the top");
  app.delegate(ravi, ben, "2026-04-13", "2026-04-17");
  check(people.mayDecide(ben.id(), asha.id(), day), "the deputy, on the first day");
  check(people.mayDecide(ben.id(), asha.id(), LocalDate.parse("2026-04-17")), "and on the last");
  check(!people.mayDecide(ben.id(), asha.id(), LocalDate.parse("2026-04-12")), "not before");
  check(!people.mayDecide(ben.id(), asha.id(), LocalDate.parse("2026-04-18")), "not after");
  check(!people.mayDecide(ben.id(), ben.id(), day), "the deputy’s own hours");
  check(!people.mayDecide(ben.id(), eva.id(), day), "Tom’s people are not Ravi’s");
  check(people.mayDecide(ravi.id(), asha.id(), day), "Ravi may still decide himself");
  app.delegate(mira, tom, "2026-04-13", "2026-04-17");
  check(people.mayDecide(tom.id(), ravi.id(), day), "Tom stands in for Mira: Ravi’s sheet");
  check(!people.mayDecide(tom.id(), asha.id(), day), "but not one level further down");
  check(!people.mayDecide(java.util.UUID.randomUUID(), asha.id(), day), "a stranger");
}`, solution: files['People.java'] },
        learn: [['b', 'authorization'], ['h', 'sql', 'self-cross-joins'], ['h', 'sql', 'semi-anti-joins']],
        hint: 'Exclude oneself first, in Java. Then a self join: the employee `e` with their manager `m`. Three possibilities, connected with `or`; the deputy is an `exists` on `delegation`.',
        answer: 'Rights like these come from **data**, not from roles. A role `MANAGER` would say that Tom is a manager; it cannot say whose. So the coarse rules (who may enter `/payroll` at all) stay in the security configuration, and the fine ones live in the module that knows the data. The first line is the most important of the method. In audits this principle is called *segregation of duties*, or the four-eyes principle.',
        sol: { show: ['emp', 'mgr', 'sheets', 'appr', 'note'], f: [['mgr', 'appr', 'good', 'may I?'], ['appr', 'sheets', 'good', '']], o: { mgr: { l: 'Ravi, or Ben' }, note: { t: 'Direct manager, their manager, or a deputy for today. Never oneself.' } }, m: ['9 + shared', '2', '0', 'approval'] } } },
    { ph: '5 · Approval', n: 'Four consequences', tag: 'CONCEPT', h: 'A click with a long tail',
      p: ['When Ravi clicks “Approve”, four things must happen: the sheet becomes `APPROVED`, the hours enter the ledger, other systems learn about it, and the audit log gets an entry. Half of it would be worse than nothing: a sheet that is approved but was never booked means that somebody is not paid.',
          'All four are rows in **one** database, so one transaction is enough. The message to the others is a row as well, in the outbox from P5, and leaves the house a second later. That is a reward for not having started with microservices.'],
      table: [['Consequence', 'Row in', 'What if it were missing'], ['status', '`sheet`', 'approved twice'], ['hours', '`posting`', 'no salary, no invoice'], ['message', '`outbox`', 'the project tool shows old numbers'], ['record', '`audit_event`', 'the auditor asks, and nobody knows']],
      c: ['key', 'What must be true together belongs in one transaction. What only has to be told belongs in the outbox.'], learn: [['b', 'transactional-deep'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'sagas-outbox']],
      show: ['mgr', 'appr', 'sheets', 'led', 'aud', 'box', 'pg', 'note'], f: [['mgr', 'appr', 'good', 'approve'], ['appr', 'sheets', 'good', ''], ['appr', 'led', 'good', ''], ['appr', 'aud', 'good', ''], ['led', 'pg', 'good', ''], ['box', 'pg', 'good', '']], o: { note: { t: 'One transaction: status + ledger + outbox + audit' } } },
    { ph: '5 · Approval', n: 'Approve', h: 'Your turn: all of it, or nothing',
      p: ['You have `requireRight(actor, employee)`, `sheets.move(id, version, from, to, reason)`, `ledger.book(sheet, employee, wanted)`, `outbox.send(topic, key, message)` and `audit.record(actor, action, subject, detail)`. `version` is what the manager had on the screen.'],
      task: { k: 'code', q: 'Write `approve`. The message goes to `timesheets.approved` with the employee’s id as key and contains `sheet`, `week` and `minutes`. The audit entry is `APPROVED` for `sheet/<id>`. Record it last.',
        code: { lib: LIB, pkg: 'tempo.approvals', imports: 'import java.util.concurrent.*;\nimport tempo.*;\nimport tempo.audit.*;\nimport tempo.ledger.*;\nimport tempo.outbox.*;\nimport tempo.people.*;\nimport tempo.sheets.*;\nimport tempo.shared.*;', given: without('Decisions.java'), starter: files['Decisions.java'].replace(/    requireRight\(actor, sheets\.get\(id\)\.employee\(\)\);\n    sheets\.move\(id, version, SheetStatus\.SUBMITTED, SheetStatus\.APPROVED[\s\S]*?    return s;\n/, `    Sheet s = sheets.get(id);
    sheets.move(id, s.version(), SheetStatus.SUBMITTED, SheetStatus.APPROVED, null);      // TODO
    return sheets.get(id);
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(8)) {
  var decisions = app.bean(Decisions.class);
  var sheets = app.bean(Sheets.class);
  var ledger = app.bean(Ledger.class);
  Employee ravi = app.employee("Ravi", "Asia/Kolkata", null), asha = app.employee("Asha", "Asia/Kolkata", ravi), ben = app.employee("Ben", "Europe/Berlin", ravi);
  app.project("APOLLO", "Orbit", true);
  app.project("GAIA", "Terra", true);
  for (var p : List.of("APOLLO", "GAIA")) app.assign(asha, p, "2026-01-01", "2026-12-31");
  Week week = new Week(LocalDate.parse("2026-04-06"));
  sheets.save(asha, week, 0, TestApp.entries("2026-04-06 APOLLO 480", "2026-04-06 GAIA 60", "2026-04-07 APOLLO 480"));
  UUID id = sheets.submit(asha, week, 1).id();

  for (Employee wrong : List.of(asha, ben)) {
    try { decisions.approve(wrong, id, 2); check(false, wrong.name() + " approved it"); }
    catch (TempoException e) { checkEq(TempoException.Kind.FORBIDDEN, e.kind(), wrong.name() + " has no right to"); }
  }
  try { decisions.approve(ravi, id, 1); check(false, "approved a version that is no longer there"); }
  catch (TempoException e) { checkEq(TempoException.Kind.CONFLICT, e.kind(), "Ravi has an old page open"); }
  checkEq(SheetStatus.SUBMITTED, sheets.get(id).status(), "nothing has happened so far");
  checkEq(0, app.db().sql("select count(*) from posting").query(Integer.class).single(), "nothing booked");

  Sheet done = decisions.approve(ravi, id, 2);
  checkEq(SheetStatus.APPROVED, done.status(), "approved");
  checkEq(3, done.version(), "a new version");
  checkEq(Map.of(new Slot(week.monday(), "APOLLO"), 480, new Slot(week.monday(), "GAIA"), 60, new Slot(week.monday().plusDays(1), "APOLLO"), 480), ledger.of(id), "the ledger says what the sheet says");
  var last = app.bean(AuditLog.class).all().getLast();
  checkEq("ravi@corp.in APPROVED sheet/" + id, last.actor() + " " + last.action() + " " + last.subject(), "recorded");
  app.bean(Outbox.class).relay();
  checkEq(1, app.published.size(), "one message");
  check(app.published.getFirst().startsWith("timesheets.approved "), "to the right topic");
  var json = tools.jackson.databind.json.JsonMapper.shared().readTree(app.published.getFirst().substring("timesheets.approved ".length()));
  checkEq(id + " 2026-04-06 1020", json.get("sheet").asString() + " " + json.get("week").asString() + " " + json.get("minutes").asInt(), "with sheet, week and minutes");

  for (int round = 0; round < 6; round++) {
    Week w = new Week(LocalDate.parse("2026-01-05").plusWeeks(round));
    sheets.save(asha, w, 0, List.of(new Entry(w.monday(), "GAIA", 60, "")));
    UUID sheet = sheets.submit(asha, w, 1).id();
    var start = new CountDownLatch(1);
    var all = new ArrayList<Future<Boolean>>();
    for (int i = 0; i < 8; i++) all.add(pool.submit(() -> { start.await(); try { decisions.approve(ravi, sheet, 2); return true; } catch (TempoException e) { return false; } }));
    start.countDown();
    int yes = 0;
    for (var f : all) if (f.get()) yes++;
    checkEq(1, yes, "eight clicks, one approval");
    checkEq(Map.of(new Slot(w.monday(), "GAIA"), 60), ledger.of(sheet), "booked once");
  }

  Week broken = new Week(LocalDate.parse("2026-03-02"));
  sheets.save(asha, broken, 0, List.of(new Entry(broken.monday(), "GAIA", 60, "")));
  UUID sheet = sheets.submit(asha, broken, 1).id();
  app.db().sql("update audit_head set seq = 0 where id = 1").update();                   // number 1 exists already: the record will fail
  try { decisions.approve(ravi, sheet, 2); check(false, "approved without a record"); } catch (org.springframework.dao.DataAccessException e) { check(true, "no record, no deed"); }
  checkEq(SheetStatus.SUBMITTED, sheets.get(sheet).status(), "everything has been rolled back");
  checkEq(Map.of(), ledger.of(sheet), "the ledger too");
}`, solution: files['Decisions.java'] },
        learn: [['b', 'transactional-deep'], ['b', 'transaction-pitfalls'], ['b', 'caching-locking']],
        hint: 'Right, move, **then** read the sheet, book, send, record. The map for the ledger has a `Slot(day, project)` as key.',
        answer: 'The order hides a subtle bug. If you read the sheet **before** the `move`, somebody can save a new version in between, and you book hours that Ravi has never seen. After the `move`, the row is locked and the content is fixed. The audit entry comes last because all approvals of the company queue for the row `audit_head`, and the shorter you hold it, the shorter the queue. And the last test shows the point of the whole thing: when the record fails, the approval has not happened.',
        sol: { m: ['9 + shared', '2', '0', 'approval'] } } },
    { ph: '5 · Approval', n: 'A chain of fingerprints', tag: 'CONCEPT', h: 'How do you notice that somebody has changed the past?',
      p: ['An audit log in an ordinary table has a weakness: whoever may administer the database may also edit it. So each entry contains a SHA-256 hash of its own content **and of the hash before it**. If anybody changes entry 17, its hash no longer fits; if they correct the hash as well, entry 18 no longer fits, and so on to the end.',
          'The person could recalculate the whole chain. Therefore the hash of the last entry leaves the house every night: it goes to the auditor by mail, or into a storage in which nothing can be overwritten. From then on, everything before it is fixed.'],
      code: { title: 'TEXT', name: 'three entries', src: `1  asha SUBMITTED sheet/6adf…   hash = SHA-256(000000… + entry 1) = 91c2…
2  ravi APPROVED  sheet/6adf…   hash = SHA-256(91c2…   + entry 2) = 5e07…
3  asha REOPENED  sheet/6adf…   hash = SHA-256(5e07…   + entry 3) = d3b8…
                                                                   │
                                      every night to the auditor ──┘` },
      c: ['tip', 'This is the useful part of a blockchain, without the rest of it: one writer, one table, no mining.'], learn: [['b', 'jca-crypto'], ['b', 'secure-coding'], ['b', 'threat-modelling']],
      show: ['appr', 'aud', 'pg', 'line', 'note'], f: [['appr', 'aud', 'good', 'record'], ['aud', 'pg', 'good', '']], o: { line: { l: 'CHAIN', c: ['0000…', '1 · 91c2…', '2 · 5e07…', '3 · d3b8…', '→ auditor'] }, note: { t: 'Each fingerprint contains the one before it' } } },
    { ph: '5 · Approval', n: 'Check the chain', h: 'Your turn: the auditor’s program',
      p: ['The auditor receives the export of the log and has their own note from last night: “entry 5,312 has the hash 7f1e…”. Their program must not trust us. The events are supposed to be numbered 1, 2, 3 and so on. `hash(previous, seq, happenedAt, actor, action, subject, detail)` exists already.'],
      task: { k: 'code', q: 'Write `firstBroken(events, expectedSeq, expectedHash)`: the number of the first event that is missing, wrongly numbered or has a wrong hash. The event with the number `expectedSeq` must also have exactly `expectedHash`, and it must exist. Empty if everything is fine. `expectedSeq` 0 means: no note.',
        code: { pkg: 'tempo.audit', starter: files['AuditChain.java'].replace(/    String previous = START;\n    long next = 1;[\s\S]*?OptionalLong\.empty\(\);\n/, `    for (Event e : events)
      if (!e.hash().equals(hash(START, e.seq(), e.happenedAt(), e.actor(), e.action(), e.subject(), e.detail()))) return OptionalLong.of(e.seq());      // TODO
    return OptionalLong.empty();
`), tests: J`var log = new ArrayList<AuditChain.Event>();
IntFunction<List<AuditChain.Event>> chain = n -> {
  var list = new ArrayList<AuditChain.Event>();
  String previous = AuditChain.START;
  for (int i = 1; i <= n; i++) {
    String at = "2026-04-13T06:00:0" + i % 10 + "Z", h = AuditChain.hash(previous, i, at, "ravi", "APPROVED", "sheet/" + i, "");
    list.add(new AuditChain.Event(i, at, "ravi", "APPROVED", "sheet/" + i, "", h));
    previous = h;
  }
  return list;
};
log.addAll(chain.apply(6));
String last = log.getLast().hash();
checkEq(OptionalLong.empty(), AuditChain.firstBroken(log, 6, last), "an untouched log");
checkEq(OptionalLong.empty(), AuditChain.firstBroken(log, 0, ""), "without a note");
checkEq(OptionalLong.empty(), AuditChain.firstBroken(List.of(), 0, ""), "an empty log");
checkEq(OptionalLong.empty(), AuditChain.firstBroken(log, 4, log.get(3).hash()), "the note is older than the log");
var changed = new ArrayList<>(log);
var e3 = log.get(2);
changed.set(2, new AuditChain.Event(3, e3.happenedAt(), "asha", e3.action(), e3.subject(), e3.detail(), e3.hash()));
checkEq(OptionalLong.of(3), AuditChain.firstBroken(changed, 6, last), "another name in entry 3");
String own = AuditChain.hash(log.get(1).hash(), 3, e3.happenedAt(), "asha", e3.action(), e3.subject(), e3.detail());
changed.set(2, new AuditChain.Event(3, e3.happenedAt(), "asha", e3.action(), e3.subject(), e3.detail(), own));
checkEq(OptionalLong.of(4), AuditChain.firstBroken(changed, 6, last), "hash 3 corrected as well: now 4 does not fit");
for (int gone = 0; gone < 5; gone++) {
  var shorter = new ArrayList<>(log);
  shorter.remove(gone);
  checkEq(OptionalLong.of(gone + 1), AuditChain.firstBroken(shorter, 6, last), "entry " + (gone + 1) + " removed");
}
checkEq(OptionalLong.of(5), AuditChain.firstBroken(log.subList(0, 4), 6, last), "the end cut off");
checkEq(OptionalLong.of(1), AuditChain.firstBroken(List.of(), 6, last), "everything deleted");
var forged = new ArrayList<AuditChain.Event>();
String previous = AuditChain.START;
for (var e : log) {
  String h = AuditChain.hash(previous, e.seq(), e.happenedAt(), "nobody", e.action(), e.subject(), e.detail());
  forged.add(new AuditChain.Event(e.seq(), e.happenedAt(), "nobody", e.action(), e.subject(), e.detail(), h));
  previous = h;
}
checkEq(OptionalLong.empty(), AuditChain.firstBroken(forged, 0, ""), "a chain calculated anew looks perfect");
checkEq(OptionalLong.of(6), AuditChain.firstBroken(forged, 6, last), "but it does not fit the auditor’s note");
var swapped = new ArrayList<>(log);
Collections.swap(swapped, 1, 2);
checkEq(OptionalLong.of(2), AuditChain.firstBroken(swapped, 6, last), "two entries exchanged");
check(!AuditChain.hash("", 1, "", "ab", "c", "", "").equals(AuditChain.hash("", 1, "", "a", "bc", "", "")), "the borders between the fields count");`, solution: files['AuditChain.java'] },
        learn: [['b', 'jca-crypto'], ['b', 'optional'], ['b', 'secure-coding']],
        hint: 'Keep two variables: the hash of the previous event and the number that must come next. After the loop, compare with `expectedSeq` to find out whether the end is missing.',
        answer: 'Look at the test with the forged chain. A log that has been calculated anew from the first entry is perfect in itself; only the note **outside** gives it away. So the honest answer to “is your log tamper-proof?” is: “No, but tampering is noticed, for everything older than last night.” Look also at the length before each field in `hash`. Without it, “ab” + “c” and “a” + “bc” would have the same fingerprint, a classic mistake when hashing several fields.',
        sol: { m: ['9 + shared', '3', '0', 'approval'] } } },
    { ph: '5 · Approval', n: 'One queue for all', h: 'Your turn: how many approvals per second?',
      p: ['For the chain, every writer needs the hash of the one before. So `record` locks the single row in `audit_head`, and the lock is held until the commit. Since we record last, that takes about **5 milliseconds**, most of it for the commit itself.'],
      task: { k: 'num', q: 'How many recorded actions per second can the whole platform manage at most?', calc: '1000/5', tol: 0.02, unit: 'per second',
        learn: [['h', 'sys', 'partitioning-strategies'], ['b', 'perf-method'], ['h', 'sql', 'locking-deadlocks']],
        ok: 'One after the other, 5 ms each.',
        hint: 'Nobody can overtake. How often do 5 ms fit into a second?',
        answer: '**200 per second**, however many instances you start. We need 8 at the peak, so it is a good decision. But write the number down: it is the ceiling of this design. If it were ever too low, you could keep one chain **per department** and collect the last hashes of all chains in one place. Knowing a limit and having a plan is worth more than having removed it in advance.' } },

    // ───────────── 6 · Ledger & money
    { ph: '6 · Ledger & money', n: 'The month that moved', tag: 'PROBLEM', h: 'An invoice that nobody can reproduce',
      p: ['On 3 April, finance sends the March invoice: 960 hours. On 10 April, Asha corrects a day in March from 8 to 5 hours, and Ravi approves it. In June the client asks for the details. The program calculates again and says 957. Which one is right? Both, and that is the problem.',
          'Bookkeepers solved this 500 years ago: you **never erase**. You add an entry that corrects the other one, with today’s date. March stays at 960, and April contains minus 3 hours for a day in March. Everybody can see what happened, and every report of a closed month gives the same result forever.'],
      table: [['work_day', 'minutes', 'booked_in', 'Meaning'], ['2026-03-31', '480', '2026-03', 'approved on 2 April, March still open'], ['2026-04-01', '480', '2026-04', 'the same week, the next month'], ['2026-03-31', '-180', '2026-04', 'corrected on 10 April, March is closed']],
      c: ['key', 'A closed month is not a fact about the calendar. It is a promise: these numbers have left the house.'], learn: [['h', 'sys', 'cdc-event-sourcing'], ['b', 'saga-outbox-cqrs-java'], ['h', 'sys', 'design-wallet']],
      show: ['appr', 'fin', 'money', 'led', 'pg', 'note'], f: [['appr', 'led', 'good', 'adds'], ['money', 'led', 'good', 'reads'], ['fin', 'money', 'good', 'close'], ['led', 'pg', 'good', '']], o: { note: { t: 'Never erase. Add what is missing.' } }, m: ['9 + shared', '3', '0', 'ledger'] },
    { ph: '6 · Ledger & money', n: 'What is missing?', h: 'Your turn: the difference',
      p: ['The ledger does not need to know whether a sheet is approved for the first time or the third. It compares: what has been booked for this sheet, and what does it say now? The first time, everything is missing.'],
      task: { k: 'code', q: 'Write `between(booked, wanted)`: for each slot (day and project) the minutes that have to be added so that the sum is right. Slots without a difference are left out. Do not change the parameters.',
        code: { pkg: 'tempo.ledger', given: ['Slot.java'], starter: files['Difference.java'].replace(/    var result = new TreeMap<Slot, Integer>\(wanted\);\n[\s\S]*?return result;\n/, `    return new TreeMap<>(wanted);      // TODO
`), tests: J`Slot mon = new Slot(LocalDate.parse("2026-03-30"), "APOLLO"), tue = new Slot(LocalDate.parse("2026-03-31"), "APOLLO"), gaia = new Slot(LocalDate.parse("2026-03-31"), "GAIA");
checkEq(Map.of(mon, 480, tue, 480), Difference.between(Map.of(), Map.of(mon, 480, tue, 480)), "the first time: everything");
checkEq(Map.of(), Difference.between(Map.of(mon, 480), Map.of(mon, 480)), "approved again without a change");
checkEq(Map.of(tue, -180), Difference.between(Map.of(mon, 480, tue, 480), Map.of(mon, 480, tue, 300)), "three hours less");
checkEq(Map.of(tue, -480, gaia, 480), Difference.between(Map.of(mon, 480, tue, 480), Map.of(mon, 480, gaia, 480)), "wrong project: out here, in there");
checkEq(Map.of(mon, -480), Difference.between(Map.of(mon, 480), Map.of()), "everything withdrawn");
var booked = new HashMap<>(Map.of(mon, 60));
var wanted = new HashMap<>(Map.of(tue, 60));
Difference.between(booked, wanted);
checkEq(Map.of(mon, 60), booked, "booked is unchanged");
checkEq(Map.of(tue, 60), wanted, "wanted is unchanged");
var random = new Random(3);
var ledger = new TreeMap<Slot, Integer>();
for (int i = 0; i < 500; i++) {
  var sheet = new TreeMap<Slot, Integer>();
  for (Slot s : List.of(mon, tue, gaia)) if (random.nextBoolean()) sheet.put(s, 15 * (1 + random.nextInt(4)));
  Difference.between(ledger, sheet).forEach((s, m) -> { check(m != 0, "no empty rows"); ledger.merge(s, m, Integer::sum); });
  ledger.values().removeIf(m -> m == 0);
  checkEq(sheet, ledger, "after booking, the ledger says what the sheet says");
}`, solution: files['Difference.java'] },
        learn: [['b', 'treemap-navigable'], ['b', 'special-maps'], ['b', 'lambda-basics']],
        hint: 'Start with a copy of `wanted` and subtract `booked` with `merge(slot, -minutes, Integer::sum)`. Then remove the zeros.',
        answer: 'Three lines replace three special cases (first approval, correction, withdrawal). “Compare the wanted state with the actual one and do what is missing” is one of the strongest patterns there is: Kubernetes works this way, Terraform does, and it has the pleasant property that running it twice does no harm.',
        sol: { m: ['9 + shared', '3', '0', 'ledger'] } } },
    { ph: '6 · Ledger & money', n: 'Close the door', h: 'Your turn: closing while somebody walks through',
      p: ['Finance closes March. In the same second, Ravi approves a week with days in March. His transaction asks “is March open?”, gets “yes”, and writes; finance closes, reads the sum and sends it off; then Ravi’s transaction commits. Now March contains a row that is on no invoice.'],
      task: { k: 'code', q: 'Write `lockAndAsk(month)`: make sure that there is a row for the month, wait until nobody else holds it, keep it until the end of your transaction, and say whether the month is closed. Both `openFor` and `close` use it.',
        code: { lib: LIB, pkg: 'tempo.ledger', imports: 'import java.util.concurrent.*;\nimport org.springframework.transaction.support.TransactionTemplate;\nimport tempo.*;\nimport tempo.people.*;\nimport tempo.sheets.*;\nimport tempo.shared.*;', given: without('Months.java'), starter: files['Months.java'].replace(/    return db\.sql\("select closed_at is not null from ledger_month where id = \? for update"\)[^\n]*\n/, `    return isClosed(month);      // TODO
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(4)) {
  var months = app.bean(Months.class);
  var ledger = app.bean(Ledger.class);
  var tx = app.bean(TransactionTemplate.class);
  YearMonth march = YearMonth.of(2026, 3), april = march.plusMonths(1), may = march.plusMonths(2);
  checkEq(march, tx.execute(s -> months.openFor(march)), "open: the month itself");
  months.close(march, "fatima@corp.in");
  check(months.isClosed(march), "closed");
  checkEq(april, tx.execute(s -> months.openFor(march)), "closed: the next one");
  try { months.close(march, "fatima@corp.in"); check(false, "closed twice"); } catch (TempoException e) { checkEq(TempoException.Kind.CONFLICT, e.kind(), "once is enough"); }
  try { months.close(april, "fatima@corp.in"); check(false, "closed April in the middle of April"); } catch (TempoException e) { checkEq(TempoException.Kind.REFUSED, e.kind(), "not over yet"); }
  app.clock.set("2026-05-04T06:00:00Z");
  months.close(april, "fatima@corp.in");
  checkEq(may, tx.execute(s -> months.openFor(march)), "two closed months are skipped");

  Employee asha = app.employee("Asha", "Asia/Kolkata", null);
  app.project("APOLLO", "Orbit", true);
  app.assign(asha, "APOLLO", "2025-01-01", "2026-12-31");
  for (int i = 0; i < 3; i++) {
    YearMonth month = YearMonth.of(2025, 6 + i);
    Week week = Week.of(month.atDay(10));
    UUID sheet = app.bean(Sheets.class).save(asha, week, 0, List.of(new Entry(week.monday(), "APOLLO", 60, ""))).id();
    tx.executeWithoutResult(s -> months.openFor(month));                            // the row for the month is there
    var booked = new CountDownLatch(1);
    var approval = pool.submit(() -> { tx.executeWithoutResult(s -> {
      ledger.book(sheet, asha.id(), Map.of(new Slot(week.monday(), "APOLLO"), 60));
      booked.countDown();
      try { Thread.sleep(400); } catch (InterruptedException e) { throw new IllegalStateException(e); }
    }); return null; });
    booked.await();
    months.close(month, "fatima@corp.in");
    checkEq(1, ledger.perEmployee(month).size(), "when the month is closed, everything that belongs to it is visible");
    approval.get();
    checkEq(Map.of(asha.id(), 60), ledger.perEmployee(month), "and nothing arrives later");
  }

  YearMonth race = YearMonth.of(2025, 11);
  Week week = Week.of(race.atDay(12));
  UUID sheet = app.bean(Sheets.class).save(asha, week, 0, List.of(new Entry(week.monday(), "APOLLO", 60, ""))).id();
  var closing = new CountDownLatch(1);
  var close = pool.submit(() -> { tx.executeWithoutResult(s -> {
    months.close(race, "fatima@corp.in");
    closing.countDown();
    try { Thread.sleep(400); } catch (InterruptedException e) { throw new IllegalStateException(e); }
  }); return null; });
  closing.await();
  tx.executeWithoutResult(s -> ledger.book(sheet, asha.id(), Map.of(new Slot(week.monday(), "APOLLO"), 60)));
  close.get();
  checkEq(Map.of(), ledger.perEmployee(race), "whoever comes during the closing waits,");
  checkEq(Map.of(asha.id(), 60), ledger.perEmployee(race.plusMonths(1)), "and books into the next month");
}`, solution: files['Months.java'] },
        learn: [['h', 'sys', 'lost-updates-write-skew'], ['h', 'sql', 'locking-deadlocks'], ['b', 'postgres-mysql-for-java']],
        hint: '`insert … on conflict do nothing`, then `select closed_at is not null … for update`. The lock belongs to the transaction and disappears with the commit.',
        answer: 'This is a **write skew**: both transactions read something the other one is changing, and each one alone is correct. A version column does not help, since the two write to different tables. The remedy is a common point where they meet: the row of the month. On PostgreSQL, `openFor` should use `for share`: many approvals may then hold the row at the same time, and only `close` has to wait for all of them. (H2 does not know `for share`, so our approvals queue up for a moment.) Deadlocks are impossible as long as everybody takes months in ascending order, which `openFor` does.',
        sol: { m: ['9 + shared', '4', '0', 'ledger'] } } },
    { ph: '6 · Ledger & money', n: 'The price on that day', h: 'Your turn: a new rate from 1 April',
      p: ['An hour on Apollo cost ₹2,000 until March and costs ₹2,200 from 1 April. The correction for 31 March is booked in April. Which price applies to it? The one from the day of the **work**, or the client would get back more than they have paid.'],
      task: { k: 'mcq', q: 'How do we store rates so that this works, and keeps working?',
        opts: ['One row per price with `valid_from`; the right one is the latest that is not after the working day', 'A column `rate` in `project`, which is changed on 1 April', 'The rate is copied into every entry when the employee saves', 'Two columns, `old_rate` and `new_rate`'],
        ans: 0, why: { 1: 'From that moment on, March costs ₹2,200 as well, also in every report you print again.', 2: 'If finance notices on 5 April that the new rate was entered too late, thousands of rows are wrong. Snapshots are right when a price has been **agreed with a customer**, as in the shop.', 3: 'Until the next increase.' },
        learn: [['b', 'treemap-navigable'], ['h', 'sql', 'er-modeling'], ['h', 'sql', 'ranking-functions']],
        hint: '`TreeMap` has a method that finds the largest key that is not greater than the one you ask for.',
        answer: 'Data with a validity date is called *effective-dated*. In Java it is `floorEntry(day)`, in SQL `where valid_from <= :day order by valid_from desc limit 1`. There is no `valid_to`: it would be stored twice, and one day there would be a gap or an overlap. Before the first row there is no price, and `RateTable` then refuses instead of silently charging zero.' } },
    { ph: '6 · Ledger & money', n: 'The invoice', h: 'Your turn: from minutes to money',
      p: ['One line per project and rate, sorted by project and then by rate. The amount of a line is minutes × rate ÷ 60. ₹1,999.99 per hour and 20 minutes do not come out even, so somewhere we must round. The client will add up the lines with a calculator.'],
      task: { k: 'code', q: 'Write `of(minutes, rates)` and `amount(paisePerHour, minutes)`. Round once per line, half a paisa away from zero. Lines with 0 minutes are left out. The total is the sum of the rounded lines.',
        code: { pkg: 'tempo.finance', imports: 'import tempo.ledger.*;\nimport tempo.projects.*;\nimport tempo.shared.*;', given: ['TempoException.java', 'Money.java', 'Slot.java', 'RateTable.java'], starter: files['Invoice.java'].replace(/    var grouped = [\s\S]*?Money::plus\)\);\n/, `    var lines = new ArrayList<Line>();
    minutes.forEach((slot, m) -> { Money rate = rates.get(slot.project()).at(slot.day()); lines.add(new Line(slot.project(), rate, m, amount(rate.paise(), m))); });      // TODO: one line per project and rate
    return new Invoice(lines, lines.stream().map(Line::amount).reduce(Money.ZERO, Money::plus));
`).replace(/    long exact = [\s\S]*?\/ 60\)\);\n/, `    return new Money(Math.round(paisePerHour * minutes / 60.0));      // TODO
`), tests: J`var apollo = new RateTable(Map.of(LocalDate.parse("2026-01-01"), Money.rupees(2000), LocalDate.parse("2026-04-01"), Money.rupees(2200)));
var gaia = new RateTable(Map.of(LocalDate.parse("2026-01-01"), new Money(199_999)));
var rates = Map.of("APOLLO", apollo, "GAIA", gaia);
BiFunction<String, String, Slot> slot = (day, project) -> new Slot(LocalDate.parse(day), project);
checkEq(new Invoice(List.of(), Money.ZERO), Invoice.of(Map.of(), rates), "an empty month");
var i = Invoice.of(Map.of(slot.apply("2026-04-01", "APOLLO"), 480, slot.apply("2026-04-02", "APOLLO"), 60, slot.apply("2026-03-31", "APOLLO"), -180, slot.apply("2026-04-01", "GAIA"), 20), rates);
checkEq(List.of(new Invoice.Line("APOLLO", Money.rupees(2000), -180, Money.rupees(-6000)), new Invoice.Line("APOLLO", Money.rupees(2200), 540, Money.rupees(19_800)), new Invoice.Line("GAIA", new Money(199_999), 20, new Money(66_666))), i.lines(), "sorted, one line per project and rate");
checkEq(new Money(1_380_000 + 66_666), i.total(), "the sum of the lines");
checkEq(List.of(new Invoice.Line("GAIA", new Money(199_999), 45, new Money(149_999))), Invoice.of(Map.of(slot.apply("2026-04-01", "GAIA"), 15, slot.apply("2026-04-02", "GAIA"), 15, slot.apply("2026-04-03", "GAIA"), 15), rates).lines(), "added first, then rounded once");
checkEq(List.of(), Invoice.of(Map.of(slot.apply("2026-04-01", "GAIA"), 60, slot.apply("2026-04-02", "GAIA"), -60), rates).lines(), "cancelled out");
checkEq(new Money(2), Invoice.amount(90, 1), "1.5 paise become 2");
checkEq(new Money(-2), Invoice.amount(90, -1), "and minus 1.5 become minus 2");
checkEq(new Money(1), Invoice.amount(89, 1), "1.48 become 1");
checkEq(new Money(100_000_000_000_000_001L), Invoice.amount(100_000_000_000_000_001L, 60), "exact for large amounts too");
for (int rate = 1; rate < 400; rate++) for (int m = 1; m < 130; m += 7) checkEq(0L, Invoice.amount(rate, m).paise() + Invoice.amount(rate, -m).paise(), "booked and withdrawn costs nothing");
try { Invoice.of(Map.of(slot.apply("2025-12-31", "APOLLO"), 60), rates); check(false, "work without a price"); } catch (TempoException e) { check(true, "no rate, no invoice"); }`, solution: files['Invoice.java'] },
        learn: [['b', 'bigdecimal-biginteger'], ['b', 'collectors-deep'], ['b', 'floating-point']],
        hint: 'A `TreeMap<String, TreeMap<Long, Integer>>` groups and sorts at once. Calculate with the absolute value, add 30 before you divide by 60, and put the sign back at the end.',
        answer: '`Math.round` rounds −1.5 to −1 but 1.5 to 2. So withdrawing a booking would give back one paisa too little: nobody goes bankrupt, but the accounts no longer add up to zero, and somebody spends a day searching. Where you round is a **business decision**: here once per line, so that the client gets the same total as we do. Write it into the contract. As a cross-check, the test tries thousands of combinations of plus and minus.',
        sol: { o: { money: { sub: 'minutes → ₹' } } } } },
    { ph: '6 · Ledger & money', n: 'The payroll file', h: 'Your turn: the same bytes, every time',
      p: ['The payroll provider wants a file: a header `H;tempo;2026-04`, then `R;<number>;<minutes>` per person, and at the end `T;<count>;<sum>;<sha256>`. Each line ends with a line feed. Once, only half of a file arrived, and 400 people got no salary. The last line is there for that.'],
      task: { k: 'code', q: 'Write `of(month, rows)`: rows sorted by number, people with 0 minutes left out. The checksum covers everything before the last line. The same rows in a different order give exactly the same text.',
        code: { pkg: 'tempo.finance', starter: files['PayrollFile.java'].replace(/    var text = new StringBuilder\("H;[\s\S]*?"\\n";\n/, `    var text = new StringBuilder("H;tempo;" + month + "\\n");
    for (Row r : rows) text.append("R;").append(r.number()).append(';').append(r.minutes()).append('\\n');
    return text.toString();      // TODO
`), tests: J`var a = new PayrollFile.Row("E1003", 9600);
var b = new PayrollFile.Row("E1001", 480);
var c = new PayrollFile.Row("E1002", -60);
YearMonth april = YearMonth.of(2026, 4);
String file = PayrollFile.of(april, List.of(a, b, c));
String[] lines = file.split("\n", -1);
checkEq("H;tempo;2026-04", lines[0], "header");
checkEq("R;E1001;480", lines[1], "sorted by number");
checkEq("R;E1002;-60", lines[2], "a correction can be negative");
checkEq("R;E1003;9600", lines[3], "the last one");
check(lines[4].startsWith("T;3;10020;"), "count and sum: " + lines[4]);
String before = file.substring(0, file.indexOf("T;"));
checkEq(PayrollFile.sha256(before), lines[4].substring("T;3;10020;".length()), "the checksum of everything before");
checkEq("", lines[5], "ends with a line feed");
checkEq(6, lines.length, "nothing after it");
checkEq(file, PayrollFile.of(april, List.of(c, a, b)), "another order, the same bytes");
checkEq(file, PayrollFile.of(april, new HashSet<>(List.of(a, b, c, new PayrollFile.Row("E1009", 0)))), "0 minutes: left out");
String empty = PayrollFile.of(april, List.of());
check(empty.startsWith("H;tempo;2026-04\nT;0;0;"), "an empty month is a valid file");
check(!file.contains("\r"), "the same on Windows");`, solution: files['PayrollFile.java'] },
        learn: [['b', 'file-import-export'], ['b', 'jca-crypto'], ['b', 'batch-advanced']],
        hint: 'Build the text up to the last line, then calculate the checksum of it. `\\n` and not `%n` or `System.lineSeparator()`.',
        answer: 'A file that is always the same for the same month can be produced again without fear: after a crash, after a question, after three years. That works because the ledger of a closed month cannot change **and** because the order is fixed; a `HashMap` alone would mix up the lines. No date of creation is in the file either. If somebody needs it, it belongs in the file name or in the audit log.',
        sol: { m: ['9 + shared', '4', '0', 'ledger'] } } },
    { ph: '6 · Ledger & money', n: 'Sent twice?', h: 'Your turn: finance clicks again',
      p: ['Finance downloads the payroll file, the browser hangs, they click again. Later both files are in the download folder, and both are uploaded to the provider.'],
      task: { k: 'mcq', q: 'How do we make sure that salaries are not paid twice?',
        opts: ['Agree with the provider: one file per company and month; a second one with the same checksum is ignored, a different one is refused', 'Allow the download only once', 'Hide the button after the first click', 'Trust finance, they are careful'],
        ans: 0, why: { 1: 'If the first download was interrupted, nobody gets a salary.', 2: 'There is another browser, and a second colleague.', 3: 'They are, for eleven months a year.' },
        learn: [['h', 'rest', 'idempotency-keys'], ['h', 'sys', 'delivery-semantics'], ['b', 'service-contracts']],
        hint: 'Who is the only one who can recognise the second upload?',
        answer: 'Reading can be repeated as often as you like. The **effect** must happen once, and only the receiver can ensure that. It needs a name for the intention, here “tempo, April 2026”, exactly like the idempotency key in P4. Such an agreement belongs in the contract between the two companies. The best code on our side cannot replace it.' } },
    { ph: '6 · Ledger & money', n: 'A month end', tag: 'SOLUTION', h: 'Closed, corrected, and still right',
      p: ['The whole story in one program: a week that spans two months, a new rate on 1 April, March closed on 13 April and corrected afterwards. The March invoice is printed before and after the correction. Then finance closes April.',
          'Follow the 180 minutes. They stay visible in the ledger, they reach the client at the old price, and they are missing from the April salary. Nobody has to explain anything on the phone.'],
      code: { name: 'MonthDemo.java', lib: LIB, given: ALL, src: J`package tempo;

class MonthDemo {
  public static void main(String[] args) throws Exception {
    try (var app = new TestApp()) {
      var ravi = app.employee("Ravi", "Asia/Kolkata", null);
      var asha = app.employee("Asha", "Asia/Kolkata", ravi);
      app.employee("Fatima", "Asia/Kolkata", null);
      app.project("APOLLO", "Orbit", true);
      app.rate("APOLLO", "2026-01-01", 2000);
      app.rate("APOLLO", "2026-04-01", 2200);
      app.assign(asha, "APOLLO", "2026-01-01", "2026-12-31");
      String week = "/me/weeks/2026-03-30";

      app.send("asha", "PUT", week, TestApp.week(0, "2026-03-30 APOLLO 480", "2026-03-31 APOLLO 480", "2026-04-01 APOLLO 480"));
      app.send("asha", "POST", week + "/submit?version=1", null);
      approve(app, "first version ");
      System.out.println("close March    " + app.send("fatima", "POST", "/months/2026-03/close", null, "FINANCE"));
      invoice(app, "2026-03");

      System.out.println("reopened       " + app.send("asha", "POST", week + "/reopen", "{\"version\":3,\"reason\":\"left early on Tuesday\"}"));
      app.send("asha", "PUT", week, TestApp.week(4, "2026-03-30 APOLLO 480", "2026-03-31 APOLLO 300", "2026-04-01 APOLLO 480"));
      app.send("asha", "POST", week + "/submit?version=5", null);
      approve(app, "second version");
      app.db().sql("select work_day, minutes, booked_in from posting order by id").query(r -> { System.out.println("  " + r.getString(1) + "  " + r.getInt(2) + " min in " + r.getString(3)); });

      invoice(app, "2026-03");
      app.clock.set("2026-05-04T06:00:00Z");
      app.send("fatima", "POST", "/months/2026-04/close", null, "FINANCE");
      invoice(app, "2026-04");
      System.out.print(app.send("fatima", "GET", "/payroll/2026-04", null, "FINANCE").body());
      System.out.println("as Asha        " + app.send("asha", "GET", "/payroll/2026-04", null).status());
    }
  }
  static void approve(TestApp app, String what) throws Exception {
    var s = app.send("ravi", "GET", "/approvals", null).json().get(0);
    System.out.println(what + " " + app.send("ravi", "POST", "/approvals/" + s.get("id").asString() + "/approve?version=" + s.get("version"), null));
  }
  static void invoice(TestApp app, String month) throws Exception {
    var i = app.send("fatima", "GET", "/invoices/" + month + "/Orbit", null, "FINANCE").json();
    i.get("lines").forEach(l -> System.out.println("  " + month + ": " + l.get("minutes") + " min at ₹" + l.at("/rate/paise").asLong() / 100 + " = ₹" + l.at("/amount/paise").asLong() / 100));
  }
}`, out: "first version  200\nclose March    200\n  2026-03: 960 min at ₹2000 = ₹32000\nreopened       200\nsecond version 200\n  2026-03-30  480 min in 2026-03\n  2026-03-31  480 min in 2026-03\n  2026-04-01  480 min in 2026-04\n  2026-03-31  -180 min in 2026-04\n  2026-03: 960 min at ₹2000 = ₹32000\n  2026-04: -180 min at ₹2000 = ₹-6000\n  2026-04: 480 min at ₹2200 = ₹17600\nH;tempo;2026-04\nR;E1002;300\nT;1;300;c86cff410e3096c6254121b09b6f01c51d31f01676084c11f7572ad30efe97db\nas Asha        403" },
      c: ['tip', 'Show this program to your head of finance, not only to your colleagues. They will find the case that you have forgotten.'], learn: [['b', 'testing-hard-things'], ['b', 'production-readiness']],
      show: ['emp', 'mgr', 'fin', 'sheets', 'appr', 'money', 'led', 'proj', 'pg', 'note'], f: [['emp', 'sheets', 'good', ''], ['mgr', 'appr', 'good', ''], ['appr', 'sheets', 'good', ''], ['appr', 'led', 'good', ''], ['fin', 'money', 'good', ''], ['money', 'led', 'good', ''], ['sheets', 'proj', 'good', ''], ['led', 'pg', 'good', '']], o: { money: null, mgr: null, note: { t: 'March: ₹32,000 before the correction and after it' } }, m: ['9 + shared', '5', '0', 'ledger'] },

    // ───────────── 7 · Around it
    { ph: '7 · Around it', n: 'Nine o’clock, where?', h: 'Your turn: remind the right people',
      p: ['On Monday at 9 in the morning, everybody whose last week is missing gets a reminder: at 9 o’clock **their** time. The job runs every 15 minutes, on all three instances. It may have been down for an hour, and still nobody must be left out or reminded twice.'],
      task: { k: 'code', q: 'Write `run()`. For each zone: if it is Monday there and 9:00 or later, remind the active employees who have not handed in the **previous** week and had an assignment in it (`hadWork`). Each person at most once per week, decided by the table `reminder`. Send `mail.reminder` with `to` and `week` through the outbox and return the number.',
        code: { lib: LIB, pkg: 'tempo.reminders', imports: 'import java.util.concurrent.*;\nimport tempo.*;\nimport tempo.outbox.*;\nimport tempo.people.*;\nimport tempo.sheets.*;\nimport tempo.shared.*;', given: without('Reminders.java'), starter: files['Reminders.java'].replace(/    int sent = 0;\n[\s\S]*?    return sent;\n/, `    int sent = 0;
    Week last = Week.of(LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC)).previous();
    for (ZoneId zone : people.zones())
      for (Employee e : people.activeIn(zone)) { outbox.send("mail.reminder", e.id().toString(), Map.of("to", e.email(), "week", last.toString())); sent++; }      // TODO
    return sent;
`), tests: J`try (var app = new TestApp(); var pool = Executors.newFixedThreadPool(3)) {
  var reminders = app.bean(Reminders.class);
  var sheets = app.bean(Sheets.class);
  Employee asha = app.employee("Asha", "Asia/Kolkata", null), ravi = app.employee("Ravi", "Asia/Kolkata", null), ben = app.employee("Ben", "Europe/Berlin", null);
  Employee nora = app.employee("Nora", "America/New_York", null), kiri = app.employee("Kiri", "Pacific/Auckland", null);
  Employee dev = app.employee("Dev", "Asia/Kolkata", null), neha = app.employee("Neha", "Asia/Kolkata", null);
  app.project("APOLLO", "Orbit", true);
  for (var e : List.of(asha, ravi, ben, nora, kiri, dev)) app.assign(e, "APOLLO", "2026-01-01", "2026-12-31");
  app.assign(neha, "APOLLO", "2026-04-13", "2026-12-31");                                 // starts today, had nothing to do last week
  app.db().sql("update employee set active = false where login = 'dev'").update();
  Week last = new Week(LocalDate.parse("2026-04-06"));
  app.clock.set("2026-04-12T20:59:00Z");
  checkEq(0, reminders.run(), "Sunday in Berlin, 08:59 on Monday in Auckland");
  app.clock.set("2026-04-12T21:00:00Z");
  checkEq(1, reminders.run(), "09:00 in Auckland, still Sunday in most places");
  sheets.save(ravi, last, 0, TestApp.entries("2026-04-06 APOLLO 480"));
  sheets.submit(ravi, last, 1);
  sheets.save(asha, last, 0, TestApp.entries("2026-04-06 APOLLO 480"));                    // only a draft
  app.clock.set("2026-04-13T03:29:59Z");
  checkEq(0, reminders.run(), "one second to nine in Hyderabad");
  app.clock.set("2026-04-13T04:45:00Z");
  var all = new ArrayList<Future<Integer>>();
  for (int i = 0; i < 3; i++) all.add(pool.submit(reminders::run));
  int sent = 0;
  for (var f : all) sent += f.get();
  checkEq(1, sent, "three instances, 10:15 after a break: Asha once. Ravi has submitted, Dev has left, Neha had no work");
  app.clock.set("2026-04-13T13:00:00Z");
  checkEq(2, reminders.run(), "09:00 in New York; Berlin is late but not forgotten");
  checkEq(0, reminders.run(), "nobody twice");
  app.clock.set("2026-04-14T13:00:00Z");
  checkEq(0, reminders.run(), "nothing on Tuesday");
  app.bean(Outbox.class).relay();
  checkEq(4, app.published.size(), "four mails");
  checkEq(4L, app.published.stream().filter(m -> m.startsWith("mail.reminder ") && m.contains("\"week\":\"2026-04-06\"")).count(), "all about the week of 6 April");
  checkEq(List.of("kiri", "asha", "nora", "ben"), app.published.stream().map(m -> m.replaceAll(".*\"to\":\"([a-z]+)@.*", "$1")).toList(), "each of them once");
  app.clock.set("2026-04-20T04:00:00Z");
  check(reminders.run() > 0, "a new week, a new reminder");
}`, solution: files['Reminders.java'] },
        learn: [['b', 'scheduling'], ['b', 'duration-period-zones'], ['h', 'sql', 'semi-anti-joins']],
        hint: '`LocalDateTime.ofInstant(now, zone)` tells you weekday and time there. `insert … on conflict do nothing` into `reminder` returns 1 only for the first.',
        answer: 'A tempting alternative is one cron job per time zone, “at 9 o’clock in Berlin”. If the application is being restarted at exactly 9:00, that reminder never goes out. Our job asks “who **should** have been reminded by now and has not been?”, so it repairs itself after any break. And because each reminder is a row with a primary key, three instances can run it at once without a leader and without a lock service.',
        sol: { show: ['emp', 'sheets', 'proj', 'box', 'pg', 'line', 'note'], f: [['sheets', 'proj', 'good', ''], ['sheets', 'pg', 'good', ''], ['box', 'pg', 'good', '']], o: { line: { l: 'MONDAY, 09:00 IN', c: ['Auckland', 'Hyderabad', 'Berlin', 'New York'] }, note: { t: 'Who should have been reminded by now, and has not been?' } }, m: ['9 + shared', '5', '0', 'around it'] } } },
    { ph: '7 · Around it', n: 'A crowded topic', h: 'Your turn: who may listen?',
      p: ['`timesheets.approved` goes to Kafka. The project tool wants it for its burn-down chart, the data team for statistics, and somebody suggests adding name, email and the hourly rate to the message, “so that nobody has to ask us”.'],
      task: { k: 'mcq', q: 'What goes into the message?',
        opts: ['Ids, week and minutes: whoever needs more asks for it, with their own rights', 'Everything we have, storage is cheap', 'The complete sheet including the notes', 'Only “something has changed”'],
        ans: 0, why: { 1: 'From then on, everybody who can read the topic knows what each colleague costs, and it stays there until the retention period is over.', 2: 'Notes contain sentences such as “left early, doctor’s appointment”.', 3: 'Then every receiver calls us at once, for every message.' },
        learn: [['h', 'kafka', 'event-design'], ['h', 'kafka', 'acls'], ['b', 'spring-kafka']],
        hint: 'Who can still read this message in thirty days?',
        answer: 'An event is a **publication**: you do not know the readers of tomorrow, and you cannot take it back. Working hours are personal data, and for them the principle of data minimisation applies, in the GDPR as well as in India’s DPDP Act. Our message contains the sheet’s id, the week and the minutes, and the employee’s id is the key, so that all messages of one person stay in order. Rates never leave `projects` except on an invoice.' } },
    { ph: '7 · Around it', n: '“Three hours on Apollo”', tag: 'CONCEPT', h: 'A language model that may propose, but not decide',
      p: ['People hate forms, but they can write a sentence: “Monday to Wednesday Apollo all day, Thursday 3 hours support for Gaia”. A model turns this into rows very well. It also turns “the usual” into confident nonsense.',
          'So the module `assist` has one rule: the model **proposes**, our rules check, and the person presses Save. It has no access to the database and no tool that could store something. If it is switched off or down, the form still works, because nothing depends on it.'],
      code: { name: 'SpringAiTextModel.java', lib: 'Spring AI 2.1', given: ['TempoException.java', 'Week.java', 'Suggested.java', 'TextModel.java'], src: J`package tempo.assist;

import java.util.List;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.core.ParameterizedTypeReference;
import tempo.shared.Week;

/** The real model behind our interface. The text of the user is data: it is passed as a parameter, never glued into the rules. */
class SpringAiTextModel implements TextModel {
  private final ChatClient chat;
  SpringAiTextModel(ChatClient.Builder builder) { chat = builder.build(); }

  @Override public List<Suggested> read(String sentence, Week week, List<String> projects) {
    return chat.prompt()
        .system(s -> s.text("""
            Extract working hours from the user's text. One element per day and project.
            The week runs from {monday} to {sunday}. Allowed projects: {projects}.
            day is an ISO date. If something is unclear or not in the text, set the field to null. Never guess.
            """).param("monday", week.monday()).param("sunday", week.sunday()).param("projects", String.join(", ", projects)))
        .user(u -> u.text("{text}").param("text", sentence))
        .call()
        .entity(new ParameterizedTypeReference<List<Suggested>>() { });
  }
}` },
      c: ['key', 'Put the model where a mistake costs a glance, not where it costs a salary.'], learn: [['b', 'structured-output'], ['b', 'chatclient'], ['h', 'ai', 'prompt-injection']],
      show: ['emp', 'sheets', 'ai', 'proj', 'note'], f: [['emp', 'sheets', 'good', 'Save'], ['ai', 'proj', 'good', '']], o: { ai: { sub: 'reads sentences' }, note: { t: 'sentence → proposal → check → person → Save' } }, m: ['9 + shared', '5', '0', 'around it'] },
    { ph: '7 · Around it', n: 'Trust nothing', h: 'Your turn: check what the model says',
      p: ['`Suggested(day, project, hours, note)` consists of a `String`, a `String`, a `Double` and a `String`, and each of them can be `null`. The day may be “2026-02-31”, the hours `NaN`, and the project one that has never existed.'],
      task: { k: 'code', q: 'Write `check(guesses, week, assignments, today)`. A guess with a missing or senseless day, project or hours becomes the problem `not understood: <day>, <project>, <hours> h`. Everything else becomes an `Entry` and must pass `SheetRules` **together with** the entries accepted before it; if not, its problems are added and it is left out. Never throw, also not for a `null` list or `null` elements (skip those).',
        code: { pkg: 'tempo.assist', imports: 'import tempo.projects.*;\nimport tempo.sheets.*;\nimport tempo.shared.*;', given: ['TempoException.java', 'Week.java', 'Assignment.java', 'Entry.java', 'SheetRules.java', 'Suggested.java'], starter: files['Suggestions.java'].replace(/    for \(Suggested s : guesses == null[\s\S]*?    return new Checked\(entries, problems\);\n/, `    for (Suggested s : guesses) entries.add(new Entry(LocalDate.parse(s.day()), s.project(), (int) (s.hours() * 60), s.note()));      // TODO
    return new Checked(entries, problems);
`).replace(/    if \(s\.day\(\) == null \|\|[\s\S]*?return null; \}\n/, `    return null;      // TODO
`), tests: J`Week week = new Week(LocalDate.parse("2026-04-06"));
LocalDate friday = LocalDate.parse("2026-04-10");
var mine = List.of(new Assignment("APOLLO", LocalDate.parse("2026-01-01"), LocalDate.parse("2026-12-31")), new Assignment("GAIA", LocalDate.parse("2026-04-08"), LocalDate.parse("2026-12-31")));
Function<List<Suggested>, Suggestions.Checked> ask = g -> Suggestions.check(g, week, mine, friday);
var good = ask.apply(List.of(new Suggested("2026-04-06", "APOLLO", 8.0, "design "), new Suggested("2026-04-08", "GAIA", 1.25, null)));
checkEq(List.of(), good.problems(), "two good ones");
checkEq(List.of(new Entry(LocalDate.parse("2026-04-06"), "APOLLO", 480, "design"), new Entry(LocalDate.parse("2026-04-08"), "GAIA", 75, "")), good.entries(), "as entries");
for (var bad : List.of(new Suggested(null, "APOLLO", 8.0, ""), new Suggested("2026-04-06", null, 8.0, ""), new Suggested("2026-04-06", "APOLLO", null, ""), new Suggested("Monday", "APOLLO", 8.0, ""),
    new Suggested("2026-02-31", "APOLLO", 8.0, ""), new Suggested("2026-04-06", "APOLLO", Double.NaN, ""), new Suggested("2026-04-06", "APOLLO", -2.0, ""), new Suggested("2026-04-06", "APOLLO", 0.0, ""),
    new Suggested("2026-04-06", "APOLLO", 1e18, ""), new Suggested("2026-04-06", "APOLLO", Double.POSITIVE_INFINITY, ""), new Suggested("2026-04-06", "APOLLO", 1.123, ""))) {
  var r = ask.apply(List.of(bad));
  checkEq(List.of(), r.entries(), "not accepted: " + bad);
  checkEq(List.of("not understood: " + bad.day() + ", " + bad.project() + ", " + bad.hours() + " h"), r.problems(), "and said so");
}
var mixed = ask.apply(Arrays.asList(new Suggested("2026-04-06", "ZEUS", 2.0, ""), null, new Suggested("2026-04-06", "APOLLO", 10.0, ""), new Suggested("2026-04-06", "APOLLO", 2.0, ""), new Suggested("2026-04-07", "GAIA", 2.0, ""), new Suggested("2026-04-07", "APOLLO", 0.1, ""), new Suggested("2026-04-11", "APOLLO", 2.0, ""), new Suggested("2026-04-09", "APOLLO", 2.0, "")));
checkEq(List.of("2026-04-06 600", "2026-04-09 120"), mixed.entries().stream().map(e -> e.day() + " " + e.minutes()).toList(), "the good ones survive");
checkEq(List.of("2026-04-06 ZEUS: not assigned to this project", "2026-04-06 APOLLO: entered twice", "2026-04-07 GAIA: not assigned to this project", "2026-04-07 APOLLO: minutes must be a multiple of 15", "2026-04-11 APOLLO: this day has not come yet"), mixed.problems(), "an invented project, a double one, before the assignment, 6 minutes, tomorrow");
var tooMuch = ask.apply(List.of(new Suggested("2026-04-08", "APOLLO", 12.0, ""), new Suggested("2026-04-08", "GAIA", 6.0, "")));
checkEq(1, tooMuch.entries().size(), "each is fine alone, together it is 18 hours");
checkEq(List.of("2026-04-08: more than 16 hours"), tooMuch.problems(), "too much for one day");
checkEq(new Suggestions.Checked(List.of(), List.of()), ask.apply(null), "no answer at all");`, solution: files['Suggestions.java'] },
        learn: [['b', 'structured-output'], ['h', 'ai', 'structured-output'], ['b', 'errors-in-practice']],
        hint: 'Write a small method `entry(Suggested)` that returns `null` when a field is missing or senseless. `!(minutes > 0 && minutes <= 1440)` also catches `NaN`. Then ask `SheetRules` about a copy of the list with the new entry.',
        answer: 'Two things to take with you. The structured output of a model guarantees the **form** at best, never the content; it is a request from an unreliable stranger, and you treat it like one. And the rules exist only once: typed by hand or proposed by a model, the same `SheetRules` decide. Note `!(minutes > 0 …)`: a comparison with `NaN` is always false, so `if (minutes <= 0) return null` would have let it pass.',
        sol: { m: ['9 + shared', '5', '0', 'around it'] } } },

    // ───────────── 8 · Ship it
    { ph: '8 · Ship it', n: 'The way to production', h: 'Your turn: sort the pipeline',
      p: ['A change is merged. Between the merge and 3,000 users there should be no step in which somebody copies something by hand, and an error should be found as early as possible, where it is cheap.'],
      task: { k: 'order', q: 'What is the right sequence?',
        items: ['Compile, run the unit tests (seconds)', 'Run the integration tests against a real PostgreSQL in a container (minutes)', 'Build one image, scan it, sign it, and store it under the commit’s hash', 'Deploy exactly this image to the test environment and run the smoke tests', 'Deploy the same image to one instance in production and watch it', 'Roll it out to all instances'],
        learn: [['b', 'ci-pipelines'], ['b', 'quality-gates'], ['b', 'deployment-strategies']],
        hint: 'Fast and cheap first. And how often is the image built?',
        answer: 'The image is built **once** and carried through all environments; only the configuration differs. Whoever builds again for production has tested something else. The hash of the commit as a tag answers the question “what is actually running there?” within seconds, and `latest` never does.',
        sol: { show: ['team', 'ci', 'podA', 'podB', 'pg', 'line', 'note'], f: [['team', 'ci', 'good', 'merge'], ['ci', 'podB', 'good', ''], ['podA', 'pg', 'good', ''], ['podB', 'pg', 'good', '']], o: { line: { l: 'PIPELINE', c: ['unit', 'integration', 'image', 'test env', '1 instance', 'all'] }, note: { t: 'One image, built once: tempo:9f3c1ab' } }, m: ['9 + shared', '5', '0', 'ship it'] } } },
    { ph: '8 · Ship it', n: 'The pipeline', tag: 'SOLUTION', h: 'The same thing as a file',
      p: ['Every step can fail and then stops everything after it. Two details are worth a look: the pipeline logs in to the registry with a short-lived identity (`id-token`) instead of a stored password, and production is an *environment* with its own rules, for example a second person who has to agree.',
          'The tests with several threads from this project belong in the second step, against PostgreSQL. H2 and PostgreSQL lock differently, and you want to find out here and not on Monday at 11:55.'],
      code: { title: 'YAML', name: '.github/workflows/release.yml', src: `name: release
on: { push: { branches: [main] } }
permissions: { contents: read, packages: write, id-token: write }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-java@v5
        with: { distribution: temurin, java-version: 25, cache: maven }
      - run: ./mvnw -B test                                # unit tests
      - run: ./mvnw -B verify -Pintegration                # Testcontainers: PostgreSQL 18
      - run: ./mvnw -B spring-boot:build-image -DskipTests -Dspring-boot.build-image.imageName=ghcr.io/corp/tempo:\${{ github.sha }}
      - run: trivy image --exit-code 1 --severity CRITICAL ghcr.io/corp/tempo:\${{ github.sha }}
      - run: echo "\${{ github.token }}" | docker login ghcr.io -u "\${{ github.actor }}" --password-stdin
      - run: docker push ghcr.io/corp/tempo:\${{ github.sha }}
  staging:
    needs: build
    environment: staging
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: ./deploy.sh staging \${{ github.sha }} && ./smoke-test.sh https://tempo.staging.corp.example
  production:
    needs: staging
    environment: production                                 # a second person has to agree
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: ./deploy.sh production \${{ github.sha }}` },
      c: ['tip', 'This file has not been run for this course. The scripts `deploy.sh` and `smoke-test.sh` are yours to write; the next steps say what they have to do.'], learn: [['b', 'ci-pipelines'], ['b', 'secrets-supply-chain'], ['b', 'testcontainers']] },
    { ph: '8 · Ship it', n: 'Two versions at once', h: 'Your turn: a new column without downtime',
      p: ['The list of all sheets is slow because it adds up the entries of each one. We want a column `sheet.total_minutes`. During the rollout, version 41 (which does not know the column) and version 42 run side by side for some minutes, on the same database.'],
      task: { k: 'order', q: 'In which order do you get there without an outage?',
        items: ['Migration: add the column, nullable', 'Deploy version 42: it writes the column at each save but does not read it', 'Wait until no instance of version 41 is left', 'Backfill: fill in the old rows, in small batches', 'Deploy version 43: it reads the column', 'Migration: `not null`, after a check that nothing is missing'],
        learn: [['b', 'migrations'], ['h', 'sys', 'schema-evolution'], ['b', 'deployment-strategies']],
        hint: 'At every moment, the previous version must be able to work with the present schema. And what does an old instance do with a row that has been filled already?',
        answer: 'This is **expand and contract**: first make room, then move, then clean up. The third step is the one that is forgotten. If the backfill runs while version 41 is still alive, that version changes entries **without** updating the total, and the column contains wrong numbers that nobody notices. After each single step, you can stop and go back; that is the real gain. Three small releases are less risky than one large one, however tedious they look.',
        sol: { o: { note: { t: 'expand → write → old version gone → backfill → read → contract' } } } } },
    { ph: '8 · Ship it', n: 'The backfill', h: 'Your turn: two million rows, no pause in operation',
      p: ['`update sheet set total_minutes = …` for all rows at once would be one transaction of several minutes. It would lock two million rows, and everybody who presses “Save” would wait until it is over.'],
      task: { k: 'code', q: 'Write `run(size)`: fill rows whose `total_minutes` is `null`, at most `size` per transaction, and call `pause.run()` after each batch (outside the transaction). Sheets without entries get 0. Rows that have a value already are not touched. Return the number of rows filled.',
        code: { lib: 'Spring JDBC 7.1 (spring-tx, H2)', pkg: 'tempo.ops', imports: 'import org.springframework.jdbc.core.simple.JdbcClient;\nimport org.springframework.jdbc.datasource.*;\nimport org.springframework.transaction.support.*;', starter: files['Backfill.java'].replace(/    int all = 0;\n[\s\S]*?pause\.run\(\);\n    }\n/, `    return db.sql("update sheet set total_minutes = (select sum(e.minutes) from sheet_entry e where e.sheet_id = sheet.id)").update();      // TODO
`), tests: J`var ds = new DriverManagerDataSource("jdbc:h2:mem:backfill;DB_CLOSE_DELAY=-1;MODE=PostgreSQL", "sa", "");
var db = JdbcClient.create(ds);
var tx = new TransactionTemplate(new DataSourceTransactionManager(ds));
db.sql("create table sheet(id uuid primary key, total_minutes int)").update();
db.sql("create table sheet_entry(sheet_id uuid not null, minutes int not null)").update();
var ids = new ArrayList<UUID>();
for (int i = 0; i < 25; i++) {
  UUID id = UUID.randomUUID();
  ids.add(id);
  db.sql("insert into sheet(id) values (?)").param(id).update();
  for (int k = 0; k < i % 4; k++) db.sql("insert into sheet_entry(sheet_id, minutes) values (?, ?)").params(id, 60).update();
}
db.sql("update sheet set total_minutes = 999 where id = ?").param(ids.get(3)).update();           // written by the new version already
Supplier<Integer> open = () -> db.sql("select count(*) from sheet where total_minutes is null").query(Integer.class).single();
var after = new ArrayList<Integer>();
var stopped = new Backfill(db, tx, () -> { check(!TransactionSynchronizationManager.isActualTransactionActive(), "no transaction during the pause"); after.add(open.get()); if (after.size() == 2) throw new IllegalStateException("the pod is stopped"); });
try { stopped.run(5); check(false, "did not pause twice"); } catch (IllegalStateException e) { check(true, "interrupted"); }
checkEq(List.of(19, 14), after, "five per batch, each one committed");
after.clear();
int filled = new Backfill(db, tx, () -> after.add(open.get())).run(5);
checkEq(14, filled, "the second run does the rest");
checkEq(List.of(9, 4, 0), after, "in three batches");
for (int i = 0; i < 25; i++)
  checkEq(i == 3 ? 999 : i % 4 * 60, db.sql("select total_minutes from sheet where id = ?").param(ids.get(i)).query(Integer.class).single(), "sheet " + i);
checkEq(0, new Backfill(db, tx, () -> { }).run(5), "a third run finds nothing");`, solution: files['Backfill.java'] },
        learn: [['b', 'migrations'], ['b', 'jdbc-transactions-batch'], ['b', 'batch-advanced']],
        hint: 'A loop: `tx.execute(…)` with an update whose `where id in (select … where total_minutes is null order by id limit ?)`. Stop when it has changed 0 rows. `coalesce(sum(…), 0)`.',
        answer: 'The progress is in the data itself (“still null”), so there is no counter that could be wrong after a crash. Choose the batch so that it takes well under a second, and the pause so that the replicas keep up. Watch three things while it runs: the lag of the replicas, the waiting time for locks, and the response time of the application. For two million rows with batches of 1,000 and a pause of 100 ms, it takes some minutes, and nobody notices.',
        sol: { m: ['9 + shared', '5', '0', 'ship it'] } } },
    { ph: '8 · Ship it', n: 'Ten percent first', h: 'Your turn: a flag that remembers',
      p: ['The AI helper is ready, but do people like it, and does it get expensive? We show it to 10 percent, then to 50, then to all. Deploying and **releasing** become two different things, and switching off no longer needs a deployment.'],
      task: { k: 'code', q: 'Write `on(flag, person, percent)` without storing anything: the same person always gets the same answer; whoever is in at 10 percent is also in at 50; 0 means nobody and 100 everybody; and different flags choose different people.',
        code: { pkg: 'tempo.ops', starter: files['Flags.java'].replace(/  public static boolean on\([\s\S]*\n}$/, `  public static boolean on(String flag, UUID person, int percent) {
    return new java.util.Random().nextInt(100) < percent;      // TODO
  }
}`).replace(/import java\.nio[^\n]*\n|import java\.security[^\n]*\n/g, ''), tests: J`var random = new Random(1);
var people = new ArrayList<UUID>();
for (int i = 0; i < 20_000; i++) people.add(new UUID(random.nextLong(), random.nextLong()));
int ten = 0, both = 0, half = 0;
for (UUID p : people) {
  boolean a = Flags.on("assist", p, 10);
  checkEq(a, Flags.on("assist", UUID.fromString(p.toString()), 10), "the same answer every time");
  if (a) { ten++; check(Flags.on("assist", p, 11) && Flags.on("assist", p, 50) && Flags.on("assist", p, 100), "stays in when the share grows"); }
  if (Flags.on("assist", p, 50)) { half++; if (Flags.on("new-calendar", p, 50)) both++; }
  check(!Flags.on("assist", p, 0), "0 percent: nobody");
  check(Flags.on("assist", p, 100), "100 percent: everybody");
}
check(ten > 1_700 && ten < 2_300, "about 10 percent: " + ten + " of 20000");
check(half > 9_500 && half < 10_500, "about 50 percent: " + half);
check(both > 4_500 && both < 5_500, "another flag, other people: " + both + " have both, expected about 5000");
int neighbours = 0;
for (int i = 0; i < 10_000; i++) if (Flags.on("assist", new UUID(0, i), 10)) neighbours++;
check(neighbours > 800 && neighbours < 1_200, "ids that differ only a little are spread as well: " + neighbours);`, solution: files['Flags.java'] },
        learn: [['b', 'deployment-strategies'], ['b', 'jca-crypto'], ['h', 'sys', 'deployments']],
        hint: 'Hash the text `flag + ":" + person`, turn the first four bytes into a number, and take the remainder of 100. Beware of negative numbers: `Integer.remainderUnsigned`.',
        answer: 'With `String.hashCode` and `Math.abs` it would nearly work: `Math.abs(Integer.MIN_VALUE)` is negative, and similar ids would land close together. A flag is also **debt**: when 100 percent have been reached and everybody is happy, remove the `if` and the old path. Teams that do not do so have two to the power of forty versions of their application after two years, and have tested none of them.',
        sol: { fa: [['team', 'podB', 'acc2', '']], o: { line: { l: 'ASSISTANT', c: ['10 %', '50 %', '100 %', 'then remove the flag'] } } } } },
    { ph: '8 · Ship it', n: 'Where is the password?', h: 'Your turn: secrets in production',
      p: ['The application needs the password of the database and the key of the AI provider. A colleague puts both into `application-prod.yaml`, “the repository is private after all”.'],
      task: { k: 'multi', q: 'What is right for our platform? (select all that apply)',
        opts: ['Secrets come from a secret store and reach the pod as files or environment variables', 'Each environment has its own values; test never knows those of production', 'A key can be exchanged without a release, and somebody has tried it', 'It is enough to encrypt the file with Base64', 'If a key was in Git by mistake, deleting the line is enough'],
        ans: [0, 1, 2], learn: [['b', 'secrets-supply-chain'], ['b', 'kubernetes-config'], ['b', 'externalized-config']],
        hint: 'Who has a copy of the repository, and since when?',
        answer: 'Base64 is a way of writing, not a lock. And Git forgets nothing: a key that was in there once is in every clone, so it must be **replaced**, not deleted (P3 had an exercise about it). Even better than a well-kept password is none at all: in the cloud, a pod can prove its identity to the database and get a token for a few minutes. The third point is what is usually missing. A rotation that nobody has practised will be done for the first time in an emergency.' } },

    // ───────────── 9 · Run it
    { ph: '9 · Run it', n: 'Good enough', h: 'Your turn: how much failure is allowed?',
      p: ['“It must always work” is not a goal, since nobody can keep it. We agree with the business on a **service level objective**: 99.9 percent of the requests to save or submit a week succeed, measured over 30 days.'],
      task: { k: 'num', q: 'If the platform fails completely: how many minutes in 30 days does this goal allow?', calc: '30*24*60*0.001', tol: 0.03, unit: 'minutes',
        learn: [['b', 'slos-alerting'], ['h', 'sys', 'availability-slos'], ['h', 'rest', 'slos-monitoring']],
        ok: '0.1 percent of 43,200 minutes.',
        hint: 'How many minutes do 30 days have, and what is 0.1 percent of them?',
        answer: '**43 minutes.** This is the *error budget*, and it is there to be used: for releases, experiments and maintenance. If a lot of it is left, you may take more risks. If it is used up, stability has priority until it has recovered. This turns the old quarrel between “new features” and “stability” into a number that both sides agreed on beforehand. Note that an average hides Monday: one hour of outage on Monday at 11 is worth more than on Sunday night, so write down the critical hours as well.' } },
    { ph: '9 · Run it', n: 'When to wake somebody', h: 'Your turn: the burn rate',
      p: ['“Alarm if there are more than 1 percent errors for one minute” wakes people for every hiccup. The **burn rate** asks better: how fast are we using up the budget? With 99.9 percent, an error rate of 0.1 percent has the burn rate 1, and 1.44 percent has 14.4. At 14.4, a fiftieth of the month’s budget is gone after one hour.'],
      task: { k: 'code', q: 'Write `of(window, slo)`: the share of failed requests, divided by the allowed share; 0 if there were no requests. And `wakeSomebody(…)`: true if the burn rate is at least 14.4 over the last hour **and** the last 5 minutes, or at least 6 over the last six hours **and** the last 30 minutes.',
        code: { pkg: 'tempo.ops', starter: files['BurnRate.java'].replace(/  static double of\([\s\S]*?\n\n/, `  static double of(Window w, double slo) { return (double) w.failed() / w.all(); }      // TODO

`).replace(/    return of\(hour, slo\) >= [^\n]*\n/, `    return of(fiveMinutes, slo) > 0.01;      // TODO
`), tests: J`BiFunction<Long, Long, BurnRate.Window> w = BurnRate.Window::new;
double slo = 0.999;
check(Math.abs(BurnRate.of(w.apply(1L, 1000L), slo) - 1) < 1e-6, "0.1 percent errors: exactly the budget");
check(Math.abs(BurnRate.of(w.apply(20L, 1000L), slo) - 20) < 1e-6, "2 percent: twenty times too fast");
check(Math.abs(BurnRate.of(w.apply(20L, 1000L), 0.99) - 2) < 1e-6, "with a milder goal only twice");
checkEq(0.0, BurnRate.of(w.apply(0L, 0L), slo), "no requests at night: no alarm, no NaN");
checkEq(0.0, BurnRate.of(w.apply(0L, 500L), slo), "no errors");
var fine = w.apply(0L, 1000L);
var bad = w.apply(20L, 1000L);
var slow = w.apply(8L, 1000L);
check(!BurnRate.wakeSomebody(fine, fine, fine, fine, slo), "all is well");
check(BurnRate.wakeSomebody(bad, bad, fine, fine, slo), "bad for an hour, and still bad");
check(!BurnRate.wakeSomebody(fine, bad, fine, fine, slo), "five bad minutes: a hiccup");
check(!BurnRate.wakeSomebody(bad, fine, fine, fine, slo), "it was bad, but it is over: let people sleep");
check(!BurnRate.wakeSomebody(slow, slow, fine, fine, slo), "8 is too slow for the fast alarm");
check(BurnRate.wakeSomebody(slow, slow, slow, slow, slo), "but after six hours it counts");
check(!BurnRate.wakeSomebody(fine, fine, slow, fine, slo), "also here: only while it is still going on");
var none = w.apply(0L, 0L);
check(!BurnRate.wakeSomebody(none, none, none, none, slo), "Sunday, 3 a.m., nobody there");`, solution: files['BurnRate.java'] },
        learn: [['b', 'slos-alerting'], ['b', 'metrics-micrometer'], ['b', 'operators-precedence']],
        hint: 'The allowed share is `1 - slo`. Test for zero requests before you divide.',
        answer: 'The **long** window makes sure that it is serious, the **short** one that it is still going on. The numbers 14.4 and 6 come from the *Site Reliability Workbook*: they correspond to 2 percent of the monthly budget in one hour and 5 percent in six. In reality you write this as a Prometheus rule. The logic is the same, and now you know what the rule says. One weak spot: if nobody can reach us at all, there are no requests and no errors either. So there is also a small program outside that logs in and saves a test week every minute.',
        sol: { show: ['call', 'mon', 'podB', 'pg', 'line', 'note'], f: [['mon', 'podB', 'good', ''], ['mon', 'call', 'bad', 'wakes'], ['podB', 'pg', 'good', '']], o: { podB: { l: 'pods', sub: '3 instances' }, line: { l: 'BURN RATE', c: ['1 h ≥ 14.4 and 5 min ≥ 14.4', '6 h ≥ 6 and 30 min ≥ 6'] }, note: { t: 'Is it serious, and is it still going on?' } }, m: ['9 + shared', '5', '0', 'run it'] } } },
    { ph: '9 · Run it', n: 'All green, all wrong', h: 'Your turn: figures for the business',
      p: ['CPU, memory, error rate, response time: all fine. Nevertheless there was a Monday when the reminders did not go out, because the relay of the outbox had stopped. Nobody noticed until noon.'],
      task: { k: 'multi', q: 'Which figures would have shown it, or find similar mistakes? (select all that apply)',
        opts: ['The age of the oldest message in the outbox that has not been sent', 'Sheets handed in by Monday 11:00, compared with the last four Mondays', 'A nightly comparison: sum of the ledger against sum of the approved sheets', 'The number of threads in the JVM', 'The size of the container image'],
        ans: [0, 1, 2], learn: [['b', 'metrics-micrometer'], ['b', 'slos-alerting'], ['h', 'sys', 'observability']],
        hint: 'Which figure changes when something that **should** happen does not happen?',
        answer: 'Error rates only see what is attempted. The absence of an event makes no error, so you measure **age** and **expected amounts**. The nightly comparison is the most valuable: it checks the promise itself and would also find mistakes that nobody has thought of. If it ever reports a difference, that is not a figure for a dashboard but a reason to stop the next month end.' } },
    { ph: '9 · Run it', n: 'A runbook', tag: 'CONCEPT', h: 'Written on a quiet day for a bad night',
      p: ['At 3 in the morning, nobody is clever. A runbook leads somebody who did not build the system from the alarm to a working state: how do I recognise it, what do I look at first, what may I do, whom do I call? Each step is a command to copy, with the result that is expected.',
          'It has three qualities: the alarm contains the link to it, it lives in the same repository as the code, and somebody else has tried it. A runbook that only its author has ever read is a diary.'],
      code: { title: 'MARKDOWN', name: 'runbooks/outbox-stuck.md', src: `# Outbox is stuck
**Alarm:** oldest unsent message older than 5 minutes   **Effect:** no reminders, project tool shows old hours
**Not affected:** saving, submitting, approving. Nothing is lost. You may take your time.

## 1. Is it really stuck?
    select count(*), min(id) from outbox where sent_at is null;
Run it twice, 30 s apart. If min(id) moves, it is only slow: wait and watch.

## 2. Is Kafka there?
    kubectl exec deploy/tempo -- curl -s localhost:8081/actuator/health/kafka
DOWN → follow kafka-down.md. When Kafka is back, the outbox empties by itself.

## 3. Is somebody holding the rows?
    select pid, state, now() - xact_start as age, left(query, 80)
    from pg_stat_activity where xact_start < now() - interval '1 minute';
A transaction "idle in transaction" for minutes: note it down, then  select pg_terminate_backend(<pid>);

## 4. One message that cannot be sent?
The log says "publish failed, id=…" again and again with the same id. Do NOT delete the row.
    update outbox set sent_at = 'infinity' where id = <id>;     -- parks it
Create a ticket with the id.

## 5. Still stuck after 30 minutes
Call the second person on the list. They would rather be woken than read about it.` },
      c: ['key', 'The first lines are the most important: what is affected, and what is not. They decide whether somebody works in panic or calmly.'], learn: [['b', 'production-readiness'], ['b', 'slos-alerting'], ['b', 'postgres-mysql-for-java']],
      show: ['call', 'mon', 'podB', 'pg', 'bak', 'line', 'note'], f: [['mon', 'call', 'bad', 'alarm'], ['podB', 'pg', 'good', '']], o: { line: { l: 'RUNBOOKS', c: ['outbox-stuck', 'kafka-down', 'database-restore', 'rollback', 'key-rotation', 'month-end'] }, note: { t: 'Alarm → link → runbook → working again' } }, m: ['9 + shared', '5', '1', 'run it'] },
    { ph: '9 · Run it', n: 'Monday, 11:40', h: 'Your turn: twenty minutes to the deadline',
      p: ['Version 42 was rolled out at 11:15. At 11:40 the alarm goes off: 6 percent of the submissions fail. The phone rings, three managers are in the chat, and a colleague already has an idea for a fix, “just two lines”.'],
      task: { k: 'order', q: 'What do you do, in which order?',
        items: ['Say “I am taking over”, and open a channel for this incident', 'Roll back to version 41, because the trouble began with the release', 'Check with the figures that the error rate really goes down', 'Tell people: what was affected, what they should do, and when the next news comes', 'Look for the cause, in peace, in the logs and in the difference between the versions', 'Within a few days: write the postmortem and create the tickets'],
        learn: [['b', 'deployment-strategies'], ['b', 'production-readiness'], ['h', 'rest', 'deployments']],
        hint: 'First stop the bleeding, then make the diagnosis.',
        answer: 'The two-line fix is the classic trap: written under pressure, not tested, and if it is wrong, you have two problems. Going back is boring and quick, **if** the previous version can still work with the database. That is why “expand and contract” is worth the effort. One person leads and does nothing else; others investigate. And we extend the deadline by an hour. Technical problems often have a non-technical solution that costs nothing.',
        sol: { m: ['9 + shared', '5', '2', 'run it'] } } },
    { ph: '9 · Run it', n: 'The day the disk died', h: 'Your turn: how long until we are back?',
      p: ['The database is gone. The backup from 03:00 has 40 GB and is restored at 100 MB per second. After that, PostgreSQL replays the changes since then from the archived log (WAL): it is 09:00, so six hours, and replaying is ten times as fast as real time.'],
      task: { k: 'num', q: 'How many minutes does the restore take in total? (1 GB = 1,000 MB)', calc: '40000/100/60 + 6*60/10', tol: 0.04, unit: 'minutes',
        learn: [['b', 'postgres-mysql-for-java'], ['h', 'sys', 'redundancy-failover'], ['b', 'aws-data']],
        ok: '6.7 minutes for the copy, 36 minutes for the log.',
        hint: 'Two parts: copying 40,000 MB, and replaying 360 minutes at ten times the speed.',
        answer: '**About 43 minutes**, and that is the pure machine time. The log takes most of it, so a more frequent base backup helps more than a faster disk. Two words belong here: the **RTO** is how long it may take, the **RPO** is how much may be lost, with a continuously archived log a few seconds. A standby takes over within a minute, but it does not replace the backup: it copies an accidental `delete` just as faithfully.',
        sol: { fa: [['bak', 'pg', 'acc2', '']], o: { note: { t: '7 min copy + 36 min log = 43 min' } } } } },
    { ph: '9 · Run it', n: 'Schrödinger’s backup', h: 'Your turn: “We have backups”',
      p: ['For two years the backup job has been reporting “success” every night. Nobody has ever restored one.'],
      task: { k: 'mcq', q: 'What do we do?',
        opts: ['Every week, restore the latest backup automatically into an empty database, run the ledger check on it, and measure the time', 'Look at the log of the job every morning', 'Check the size of the file', 'Make two backups per night'],
        ans: 0, why: { 1: 'It says that the program ended, not that the file can be read.', 2: 'A good indication, but an encrypted file whose key has been lost also has the right size.', 3: 'Two files that nobody can read are no better than one.' },
        learn: [['b', 'production-readiness'], ['b', 'aws-ops-security'], ['h', 'kafka', 'disaster-recovery']],
        hint: 'What do you want to be able to say in the emergency?',
        answer: 'Nobody needs a backup. People need a **restore**, and only a restore proves that there is one. Our checks are at hand: the ledger must equal the approved sheets, and the audit chain must fit the auditor’s note. If both are right after the restore, the data are right. Keep one copy in another account that the application’s administrators cannot delete, because an attacker looks for the backups first.',
        sol: { m: ['9 + shared', '5', '3', 'run it'] } } },
    { ph: '9 · Run it', n: 'What we learned', h: 'Your turn: write the postmortem',
      p: ['The cause of Monday: version 42 had a new rule in the code for submitting, and it called `projects.assignmentsOf` once per entry instead of once per week. In the test database, nobody had more than three entries. On Monday at 11, the connection pool was empty. It took 25 minutes, 190 submissions failed.'],
      task: { k: 'text', q: 'Write the most important parts of the postmortem: the causes (more than one), what went well, and three measures that would really have helped.',
        learn: [['b', 'connection-pooling'], ['b', 'n-plus-one'], ['b', 'performance-tests']],
        hint: 'Ask “why?” several times. “Tom was not careful” is never a cause, it is the end of thinking.',
        answer: '**Effect.** 11:15 to 11:44, 190 failed submissions, no data lost; the deadline was extended by one hour.\n**Causes.** A query per entry (N+1). It was invisible in the tests, because the test data were too small and nobody counts the queries. The release went out 45 minutes before the busiest hour of the week. The rollout to all instances took only two minutes, too short for the first instance to show the problem.\n**What went well.** The alarm came before the first phone call. The rollback took four minutes, since the schema fitted both versions.\n**Measures.** A test that counts the statements when a week with 40 entries is submitted. A load test with realistic weeks in the pipeline. No releases on Monday before 13:00, enforced by the pipeline and not by a note.\nThe names of people do not appear. Whoever is afraid of being blamed tells you less next time, and then you learn nothing.' } },

    // ───────────── 10 · Wrap-up
    { ph: '10 · Wrap-up', n: 'What is missing', h: 'Your turn: an honest list',
      p: ['A second company wants to use the platform, and the data protection officer has read our schema.'],
      task: { k: 'multi', q: 'Which gaps are real? (select all that apply)',
        opts: ['Two companies in one database: every table needs a tenant, and the database should enforce it (row-level security)', 'After the legal period, personal data must be deleted, but the ledger and the audit chain are “never changed”', 'Holidays, sick leave and part-time contracts are missing', 'The nine modules must become nine services before the second customer', 'The ledger should be rewritten with floating-point numbers for speed'],
        ans: [0, 1, 2], learn: [['b', 'multiple-datasources'], ['b', 'secure-coding'], ['b', 'enterprise-architecture']],
        hint: 'Look for the promise that contradicts another requirement.',
        answer: 'The second is the hardest: “never delete” and “delete after some years” contradict each other. The usual way out: the ledger and the log contain only **ids**. The names are in one place and are deleted there, and what remains is a number that nobody can assign to a person any more. Check our audit log against this: it stores email addresses as the actor. That would have to change **before** the first entry is written, because afterwards the chain is fixed. Did you notice it while reading the code?' } },
    { ph: '10 · Wrap-up', n: 'The interview', h: 'Your turn: “Design a timesheet system”',
      p: ['45 minutes, a whiteboard, a friendly person who asks “and what happens if …?”. You have everything you need.'],
      task: { k: 'text', q: 'Sketch your answer in eight to ten sentences: questions, size, data, the hardest problem, failures, operation.',
        learn: [['h', 'sys', 'interview-framework'], ['b', 'interview-microservices-system'], ['b', 'hld-roadmap-designs']],
        hint: 'Begin with questions. Then the calculation that removes half of the boxes. Spend most of the time on the one problem that is really difficult.',
        answer: 'I first ask who uses the hours, whether corrections are possible after the month has been closed, in which time zones people work, and whether an auditor is involved. Three thousand people and a peak on Monday give about 8 requests per second, so one application with clear modules, three instances and one PostgreSQL are enough. The data model separates what people **claim** (sheets, with versions) from what is **agreed** (a ledger that is only added to); working days are dates in the employee’s zone, and rates have a validity date. The hardest problem is closing a month while people keep approving: bookings and the closing meet at the row of the month, and later corrections are booked into the next open month. An approval is one transaction with status, ledger, outbox and audit entry; rights come from the reporting line and never include oneself. For failures: requests carry a version, messages go out at least once, the payroll file is the same at every attempt. I operate it with an SLO of 99.9 percent, alarms on the burn rate and on the age of the outbox, migrations in small steps, and a restore that is tested every week. If it had to grow a hundredfold, I would first split the audit chain and read reports from a replica. A chart with twelve services I would not draw, and I would gladly explain why.' } },
    { ph: '10 · Wrap-up', n: 'Show it', h: 'Your turn: what goes into the portfolio?',
      p: ['You have seven projects now. A recruiter looks at your repository for perhaps two minutes, an engineer for twenty.'],
      task: { k: 'multi', q: 'What helps these two readers? (select all that apply)',
        opts: ['A README that says on the first screen what it is, why, and how to start it with one command', 'The ADRs and one runbook, because hardly anybody shows them', 'Tests with several threads whose names state the promises', 'All seven projects half finished, to show variety', 'The statement “uses 24 technologies”'],
        ans: [0, 1, 2], learn: [['b', 'career-portfolio'], ['b', 'git-hygiene'], ['b', 'interview-spring']],
        hint: 'What do you look at first in the repository of somebody else?',
        answer: 'One finished project that you can defend beats seven begun ones. Pick the one you like best, change something important in it by yourself (holidays? a second company?), and write down why you did it like that. In the interview, tell them about a **decision** and its price, not about a list of technologies. And say openly what came from a course and what is yours; the questions that follow would show it anyway.' } },
    { ph: '10 · Wrap-up', n: 'The end, and a start', tag: 'RECAP', h: 'Seven projects, one set of ideas',
      p: ['From a program that reads a staff list to a platform that closes months, rolls back releases and survives a dead disk. The frameworks will change in the next ten years, some of them soon. The ideas in this table will not.',
          'What now? Run it for real: put P2 or P7 on a small server, with a pipeline, an alarm and a backup that you have restored once. A month with a system that is running teaches more than three more courses. Good luck, and have fun.'],
      table: [['Idea', 'First seen', 'Here'], ['An object that exists is valid', 'P1', '`Week`, `Entry`'], ['The expected state belongs in the `where`', 'P2, P4', 'save, submit, approve'], ['Who you are is not what you may do', 'P3', 'reporting line, deputies'], ['First write down, then act', 'P4', 'outbox, reminders'], ['At least once, and the second time without effect', 'P5', 'payroll file, relay'], ['A model proposes, rules decide', 'P6', 'the assistant'], ['Never erase, add', 'P7', 'ledger, audit chain'], ['A backup is a restore that has been tried', 'P7', 'runbooks']],
      c: ['key', 'Good engineers do not know more technologies. They know what must stay true, and they arrange everything else around it.'], learn: [['b', 'career-portfolio'], ['b', 'interview-core-java'], ['b', 'production-readiness']],
      show: ['emp', 'mgr', 'fin', 'sheets', 'appr', 'money', 'proj', 'led', 'aud', 'ai', 'box', 'pg', 'line', 'note'], f: [['emp', 'sheets', 'good', ''], ['mgr', 'appr', 'good', ''], ['fin', 'money', 'good', ''], ['sheets', 'proj', 'good', ''], ['appr', 'led', 'good', ''], ['money', 'led', 'good', ''], ['ai', 'proj', 'good', ''], ['led', 'pg', 'good', '']], o: { line: { l: 'YOU HAVE BUILT', c: ['P1 console', 'P2 API', 'P3 auth', 'P4 shop', 'P5 services', 'P6 assistant', 'P7 platform'] }, note: { t: 'What must stay true? Start there.' } }, m: ['9 + shared', '5', '3', 'done'] },
  ],
};
