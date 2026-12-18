import { lesson } from '../mk.js';
export default {
'java-time': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Explain why `java.util.Date`, `Calendar` and `SimpleDateFormat` were replaced: mutable, zero-based months, misleading names, not thread-safe', 'Tell machine time (`Instant`, a point on the UTC timeline) from human time (`LocalDate`, `LocalTime`, `LocalDateTime`, no zone)', 'Attach a place to a local time with `ZonedDateTime` (zone rules) or `OffsetDateTime` (fixed offset) and convert between zones', 'Use the immutable, fluent API: `plus`/`minus`/`with` return new objects, month arithmetic clamps to the last valid day', 'Pick the right type for a database column, a birthday, a meeting and a log line', 'Convert to and from the legacy types at the boundary (`toInstant`, `Date.from`, JDBC 4.2 `getObject`)'],
  met: ['Types', 'Precision', 'Mutable'],
  boxes: [['local', 'Local types', 'clock', 'LocalDate · LocalTime · LocalDateTime'], ['instant', 'Instant', 'bolt', 'a point on the UTC timeline'], ['zoned', 'Zoned / Offset', 'globe', 'ZonedDateTime · OffsetDateTime'], ['legacy', 'Legacy', 'x', 'Date · Calendar · SimpleDateFormat']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE MOMENT, FOUR VIEWS', c: ['Instant         2027-01-15T08:00:00Z', 'ZonedDateTime   2027-01-15T13:30+05:30[Asia/Kolkata]', 'OffsetDateTime  2027-01-15T03:00-05:00', 'LocalDateTime   2027-01-15T13:30   (zone forgotten)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“What time is it?” is four different questions',
      p: ['A server log wants the exact moment an event happened, comparable across machines. A birthday is a calendar date with no time and no place: it is 14 March everywhere. A meeting is 09:30 in Berlin, and its moment on the timeline moves if Germany changes its clocks. A shop’s opening hours are 09:00 local time in every branch. These are four different kinds of value, and a single `java.util.Date` was asked to model all of them.',
        'Java 8 added **`java.time`** (JSR 310, led by Stephen Colebourne, the author of Joda-Time). It gives each question its own immutable type: `Instant` for the moment, `LocalDate` for the birthday, `ZonedDateTime` for the meeting, `LocalTime` for the opening hours. This lesson maps each type to its question; the next lesson handles durations, zones and DST, and the one after covers formatting and parsing.'],
      c: ['key', 'Choose the type by the question you are answering: a moment, a calendar value, or a calendar value in a place.'], on: ['local', 'instant', 'zoned'], dim: ['legacy'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Instant (log)  ·  LocalDate (birthday)  ·  ZonedDateTime (meeting)  ·  LocalTime (opening hours)', m: ['4+', 'ns', 'no'] },
    { tag: 'PROBLEM', n: 'Legacy pain', h: '`Date` and `Calendar` got almost everything wrong',
      p: ['`java.util.Date` (Java 1.0) is really an instant: a `long` of milliseconds since 1970-01-01T00:00Z. Yet its `toString()` prints it in the JVM’s default zone, its deprecated constructor takes the year minus 1900 and a **zero-based month**, and it is **mutable**: `setTime` changes an object you may have handed to a map key or a getter. `java.sql.Date` extends it and pretends to be a date with no time, which breaks `equals` symmetry.',
        '`Calendar` (Java 1.1) kept the zero-based months (`Calendar.JANUARY == 0`), added lenient roll-over (month 13 silently becomes January of next year), and is mutable too. `SimpleDateFormat` stores the calendar it parses into as a field, so sharing one instance across threads corrupts results without any exception. Every one of these is a classic interview question and a classic production bug.'],
      c: ['warn', 'A `SimpleDateFormat` in a `static final` field shared by request threads silently produces wrong dates under load.'], bad: ['legacy'], o: { mem: { c: ['new Date(126, 0, 31)   → year 1900+126, month 0 = January', 'cal.add(MONTH, 1) → mutates cal in place', 'SimpleDateFormat shared → wrong output, no error'], hl: [0, 1, 2] } }, note: 'Calendar.JANUARY == 0   ·   date.setTime(0) mutates   ·   SimpleDateFormat is not thread-safe', m: ['3', 'ms', 'yes'] },
    { tag: 'THEORY', n: 'Two timelines', h: 'Machine time is a number; human time is a set of fields',
      p: ['**Machine time** is a count from a fixed origin: `Instant` stores seconds since the epoch (1970-01-01T00:00:00Z) as a `long` plus a nanosecond adjustment as an `int`. Two instants compare by number, and the same instant is the same everywhere on Earth. It knows nothing of years, months or weekdays until you give it a zone.',
        '**Human time** is fields on a calendar: year, month, day, hour, minute. `LocalDate`, `LocalTime` and `LocalDateTime` hold those fields with **no zone and no offset**, so they do not identify a moment: “2026-03-29T02:30” happens at 24 different moments around the world, and in Berlin it does not happen at all (the clocks jump from 02:00 to 03:00 that night). Converting between the two worlds always needs a `ZoneId`.'],
      c: ['key', 'Instant ↔ LocalDateTime always needs a zone; any API that converts without asking for one is using the JVM default.'], on: ['instant', 'local'], f: [['instant', 'local', 'good', '+ ZoneId']], o: { mem: { c: ['Instant: seconds 1800000000, nanos 0', 'LocalDateTime: 2027-01-15 13:30 (which zone?)'], hl: [0, 1] } }, note: 'instant.atZone(zone).toLocalDateTime()   ·   localDateTime.atZone(zone).toInstant()', m: ['2', 'ns', 'no'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'CONCEPT', n: 'LocalDate', h: '`LocalDate`: a calendar date with no time and no zone',
      p: ['Create one with `LocalDate.of(2026, 1, 31)` or `LocalDate.of(2026, Month.JANUARY, 31)`: months are **1-based** and there is a `Month` enum. `LocalDate.parse("2026-01-31")` reads ISO-8601. `getYear()`, `getMonthValue()`, `getMonth()`, `getDayOfMonth()`, `getDayOfWeek()` (a `DayOfWeek` enum) and `getDayOfYear()` read the fields; `isLeapYear()` and `lengthOfMonth()` answer calendar questions.',
        'Invalid values fail fast: `LocalDate.of(2026, 2, 30)` throws `DateTimeException` instead of rolling over to 2 March like a lenient `Calendar`. `LocalDate.now()` reads the system clock **in the default zone**, because “today” depends on where you are; prefer `LocalDate.now(clock)` or `LocalDate.now(zone)` (next lesson). Use `LocalDate` for birthdays, due dates, holidays and anything a person writes without a time.'],
      c: ['tip', 'Months are 1-based in `java.time`; write `Month.JANUARY` when the number could be misread.'], on: ['local'], o: { mem: { c: ['LocalDate.of(2026, 1, 31)', 'getDayOfWeek() → SATURDAY', 'getDayOfYear() → 31', 'LocalDate.of(2026, 2, 30) → DateTimeException'], hl: [0, 3] } }, note: 'LocalDate d = LocalDate.of(2026, Month.JANUARY, 31);   // 2026-01-31 SATURDAY', m: ['1', 'day', 'no'] },
    { tag: 'CONCEPT', n: 'Time and both', h: '`LocalTime` and `LocalDateTime` add the clock face',
      p: ['`LocalTime.of(9, 30)` is a time of day with nanosecond precision, from `00:00` to `23:59:59.999999999`; `LocalTime.MIDNIGHT`, `NOON`, `MIN` and `MAX` are constants. Arithmetic wraps: `LocalTime.of(23, 0).plusHours(2)` is `01:00`, with no date to carry into. That is exactly right for opening hours or an alarm, and exactly wrong for anything that spans midnight on a specific day.',
        '`LocalDateTime` is a `LocalDate` plus a `LocalTime`: `date.atTime(9, 30)`, `time.atDate(date)` or `LocalDateTime.of(2026, 1, 31, 9, 30)`. Split it back with `toLocalDate()` and `toLocalTime()`. Its `toString()` drops zero seconds (`2026-01-31T09:30`), which surprises people comparing strings. Remember it still has **no zone**: it is a wall-clock reading, not a moment.'],
      c: ['warn', '`LocalDateTime` is not a timestamp. Storing event times in it loses the zone and makes DST nights ambiguous.'], on: ['local'], o: { mem: { c: ['LocalTime.of(23, 0).plusHours(2) → 01:00', 'date.atTime(9, 30) → 2026-01-31T09:30', 'toString drops :00 seconds'], hl: [0, 1] } }, note: 'LocalDateTime meet = d.atTime(9, 30);   // 2026-01-31T09:30', m: ['2', 'ns', 'no'] },
    { tag: 'CONCEPT', n: 'Immutable API', h: 'Every `plus`, `minus` and `with` returns a new object',
      p: ['All `java.time` value types are **immutable** and thread-safe, so they make good map keys, constants and fields. The price is that a call like `d.plusDays(1);` on its own line does nothing: the new date is created and thrown away. IDEs flag it, and so do interviewers. Write `d = d.plusDays(1);` or chain the calls.',
        'Month and year arithmetic **clamps** instead of overflowing: `LocalDate.of(2026, 1, 31).plusMonths(1)` is `2026-02-28`, and `plusYears(1)` on 29 February gives 28 February. So `d.plusMonths(1).minusMonths(1)` need not return `d`. `with` replaces one field: `d.withDayOfMonth(1)`, `d.withYear(2030)`, or `d.with(ChronoField.DAY_OF_WEEK, 1)`. Operations are named in plain words, so the code reads like the requirement.'],
      c: ['key', 'Ignoring the return value of `plusDays` is the number-one `java.time` bug: the original never changes.'], bad: ['local'], o: { mem: { c: ['d.plusDays(1);            // result discarded', 'd = d.plusDays(1);        // correct', '2026-01-31.plusMonths(1)  → 2026-02-28 (clamped)'], hl: [0, 2] } }, note: 'd.plusMonths(1) → 2026-02-28   ·   d.plusMonths(1).minusMonths(1) → 2026-01-28 ≠ d', m: ['1', 'day', 'no'] },
    { tag: 'THEORY', n: 'Instant', h: '`Instant` is a point on the UTC timeline',
      p: ['`Instant.ofEpochSecond(1_800_000_000L)` prints as `2027-01-15T08:00:00Z`: the `Z` means UTC (“Zulu”). Internally it is a `long` of seconds and an `int` of nanoseconds, so it covers about a billion years either way. `ofEpochMilli`/`toEpochMilli` bridge to the millisecond `long` used by `System.currentTimeMillis()`, Kafka records and many JSON APIs.',
        '`Instant.now()` reads `Clock.systemUTC()`. Since Java 9 that clock reports **microsecond** precision on most platforms (Java 8 gave milliseconds), so tests that compare `now()` strings by length or format can break on upgrade. `Instant` has no year or month fields: `instant.plus(1, ChronoUnit.DAYS)` works, but `plus(1, ChronoUnit.MONTHS)` throws `UnsupportedTemporalTypeException`, because a month’s length depends on a calendar and a zone.'],
      c: ['tip', 'Use `Instant` for log lines, event timestamps, cache expiry and anything compared across machines.'], on: ['instant'], o: { mem: { c: ['seconds: 1800000000 (long)', 'nanos: 0 (int)', 'toString → 2027-01-15T08:00:00Z', 'plus(1, MONTHS) → UnsupportedTemporalTypeException'], hl: [0, 1, 3] } }, note: 'Instant.ofEpochSecond(1_800_000_000L) → 2027-01-15T08:00:00Z', m: ['1', 'ns', 'no'], v: 'Java 8 (µs clock: Java 9)' },
    { tag: 'CONCEPT', n: 'ZonedDateTime', h: '`ZonedDateTime` = local date-time + zone rules + the offset in force',
      p: ['A `ZoneId` such as `Asia/Kolkata` or `Europe/Berlin` names a region whose **rules** (from the IANA tz database shipped in the JDK) say which UTC offset applies on each date. `instant.atZone(zone)` or `localDateTime.atZone(zone)` gives a `ZonedDateTime`, which stores all three parts: `2027-01-15T13:30+05:30[Asia/Kolkata]`. It is a real moment and also knows its wall-clock fields.',
        'Two conversions look alike and are not. `withZoneSameInstant(ny)` keeps the moment and changes the wall clock (13:30 in Kolkata is 03:00 in New York). `withZoneSameLocal(ny)` keeps the wall clock and changes the moment (13:30 in New York, ten and a half hours later). Use the first to show one event to two people; use the second only to reinterpret a time that was recorded in the wrong zone.'],
      c: ['key', '`withZoneSameInstant` answers “what time is it there?”; `withZoneSameLocal` moves the event.'], on: ['zoned', 'instant'], f: [['instant', 'zoned', 'good', 'atZone']], o: { mem: { c: ['Kolkata  2027-01-15T13:30+05:30', 'sameInstant(NY) → 2027-01-15T03:00-05:00', 'sameLocal(NY)   → 2027-01-15T13:30-05:00 (other moment)'], hl: [1, 2] } }, note: 'kolkata.withZoneSameInstant(ZoneId.of("America/New_York"))   // 03:00-05:00', m: ['3', 'ns', 'no'] },
    { tag: 'CONCEPT', n: 'OffsetDateTime', h: '`OffsetDateTime`: a fixed offset, no rules',
      p: ['`OffsetDateTime` stores a local date-time and a `ZoneOffset` such as `+05:30` or `-05:00`, but no region and therefore no DST rules. It is exactly what an ISO-8601 timestamp on the wire says (`2027-01-15T03:00-05:00`), what a database `TIMESTAMP WITH TIME ZONE` column maps to in JDBC 4.2, and what JSON APIs and XML schemas send.',
        'Adding six months to an `OffsetDateTime` keeps `-05:00` even if New York is on `-04:00` by then, because it has no rules to consult. That is the right behaviour for a recorded moment and the wrong one for scheduling a future meeting. A common design: store an `Instant` (or `OffsetDateTime` in UTC), keep the user’s `ZoneId` separately, and build a `ZonedDateTime` only for display or calendar arithmetic.'],
      c: ['tip', 'Wire and database: `OffsetDateTime` or `Instant`. Future scheduling in a region: `ZonedDateTime` plus the zone id.'], on: ['zoned'], o: { mem: { c: ['ZonedDateTime → offset from rules, can change', 'OffsetDateTime → offset fixed forever', 'JDBC 4.2: rs.getObject(col, OffsetDateTime.class)'], hl: [1, 2] } }, note: 'ny.toOffsetDateTime() → 2027-01-15T03:00-05:00', m: ['2', 'ns', 'no'], hub: [['sql', 'string-date-functions']] },
    { tag: 'CONCEPT', n: 'Adjusters', h: 'Adjusters, units and the partial types',
      p: ['`TemporalAdjusters` holds the calendar questions people actually ask: `d.with(TemporalAdjusters.lastDayOfMonth())`, `firstDayOfNextMonth()`, `next(DayOfWeek.MONDAY)`, `nextOrSame(...)`, `firstInMonth(DayOfWeek.FRIDAY)`. You can write your own because `TemporalAdjuster` is a functional interface: `d.with(t -> t.plus(2, ChronoUnit.WEEKS))`.',
        '`ChronoUnit.DAYS.between(a, b)` counts whole units (end exclusive), as does `a.until(b, ChronoUnit.MONTHS)`. Partial types cover values that are not full dates: `YearMonth` (card expiry, monthly reports, with `atEndOfMonth()`), `MonthDay` (a recurring birthday), `Year` (with `isLeap()`), and the `DayOfWeek` and `Month` enums with `plus` that wraps around the week or year.'],
      c: ['tip', 'Reach for `YearMonth` for “March 2026” and `MonthDay` for “every 14 March” instead of a fake day-of-month.'], on: ['local'], o: { mem: { c: ['with(next(MONDAY)) → 2026-02-02', 'DAYS.between(2026-01-31, 2026-12-25) → 328', 'YearMonth.of(2026, 2).atEndOfMonth() → 2026-02-28'], hl: [0, 1] } }, note: 'd.with(TemporalAdjusters.next(DayOfWeek.MONDAY))   ·   ChronoUnit.DAYS.between(a, b)', m: ['5', 'day', 'no'] },
    { tag: 'TRADE-OFF', n: 'Which type', h: 'Choosing the type is a design decision',
      p: ['Ask what the value means. An event that happened (payment, login, log line) is an `Instant`. A calendar fact with no place (birthday, invoice date, public holiday in one country) is a `LocalDate`. A wall-clock rule repeated everywhere (shop opens at 09:00) is a `LocalTime`. A future appointment in a place is a `LocalDateTime` plus a `ZoneId`, combined into a `ZonedDateTime` when needed.',
        'The usual rule “store UTC, display local” is right for past events and wrong for future local events: if a government changes its DST rules after you stored a meeting as a UTC instant, the meeting silently shifts by an hour. For those, store the local date-time and the zone id, and compute the instant when you need it. Interviewers like this nuance.'],
      c: ['key', 'Past events: store the instant. Future local events: store local date-time + zone id and compute the instant late.'], on: ['local', 'instant', 'zoned'], o: { mem: { c: ['payment at → Instant', 'birthday → LocalDate', 'opens at → LocalTime', 'meeting → LocalDateTime + ZoneId'], hl: [3] } }, note: 'store UTC for the past, local + zone for the future', m: ['4', '—', 'no'],
      table: [['Value', 'Type', 'Why'], ['Log line, payment time', 'Instant', 'a moment, compare across hosts'], ['Birthday, due date', 'LocalDate', 'same date everywhere'], ['Opening hours', 'LocalTime', 'a wall-clock rule'], ['Future meeting', 'LocalDateTime + ZoneId', 'survives DST rule changes'], ['API / DB timestamp', 'OffsetDateTime', 'ISO-8601 with offset'], ['Card expiry', 'YearMonth', 'no day exists']] },
    { tag: 'BRIDGE', n: 'Legacy interop', h: 'Convert at the boundary, then never touch `Date` again',
      p: ['Java 8 added bridge methods to the old classes so new code can stay pure. `date.toInstant()` and `Date.from(instant)` cross between `Date` and `Instant`. `GregorianCalendar.toZonedDateTime()` and `GregorianCalendar.from(zdt)` handle calendars. `java.sql.Timestamp.valueOf(ldt)`/`toLocalDateTime()` and `java.sql.Date.valueOf(localDate)`/`toLocalDate()` cover old JDBC code, and `TimeZone.toZoneId()` converts zones.',
        'Better still, JDBC 4.2 drivers read and write `java.time` directly: `ps.setObject(1, localDate)` and `rs.getObject("born", LocalDate.class)`. JPA 2.2 and Hibernate 5+ map `LocalDate`, `LocalDateTime`, `Instant` and `OffsetDateTime` columns natively, and Jackson does it with the `jackson-datatype-jsr310` module (registered automatically by Spring Boot).'],
      c: ['tip', 'Wrap legacy `Date`s the moment they enter your code; return them only where an old API forces you.'], on: ['legacy', 'instant'], f: [['legacy', 'instant', 'good', 'toInstant / Date.from']], o: { mem: { c: ['date.toInstant() / Date.from(instant)', 'cal.toZonedDateTime()', 'rs.getObject("born", LocalDate.class)'], hl: [0, 2] } }, note: 'Date.from(instant)   ·   legacy.toInstant()   ·   rs.getObject(col, LocalDate.class)', m: ['3', 'ms→ns', 'old: yes'] },
    { tag: 'INTERVIEW', n: 'Equality', h: '`equals` compares fields; `isEqual` compares moments',
      p: ['`ZonedDateTime.equals` is true only when the local date-time, the offset **and** the zone are all equal. So 13:30 in Kolkata and 03:00 in New York on the same day are the same moment but not `equals`. For “same moment?” use `isEqual`, `isBefore` and `isAfter`, or convert both to `Instant` first. `OffsetDateTime` behaves the same way with its offset.',
        'The trap matters in collections: a `HashSet<ZonedDateTime>` can hold the same moment twice, and sorting by natural order (`compareTo`) orders by instant and then by local date-time, so it is consistent with `equals` but not with `isEqual`. For deduplication or keys, normalise to `Instant` or to UTC (`withZoneSameInstant(ZoneOffset.UTC)`) first.'],
      c: ['warn', 'Two `ZonedDateTime`s for the same moment in different zones are `isEqual` but not `equals`.'], on: ['zoned', 'instant'], o: { mem: { c: ['kolkata.isEqual(ny) → true', 'kolkata.equals(ny)  → false', 'normalise: zdt.toInstant()'], hl: [0, 1] } }, note: 'kolkata.isEqual(ny) → true   ·   kolkata.equals(ny) → false', m: ['2', 'ns', 'no'] },
    { tag: 'RECAP', n: 'Recap', h: 'The `java.time` map',
      p: ['`java.time` splits one overloaded concept into precise, immutable types. `Instant` is machine time; `LocalDate`, `LocalTime` and `LocalDateTime` are human time with no zone; `ZonedDateTime` adds zone rules and `OffsetDateTime` a fixed offset. Arithmetic returns new objects and clamps at month ends, invalid fields throw, and months are 1-based.',
        'The legacy classes remain for old APIs: convert at the boundary with `toInstant`/`Date.from` and the JDBC 4.2 `getObject` overloads. Next: measuring time between two values (`Duration` and `Period`), DST gaps and overlaps, and `Clock` for testable code.'],
      c: ['key', 'Moment → `Instant`; calendar value → `Local*`; calendar value in a place → `ZonedDateTime`.'], on: ['local', 'instant', 'zoned'], dim: ['legacy'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'immutable · 1-based months · fail fast · zone needed to cross worlds', m: ['7', 'ns', 'no'],
      table: [['Rule', 'Example'], ['Months are 1-based', 'LocalDate.of(2026, 1, 31)'], ['Immutable: keep the result', 'd = d.plusDays(1)'], ['Month arithmetic clamps', 'Jan 31 + 1 month → Feb 28'], ['Invalid fields throw', 'of(2026, 2, 30) → DateTimeException'], ['Local ↔ Instant needs a zone', 'ldt.atZone(zone).toInstant()'], ['Same moment test', 'a.isEqual(b), not equals'], ['Legacy bridge', 'Date.from(i), d.toInstant()']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.time.*;
import java.time.temporal.*;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        // human time: fields, no zone
        LocalDate d = LocalDate.of(2026, Month.JANUARY, 31);
        System.out.println(d + " " + d.getDayOfWeek() + " day " + d.getDayOfYear());
        d.plusDays(1);                                    // result discarded: d never changes
        System.out.println(d + " " + d.plusMonths(1) + " " + d.plusMonths(1).minusMonths(1));
        System.out.println(d.with(TemporalAdjusters.next(DayOfWeek.MONDAY)));
        LocalDateTime meet = d.atTime(9, 30);
        System.out.println(meet + " " + LocalTime.of(23, 0).plusHours(2));

        // machine time: a point on the UTC timeline
        Instant i = Instant.ofEpochSecond(1_800_000_000L);
        System.out.println(i + " " + i.toEpochMilli());

        // the same moment in two zones
        ZonedDateTime kolkata = i.atZone(ZoneId.of("Asia/Kolkata"));
        ZonedDateTime ny = kolkata.withZoneSameInstant(ZoneId.of("America/New_York"));
        System.out.println(kolkata);
        System.out.println(ny);
        System.out.println(kolkata.withZoneSameLocal(ZoneId.of("America/New_York")));
        System.out.println(kolkata.isEqual(ny) + " " + kolkata.equals(ny));
        System.out.println(ny.toOffsetDateTime());
        System.out.println(ChronoUnit.DAYS.between(d, LocalDate.of(2026, 12, 25)));
        System.out.println(YearMonth.of(2026, 2).atEndOfMonth());

        // legacy: zero-based months, mutable objects
        Calendar cal = new GregorianCalendar(2026, 0, 31);
        cal.add(Calendar.MONTH, 1);
        System.out.println(cal.get(Calendar.MONTH) + " " + cal.get(Calendar.DAY_OF_MONTH));
        Date legacy = Date.from(i);
        legacy.setTime(0);
        System.out.println(legacy.toInstant() + " " + i);
        try {
            LocalDate.of(2026, 2, 30);
        } catch (DateTimeException e) {
            System.out.println("DateTimeException");
        }
    }
}`, out: `2026-01-31 SATURDAY day 31
2026-01-31 2026-02-28 2026-01-28
2026-02-02
2026-01-31T09:30 01:00
2027-01-15T08:00:00Z 1800000000000
2027-01-15T13:30+05:30[Asia/Kolkata]
2027-01-15T03:00-05:00[America/New_York]
2027-01-15T13:30-05:00[America/New_York]
true false
2027-01-15T03:00-05:00
328
2026-02-28
1 28
1970-01-01T00:00:00Z 2027-01-15T08:00:00Z
DateTimeException` },
  quiz: [
    ['What does `LocalDate.of(2026, 1, 31).plusMonths(1)` return?', ['2026-03-03', '2026-02-28', 'It throws DateTimeException'], 1, 'Month arithmetic clamps to the last valid day of the target month.'],
    ['Which type should hold the moment a payment was made?', ['LocalDateTime', 'LocalDate', 'Instant'], 2, 'A past event is a point on the timeline: Instant (or OffsetDateTime in UTC).'],
    ['13:30 in Kolkata and 03:00 in New York on the same day, as ZonedDateTimes: what are `isEqual` and `equals`?', ['true and true', 'true and false', 'false and false'], 1, 'Same moment, different zone and local fields: isEqual compares instants, equals compares everything.'],
  ],
  cheat: ['Instant = seconds + nanos since 1970-01-01T00:00Z; machine time; Instant.now() is µs-precise since Java 9.', 'LocalDate / LocalTime / LocalDateTime = fields, no zone, not a moment.', 'ZonedDateTime = local + ZoneId rules + current offset; OffsetDateTime = local + fixed offset (wire/DB).', 'Immutable: d = d.plusDays(1); month maths clamps (Jan 31 + 1 month = Feb 28); invalid fields throw.', 'withZoneSameInstant keeps the moment; withZoneSameLocal keeps the wall clock.', 'isEqual/isBefore compare moments; equals also compares zone/offset.', 'Legacy: Date (mutable, toString in default zone), Calendar (0-based months), SimpleDateFormat (not thread-safe). Bridge: toInstant, Date.from, getObject(col, LocalDate.class).'],
}),
'duration-period-zones': lesson({
  min: 22,
  v: 'Java 8',
  learn: ['Measure exact elapsed time with `Duration` (seconds + nanos) and calendar distance with `Period` (years, months, days)', 'Predict what “plus one day” does across a DST change: `Period.ofDays(1)` keeps the wall clock, `Duration.ofDays(1)` adds 24 hours', 'Tell a region `ZoneId` from a fixed `ZoneOffset`, and read offsets from `ZoneRules`', 'Resolve DST gaps (a local time that never happens) and overlaps (one that happens twice) on purpose', 'Make code that reads the current time testable by injecting a `Clock` (or Java 17’s `InstantSource`)', 'Measure how long something took with the monotonic `System.nanoTime`, not the wall clock'],
  met: ['Hours in a day', 'Offset', 'Clock'],
  boxes: [['dur', 'Duration', 'clock', 'exact seconds + nanos'], ['per', 'Period', 'layers', 'years · months · days'], ['zone', 'Zone rules', 'globe', 'offsets · DST gaps · overlaps'], ['clk', 'Clock', 'gear', 'injectable now()']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BERLIN, SATURDAY 28 MARCH 2026, 12:00 + “ONE DAY”', c: ['+ Period.ofDays(1)    → 2026-03-29T12:00+02:00 (23 h later)', '+ Duration.ofDays(1)  → 2026-03-29T13:00+02:00 (24 h later)', 'the clocks jumped 02:00 → 03:00 that night', 'which one is right depends on the question'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“How long?” has two different answers',
      p: ['A video lasts 2 hours 15 minutes: that is an exact amount of physical time, the same in every zone and on every date. A loan lasts 1 year 2 months: that is a distance on the calendar, and how many seconds it covers depends on which months and which years. Mixing them up gives bugs that appear only twice a year, on DST nights, or only on 31st of the month.',
        '`java.time` has a type for each. **`Duration`** is time-based: seconds and nanoseconds. **`Period`** is date-based: years, months and days. Both implement `TemporalAmount`, so both can be passed to `plus` and `minus`, and the result differs exactly when calendar days are not 24 hours long. This lesson also covers the zone rules that make that happen, and `Clock`, the seam that makes time-dependent code testable.'],
      c: ['key', '`Duration` measures physics; `Period` measures the calendar.'], on: ['dur', 'per'], o: { mem: { hl: [0, 1] } }, note: 'Duration.ofMinutes(135) → PT2H15M   ·   Period.of(1, 2, 0) → P1Y2M', m: ['24?', '+02:00', 'system'] },
    { tag: 'CONCEPT', n: 'Duration', h: '`Duration`: an exact amount of time',
      p: ['Make one with `Duration.ofMinutes(135)`, `ofSeconds`, `ofMillis`, `ofHours`, `ofDays` (always 24 hours) or `Duration.between(a, b)` for two `Instant`s, `LocalTime`s or `LocalDateTime`s (not `LocalDate`: dates have no seconds). `toString()` uses ISO-8601: `PT2H15M` (P = period, T = time part). `toMinutes()` gives the total, 135.',
        'Java 9 added the “part” getters for display: `toHoursPart()` is 2 and `toMinutesPart()` is 15, so you no longer compute `% 60` by hand. It also added `toSeconds()`, `dividedBy(Duration)` and `truncatedTo(ChronoUnit.MINUTES)`; Java 18 added `isPositive()`. A `Duration` can be negative (`between` with the arguments reversed); `abs()` fixes that.'],
      c: ['tip', 'Use `toMinutes()` for totals and the Java 9 `toMinutesPart()` family for “2 h 15 min” display.'], on: ['dur'], o: { mem: { c: ['Duration.ofMinutes(135) → PT2H15M', 'toMinutes() → 135', 'toHoursPart() → 2, toMinutesPart() → 15'], hl: [0, 2] } }, note: 'Duration d = Duration.ofMinutes(135);   // PT2H15M, 2h 15m', m: ['24', '—', '—'], v: 'Java 8 (part getters: Java 9)' },
    { tag: 'CONCEPT', n: 'Period', h: '`Period`: years, months and days kept separately',
      p: ['`Period.of(1, 2, 3)` prints `P1Y2M3D`. `Period.between(LocalDate a, LocalDate b)` counts whole years, then months, then days: from 2024-11-20 to 2026-01-31 is `P1Y2M11D`. The three fields are **independent**: `getMonths()` is 2, not the total 14 (that is `toTotalMonths()`), and `getDays()` is 11, not the 437 days between the dates (that is `ChronoUnit.DAYS.between`).',
        'A `Period` is not normalised automatically: `Period.ofMonths(14)` stays `P14M` until you call `normalized()`, which gives `P1Y2M`; days are never folded into months, because months have no fixed length. Adding a `Period` to a date applies years, then months (with end-of-month clamping), then days. That is why it is the right amount for “due in 1 month” or “trial of 14 days” on the calendar.'],
      c: ['warn', '`period.getDays()` is only the day field; total days need `ChronoUnit.DAYS.between(a, b)`.'], on: ['per'], o: { mem: { c: ['between(2024-11-20, 2026-01-31) → P1Y2M11D', 'getMonths() → 2   toTotalMonths() → 14', 'DAYS.between → 437'], hl: [1, 2] } }, note: 'Period.between(LocalDate.of(2024, 11, 20), LocalDate.of(2026, 1, 31))   // P1Y2M11D', m: ['—', '—', '—'] },
    { tag: 'PROBLEM', n: 'A day ≠ 24 h', h: 'Across a DST change, “plus one day” has two meanings',
      p: ['In Berlin the clocks jump from 02:00 to 03:00 on Sunday 29 March 2026. Take Saturday 12:00. `sat.plus(Period.ofDays(1))` (or `plusDays(1)`) works on the **local** timeline: Sunday 12:00, which is only **23 hours** later. `sat.plus(Duration.ofDays(1))` (or `plusHours(24)`) works on the **instant** timeline: exactly 24 hours later, which is Sunday **13:00**.',
        'Neither is wrong; they answer different questions. “Remind me at the same time tomorrow” wants the `Period`. “This token is valid for 24 hours” wants the `Duration`. `Duration.between(sat, sat.plusDays(1))` reports `PT23H`, which is how a naive “days × 24” billing calculation goes out by an hour twice a year.'],
      c: ['key', 'Date-based amounts follow the wall clock; time-based amounts follow the instant. Choose by the requirement.'], bad: ['dur'], on: ['per', 'zone'], o: { mem: { c: ['sat 12:00 +01:00', '+ Period.ofDays(1)   → sun 12:00 +02:00 (23 h)', '+ Duration.ofDays(1) → sun 13:00 +02:00 (24 h)'], hl: [1, 2] } }, note: 'Duration.between(sat, sat.plusDays(1)) → PT23H', m: ['23', '+01→+02', '—'] },
    { tag: 'THEORY', n: 'Zones', h: '`ZoneId` names a region; `ZoneOffset` is a fixed number',
      p: ['A `ZoneOffset` like `+05:30` or `Z` is just a shift from UTC; it never changes. A region `ZoneId` like `Europe/Berlin` points at **`ZoneRules`**: the history of offsets and DST transitions for that region from the IANA tz database. `zone.getRules().getOffset(instant)` gives the offset in force at a moment, `isDaylightSavings(instant)` says whether DST applies, and `nextTransition(instant)` finds the next clock change.',
        'Avoid three-letter abbreviations: “IST” is India, Ireland or Israel, and “CST” is China or US Central. `ZoneId.of("IST")` fails unless you pass `ZoneId.SHORT_IDS` as an alias map. `ZoneId.systemDefault()` reads the JVM default (from `-Duser.timezone` or the OS), which differs between a laptop, a CI runner and a container; server code should name its zone explicitly or work in UTC.'],
      c: ['warn', 'Never rely on the default zone in server code: containers usually run in UTC, laptops do not.'], on: ['zone'], o: { mem: { c: ['ZoneOffset.of("+05:30") → fixed', 'ZoneId.of("Europe/Berlin") → rules', 'rules.getOffset(2026-07-01) → +02:00', '"IST" → ambiguous'], hl: [1, 2] } }, note: 'berlin.getRules().getOffset(Instant.parse("2026-07-01T00:00:00Z")) → +02:00', m: ['—', '+02:00', '—'] },
    { tag: 'CONCEPT', n: 'DST gap', h: 'A gap: a local time that never happens',
      p: ['On 29 March 2026 Berlin has no 02:00 to 02:59. `LocalDateTime.of(2026, 3, 29, 2, 30).atZone(berlin)` must still return something, and `java.time` documents the choice: the local time is **shifted forward by the length of the gap**, giving `03:30+02:00`. No exception, no warning. `ZonedDateTime.ofStrict(ldt, offset, zone)` throws instead, if you want to reject such input.',
        'Gaps hit scheduled jobs and user input. A nightly job “at 02:30 local” has no slot that night; a schedule of hourly local slots has one missing; a form that lets a user book 02:30 needs to warn them. Check with `zone.getRules().getValidOffsets(ldt)`: an empty list means the time falls in a gap.'],
      c: ['tip', '`getValidOffsets(ldt)` returns 0 offsets in a gap, 1 normally and 2 in an overlap.'], bad: ['zone'], o: { mem: { c: ['2026-03-29 02:00 → 03:00 (gap of 1 h)', '02:30.atZone(berlin) → 03:30+02:00', 'getValidOffsets → []'], hl: [1, 2] } }, note: 'LocalDateTime.of(2026, 3, 29, 2, 30).atZone(berlin) → 2026-03-29T03:30+02:00[Europe/Berlin]', m: ['23', '+02:00', '—'] },
    { tag: 'CONCEPT', n: 'DST overlap', h: 'An overlap: a local time that happens twice',
      p: ['On 25 October 2026 Berlin’s clocks go back from 03:00 to 02:00, so 02:30 happens twice: first at `+02:00` (summer time), an hour later at `+01:00`. `atZone` picks the **earlier offset** by default. `withLaterOffsetAtOverlap()` switches to the second occurrence and `withEarlierOffsetAtOverlap()` back; outside an overlap both return the same value.',
        'Overlaps make local times ambiguous as identifiers. Logs written in local time show events “going backwards”, and two events at 02:15 local may be an hour apart. That is the strongest argument for logging and storing `Instant`s (or `OffsetDateTime`s, which carry the offset and so remain unambiguous), and for scheduling jobs in UTC when the business does not care about local wall-clock time.'],
      c: ['key', 'In an overlap the default is the earlier offset; pick the later one explicitly if the business rule says so.'], bad: ['zone'], o: { mem: { c: ['02:30 first time  → +02:00', '02:30 second time → +01:00', 'atZone default → earlier offset'], hl: [0, 1] } }, note: 'early.withLaterOffsetAtOverlap() → 2026-10-25T02:30+01:00[Europe/Berlin]', m: ['25', '+02→+01', '—'] },
    { tag: 'CASE', n: 'Nightly job', h: 'Case: the billing job that ran twice',
      p: ['A team schedules invoices with `@Scheduled(cron = "0 30 2 * * *", zone = "Europe/Berlin")`. In March the job does not run at all on the night of the gap (Spring’s cron support skips the missing time); in October the clock passes 02:30 twice. Customers in October received two invoices, until the job was made idempotent and moved to 04:00, a time that exists exactly once every day in every European zone.',
        'The general rules: schedule business-local jobs outside 01:00–03:59, or schedule in UTC; make jobs idempotent anyway (a retry or two instances can run them twice too); and log the instant and the offset, not just the local time, so the post-mortem can tell the two 02:30s apart.'],
      c: ['tip', 'Pick a local time that exists once every day (04:00 is safe across European and US rules), and make the job idempotent.'], bad: ['zone'], on: ['clk'], o: { mem: { c: ['March: 02:30 does not exist → skipped', 'October: 02:30 occurs twice → risk of double run', 'fix: 04:00 local or UTC, plus idempotency'], hl: [0, 1, 2] } }, note: '@Scheduled(cron = "0 30 2 * * *", zone = "Europe/Berlin")   // twice a year it misbehaves', m: ['23 / 25', '—', 'cron'] },
    { tag: 'THEORY', n: 'Clock', h: '`Clock`: “now” as a dependency',
      p: ['Every `now()` method has an overload taking a `Clock`: `Instant.now(clock)`, `LocalDate.now(clock)`, `ZonedDateTime.now(clock)`. A `Clock` is an abstract class that supplies the current instant and a zone. Factories: `Clock.systemUTC()`, `Clock.systemDefaultZone()`, `Clock.fixed(instant, zone)` (always the same instant), `Clock.offset(base, duration)` (shifted) and `Clock.tick(base, duration)` (truncated to steps).',
        'Code that calls `LocalDate.now()` directly hides a dependency on the real time and the default zone: a test that passes at 10:00 fails at 23:30 in another zone, or on 31 December. Passing a `Clock` makes the dependency explicit, like any other collaborator. Java 17 added the narrower interface **`InstantSource`** (just `instant()` and `millis()`), which `Clock` now implements, for code that needs only the instant.'],
      c: ['key', 'A class that reads the time should receive a `Clock` (or `InstantSource`), never call the static `now()`.'], on: ['clk'], o: { mem: { c: ['Clock.fixed(2026-12-31T23:30Z, UTC)', 'LocalDate.now(fixed) → 2026-12-31', 'now(fixed.withZone(Asia/Kolkata)) → 2027-01-01'], hl: [1, 2] } }, note: 'LocalDate.now(fixed) → 2026-12-31   ·   in Kolkata → 2027-01-01', m: ['—', 'Z', 'fixed'], v: 'Java 8 (InstantSource: Java 17)' },
    { tag: 'SOLUTION', n: 'Testable time', h: 'Inject the clock, fix it in tests',
      p: ['A `TrialService` holds a `private final Clock clock` set by its constructor, and asks `Instant.now(clock).isAfter(start.plus(Duration.ofDays(14)))`. Production wiring passes `Clock.systemUTC()` (in Spring, a `@Bean Clock clock()`); a unit test passes `Clock.fixed(...)` and can test the exact boundary, the last second of the trial, without sleeping or mocking static methods.',
        'To move time forward in a test, build a new fixed clock or wrap with `Clock.offset(fixed, Duration.ofDays(15))`. Libraries such as ThreeTen-Extra add a mutable test clock if you need it. The same pattern works for `Random`, UUID generation and environment lookups: make non-deterministic inputs explicit dependencies, and the code becomes deterministic in tests.'],
      c: ['tip', '`Clock.offset(fixed, Duration.ofDays(15))` is “the same test, two weeks later”.'], on: ['clk', 'dur'], f: [['clk', 'dur', 'good', 'now(clock) + 14 days']], o: { mem: { c: ['new TrialService(Clock.systemUTC())   // prod', 'new TrialService(Clock.fixed(...))   // test', 'Clock.offset(fixed, 15 days) → expired'], hl: [1, 2] } }, note: 'Instant.now(clock).isAfter(start.plus(Duration.ofDays(14)))', m: ['24', 'Z', 'injected'] },
    { tag: 'CONCEPT', n: 'Elapsed time', h: 'Measure elapsed time with `System.nanoTime`',
      p: ['The wall clock (`System.currentTimeMillis()`, `Instant.now()`) can jump: NTP corrections, a manual change, a VM resuming from a pause. Subtracting two wall-clock readings can give a negative or wildly wrong duration. **`System.nanoTime()`** is a monotonic counter with an arbitrary origin: meaningless as a date, but the difference between two readings in the same JVM is a reliable elapsed time.',
        'So: `long t0 = System.nanoTime(); work(); Duration took = Duration.ofNanos(System.nanoTime() - t0);`. Use `Instant` for “when did it happen”, `nanoTime` for “how long did it take”. For real benchmarks use JMH, which handles warm-up and dead-code elimination (covered in the JIT module). Timeouts in `java.util.concurrent` (`awaitNanos`, `Future.get(timeout)`) also use the monotonic clock internally.'],
      c: ['warn', 'Never compute durations from `currentTimeMillis` deltas in production code: the wall clock can go backwards.'], on: ['dur'], o: { mem: { c: ['Instant.now() → when (can jump)', 'System.nanoTime() → how long (monotonic)', 'Duration.ofNanos(t1 - t0)'], hl: [1, 2] } }, note: 'Duration took = Duration.ofNanos(System.nanoTime() - t0);', m: ['—', '—', 'monotonic'], hub: [['sys', 'clocks-ordering']] },
    { tag: 'TRADE-OFF', n: 'Which amount', h: 'Duration, Period or `ChronoUnit.between`?',
      p: ['Use `Duration` for machine-level spans: timeouts, cache TTLs, SLAs, rate limits, “valid for 24 hours”. Use `Period` for human calendar spans: subscriptions, notice periods, ages, “due in one month”. Use `ChronoUnit.X.between(a, b)` when you want a single total in one unit, such as 437 days or 14 months.',
        'Configuration often carries both: Spring Boot binds `30s`, `5m` or ISO `PT5M` to a `Duration` property and `P14D` or `14d` to a `Period`. Store them in a database as ISO-8601 strings (`PT2H15M`, `P1Y2M`) or as a plain number with the unit in the column name (`timeout_seconds`). Avoid modelling a period as a number of days, which loses “one month” semantics.'],
      c: ['key', 'Physics → Duration; calendar → Period; one number → ChronoUnit.between.'], on: ['dur', 'per'], o: { mem: { c: ['token TTL → Duration.ofHours(24)', 'subscription → Period.ofMonths(1)', 'days overdue → DAYS.between(due, today)'], hl: [0, 1, 2] } }, note: 'Duration (TTL, timeout) · Period (subscription, age) · ChronoUnit.between (one total)', m: ['24 / 23–25', '—', '—'],
      table: [['Need', 'Use', 'Example'], ['Timeout, TTL', 'Duration', 'Duration.ofSeconds(30)'], ['Subscription, age', 'Period', 'Period.ofMonths(1)'], ['Total in one unit', 'ChronoUnit.between', 'DAYS.between(a, b)'], ['Elapsed run time', 'System.nanoTime', 'Duration.ofNanos(t1 - t0)'], ['Same time tomorrow', 'plusDays(1)', 'Period-like, local'], ['Exactly 24 h later', 'plusHours(24)', 'Duration-like, instant']] },
    { tag: 'INTERVIEW', n: 'Interview', h: '“Is a day always 24 hours?”',
      p: ['No. In a zone with DST, one calendar day a year is 23 hours and one is 25. Some zones shift by 30 minutes (Lord Howe Island), some have changed their offset outright (Samoa skipped 30 December 2011 entirely), and leap seconds exist in UTC, although `java.time` uses a time scale (UTC-SLS) that smooths them away so every day in `Instant` arithmetic has 86,400 seconds.',
        'A strong answer then names the consequences: `Duration.ofDays(1)` means 24 hours; `Period.ofDays(1)` and `plusDays` mean the next calendar day at the same local time; `ZonedDateTime` handles both correctly while `LocalDateTime` arithmetic ignores DST; and you test it with `Clock.fixed` set just before a transition.'],
      c: ['key', 'Calendar days are 23, 24 or 25 hours; `Instant` days are always 86,400 seconds.'], on: ['dur', 'per', 'zone'], o: { mem: { c: ['spring-forward day → 23 h', 'fall-back day → 25 h', 'Instant arithmetic: always 86,400 s'], hl: [0, 1] } }, note: 'Duration.between(sat, sat.plusDays(1)) → PT23H in Berlin on 28→29 March 2026', m: ['23–25', '±1 h', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Amounts, zones and clocks',
      p: ['`Duration` is exact time (seconds + nanos, `PT2H15M`); `Period` is calendar distance (years, months, days, `P1Y2M`), and its fields are independent. Across a DST change, date-based arithmetic keeps the wall clock and time-based arithmetic keeps the 24 hours. Region zones bring rules with gaps (shifted forward) and overlaps (earlier offset by default).',
        'Treat “now” as a dependency: inject a `Clock`, fix it in tests, offset it to move time. Measure elapsed time with `System.nanoTime`. Next lesson: turning these values into text and back with `DateTimeFormatter`, and formatting numbers and messages for people.'],
      c: ['key', 'Choose the amount by meaning, the zone by name, and the clock by injection.'], on: ['dur', 'per', 'zone', 'clk'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Duration · Period · ZoneRules · Clock', m: ['23–25', 'rules', 'injected'],
      table: [['Rule', 'Example'], ['Duration = exact', 'Duration.ofMinutes(135) → PT2H15M'], ['Period fields are separate', 'P1Y2M11D: getMonths() = 2'], ['Gap → shifted forward', '02:30 → 03:30+02:00'], ['Overlap → earlier offset', 'withLaterOffsetAtOverlap()'], ['Inject time', 'Instant.now(clock)'], ['Elapsed time', 'System.nanoTime() deltas'], ['No 3-letter zones', 'Asia/Kolkata, not IST']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.time.*;
import java.time.temporal.ChronoUnit;

class TrialService {
    private final Clock clock;
    TrialService(Clock clock) { this.clock = clock; }
    boolean expired(Instant start) {
        return Instant.now(clock).isAfter(start.plus(Duration.ofDays(14)));
    }
}

public class Main {
    public static void main(String[] args) {
        Duration d = Duration.ofMinutes(135);
        System.out.println(d + " = " + d.toHoursPart() + "h " + d.toMinutesPart() + "m, total " + d.toMinutes());
        LocalDate a = LocalDate.of(2024, 11, 20), b = LocalDate.of(2026, 1, 31);
        Period p = Period.between(a, b);
        System.out.println(p + " months=" + p.getMonths() + " total=" + p.toTotalMonths() + " days=" + ChronoUnit.DAYS.between(a, b));
        System.out.println(Period.ofMonths(14) + " -> " + Period.ofMonths(14).normalized());

        ZoneId berlin = ZoneId.of("Europe/Berlin");
        ZonedDateTime sat = ZonedDateTime.of(2026, 3, 28, 12, 0, 0, 0, berlin);
        System.out.println(sat.plus(Period.ofDays(1)));
        System.out.println(sat.plus(Duration.ofDays(1)));
        System.out.println(Duration.between(sat, sat.plusDays(1)));

        LocalDateTime gap = LocalDateTime.of(2026, 3, 29, 2, 30);
        System.out.println(gap.atZone(berlin) + " offsets=" + berlin.getRules().getValidOffsets(gap));
        LocalDateTime twice = LocalDateTime.of(2026, 10, 25, 2, 30);
        ZonedDateTime early = twice.atZone(berlin);
        System.out.println(early + " | " + early.withLaterOffsetAtOverlap());
        System.out.println(berlin.getRules().getValidOffsets(twice) + " " + berlin.getRules().getOffset(Instant.parse("2026-07-01T00:00:00Z")));

        Clock fixed = Clock.fixed(Instant.parse("2026-12-31T23:30:00Z"), ZoneOffset.UTC);
        System.out.println(LocalDate.now(fixed) + " " + LocalDate.now(fixed.withZone(ZoneId.of("Asia/Kolkata"))));
        Instant start = Instant.parse("2026-12-20T00:00:00Z");
        System.out.println(new TrialService(fixed).expired(start) + " " + new TrialService(Clock.offset(fixed, Duration.ofDays(15))).expired(start));
    }
}`, out: `PT2H15M = 2h 15m, total 135
P1Y2M11D months=2 total=14 days=437
P14M -> P1Y2M
2026-03-29T12:00+02:00[Europe/Berlin]
2026-03-29T13:00+02:00[Europe/Berlin]
PT23H
2026-03-29T03:30+02:00[Europe/Berlin] offsets=[]
2026-10-25T02:30+02:00[Europe/Berlin] | 2026-10-25T02:30+01:00[Europe/Berlin]
[+02:00, +01:00] +02:00
2026-12-31 2027-01-01
false true` },
  quiz: [
    ['Berlin, Saturday 28 March 2026 12:00: what is `plus(Duration.ofDays(1))`?', ['Sunday 12:00', 'Sunday 13:00', 'Sunday 11:00'], 1, 'Duration adds exactly 24 hours; the clocks jumped forward an hour that night, so the wall clock reads 13:00.'],
    ['What does `Period.between(2024-11-20, 2026-01-31).getDays()` return?', ['437', '11', '31'], 1, 'Period fields are independent: P1Y2M11D has a day field of 11.'],
    ['How do you make code that reads the current date testable?', ['Mock LocalDate.now with a static mocking library', 'Inject a Clock and call LocalDate.now(clock)', 'Set the system time in the test'], 1, 'Clock is the designed seam: Clock.fixed in tests, Clock.systemUTC in production.'],
  ],
  cheat: ['Duration = seconds + nanos (PT2H15M); ofDays(1) = 24 h; toMinutes total, toMinutesPart (9+) for display.', 'Period = years, months, days (P1Y2M3D); fields independent; normalized() folds months into years only.', 'plusDays/Period keeps the wall clock (23 or 25 h across DST); plusHours(24)/Duration keeps 24 h.', 'ZoneOffset = fixed; ZoneId region = tz rules (getOffset, isDaylightSavings, nextTransition). No “IST”.', 'Gap: local time shifted forward by the gap. Overlap: earlier offset; withLaterOffsetAtOverlap().', 'getValidOffsets(ldt): 0 = gap, 1 = normal, 2 = overlap.', 'Inject Clock (fixed/offset/tick in tests); InstantSource (17) for instant-only needs.', 'Elapsed time: System.nanoTime deltas, never wall-clock deltas.'],
}),
'formatting-parsing': lesson({
  min: 24,
  v: 'Java 8',
  learn: ['Format and parse `java.time` values with the ISO constants, `ofPattern` and localized `FormatStyle`s', 'Avoid the classic pattern-letter bugs: `YYYY` vs `yyyy`, `MM` vs `mm`, `hh` without `a`, `DD` vs `dd`', 'Parse defensively: `DateTimeParseException`, SMART vs STRICT resolving (and why STRICT needs `uuuu`), `DateTimeFormatterBuilder` for optional parts', 'Format numbers, currencies and percentages per locale with `NumberFormat` and `DecimalFormat`, knowing the default HALF_EVEN rounding', 'Build sentences with `MessageFormat` and `ChoiceFormat` plurals, and escape its apostrophes', 'Keep machine text (`Locale.ROOT`, ISO-8601) apart from human text (localized), and know which formatters are thread-safe'],
  met: ['Formatter', 'Locale', 'Thread-safe'],
  boxes: [['fmt', 'DateTimeFormatter', 'code', 'ISO · pattern · localized'], ['parse', 'Parsing', 'search', 'text → value, smart or strict'], ['num', 'NumberFormat', 'chart', 'grouping · currency · percent'], ['msg', 'MessageFormat', 'chat', 'placeholders · plurals']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE VALUE, MANY TEXTS', c: ['ISO        2026-12-28T09:05:00', 'pattern    Mon 28 Dec 2026, 09:05', 'fr LONG    28 décembre 2026', 'YYYY bug   2027-12-28'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Text is where values leave and enter your program',
      p: ['Inside a program a date is a `LocalDate` and an amount is a `BigDecimal`. At every edge they become text: a JSON field, a CSV column, a log line, an invoice, a form input. Two different audiences read that text. **Machines** need one fixed, unambiguous format (ISO-8601 dates, `.` as decimal point). **People** need their own language and conventions: `28 décembre 2026`, `1.234.567,89 €`, `12,34,567` in India.',
        'Java’s formatting APIs split along the same line. `java.time.format.DateTimeFormatter` handles dates and times and is immutable and thread-safe. `java.text` holds the older `NumberFormat`, `DecimalFormat` and `MessageFormat`, which are mutable and not thread-safe. Both read locale data from the Unicode **CLDR** by default since Java 9 (JEP 252), which is why output can change between JDK versions.'],
      c: ['key', 'Decide the audience first: machine text gets ISO and `Locale.ROOT`; human text gets an explicit user locale.'], on: ['fmt', 'num', 'msg'], o: { mem: { hl: [0, 1, 2] } }, note: 'machine: 2026-12-28T09:05   ·   person: Mon 28 Dec 2026, 09:05', m: ['4', 'ROOT', 'mixed'] },
    { tag: 'CONCEPT', n: 'ISO built-ins', h: '`toString`, `parse` and the ISO constants',
      p: ['Every `java.time` type’s `toString()` writes ISO-8601 and its static `parse(CharSequence)` reads it back: `LocalDate.parse("2026-01-31")`, `Instant.parse("2027-01-15T08:00:00Z")`, `Duration.parse("PT2H15M")`. That round trip is exactly what logs, JSON and database text columns want, with no formatter in sight.',
        '`DateTimeFormatter` also exposes the ISO variants as constants: `ISO_LOCAL_DATE`, `ISO_LOCAL_DATE_TIME`, `ISO_OFFSET_DATE_TIME` (`2027-01-15T03:00:00-05:00`), `ISO_INSTANT`, `ISO_ZONED_DATE_TIME`, plus `BASIC_ISO_DATE` (`20261228`) and `RFC_1123_DATE_TIME` for HTTP headers. They are locale-independent. Prefer them over hand-written patterns for anything a program will read.'],
      c: ['tip', 'If another program reads it, use ISO-8601: `toString()`, `parse()` and the `ISO_*` constants.'], on: ['fmt'], o: { mem: { c: ['LocalDate.parse("2026-01-31")', 'ISO_OFFSET_DATE_TIME → 2027-01-15T03:00:00-05:00', 'BASIC_ISO_DATE → 20261228', 'RFC_1123 → HTTP Date header'], hl: [0, 1] } }, note: 'odt.format(DateTimeFormatter.ISO_OFFSET_DATE_TIME) → 2027-01-15T03:00:00-05:00', m: ['1', 'none', 'yes'] },
    { tag: 'CONCEPT', n: 'Patterns', h: '`ofPattern`: letters are fields, repetition is width',
      p: ['`DateTimeFormatter.ofPattern("EEE d MMM uuuu, HH:mm", Locale.UK)` prints `Mon 28 Dec 2026, 09:05`. Each letter is a field and the count sets the form: `M` = 12, `MM` = 12 (padded), `MMM` = Dec, `MMMM` = December; `d`/`dd` day of month; `E`/`EEEE` weekday; `H`/`HH` 0–23 hour; `h` 1–12 with `a` for AM/PM; `m` minutes; `s` seconds; `S` fraction; `VV` zone id; `XXX` offset; text in single quotes, as in `"uuuu-MM-dd\'T\'HH:mm"`.',
        'Text fields (month and day names, AM/PM) come from the formatter’s locale. Pass it explicitly: `ofPattern(p)` without a locale uses `Locale.getDefault(Locale.Category.FORMAT)`, so a server in Germany prints `Mo. 28 Dez.`. Formatters are immutable: `withLocale`, `withZone` and `withResolverStyle` return new ones, so a `static final` formatter shared by every thread is safe.'],
      c: ['tip', 'Always pass a `Locale` to `ofPattern` when the pattern contains text fields.'], on: ['fmt'], o: { mem: { c: ['EEE d MMM uuuu, HH:mm', '→ Mon 28 Dec 2026, 09:05', 'Locale.GERMANY d MMMM uuuu → 28 Dezember 2026'], hl: [1, 2] } }, note: 'static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("EEE d MMM uuuu, HH:mm", Locale.UK);', m: ['1', 'UK', 'yes'],
      table: [['Letter', 'Meaning', 'Example'], ['u / y', 'year / year-of-era', '2026'], ['Y', 'week-based year', '2027 (!)'], ['M / MMM', 'month / short name', '12 / Dec'], ['m', 'minute', '05'], ['d / D', 'day of month / of year', '28 / 362'], ['H / h + a', '0–23 / 1–12 + AM/PM', '09 / 09 AM'], ['VV / XXX', 'zone id / offset', 'Europe/Berlin / +01:00']] },
    { tag: 'PROBLEM', n: 'YYYY bug', h: 'The bugs hiding in pattern letters',
      p: ['`YYYY` is the **week-based year**, not the calendar year. For most of the year they match, so tests pass; in the last days of December they can differ. In `Locale.US` the week containing 1 January 2027 starts on Sunday 27 December 2026, so `LocalDate.of(2026, 12, 28)` formatted with `"YYYY-MM-dd"` prints **`2027-12-28`**. Twitter’s 2014 outage and many expired-certificate scares trace back to exactly this.',
        'The neighbours are just as sneaky: `mm` is minutes, `MM` months; `DD` is day-of-year (fine until 10 January, then `DD` = 10 is ok, but on 1 February it prints 32); `hh` without `a` gives 09 for both 9 AM and 9 PM; `SSS` vs `sss`. A code review rule worth adopting: date patterns use only `uuuu`/`yyyy`, `MM`, `dd`, `HH`, `mm`, `ss` unless a comment explains why.'],
      c: ['warn', '`YYYY` is the week-based year: it prints next year’s number in the last days of December.'], bad: ['fmt'], o: { mem: { c: ['2026-12-28 "yyyy-MM-dd" → 2026-12-28', '2026-12-28 "YYYY-MM-dd" → 2027-12-28', 'mm = minutes, MM = months', 'DD = day of year'], hl: [1] } }, note: 'LocalDate.of(2026, 12, 28).format(ofPattern("YYYY-MM-dd", Locale.US)) → 2027-12-28', m: ['1', 'US', 'yes'] },
    { tag: 'CONCEPT', n: 'Localized', h: 'Localized styles let the locale choose the pattern',
      p: ['For dates shown to people, let the locale decide the order and words: `DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(Locale.FRANCE)` gives `28 décembre 2026`; with `Locale.US`, `December 28, 2026`. Styles are `SHORT`, `MEDIUM`, `LONG` and `FULL`; `ofLocalizedDateTime` takes a date style and a time style. `LONG` and `FULL` time styles need a zone, so they fail on a `LocalDateTime`.',
        'These patterns come from CLDR and change with the JDK. Java 9 switched the default from the old JRE data to CLDR (JEP 252), changing many outputs. Java 20 updated to CLDR 42, which puts a **narrow no-break space** (U+202F) before AM/PM in English time formats: `9:05\u202FAM`. Code that parsed `"9:05 AM"` with a localized formatter, or compared strings in tests, broke on upgrade. Never parse localized output in machine-to-machine paths.'],
      c: ['warn', 'Localized output may change with each JDK’s CLDR update; never use it as a stable machine format.'], on: ['fmt'], o: { mem: { c: ['FormatStyle.LONG, FRANCE → 28 décembre 2026', 'FormatStyle.LONG, US → December 28, 2026', 'Java 20: “9:05\u202FAM” (U+202F)'], hl: [0, 2] } }, note: 'ofLocalizedDate(FormatStyle.LONG).withLocale(Locale.FRANCE) → 28 décembre 2026', m: ['1', 'FR', 'yes'], v: 'Java 9: CLDR default · Java 20: CLDR 42' },
    { tag: 'CONCEPT', n: 'Parsing', h: 'Parsing: exact types, clear errors',
      p: ['`LocalDate.parse("31/01/2026", DateTimeFormatter.ofPattern("dd/MM/uuuu"))` returns `2026-01-31`. The target type matters: a pattern without time fields cannot produce a `LocalDateTime`, and `ZonedDateTime.parse` needs a zone or offset in the text (or `withZone` on the formatter). Failures throw the unchecked **`DateTimeParseException`**, whose `getErrorIndex()` says where the text stopped matching: `"2026-1-31"` fails at index 5, because ISO needs two-digit months.',
        'Parsing is **case-sensitive** and exact by default: `"jan"` does not match `MMM` in English, which expects `Jan`, and extra trailing text is an error rather than ignored. Convert user input at the boundary, catch `DateTimeParseException` there, and return a validation message that includes the expected format.'],
      c: ['tip', '`e.getErrorIndex()` turns a parse failure into a useful message: show the input with a caret at that index.'], on: ['parse'], o: { mem: { c: ['parse("31/01/2026", dd/MM/uuuu) → 2026-01-31', 'parse("2026-1-31") → error index 5', '"jan" vs MMM → fails (case-sensitive)'], hl: [0, 1] } }, note: 'catch (DateTimeParseException e) { e.getErrorIndex() }   // 5 for "2026-1-31"', m: ['1', 'ROOT', 'yes'] },
    { tag: 'THEORY', n: 'Resolver styles', h: 'SMART, STRICT and LENIENT resolving',
      p: ['After the text is split into fields, a **resolver** combines them into a date. The default is `ResolverStyle.SMART`: day-of-month must be 1–31, and a day beyond the month’s end is clamped, so `"30/02/2026"` silently becomes `2026-02-28`. `LENIENT` rolls over like old `Calendar` (`2026-03-02`). `STRICT` rejects anything invalid, which is what you want for user input and data files.',
        'The trap: with `STRICT`, `yyyy` means **year-of-era** and needs an era field (`G`) to resolve, so `ofPattern("dd/MM/yyyy").withResolverStyle(STRICT)` fails on every input, including valid dates. Use **`uuuu`** (proleptic year) in strict patterns. That is why many style guides write `uuuu` everywhere; the output is identical for years after 0.'],
      c: ['key', 'Validate input with `withResolverStyle(ResolverStyle.STRICT)` and write the year as `uuuu`.'], bad: ['parse'], o: { mem: { c: ['SMART   30/02/2026 → 2026-02-28', 'LENIENT 30/02/2026 → 2026-03-02', 'STRICT  30/02/2026 → exception', 'STRICT + yyyy → fails even for valid dates'], hl: [0, 2, 3] } }, note: 'ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT)', m: ['3 styles', 'ROOT', 'yes'] },
    { tag: 'CONCEPT', n: 'Builder', h: '`DateTimeFormatterBuilder` for messy input',
      p: ['When real-world input varies, build the formatter piece by piece: `new DateTimeFormatterBuilder().parseCaseInsensitive().appendPattern("uuuu-MMM-dd[ HH:mm]").parseDefaulting(ChronoField.HOUR_OF_DAY, 0).toFormatter(Locale.US)`. Square brackets mark an **optional section**; `parseDefaulting` supplies a value for a field the text left out, so `"2026-jan-31"` and `"2026-JAN-31 18:45"` both parse to a `LocalDateTime`.',
        'The builder also offers `appendValue(field, min, max, SignStyle)`, `appendText(field, TextStyle)`, `appendFraction`, `appendOffset`, `appendZoneId`, `optionalStart()`/`optionalEnd()`, and `appendLiteral`. For several unrelated formats, try a short list of formatters in order and keep the first success; it is clearer than one giant pattern of optional sections.'],
      c: ['tip', 'Optional `[...]` sections plus `parseDefaulting` accept “date” and “date time” with one formatter.'], on: ['parse', 'fmt'], o: { mem: { c: ['parseCaseInsensitive() → “jan” = “Jan”', '[ HH:mm] → optional time', 'parseDefaulting(HOUR_OF_DAY, 0) → missing → 0'], hl: [0, 1, 2] } }, note: 'LocalDateTime.parse("2026-jan-31", flexible) → 2026-01-31T00:00', m: ['1', 'US', 'yes'] },
    { tag: 'CONCEPT', n: 'NumberFormat', h: '`NumberFormat`: grouping, currency and percent per locale',
      p: ['`NumberFormat.getInstance(locale).format(1234567.891)` gives `1,234,567.891` in the US and `1.234.567,891` in Germany. For `en-IN` it still prints `1,234,567.891`: `DecimalFormat` supports only one grouping size, so Indian lakh grouping (`12,34,567`) needs ICU4J. `getCurrencyInstance(Locale.US)` gives `$1,234.50`, `getPercentInstance` turns `0.256` into `26%`, and `getIntegerInstance` rounds to whole numbers. The default maximum is three fraction digits; `setMinimumFractionDigits` and `setMaximumFractionDigits` change it.',
        'Two traps. `NumberFormat` and `DecimalFormat` are **mutable and not thread-safe**: create one per use or per thread, never a shared `static` instance. And `parse` is lenient: `NumberFormat.getInstance(Locale.US).parse("12abc")` returns `12` and ignores the rest; pass a `ParsePosition` and check it reached the end of the string if you validate input.'],
      c: ['warn', '`NumberFormat` is not thread-safe, and `parse` stops silently at the first bad character.'], on: ['num'], o: { mem: { c: ['US     1,234,567.891', 'GERMANY 1.234.567,891', 'en-IN  1,234,567.891 (no lakh grouping)', 'currency US → $1,234.50'], hl: [0, 1, 2] } }, note: 'NumberFormat.getInstance(Locale.GERMANY).format(1234567.891) → 1.234.567,891', m: ['—', 'IN', 'no'] },
    { tag: 'PROBLEM', n: 'Rounding', h: '`DecimalFormat` rounds half-even, and `double` is not money',
      p: ['`new DecimalFormat("#,##0.00")` gives you control over the pattern: `0` is a required digit, `#` optional, `,` grouping, `.` decimal point, `%` multiplies by 100, `¤` is the currency sign. Its default rounding is **`RoundingMode.HALF_EVEN`** (banker’s rounding): with pattern `"0"`, `2.5` becomes `2` and `3.5` becomes `4`. Most people expect `3`; call `setRoundingMode(RoundingMode.HALF_UP)` when the business rule says so.',
        'Do not format money from `double` at all: `0.1 + 0.2` is `0.30000000000000004`, and rounding a binary fraction can go the “wrong” way (`2.675` is stored as `2.67499999…`). Keep amounts in `BigDecimal` (or `long` minor units), round with `setScale(2, RoundingMode.HALF_UP)`, and format only at the edge. Pass `DecimalFormatSymbols.getInstance(Locale.ROOT)` for a locale-neutral pattern.'],
      c: ['warn', '`DecimalFormat` uses HALF_EVEN by default: `2.5` → `2`. Set the rounding mode the business expects.'], bad: ['num'], o: { mem: { c: ['"0" format 2.5 → 2, 3.5 → 4 (HALF_EVEN)', 'BigDecimal("2.345").setScale(2, HALF_UP) → 2.35', '0.1 + 0.2 → 0.30000000000000004'], hl: [0, 1] } }, note: 'df.format(2.5) → "2"   ·   new BigDecimal("2.345").setScale(2, RoundingMode.HALF_UP) → 2.35', m: ['—', 'ROOT', 'no'] },
    { tag: 'CONCEPT', n: 'Compact & format', h: 'Compact numbers and `String.format` with a locale',
      p: ['Java 12 added **`NumberFormat.getCompactNumberInstance(locale, Style.SHORT)`**: `1_250_000` becomes `1M` in the US (`setMaximumFractionDigits(1)` gives `1.3M`), and `LONG` style gives `1 million`. It is meant for dashboards and social counts, and it is localised (`1,3 Mio.` in German).',
        '`String.format`, `formatted` (Java 15) and `printf` are **locale-sensitive** too: `String.format("%,.2f", 1234567.891)` uses the default locale, so on a German machine it prints `1.234.567,89`. That breaks CSV files and SQL built by string formatting. For machine output pass `Locale.ROOT` as the first argument; for human output pass the user’s locale. `%d`, `%s` and `%x` are safe, but `%,d` and `%f` are not.'],
      c: ['tip', 'Write `String.format(Locale.ROOT, "%.2f", x)` whenever a program, not a person, reads the result.'], on: ['num'], o: { mem: { c: ['compact SHORT US 1_250_000 → 1M', 'format(GERMANY, "%,.2f") → 1.234.567,89', 'format(ROOT, "%.2f") → 1234567.89'], hl: [1, 2] } }, note: 'String.format(Locale.ROOT, "%.2f", 1234567.891) → 1234567.89', m: ['—', 'ROOT', 'yes'], v: 'Java 12: compact numbers' },
    { tag: 'CONCEPT', n: 'MessageFormat', h: '`MessageFormat`: sentences with typed placeholders',
      p: ['Translators need whole sentences, not fragments glued with `+`, because word order differs by language. `MessageFormat` uses numbered placeholders with optional types: `"{0} has {1,number,integer} files"`. `{1,date,long}` and `{1,number,percent}` format arguments with the formatter’s locale; build it as `new MessageFormat(pattern, locale)` rather than the static `format`, which uses the default locale.',
        'Plurals use `ChoiceFormat` inside the pattern: `{1,choice,0#no files|1#one file|1<{1,number,integer} files}` (`#` means “from this value”, `<` means “greater than”). The famous trap is the **apostrophe**: a single `\'` starts quoted text, so `"it\'s {0}"` prints `its {0}` literally. Write `\'\'` for an apostrophe. `ChoiceFormat` cannot express plural rules for languages like Polish or Arabic; ICU4J’s `MessageFormat` handles those.'],
      c: ['warn', 'In `MessageFormat` patterns a single apostrophe starts a quote: write `it\'\'s`.'], on: ['msg'], o: { mem: { c: ['{1,choice,0#no files|1#one file|1<…}', 'Asha, 1200 → Asha has 1,200 files', 'it\'s → quote starts, {0} not replaced'], hl: [0, 2] } }, note: 'new MessageFormat("{0} has {1,choice,0#no files|1#one file|1<{1,number,integer} files}", Locale.US)', m: ['1', 'US', 'no'] },
    { tag: 'BRIDGE', n: 'In frameworks', h: 'Where frameworks do the formatting for you',
      p: ['Jackson (with the `JavaTimeModule`, auto-registered by Spring Boot) writes `LocalDate` as `"2026-01-31"`, and `Instant` as ISO text once `WRITE_DATES_AS_TIMESTAMPS` is off (Boot turns it off). `@JsonFormat(pattern = "dd/MM/uuuu")` overrides one field. Spring MVC binds request parameters with `@DateTimeFormat(iso = ISO.DATE)` or `spring.mvc.format.date=iso`. JPA maps `java.time` columns natively, so no text is involved at all.',
        'Human text usually comes from a template engine or the front end, which receives ISO values plus the user’s locale and formats them there. That keeps the API stable and locale-neutral: the server sends `2026-12-28T09:05:00Z` and `1234.50` with a currency code, and the client decides that it reads `28/12/2026, 14:35` and `₹1,234.50`.'],
      c: ['key', 'APIs exchange ISO text and raw numbers; formatting for people happens as late as possible, in the user’s locale.'], on: ['fmt', 'num'], o: { mem: { c: ['JSON: "2026-01-31", "2026-12-28T09:05:00Z"', '@JsonFormat(pattern = "dd/MM/uuuu")', '@DateTimeFormat(iso = ISO.DATE)'], hl: [0] } }, note: 'API: ISO + raw numbers   ·   UI: localized, late', m: ['—', 'ROOT', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Formatting rules that prevent real bugs',
      p: ['Machine text: ISO-8601 through `toString`/`parse` and the `ISO_*` constants, numbers with `Locale.ROOT`. Human text: localized styles or explicit patterns with an explicit `Locale`, numbers with `NumberFormat` for the user’s locale. Patterns: `uuuu` not `YYYY`, `MM` vs `mm`, `HH` or `hh` + `a`. Parsing: catch `DateTimeParseException`, use STRICT with `uuuu` for validation, the builder for optional parts.',
        '`DateTimeFormatter` is immutable and can be a constant; `NumberFormat`, `DecimalFormat`, `MessageFormat` and `SimpleDateFormat` are not thread-safe. Money stays in `BigDecimal` with an explicit rounding mode. Next: regular expressions, the other big text tool.'],
      c: ['key', 'Explicit locale, explicit pattern, explicit rounding: implicit defaults are where formatting bugs live.'], on: ['fmt', 'parse', 'num', 'msg'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'ISO for machines · locale for people · uuuu · STRICT · BigDecimal', m: ['4', 'explicit', 'time: yes'],
      table: [['Rule', 'Example'], ['Machines read ISO', 'LocalDate.parse("2026-01-31")'], ['Year is uuuu/yyyy, never YYYY', 'YYYY → 2027-12-28'], ['Pass a Locale', 'ofPattern(p, Locale.UK)'], ['Validate with STRICT + uuuu', 'withResolverStyle(STRICT)'], ['Formatter constants are safe', 'static final DateTimeFormatter'], ['NumberFormat is not', 'new instance per use'], ['Rounding is HALF_EVEN', 'setRoundingMode(HALF_UP)'], ['Apostrophe in MessageFormat', 'it\'\'s']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', local: 'locale data (CLDR) in the browser JVM can differ from a real JDK', src: `import java.math.*;
import java.text.*;
import java.time.*;
import java.time.format.*;
import java.time.temporal.ChronoField;
import java.util.*;

public class Main {
    static final DateTimeFormatter DAY = DateTimeFormatter.ofPattern("EEE d MMM uuuu, HH:mm", Locale.UK);

    public static void main(String[] args) {
        LocalDateTime t = LocalDateTime.of(2026, 12, 28, 9, 5);
        System.out.println(t.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME) + " | " + t.format(DAY));
        System.out.println(t.format(DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.US)) + " vs " + t.format(DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US)));
        System.out.println(t.format(DateTimeFormatter.ofPattern("hh:mm a", Locale.US)) + " | " + t.format(DateTimeFormatter.ofPattern("d MMMM uuuu", Locale.GERMANY)));
        System.out.println(t.toLocalDate().format(DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG).withLocale(Locale.FRANCE)));
        System.out.println(Instant.ofEpochSecond(1_800_000_000L).atOffset(ZoneOffset.ofHours(-5)).format(DateTimeFormatter.ISO_OFFSET_DATE_TIME));

        DateTimeFormatter in = DateTimeFormatter.ofPattern("dd/MM/uuuu");
        System.out.println(LocalDate.parse("31/01/2026", in));
        try {
            LocalDate.parse("2026-1-31");
        } catch (DateTimeParseException e) {
            System.out.println("bad at index " + e.getErrorIndex());
        }
        System.out.println(LocalDate.parse("30/02/2026", in) + " (smart)");
        try {
            LocalDate.parse("30/02/2026", in.withResolverStyle(ResolverStyle.STRICT));
        } catch (DateTimeParseException e) {
            System.out.println("strict rejects 30/02/2026");
        }
        DateTimeFormatter flexible = new DateTimeFormatterBuilder()
                .parseCaseInsensitive()
                .appendPattern("uuuu-MMM-dd[ HH:mm]")
                .parseDefaulting(ChronoField.HOUR_OF_DAY, 0)
                .toFormatter(Locale.US);
        System.out.println(LocalDateTime.parse("2026-jan-31", flexible) + " " + LocalDateTime.parse("2026-JAN-31 18:45", flexible));

        double n = 1234567.891;
        System.out.println(NumberFormat.getInstance(Locale.US).format(n) + " | " + NumberFormat.getInstance(Locale.GERMANY).format(n)
                + " | " + NumberFormat.getInstance(Locale.forLanguageTag("en-IN")).format(n));
        System.out.println(NumberFormat.getCurrencyInstance(Locale.US).format(1234.5) + " | " + NumberFormat.getPercentInstance(Locale.US).format(0.256));
        DecimalFormat whole = new DecimalFormat("0", DecimalFormatSymbols.getInstance(Locale.ROOT));
        System.out.println(whole.format(2.5) + " " + whole.format(3.5) + " " + new BigDecimal("2.345").setScale(2, RoundingMode.HALF_UP));
        System.out.println(NumberFormat.getCompactNumberInstance(Locale.US, NumberFormat.Style.SHORT).format(1_250_000));
        System.out.println(String.format(Locale.GERMANY, "%,.2f", n) + " | " + String.format(Locale.ROOT, "%.2f", n));

        MessageFormat files = new MessageFormat("{0} has {1,choice,0#no files|1#one file|1<{1,number,integer} files}", Locale.US);
        System.out.println(files.format(new Object[] {"Asha", 1200}) + "; " + files.format(new Object[] {"Ravi", 1}));
        System.out.println(MessageFormat.format("it's {0}", "late") + " | " + MessageFormat.format("it''s {0}", "late"));
    }
}`, out: `2026-12-28T09:05:00 | Mon 28 Dec 2026, 09:05
2026-12-28 vs 2027-12-28
09:05 AM | 28 Dezember 2026
28 décembre 2026
2027-01-15T03:00:00-05:00
2026-01-31
bad at index 5
2026-02-28 (smart)
strict rejects 30/02/2026
2026-01-31T00:00 2026-01-31T18:45
1,234,567.891 | 1.234.567,891 | 1,234,567.891
$1,234.50 | 26%
2 4 2.35
1M
1.234.567,89 | 1234567.89
Asha has 1,200 files; Ravi has one file
its {0} | it's late` },
  quiz: [
    ['What does `LocalDate.of(2026, 12, 28)` print with pattern `"YYYY-MM-dd"` in `Locale.US`?', ['2026-12-28', '2027-12-28', '2026-12-27'], 1, 'YYYY is the week-based year; that week already belongs to 2027.'],
    ['Which formatter is safe to keep in a `static final` field shared by all threads?', ['SimpleDateFormat', 'DecimalFormat', 'DateTimeFormatter'], 2, 'DateTimeFormatter is immutable; the java.text formatters are mutable.'],
    ['What does `new DecimalFormat("0").format(2.5)` print?', ['3', '2', '2.5'], 1, 'DecimalFormat rounds HALF_EVEN by default: 2.5 goes to the even neighbour, 2.'],
  ],
  cheat: ['Machines: toString/parse = ISO-8601; ISO_LOCAL_DATE, ISO_OFFSET_DATE_TIME, ISO_INSTANT, BASIC_ISO_DATE, RFC_1123.', 'ofPattern(p, locale): uuuu/yyyy year, YYYY week-year (bug), MM month, mm minute, dd day, DD day-of-year, HH 0–23, hh + a.', 'ofLocalizedDate(FormatStyle.X).withLocale(l): CLDR data (default since 9); Java 20 puts U+202F before AM/PM.', 'Parse: DateTimeParseException.getErrorIndex(); SMART clamps 30/02, STRICT rejects (needs uuuu), LENIENT rolls over.', 'Builder: parseCaseInsensitive, [optional], parseDefaulting(field, v).', 'NumberFormat.getInstance/Currency/Percent/CompactNumber(12)(locale); not thread-safe; parse is lenient.', 'DecimalFormat default HALF_EVEN; money in BigDecimal.setScale(2, HALF_UP).', 'String.format(Locale.ROOT, …) for machines; MessageFormat: {1,choice,…}, apostrophe → \'\'.'],
}),
'regex': lesson({
  min: 26,
  v: 'Java 1.4',
  learn: ['Compile a `Pattern` once and use a `Matcher` per input, and know the difference between `matches`, `find` and `lookingAt`', 'Read and write the core syntax: character classes, quantifiers, anchors, and Java’s doubled backslashes', 'Extract data with capturing groups, named groups (`(?<year>…)`), back-references, and the Java 9 `results()` stream', 'Control matching with greedy, reluctant and possessive quantifiers, lookarounds and flags', 'Replace and split safely: `$1` and `${name}` in replacements, `Matcher.quoteReplacement`, `Pattern.quote`, and the trailing-empty-strings rule of `split`', 'Recognise catastrophic backtracking (ReDoS) and defuse it with possessive quantifiers, atomic groups and input limits'],
  met: ['Groups', 'Steps', 'Thread-safe'],
  boxes: [['pat', 'Pattern', 'code', 'compiled, immutable, shared'], ['mat', 'Matcher', 'search', 'find · group · replace'], ['grp', 'Groups', 'layers', '(…) · (?<name>…) · \\1'], ['bt', 'Backtracking', 'bolt', 'greedy · lazy · possessive']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE MATCH, ITS GROUPS', c: ['pattern  (?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})', 'input    deploy 2026-01-31 ok', 'group()  2026-01-31   start 7', 'year 2026 · month 01 · day 31'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A tiny language for describing text',
      p: ['Is this string a valid ticket id like `JIRA-1234`? Which dates appear in this log line? Replace every run of whitespace with one space. Each of these takes a loop, `indexOf` calls and `Character` checks by hand, or one **regular expression**: `[A-Z]+-\\d+`, `\\d{4}-\\d{2}-\\d{2}`, `\\s+`. A regex is a pattern in a small language that a regex engine matches against text.',
        'Java’s engine lives in `java.util.regex` (Java 1.4): `Pattern` is the compiled pattern, `Matcher` runs it against one input. `String.matches`, `replaceAll` and `split` are shortcuts that compile a pattern on every call. This lesson covers the syntax you need daily, how Java’s **backtracking** engine works, and the one way a regex can take down a server.'],
      c: ['key', 'Regex is for patterns in flat text; it is not a parser for nested formats like HTML or JSON.'], on: ['pat', 'mat'], o: { mem: { hl: [0, 1] } }, note: '[A-Z]+-\\d+   ·   \\d{4}-\\d{2}-\\d{2}   ·   \\s+', m: ['0', '—', 'Pattern: yes'] },
    { tag: 'CONCEPT', n: 'Pattern/Matcher', h: '`Pattern` is compiled once; a `Matcher` holds the state',
      p: ['`private static final Pattern DATE = Pattern.compile("\\\\d{4}-\\\\d{2}-\\\\d{2}");` compiles the pattern into a node graph once. `Pattern` is **immutable and thread-safe**, so a constant is right. `DATE.matcher(input)` creates a `Matcher`, which holds the input and the current position: it is **not** thread-safe and is used for one input on one thread (call `reset(newInput)` to reuse it).',
        'Three ways to ask: `matches()` requires the **whole** input to match; `lookingAt()` requires a match at the **start**; `find()` searches for the **next** match anywhere and can be called in a loop. `String.matches(regex)` is `Pattern.matches`, which compiles every time: fine once, wasteful in a loop over a million lines, where compiling is often more expensive than matching.'],
      c: ['tip', 'Hoist patterns into `static final Pattern` constants; `String.matches` in a hot loop recompiles every call.'], on: ['pat', 'mat'], f: [['pat', 'mat', 'good', 'matcher(input)']], o: { mem: { c: ['matches()   → whole input', 'lookingAt() → prefix', 'find()      → next match anywhere'], hl: [0, 2] } }, note: 'DATE.matcher("2026-01-31").matches() → true   ·   DATE.matcher(log).matches() → false, find() → true', m: ['0', 'O(n)', 'Pattern: yes'] },
    { tag: 'CONCEPT', n: 'Syntax', h: 'The syntax you use every day',
      p: ['**Classes**: `[abc]`, `[a-z0-9]`, negated `[^,]`; shorthand `\\d` digit, `\\w` word character (`[a-zA-Z_0-9]`), `\\s` whitespace, and capitals for the negation (`\\D`, `\\W`, `\\S`); `.` any character except a line break. **Quantifiers**: `*` (0+), `+` (1+), `?` (0 or 1), `{3}`, `{2,5}`, `{2,}`. **Anchors**: `^` start, `$` end, `\\b` word boundary. **Alternation** `cat|dog` and grouping `(…)`.',
        'In Java source every backslash is doubled, because the string literal consumes one: the regex `\\d+\\.\\d+` is written `"\\\\d+\\\\.\\\\d+"`, and a literal backslash is `"\\\\\\\\"`. Text blocks do not change that. To match text literally, wrap it: `Pattern.quote("1+1=2")` returns `\\Q1+1=2\\E`, so the `+` signs lose their meaning. Escaping by hand is where most regex bugs start.'],
      c: ['warn', 'Each regex backslash is two in a Java string: `\\d` is written `"\\\\d"`. Use `Pattern.quote` for literal text.'], on: ['pat'], o: { mem: { c: ['\\d \\w \\s  · [^,] · .', '* + ? {2,5}', '^ $ \\b', 'regex \\d+ → Java "\\\\d+"'], hl: [3] } }, note: 'Pattern.compile("\\\\d+\\\\.\\\\d+")   // regex \\d+\\.\\d+', m: ['0', '—', 'yes'],
      table: [['Syntax', 'Means', 'Java string'], ['\\d / \\D', 'digit / non-digit', '"\\\\d"'], ['\\w', '[a-zA-Z_0-9]', '"\\\\w"'], ['\\s', 'whitespace', '"\\\\s"'], ['\\b', 'word boundary', '"\\\\b"'], ['x{2,5}', '2 to 5 times', '"x{2,5}"'], ['\\.', 'a literal dot', '"\\\\."'], ['\\Q…\\E', 'quoted literal', 'Pattern.quote(s)']] },
    { tag: 'CONCEPT', n: 'Groups', h: 'Capturing groups, non-capturing groups and back-references',
      p: ['Parentheses **capture**: in `(\\d{4})-(\\d{2})-(\\d{2})`, after a successful `find()` the matcher’s `group(1)` is the year, `group(2)` the month, and `group()` or `group(0)` the whole match; `start(1)` and `end(1)` give positions, `groupCount()` the number of groups. Groups are numbered by their opening parenthesis from the left, so nested groups are counted too.',
        'When you need grouping only for a quantifier or alternation, use a **non-capturing** group `(?:…)`, as in `(?:https?|ftp)://`, so group numbers stay stable. A **back-reference** `\\1` matches the same text group 1 matched: `\\b(\\w+) \\1\\b` finds doubled words such as “is is”. Calling `group()` before a successful match throws `IllegalStateException`.'],
      c: ['tip', 'Use `(?:…)` for grouping you do not read, so adding a group later does not renumber the others.'], on: ['grp', 'mat'], o: { mem: { c: ['(\\d{4})-(\\d{2})-(\\d{2})', 'group(1) → 2026, group(2) → 01', '(?:https?|ftp) → no number', '\\b(\\w+) \\1\\b → “is is”'], hl: [1, 3] } }, note: 'm.group(1) → "2026"   ·   m.start() → 7   ·   m.groupCount() → 3', m: ['3', '—', 'Matcher: no'] },
    { tag: 'CONCEPT', n: 'Named groups', h: 'Named groups make patterns self-documenting',
      p: ['`(?<year>\\d{4})-(?<month>\\d{2})-(?<day>\\d{2})` names each group, and `m.group("year")` reads it (named groups still have numbers too). In replacements, `${year}` refers to a named group and `$1` to a numbered one: `DATE.matcher(log).replaceAll("${day}/${month}/${year}")` turns ISO dates into `31/01/2026`. Names must start with a letter and contain only ASCII letters and digits.',
        'Java 20 added `Pattern.namedGroups()` and `MatchResult.namedGroups()`, which return the name-to-number map, so generic code (a log parser that turns every named group into a JSON field) no longer needs reflection or a second copy of the names. Named groups make a long pattern readable months later, especially with the `COMMENTS` flag (step 9).'],
      c: ['key', 'Prefer named groups for anything you will read back: `m.group("year")` survives edits to the pattern.'], on: ['grp'], o: { mem: { c: ['(?<year>\\d{4})', 'm.group("year") → 2026', 'replaceAll("${day}/${month}/${year}")', 'namedGroups() → {day=3, month=2, year=1} (Java 20)'], hl: [1, 2] } }, note: 'DATE.matcher(log).replaceAll("${day}/${month}/${year}")', m: ['3', '—', '—'], v: 'Java 7 (namedGroups(): Java 20)' },
    { tag: 'CONCEPT', n: 'Streams of matches', h: '`find` loops, `results()` and function replacements',
      p: ['The classic extraction loop is `while (m.find()) { use(m.group()); }`. Java 9 added **`Matcher.results()`**, a `Stream<MatchResult>` of all matches: `DATE.matcher(log).results().map(MatchResult::group).toList()`. It also added `replaceAll(Function<MatchResult, String>)`, so the replacement can be computed, for example upper-casing each match or looking an id up in a map.',
        'Patterns also plug into predicates and streams: `pattern.asPredicate()` (Java 8) tests with `find`, `asMatchPredicate()` (Java 11) tests with `matches`, and `pattern.splitAsStream(text)` splits lazily. So filtering lines by a regex is `lines.stream().filter(ERROR.asPredicate())`, with the pattern compiled once.'],
      c: ['tip', '`asPredicate()` means “contains a match”; `asMatchPredicate()` means “is entirely a match”.'], on: ['mat'], o: { mem: { c: ['results() → Stream<MatchResult> (9)', 'replaceAll(r -> …) (9)', 'asPredicate → find (8)', 'asMatchPredicate → matches (11)'], hl: [0, 1] } }, note: 'DATE.matcher(log).results().map(MatchResult::group).toList() → [2026-01-31, 2026-02-03]', m: ['2', '—', '—'], v: 'Java 9' },
    { tag: 'THEORY', n: 'Quantifier modes', h: 'Greedy, reluctant and possessive',
      p: ['Java’s engine is a **backtracking** matcher. A **greedy** quantifier (`.*`) first takes as much as it can, then gives characters back one at a time until the rest of the pattern matches. On `<b>one</b> and <b>two</b>`, `<b>.*</b>` matches the whole string, from the first `<b>` to the last `</b>`. A **reluctant** quantifier (`.*?`) takes as little as possible and grows: `<b>.*?</b>` matches each tag pair separately.',
        'A **possessive** quantifier (`.*+`, `\\d++`) takes as much as it can and **never gives back**. So `a*+a` can never match “aaa”: the `a*+` keeps every `a`. That looks useless, but it is how you tell the engine “no backtracking here”, which prevents the exponential blow-ups in step 11. An **atomic group** `(?>…)` does the same for a whole group.'],
      c: ['key', 'Greedy gives back, reluctant grows, possessive never gives back.'], on: ['bt'], o: { mem: { c: ['<b>.*</b>   → whole string (greedy)', '<b>.*?</b>  → each pair (reluctant)', 'a*+a on "aaa" → no match (possessive)'], hl: [0, 1, 2] } }, note: 'html.replaceAll("<b>.*</b>", "X") → X   ·   "<b>.*?</b>" → X and X', m: ['—', 'varies', '—'] },
    { tag: 'CONCEPT', n: 'Lookarounds', h: 'Lookarounds check context without consuming it',
      p: ['A **lookahead** `(?=…)` asserts that what follows matches, and `(?!…)` that it does not; a **lookbehind** `(?<=…)` and `(?<!…)` look at what precedes. None of them consume characters, so several can test the same position. A password rule becomes `^(?=.*\\d)(?=.*[A-Z]).{8,}$`: at the start, look ahead for a digit, look ahead for a capital, then require 8 or more characters.',
        'Lookarounds also find positions rather than text: `"1234567".replaceAll("\\\\B(?=(\\\\d{3})+(?!\\\\d))", ",")` inserts commas at every non-boundary followed by groups of three digits, giving `1,234,567`. Current JDKs accept quantifiers inside a lookbehind (`(?<=\\d+)x` compiles and works), unlike Python’s `re`, which needs a fixed width. A lookbehind is tried backwards from each position, so keep it short and bounded: `(?<=\\d{1,9})`.'],
      c: ['tip', 'Lookarounds are zero-width: they test a position and consume nothing.'], on: ['pat', 'bt'], o: { mem: { c: ['(?=.*\\d)  digit somewhere ahead', '(?!\\d)    no digit next', '(?<=\\$)   preceded by $', '(?<=\\d{1,9}) short and bounded'], hl: [0, 1] } }, note: '"1234567".replaceAll("\\\\B(?=(\\\\d{3})+(?!\\\\d))", ",") → 1,234,567', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'Flags', h: 'Flags change what `.`, `^`, `$` and case mean',
      p: ['`Pattern.compile(p, flags)` takes bit flags: `CASE_INSENSITIVE` (ASCII only unless you add `UNICODE_CASE`), `MULTILINE` (`^` and `$` match at every line, not just the input’s ends), `DOTALL` (`.` also matches line breaks), `COMMENTS` (whitespace and `#` comments in the pattern are ignored), and `UNICODE_CHARACTER_CLASS` (`\\w` and `\\d` follow Unicode, so `\\w` matches `é`).',
        'Each flag has an inline form at the start of the pattern or a group: `(?i)`, `(?m)`, `(?s)`, `(?x)`, `(?u)`, `(?U)`. So `Pattern.compile("^error", CASE_INSENSITIVE | MULTILINE)` counts lines starting with error, any case, in a multi-line log, the same as `(?im)^error`. The `COMMENTS` flag lets a long pattern be laid out one part per line with comments, which code reviewers will thank you for.'],
      c: ['warn', 'Without `MULTILINE`, `^` and `$` anchor the whole input, not each line; without `DOTALL`, `.` stops at `\\n`.'], on: ['pat'], o: { mem: { c: ['(?i) CASE_INSENSITIVE', '(?m) MULTILINE: ^ $ per line', '(?s) DOTALL: . matches \\n', '(?x) COMMENTS'], hl: [1, 2] } }, note: 'Pattern.compile("^error", Pattern.CASE_INSENSITIVE | Pattern.MULTILINE)   // == (?im)^error', m: ['—', '—', 'yes'] },
    { tag: 'PROBLEM', n: 'Replace & split', h: 'The traps in `replaceAll` and `split`',
      p: ['In a replacement string, `$` and `\\` are special: `"cost X".replaceAll("X", "$5")` throws `IndexOutOfBoundsException: No group 5`. When the replacement is data (a price, a Windows path, user input) wrap it in **`Matcher.quoteReplacement(s)`**; when the pattern is data, wrap it in `Pattern.quote(s)`. `String.replace(CharSequence, CharSequence)` replaces literally and is the right call when no regex is intended.',
        '`split` takes a regex too, so `"a|b".split("|")` splits on the empty alternation and returns `[a, |, b]`; write `split("\\\\|")` or `split(Pattern.quote("|"))`. And `split` **drops trailing empty strings**: `"a,b,,c,,".split(",")` is `[a, b, , c]`, losing two columns of a CSV row. Pass a negative limit, `split(",", -1)`, to keep them. (Single-character, non-meta splits take a fast path that skips the regex engine.)'],
      c: ['warn', '`split(",")` drops trailing empty fields; CSV-like data needs `split(",", -1)`.'], bad: ['mat'], o: { mem: { c: ['replaceAll("X", "$5") → No group 5', 'quoteReplacement("$5") → literal', '"a,b,,c,,".split(",") → [a, b, , c]', 'split(",", -1) → [a, b, , c, , ]'], hl: [0, 2] } }, note: '"a,b,,c,,".split(",", -1) → [a, b, , c, , ]', m: ['—', '—', '—'] },
    { tag: 'PROBLEM', n: 'ReDoS', h: 'Catastrophic backtracking: when a regex never finishes',
      p: ['Nested quantifiers that can split the same text in many ways explode on input that almost matches. `(a+)+$` against `"aaaaaaaaaaaaaaaaaaaaaaaaaaaaa!"` fails, but only after trying every way to divide the 29 `a`s between the inner and outer `+`: about 2²⁹ paths. Each extra `a` doubles the time. Patterns like `(\\w+\\s?)*$`, `(.*a){20}` and `(x|x)*` have the same shape.',
        'When the input comes from users, that is a **ReDoS** (regular-expression denial of service): one request pins a CPU core for minutes. Defences: remove the ambiguity (`a+$` says the same thing), make inner parts **possessive** or **atomic** (`(?>a+)+$`, `\\w++`), bound input length before matching, and run untrusted patterns in an engine with linear-time guarantees such as Google’s **RE2/J**. Java has no match timeout; interrupting does not stop a running matcher either.'],
      c: ['warn', 'A nested quantifier over the same characters, like `(a+)+`, is exponential on near-miss input.'], bad: ['bt'], o: { mem: { c: ['(a+)+$ on "aaaa…a!" → 2ⁿ paths', 'each extra a → time × 2', 'fix: a+$ · (?>a+)+$ · length limit · RE2/J'], hl: [0, 2] } }, note: '(a+)+$ on 29 × a + "!"  ≈ 5 × 10⁸ backtracking steps', m: ['1', '2ⁿ', '—'] },
    { tag: 'CASE', n: 'Outages', h: 'Case: two outages caused by one regex each',
      p: ['In July 2016 Stack Overflow was down for 34 minutes. A post with about 20,000 consecutive whitespace characters hit a trimming regex `^[\\s\\u200c]+|[\\s\\u200c]+$`. For each starting position the second alternative scanned all the following spaces before failing at the non-space character, so the work was quadratic: roughly 200 million steps on the home page, on every load.',
        'In July 2019 Cloudflare deployed a WAF rule containing `.*(?:.*=.*)`. Its nested `.*`s backtracked catastrophically and drove CPU to 100% on every edge server worldwide for 27 minutes. Cloudflare’s fixes are the general lessons: CPU limits on matching, a linear-time engine for user-facing rules, and staged rollouts so a bad pattern cannot reach every machine at once.'],
      c: ['tip', 'Test patterns against long near-miss inputs, not just the happy path.'], bad: ['bt'], o: { mem: { c: ['2016 Stack Overflow: trailing-space trim, O(n²)', '2019 Cloudflare: .*(?:.*=.*), 100% CPU', 'lesson: bound input, linear engines, staged rollout'], hl: [0, 1] } }, note: '.*(?:.*=.*)   ·   ^[\\s\\u200c]+|[\\s\\u200c]+$', m: ['—', 'n² / 2ⁿ', '—'] },
    { tag: 'TRADE-OFF', n: 'When not', h: 'Regex, `String` methods or a real parser?',
      p: ['For a fixed substring use `contains`, `startsWith`, `indexOf`, `replace` (literal) or `strip`; they are faster and say what they mean. For character tests use `Character.isDigit` or `chars().allMatch`. For a small fixed format (a date, an id, a log prefix) a compiled `Pattern` constant with named groups is ideal: one line that documents the format.',
        'For nested or recursive formats (HTML, XML, JSON, SQL, programming languages) regex is the wrong tool: those need a parser (Jsoup, Jackson, a SAX/StAX parser, ANTLR). For email addresses, URLs and phone numbers, use a library or a deliberately loose check plus a confirmation step: the RFC 5322 email regex runs to thousands of characters and still rejects valid addresses.'],
      c: ['key', 'Literal → String methods; flat pattern → `Pattern` constant; nested structure → a parser.'], on: ['pat'], o: { mem: { c: ['contains / replace → literal', 'Pattern constant → flat formats', 'parser → HTML, JSON, SQL', 'library → email, URL, phone'], hl: [1] } }, note: 'line.contains("ERROR")  vs  ERROR_LINE.matcher(line).find()  vs  Jsoup.parse(html)', m: ['—', '—', '—'],
      table: [['Task', 'Tool'], ['Fixed substring', 'contains · indexOf · replace'], ['Trim, blank check', 'strip() · isBlank()'], ['Id, date, log prefix', 'static final Pattern'], ['CSV with quotes', 'a CSV library'], ['HTML / XML / JSON', 'a parser'], ['Email, URL, phone', 'library + loose check'], ['Untrusted patterns', 'RE2/J (linear time)']] },
    { tag: 'RECAP', n: 'Recap', h: 'Regex rules for production Java',
      p: ['Compile once (`static final Pattern`), use a `Matcher` per input, and pick `matches`, `lookingAt` or `find` deliberately. Double every backslash in Java strings, quote literal data with `Pattern.quote` and `Matcher.quoteReplacement`, and prefer named groups. Use `results()` and `replaceAll(Function)` (Java 9) instead of manual loops.',
        'Know your quantifiers: greedy gives back, reluctant grows, possessive never gives back. Lookarounds test context without consuming it. Flags change anchors, dots and case. Remember the `split` trailing-empty rule. Above all, avoid nested ambiguous quantifiers on untrusted input. Next lesson: locales, resource bundles, collation and the character encodings underneath all this text.'],
      c: ['key', 'Compiled, quoted, named, bounded: the four habits of safe regex code.'], on: ['pat', 'mat', 'grp', 'bt'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'static final Pattern · quote · (?<name>…) · no (a+)+', m: ['3', 'linear', 'Pattern: yes'],
      table: [['Rule', 'Example'], ['Compile once', 'static final Pattern P'], ['Whole vs part', 'matches() vs find()'], ['Double backslashes', '"\\\\d+"'], ['Name your groups', '(?<year>\\d{4})'], ['Literal data', 'Pattern.quote · quoteReplacement'], ['Keep empty fields', 'split(",", -1)'], ['No nested quantifiers', '(a+)+ → a+'], ['Untrusted input', 'length limit, RE2/J']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.regex.*;
import java.util.stream.*;

public class Main {
    private static final Pattern DATE = Pattern.compile("(?<year>\\\\d{4})-(?<month>\\\\d{2})-(?<day>\\\\d{2})");

    public static void main(String[] args) {
        String log = "deploy 2026-01-31 ok; rollback 2026-02-03 failed";
        Matcher m = DATE.matcher(log);
        while (m.find()) {
            System.out.println(m.group() + " at " + m.start() + " year=" + m.group("year") + " month=" + m.group(2));
        }
        System.out.println(DATE.matcher("2026-01-31").matches() + " " + DATE.matcher(log).matches() + " " + DATE.matcher(log).find());
        System.out.println(DATE.matcher(log).replaceAll("\${day}/\${month}/\${year}"));
        System.out.println(DATE.matcher(log).results().map(MatchResult::group).collect(Collectors.toList()));
        System.out.println(new TreeMap<>(DATE.namedGroups()));
        System.out.println(DATE.matcher(log).replaceAll(r -> r.group("year").substring(2)));

        Matcher twice = Pattern.compile("\\\\b(\\\\w+) \\\\1\\\\b").matcher("it is is fine");
        System.out.println(twice.find() ? "doubled: " + twice.group(1) : "none");

        String html = "<b>one</b> and <b>two</b>";
        System.out.println(html.replaceAll("<b>.*</b>", "X") + " | " + html.replaceAll("<b>.*?</b>", "X") + " | " + "aaa".matches("a*+a"));

        System.out.println("1234567".replaceAll("\\\\B(?=(\\\\d{3})+(?!\\\\d))", ","));
        Pattern strong = Pattern.compile("^(?=.*\\\\d)(?=.*[A-Z]).{8,}$");
        System.out.println(strong.matcher("Secret123").matches() + " " + strong.matcher("secret123").matches());
        System.out.println(Pattern.compile("^error", Pattern.CASE_INSENSITIVE | Pattern.MULTILINE)
                .matcher("ok\\nERROR disk\\nerror net").results().count());

        System.out.println(Arrays.toString("a,b,,c,,".split(",")) + " " + Arrays.toString("a,b,,c,,".split(",", -1)));
        System.out.println(Arrays.toString("a|b".split("|")) + " " + Arrays.toString("a|b".split(Pattern.quote("|"))));
        try {
            System.out.println("cost X".replaceAll("X", "$5"));
        } catch (IndexOutOfBoundsException e) {
            System.out.println("error: " + e.getMessage());
        }
        System.out.println("cost X".replaceAll("X", Matcher.quoteReplacement("$5")));
    }
}`, out: `2026-01-31 at 7 year=2026 month=01
2026-02-03 at 31 year=2026 month=02
true false true
deploy 31/01/2026 ok; rollback 03/02/2026 failed
[2026-01-31, 2026-02-03]
{day=3, month=2, year=1}
deploy 26 ok; rollback 26 failed
doubled: is
X | X and X | false
1,234,567
true false
2
[a, b, , c] [a, b, , c, , ]
[a, |, b] [a, b]
error: No group 5
cost $5` },
  quiz: [
    ['Which `Matcher` method requires the entire input to match?', ['find()', 'lookingAt()', 'matches()'], 2, 'matches() is whole-input; lookingAt() is prefix; find() searches.'],
    ['What does `"a,b,,".split(",")` return?', ['[a, b, , ]', '[a, b]', '[a, b, ]'], 1, 'split drops trailing empty strings unless you pass a negative limit.'],
    ['Why is `(a+)+$` dangerous on input like `"aaaa…a!"`?', ['It throws StackOverflowError at once', 'Backtracking tries exponentially many ways to split the a’s', 'It matches the wrong text'], 1, 'Nested quantifiers over the same characters cause catastrophic backtracking.'],
  ],
  cheat: ['static final Pattern P = Pattern.compile(re[, flags]); Pattern thread-safe, Matcher not.', 'matches() whole · lookingAt() prefix · find() next; String.matches recompiles each call.', 'Java doubles backslashes: regex \\d → "\\\\d". Pattern.quote(lit), Matcher.quoteReplacement(rep).', 'Groups: (…) numbered, (?:…) non-capturing, (?<name>…) named, \\1 back-ref; replace with $1 / ${name}.', 'Java 9: results(), replaceAll(Function); 8: asPredicate, splitAsStream; 11: asMatchPredicate; 20: namedGroups().', 'Greedy .* gives back · reluctant .*? grows · possessive .*+ / atomic (?>…) never gives back.', 'Lookarounds (?=…) (?!…) (?<=…) (?<!…): zero-width; keep lookbehinds short.', 'split drops trailing empties (use limit -1); (a+)+ is ReDoS: bound input, possessive, RE2/J.'],
}),
'i18n': lesson({
  min: 24,
  v: 'Java 18: UTF-8 default',
  learn: ['Build and use `Locale`s from BCP 47 tags (`Locale.forLanguageTag`, Java 19’s `Locale.of`) and know the default-locale categories', 'Avoid locale-sensitive bugs such as the Turkish dotless i by passing `Locale.ROOT` for machine text', 'Externalise messages in `ResourceBundle`s, understand the fallback chain, and know that `.properties` bundles are UTF-8 since Java 9', 'Explain `char` vs code point (UTF-16 surrogates), and compare text correctly with `Normalizer` and `Collator`', 'Convert between bytes and text with explicit `Charset`s, and recognise mojibake', 'Explain JEP 400 (Java 18): UTF-8 by default, and the `native.encoding` and `stdout.encoding` properties'],
  met: ['Locale', 'Code points', 'Bytes'],
  boxes: [['loc', 'Locale', 'globe', 'language · region · script'], ['bundle', 'ResourceBundle', 'folder', 'messages_de.properties'], ['text', 'Unicode text', 'code', 'code points · normalise · collate'], ['bytes', 'Charsets', 'chip', 'UTF-8 by default (Java 18)']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: '“hi 😀” FOUR WAYS', c: ['code points  4   (h, i, space, U+1F600)', 'chars        5   (😀 = surrogate pair D83D DE00)', 'UTF-8 bytes  7   (😀 = 4 bytes)', 'graphemes    4   (what a person counts)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One program, many languages and scripts',
      p: ['**Internationalisation** (i18n: i, 18 letters, n) is building software so it can work in any language and region without code changes. **Localisation** (l10n) is then supplying the translations and conventions for one market. The work is mostly discipline: no user-facing text in code, no assumption that a character is a byte, that upper-casing is universal, or that `compareTo` sorts names the way a reader expects.',
        'Java has had the tools since 1.1: `Locale`, `ResourceBundle`, `Collator`, `Normalizer`, `Charset`. The last lesson covered dates and numbers per locale. This one covers the rest: identifying a locale, externalising messages, what a Java `String` really stores, comparing and sorting text correctly, and the bytes underneath, including Java 18’s switch to **UTF-8 by default**.'],
      c: ['key', 'i18n is designing for any locale; l10n is filling in one. Bugs come from hidden defaults.'], on: ['loc', 'bundle', 'text', 'bytes'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'no text in code · no char = byte · no default locale · no compareTo for names', m: ['ROOT', '—', '—'] },
    { tag: 'CONCEPT', n: 'Locale', h: '`Locale` identifies a language, region and script',
      p: ['A `Locale` is an identifier, not a bundle of data: language (`de`), optional region (`DE`, `CH`), optional script (`Latn`, `Cyrl`) and variant or extensions. Build it from a **BCP 47** tag with `Locale.forLanguageTag("de-CH")` (what browsers send in `Accept-Language`), or with Java 19’s `Locale.of("de", "CH")`; the `new Locale(...)` constructors are deprecated since Java 19. `toLanguageTag()` gives `de-CH`, while `toString()` gives `de_CH`.',
        '`Locale.ROOT` is the neutral locale for machine text. `Locale.getDefault()` comes from the OS or `-Duser.language`/`-Duser.country`, and has two categories: `Locale.Category.DISPLAY` (language of UI text) and `FORMAT` (dates and numbers), so a user can read English menus with German number formats. `getDisplayLanguage(inLocale)` names the language in any language: German is “Deutsch” in German.'],
      c: ['tip', 'Parse incoming locales with `Locale.forLanguageTag`; send them with `toLanguageTag()`, never `toString()`.'], on: ['loc'], o: { mem: { c: ['forLanguageTag("de-DE") → de_DE', 'toLanguageTag() → de-DE', 'getDisplayLanguage(ENGLISH) → German', 'getDisplayLanguage(de) → Deutsch'], hl: [0, 1] } }, note: 'Locale de = Locale.forLanguageTag("de-DE");   // Locale.of("de", "DE") since Java 19', m: ['de-DE', '—', '—'], v: 'Java 19: Locale.of' },
    { tag: 'PROBLEM', n: 'Turkish i', h: 'The Turkish i: why case mapping needs a locale',
      p: ['Turkish has four i letters: dotted `i`/`İ` and dotless `ı`/`I`. So in a Turkish locale `"TITLE".toLowerCase()` is `"tıtle"` and `"title".toUpperCase()` is `"TİTLE"`. Code that upper-cases a keyword, an HTTP header, an enum name or a SQL fragment and compares it works everywhere except on a machine whose default locale is `tr`, where `"title".toUpperCase().equals("TITLE")` is false. Real bugs: broken `switch` on strings, enum `valueOf` failures, and failed config lookups.',
        'The no-argument `toLowerCase()` and `toUpperCase()` use the default locale. For identifiers, keys and protocol text, always write `toLowerCase(Locale.ROOT)`. `equalsIgnoreCase` and `String.CASE_INSENSITIVE_ORDER` compare per character without a locale, so they are safe for ASCII keywords. German has its own surprise: `"straße".toUpperCase()` is `"STRASSE"`, one character longer.'],
      c: ['warn', '`s.toUpperCase()` without a locale is a bug for any string a program compares; use `Locale.ROOT`.'], bad: ['loc'], o: { mem: { c: ['tr: "TITLE".toLowerCase() → "tıtle"', 'tr: "title".toUpperCase() → "TİTLE"', 'ROOT: "TITLE".toLowerCase() → "title"'], hl: [0, 1] } }, note: '"TITLE".toLowerCase(Locale.forLanguageTag("tr-TR")) → tıtle', m: ['tr', '—', '—'] },
    { tag: 'CONCEPT', n: 'ResourceBundle', h: '`ResourceBundle`: messages outside the code',
      p: ['User-facing text goes into bundles: `messages.properties` (default), `messages_de.properties`, `messages_de_CH.properties`, each mapping keys to text (`greet=Hallo, {0}`). `ResourceBundle.getBundle("messages", locale)` loads the most specific match and chains parents, so a key missing from `messages_de_CH` comes from `messages_de`, then from `messages`. A key missing everywhere throws `MissingResourceException`.',
        'The search order surprises people: for `de_CH` it tries `de_CH`, `de`, then the **default locale’s** bundles, then the base. So a French user on a server whose default locale is German gets German text if there is no French bundle. `ResourceBundle.Control.getNoFallbackControl(FORMAT_DEFAULT)` turns that step off. Bundles can also be classes (`ListResourceBundle`) when values are not strings; combine them with `MessageFormat` for placeholders.'],
      c: ['warn', 'The fallback chain includes the JVM default locale before the base bundle: set it deliberately on servers.'], on: ['bundle', 'loc'], f: [['loc', 'bundle', 'good', 'getBundle(base, locale)']], o: { mem: { c: ['messages_de_CH → messages_de → (default locale) → messages', 'greet=Hallo, {0}', 'missing key → MissingResourceException'], hl: [0] } }, note: 'ResourceBundle.getBundle("messages", Locale.forLanguageTag("de-CH")).getString("greet")', m: ['de-CH', '—', '—'] },
    { tag: 'VERSION', n: 'UTF-8 bundles', h: 'Properties bundles are UTF-8 since Java 9',
      p: ['Until Java 8, `PropertyResourceBundle` read `.properties` files as **ISO-8859-1**, so every non-Latin character had to be written as `\\u00e9` escapes, usually by running the `native2ascii` tool in the build. Teams forgot, and users saw `Ã©`. Java 9 (JEP 226) made property bundles read as **UTF-8**, falling back to ISO-8859-1 only if the file is not valid UTF-8; `native2ascii` was removed in Java 9.',
        'Note the scope: JEP 226 changed `ResourceBundle` loading. Plain `Properties.load(InputStream)` still reads ISO-8859-1; use `Properties.load(Reader)` with an explicit UTF-8 reader for your own config files. Spring’s `MessageSource` (`spring.messages.basename=messages`, `spring.messages.encoding=UTF-8`) wraps bundles with caching, `MessageFormat` arguments and a locale per request.'],
      c: ['tip', 'For your own properties files use `props.load(Files.newBufferedReader(path))`, which reads UTF-8.'], on: ['bundle', 'bytes'], o: { mem: { c: ['Java 8: bundles ISO-8859-1 + native2ascii', 'Java 9: bundles UTF-8 (JEP 226)', 'Properties.load(InputStream) → still ISO-8859-1'], hl: [1, 2] } }, note: 'Properties p = new Properties(); p.load(Files.newBufferedReader(path));   // UTF-8', m: ['—', '—', 'UTF-8'], v: 'Java 9: UTF-8 bundles' },
    { tag: 'THEORY', n: 'char ≠ character', h: 'A `char` is a UTF-16 code unit, not a character',
      p: ['Java strings are sequences of UTF-16 **code units** (`char`, 16 bits). Unicode has over 150,000 characters, identified by **code points** up to U+10FFFF, so the ones above U+FFFF, including most emoji and many CJK characters, take two `char`s: a **surrogate pair**. In `"hi 😀"`, `length()` is 5, `codePointCount(0, length())` is 4, and `charAt(3)` is `0xD83D`, half a character.',
        'So `substring`, `charAt` loops and `reverse` written per `char` can cut emoji in half and produce invalid text. Use `codePoints()` (an `IntStream`), `Character.charCount`, `offsetByCodePoints`, or `StringBuilder.reverse()` (which keeps pairs together). What a person sees as one character can even be several code points (a flag, a family emoji, `e` + accent): those are **grapheme clusters**, found with `BreakIterator.getCharacterInstance()` (full emoji support since Java 20) or the regex `\\X`.'],
      c: ['key', '`length()` counts UTF-16 units; use `codePointCount` or `codePoints()` when characters matter.'], on: ['text'], o: { mem: { c: ['"hi 😀".length() → 5', 'codePointCount → 4', 'charAt(3) → 0xD83D (high surrogate)', 'UTF-8 bytes → 7'], hl: [0, 1, 2] } }, note: '"hi \\uD83D\\uDE00".codePoints().count() → 4', m: ['—', '4', '7'] },
    { tag: 'CONCEPT', n: 'Normalisation', h: 'Equal-looking strings can have different code points',
      p: ['“é” can be one code point (U+00E9, precomposed) or two (`e` followed by U+0301 COMBINING ACUTE ACCENT). Both render the same, but `"caf\\u00e9".equals("cafe\\u0301")` is false and their lengths are 4 and 5. Text from macOS file names, copy-paste and different keyboards mixes both forms, so lookups, uniqueness checks and duplicate detection fail mysteriously.',
        '`java.text.Normalizer.normalize(s, Normalizer.Form.NFC)` converts to the composed form (`NFD` decomposes). Normalise at the boundary, typically to NFC, before storing, comparing or hashing user text. `NFKC`/`NFKD` also fold compatibility characters (`ﬁ` → `fi`, full-width digits → ASCII), which is useful for search and usernames but loses information, so do not apply it to text you display.'],
      c: ['tip', 'Normalise user text to NFC on input; then `equals`, `hashCode` and database uniqueness behave.'], bad: ['text'], o: { mem: { c: ['café (U+00E9) length 4', 'cafe + U+0301 length 5', 'equals → false', 'normalize(NFC) → equal'], hl: [2, 3] } }, note: 'Normalizer.normalize("cafe\\u0301", Normalizer.Form.NFC).equals("caf\\u00e9") → true', m: ['—', '4 vs 5', '—'] },
    { tag: 'CONCEPT', n: 'Collation', h: '`compareTo` is not alphabetical order; `Collator` is',
      p: ['`String.compareTo` compares UTF-16 code units, so all capitals sort before all lower-case letters (`"Zebra" < "apple"`) and accented letters sort after `z` (`"état"` after `"zebra"`). That is fine for map keys and binary search, and wrong for any list a person reads. Swedish puts `ä` after `z`; German puts it with `a`; that is a **locale** decision.',
        '`Collator.getInstance(locale)` implements the locale’s rules and is a `Comparator<Object>`, so `names.sort(Collator.getInstance(Locale.FRENCH))` sorts `[Apple, apple, eagle, état, zebra]` sensibly. **Strength** sets what counts as different: `PRIMARY` ignores case and accents (`état` = `etat`), `SECONDARY` adds accents, `TERTIARY` (default) adds case. Collators are not thread-safe; for sorting large lists, `getCollationKey` precomputes keys.'],
      c: ['key', 'Sort text for people with `Collator.getInstance(locale)`, not `compareTo` or `CASE_INSENSITIVE_ORDER`.'], on: ['text', 'loc'], o: { mem: { c: ['compareTo: [Apple, apple, eagle, zebra, état]', 'Collator FR: [apple, Apple, eagle, état, zebra]', 'PRIMARY: état = etat, Apple = apple'], hl: [0, 1] } }, note: 'words.sort(Collator.getInstance(Locale.FRENCH));', m: ['fr', '—', '—'] },
    { tag: 'THEORY', n: 'Charsets', h: 'Bytes are not text until you name the encoding',
      p: ['Files, sockets and databases store **bytes**; a **charset** maps between bytes and characters. UTF-8 uses 1 byte for ASCII, 2 for most European letters (`é`), 3 for most CJK and 4 for emoji, and is the web’s near-universal default. ISO-8859-1 maps 256 characters to one byte each; windows-1252 is its Microsoft cousin; UTF-16 uses 2 or 4 bytes per character.',
        'Every bytes ↔ text conversion takes a charset: `s.getBytes(StandardCharsets.UTF_8)`, `new String(bytes, StandardCharsets.UTF_8)`, `new InputStreamReader(in, UTF_8)`, `Files.readString(path)` (UTF-8). Decoding with the wrong charset gives **mojibake**: the UTF-8 bytes of “Café” read as ISO-8859-1 become `CafÃ©`. `StandardCharsets` constants (Java 7) avoid the checked `UnsupportedEncodingException` of the string-name overloads.'],
      c: ['key', 'Text has no encoding; bytes do. Name the charset at every conversion.'], on: ['bytes'], o: { mem: { c: ['"Café" UTF-8 → 5 bytes (é = C3 A9)', 'read as ISO-8859-1 → CafÃ©', 'emoji → 4 bytes'], hl: [0, 1] } }, note: 'new String("Café".getBytes(UTF_8), ISO_8859_1) → CafÃ©', m: ['—', '—', '5'] },
    { tag: 'VERSION', n: 'JEP 400', h: 'Java 18: UTF-8 by default (JEP 400)',
      p: ['Before Java 18 the **default charset** came from the operating system: UTF-8 on Linux and macOS, but windows-1252 (or another code page) on Windows. Every API that took no charset (`FileReader`, `FileWriter`, `String.getBytes()`, `new String(bytes)`, `Scanner(File)`, `PrintStream(File)`) produced files that read back wrong on another machine. Java 18’s **JEP 400** made `Charset.defaultCharset()` UTF-8 everywhere.',
        'The OS encoding is still available as the `native.encoding` system property, and `System.out`/`System.err` use `stdout.encoding`/`stderr.encoding` (Java 19), which follow the console, so a Windows console may still need `chcp 65001`. `-Dfile.encoding=COMPAT` restores the old behaviour during migration. `Files.newBufferedReader`, `readString` and `writeString` were already UTF-8 since Java 8 and 11. Upgrading from 17 to 21 or 25 on Windows is where JEP 400 bites.'],
      c: ['warn', 'Moving from 17 to 21+ on Windows changes what `FileReader` and `getBytes()` do; test files written by the old version.'], on: ['bytes'], o: { mem: { c: ['≤ 17: default charset from OS (windows-1252 on Windows)', '18+: UTF-8 everywhere', 'native.encoding → OS charset', 'stdout.encoding → console (19)'], hl: [0, 1] } }, note: 'Charset.defaultCharset() → UTF-8 (Java 18+)   ·   -Dfile.encoding=COMPAT restores the old default', m: ['—', '—', 'UTF-8'], v: 'Java 18 (JEP 400)' },
    { tag: 'CASE', n: 'Mojibake', h: 'Case: the CSV that turned “José” into “JosÃ©”',
      p: ['An export job writes a CSV with `new FileWriter(file)` on a Linux server (UTF-8). Finance opens it in Excel on Windows, which guesses windows-1252 for a CSV without a BOM: every `é` becomes `Ã©`. A fix in the Java code (“write windows-1252 instead”) then breaks the Linux import job and loses every character outside Latin-1, such as `ł` and `₹`.',
        'The real fix is to fix the contract: UTF-8 everywhere, stated explicitly (`Files.newBufferedWriter(path, UTF_8)`), plus a UTF-8 BOM (`\\uFEFF`) at the start of files meant for Excel, or an `.xlsx` export. In databases the same story appears as MySQL’s `utf8` (3 bytes max, no emoji) versus `utf8mb4`; and in HTTP as a missing `charset=UTF-8` in `Content-Type`.'],
      c: ['tip', 'When text looks like `Ã©`, UTF-8 bytes were decoded as Latin-1/windows-1252: find that decode.'], bad: ['bytes'], o: { mem: { c: ['write: UTF-8 (Linux default)', 'Excel reads: windows-1252', 'é (C3 A9) → Ã ©', 'fix: explicit UTF-8 + BOM or .xlsx'], hl: [2, 3] } }, note: 'Files.newBufferedWriter(path, StandardCharsets.UTF_8).write("\\uFEFF" + csv)', m: ['—', '—', '2 → 2'] },
    { tag: 'BRIDGE', n: 'In Spring', h: 'Locales in a web application',
      p: ['A web request carries the user’s preferences in `Accept-Language: de-CH, de;q=0.9, en;q=0.8`. `Locale.LanguageRange.parse(header)` and `Locale.lookup(ranges, supported)` pick the best supported locale. Spring MVC does this with a `LocaleResolver` (`AcceptHeaderLocaleResolver` by default, or cookie/session based), and `LocaleContextHolder.getLocale()` exposes it to services.',
        'Spring’s `MessageSource` then resolves `messageSource.getMessage("greet", new Object[] {name}, locale)` from bundles; Bean Validation messages (`{jakarta.validation.constraints.NotNull.message}`) are localised the same way. Keep APIs locale-neutral (ISO dates, codes, raw numbers) and localise only human-facing text, error messages and emails, which is where a `Locale` parameter belongs.'],
      c: ['key', 'Resolve the locale once per request, pass it explicitly, and keep machine data locale-free.'], on: ['loc', 'bundle'], o: { mem: { c: ['Accept-Language: de-CH, de;q=0.9, en;q=0.8', 'Locale.lookup(ranges, supported)', 'messageSource.getMessage(key, args, locale)'], hl: [1, 2] } }, note: 'Locale.lookup(Locale.LanguageRange.parse(header), supported)', m: ['de-CH', '—', 'UTF-8'] },
    { tag: 'RECAP', n: 'Recap', h: 'Text rules for global software',
      p: ['Identify locales with BCP 47 tags; pass `Locale.ROOT` for machine text and the user’s locale for human text; never call no-argument `toUpperCase`/`toLowerCase` on keys. Keep messages in `ResourceBundle`s (UTF-8 since Java 9) and know the fallback chain. A `char` is a UTF-16 unit: count code points, normalise to NFC, sort with a `Collator`.',
        'Bytes need a named charset; UTF-8 is the default since Java 18, with `native.encoding` for the OS value. That completes Module 16. The next module walks through Java 8 to 27 version by version, where many of the features seen so far (java.time, `Locale.of`, UTF-8 by default) appear in their release context.'],
      c: ['key', 'Explicit locale, explicit charset, normalised and collated text: no hidden defaults.'], on: ['loc', 'bundle', 'text', 'bytes'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'Locale.ROOT · ResourceBundle · codePoints · NFC · Collator · UTF-8', m: ['ROOT', 'NFC', 'UTF-8'],
      table: [['Rule', 'Example'], ['BCP 47 tags', 'Locale.forLanguageTag("de-CH")'], ['Keys: Locale.ROOT', 's.toUpperCase(Locale.ROOT)'], ['Messages in bundles', 'getBundle("messages", locale)'], ['Count code points', 's.codePointCount(0, s.length())'], ['Normalise input', 'Normalizer.normalize(s, NFC)'], ['Sort for people', 'list.sort(Collator.getInstance(l))'], ['Name the charset', 'new String(b, UTF_8)'], ['UTF-8 default', 'Java 18, JEP 400']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', local: 'locale data and console encodings in the browser JVM can differ from a real JDK', src: `import java.nio.charset.*;
import java.text.*;
import java.util.*;

public class Main {
    public static class Messages extends ListResourceBundle {
        protected Object[][] getContents() {
            return new Object[][] {{"greet", "Hello, {0}"}, {"bye", "Goodbye"}};
        }
    }

    public static class Messages_de extends ListResourceBundle {
        protected Object[][] getContents() {
            return new Object[][] {{"greet", "Hallo, {0}"}};
        }
    }

    public static void main(String[] args) {
        Locale de = Locale.forLanguageTag("de-DE"), tr = Locale.forLanguageTag("tr-TR");
        System.out.println(de + " " + de.toLanguageTag() + " " + de.getDisplayLanguage(Locale.ENGLISH) + " " + de.getDisplayLanguage(de));

        ResourceBundle b = ResourceBundle.getBundle("Main$Messages", de);
        System.out.println(MessageFormat.format(b.getString("greet"), "Asha") + " / " + b.getString("bye"));

        System.out.println("TITLE".toLowerCase(tr) + " " + "title".toUpperCase(tr) + " " + "TITLE".toLowerCase(Locale.ROOT)
                + " " + "title".toUpperCase(tr).equals("TITLE") + " " + "straße".toUpperCase(Locale.ROOT));

        String smile = "hi \\uD83D\\uDE00";
        System.out.println(smile.length() + " " + smile.codePointCount(0, smile.length()) + " "
                + smile.getBytes(StandardCharsets.UTF_8).length + " " + Integer.toHexString(smile.charAt(3)));

        String nfc = "caf\\u00e9", nfd = "cafe\\u0301";
        System.out.println(nfc.equals(nfd) + " " + nfc.length() + "/" + nfd.length() + " "
                + Normalizer.normalize(nfd, Normalizer.Form.NFC).equals(nfc));

        List<String> words = new ArrayList<>(List.of("zebra", "Apple", "\\u00e9tat", "apple", "eagle"));
        Collections.sort(words);
        System.out.println(words);
        Collator fr = Collator.getInstance(Locale.FRENCH);
        words.sort(fr);
        System.out.println(words);
        fr.setStrength(Collator.PRIMARY);
        System.out.println(fr.compare("\\u00e9tat", "etat") + " " + fr.equals("Apple", "apple"));

        byte[] utf8 = "Caf\\u00e9".getBytes(StandardCharsets.UTF_8);
        System.out.println(utf8.length + " " + new String(utf8, StandardCharsets.ISO_8859_1) + " " + new String(utf8, StandardCharsets.UTF_8));
        System.out.println(Charset.defaultCharset());
    }
}`, out: `de_DE de-DE German Deutsch
Hallo, Asha / Goodbye
tıtle TİTLE title false STRASSE
5 4 7 d83d
false 4/5 true
[Apple, apple, eagle, zebra, état]
[apple, Apple, eagle, état, zebra]
0 true
5 CafÃ© Café
UTF-8` },
  quiz: [
    ['What is `"hi 😀".length()`?', ['4', '5', '7'], 1, 'The emoji is above U+FFFF, so it takes two UTF-16 chars (a surrogate pair).'],
    ['Why use `toUpperCase(Locale.ROOT)` for a keyword?', ['It is faster', 'Without it, a Turkish default locale turns i into İ and comparisons fail', 'It removes accents'], 1, 'Case mapping is locale-sensitive; Locale.ROOT gives invariant results.'],
    ['What did JEP 400 change in Java 18?', ['Strings became UTF-8 internally', 'The default charset became UTF-8 on every platform', 'Properties files became UTF-8'], 1, 'Charset.defaultCharset() is UTF-8 everywhere since Java 18; bundles became UTF-8 in Java 9.'],
  ],
  cheat: ['Locale.forLanguageTag("de-CH") / Locale.of (19); toLanguageTag() for the wire; Locale.ROOT for machine text.', 'Default locale categories: DISPLAY (UI text) and FORMAT (dates, numbers).', 'Turkish i: toUpperCase()/toLowerCase() need Locale.ROOT for keys; equalsIgnoreCase is locale-free.', 'ResourceBundle chain: de_CH → de → default locale → base; missing key → MissingResourceException; UTF-8 bundles since 9.', 'char = UTF-16 unit; emoji = surrogate pair; codePoints(), codePointCount; graphemes: BreakIterator / \\X.', 'Normalizer.normalize(s, NFC) before equals/hash/store; NFKC folds compatibility forms.', 'Collator.getInstance(locale) to sort for people; strength PRIMARY/SECONDARY/TERTIARY; not thread-safe.', 'Name the charset: StandardCharsets.UTF_8; Java 18 JEP 400 UTF-8 default; native.encoding, stdout.encoding (19).'],
}),
};
