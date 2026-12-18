export default {
'java-time': [
  ['m', 'Which Java version introduced the `java.time` package?', ['Java 8', 'Java 5', 'Java 7', 'Java 11'], 0, 'java.time (JSR 310) arrived in Java 8, designed by the Joda-Time author Stephen Colebourne.'],
  ['m', 'What does a `java.util.Date` actually represent?', ['A calendar date with no time', 'A date-time in a specific zone', 'A local date-time', 'An instant: milliseconds since 1970-01-01T00:00Z'], 3, 'Despite its name, Date wraps a long of epoch milliseconds; toString just renders it in the default zone.'],
  ['m', 'What is `Calendar.JANUARY`?', ['0', '1', '-1', 'An enum constant'], 0, 'Calendar months are zero-based: JANUARY is 0 and DECEMBER is 11. java.time months are 1-based.'],
  ['m', 'Why is sharing one `SimpleDateFormat` across threads dangerous?', ['It throws ConcurrentModificationException', 'It is synchronized and slow', 'It leaks memory', 'It keeps mutable parsing state in fields, so concurrent calls corrupt each other silently'], 3, 'SimpleDateFormat stores a Calendar as a field; concurrent use gives wrong results without any exception. DateTimeFormatter is immutable and thread-safe.'],
  ['m', 'Which `java.time` type holds a birthday?', ['LocalDate', 'Instant', 'ZonedDateTime', 'LocalDateTime'], 0, 'A birthday is a calendar date with no time and no zone.'],
  ['m', 'Which type is a point on the UTC timeline?', ['LocalDateTime', 'LocalTime', 'YearMonth', 'Instant'], 3, 'Instant is machine time: seconds plus nanoseconds since the epoch.'],
  ['m', 'How is an `Instant` stored internally?', ['A double of seconds', 'A long of milliseconds', 'A long of seconds plus an int of nanoseconds', 'A String'], 2, 'seconds (long) + nanos (int) gives nanosecond precision over a huge range.'],
  ['m', 'What does `LocalDate.of(2026, 2, 30)` do?', ['Returns 2026-03-02', 'Returns 2026-02-28', 'Throws DateTimeException', 'Returns null'], 2, 'java.time validates fields strictly; only lenient Calendar rolls over.'],
  ['m', 'What does `LocalDate.now()` depend on?', ['The system clock and the JVM default time zone', 'Nothing: dates are global', 'Only the system clock in UTC', 'The locale'], 0, '“Today” differs by zone; now() uses the default zone unless you pass a Clock or ZoneId.'],
  ['m', 'Which call keeps the same moment and changes the wall-clock time?', ['withZoneSameLocal', 'atStartOfDay', 'toLocalDateTime', 'withZoneSameInstant'], 3, 'withZoneSameInstant converts the moment into another zone; withZoneSameLocal keeps the fields and moves the moment.'],
  ['m', 'What does `OffsetDateTime` lack compared with `ZonedDateTime`?', ['Nanosecond precision', 'A date part', 'Zone rules such as DST transitions', 'An offset'], 2, 'OffsetDateTime has a fixed ZoneOffset and no region, so it cannot follow DST changes.'],
  ['m', 'Which type best models a credit-card expiry “03/28”?', ['YearMonth', 'LocalDate', 'MonthDay', 'Instant'], 0, 'Expiry has a year and month but no meaningful day.'],
  ['m', 'Why is `d.plusDays(1);` on its own line a bug?', ['plusDays is deprecated', 'It throws if d is the last day of the month', 'It modifies d in place', 'LocalDate is immutable, so the returned date is discarded'], 3, 'All java.time types are immutable; keep the result: d = d.plusDays(1).'],
  ['m', 'What does `ZonedDateTime.equals` compare?', ['Local date-time, offset and zone', 'Only the instant', 'Only the local date-time', 'The toString output length'], 0, 'equals compares all state; use isEqual to compare moments.'],
  ['m', 'Which JDBC version can read `LocalDate` directly with `rs.getObject(col, LocalDate.class)`?', ['JDBC 3.0', 'JDBC 4.0', 'JDBC 4.2', 'Only via java.sql.Date'], 2, 'JDBC 4.2 (Java 8) added java.time support to setObject/getObject.'],
  ['m', 'How do you convert a legacy `Date` to `java.time`?', ['new Instant(date)', 'Instant.parse(date.toString())', 'LocalDate.from(date)', 'date.toInstant()'], 3, 'Java 8 added Date.toInstant() and Date.from(Instant) as bridges.'],
  ['m', 'Since Java 9, what precision does `Instant.now()` usually report?', ['Seconds', 'Milliseconds', 'Microseconds', 'Picoseconds'], 2, 'Java 9 improved Clock.systemUTC() to microseconds on most platforms (JDK-8068730); Java 8 gave milliseconds.'],
  ['m', 'Which call returns the last day of the month for a `LocalDate d`?', ['d.lastDay()', 'd.with(TemporalAdjusters.lastDayOfMonth())', 'd.plusMonths(1).minusDays(1)', 'd.withDayOfMonth(31)'], 1, 'TemporalAdjusters.lastDayOfMonth handles 28/29/30/31; withDayOfMonth(31) throws for short months.'],
  ['m', 'What does `ChronoUnit.DAYS.between(a, b)` count?', ['Days including both ends', 'Whole days from a (inclusive) to b (exclusive)', 'Calendar days rounded up', 'Business days'], 1, 'between/until count complete units with the end exclusive; the result is negative if b is before a.'],
  ['m', 'What is a `ZoneId` like `Europe/Berlin` backed by?', ['A fixed offset', 'The IANA time-zone database rules shipped with the JDK', 'The operating system locale', 'An NTP server'], 1, 'Region ids map to rules from the tz database (updated with JDK releases and the tzupdater tool).'],
  ['o', `LocalDate d = LocalDate.of(2026, 3, 31);
d.plusDays(1);
System.out.println(d);`, ['2026-04-01', '2026-03-31', '2026-03-32', 'Compile error'], 1, 'LocalDate is immutable; the new date from plusDays was thrown away.'],
  ['o', `System.out.println(LocalDate.of(2024, 2, 29).plusYears(1));`, ['2025-03-01', 'DateTimeException', '2025-02-28', '2025-02-29'], 2, 'Year arithmetic clamps 29 February to 28 February in a non-leap year.'],
  ['o', `LocalDate d = LocalDate.of(2026, 1, 31);
System.out.println(d.plusMonths(1).plusMonths(1) + " " + d.plusMonths(2));`, ['2026-03-31 2026-03-31', '2026-03-28 2026-03-28', '2026-03-03 2026-03-31', '2026-03-28 2026-03-31'], 3, 'The first step clamps to Feb 28, and the clamped day carries on to Mar 28; one plusMonths(2) lands on Mar 31.'],
  ['o', `System.out.println(LocalTime.of(22, 30).plusHours(3));`, ['01:30', '25:30', 'DateTimeException', '22:30'], 0, 'LocalTime wraps around midnight; there is no date to carry into.'],
  ['o', `System.out.println(Instant.ofEpochSecond(0).plus(90, ChronoUnit.MINUTES));`, ['1970-01-01T01:30Z', '1970-01-01T01:30:00Z', '1970-01-01T00:90:00Z', '5400'], 1, 'Instant.toString always prints seconds and uses Z for UTC.'],
  ['o', `try {
    System.out.println(Instant.EPOCH.plus(1, ChronoUnit.MONTHS));
} catch (UnsupportedTemporalTypeException e) {
    System.out.println("unsupported");
}`, ['1970-02-01T00:00:00Z', '1970-01-31T00:00:00Z', 'unsupported', '1970-01-01T00:00:00Z'], 2, 'An Instant has no calendar, so month units are unsupported; only exact units up to DAYS work.'],
  ['o', `Instant i = Instant.ofEpochSecond(0);
ZonedDateTime a = i.atZone(ZoneOffset.UTC);
ZonedDateTime b = i.atZone(ZoneId.of("Asia/Tokyo"));
System.out.println(a.isEqual(b) + " " + a.equals(b) + " " + b.getHour());`, ['true true 0', 'true false 9', 'false false 9', 'true false 0'], 1, 'Same instant, so isEqual is true; the zones differ, so equals is false; Tokyo is UTC+9.'],
  ['o', `ZonedDateTime t = ZonedDateTime.of(2026, 1, 10, 12, 0, 0, 0, ZoneId.of("Europe/London"));
ZoneId k = ZoneId.of("Asia/Kolkata");
System.out.println(t.withZoneSameInstant(k).toLocalTime() + " " + t.withZoneSameLocal(k).toLocalTime());`, ['12:00 17:30', '17:30 12:00', '17:30 17:30', '06:30 12:00'], 1, 'London is UTC+0 in January, Kolkata is UTC+5:30: same instant shows 17:30; same local keeps 12:00.'],
  ['o', `Calendar c = new GregorianCalendar(2026, 1, 1);
System.out.println(c.get(Calendar.MONTH) + " " + (c.get(Calendar.MONTH) == Calendar.FEBRUARY));`, ['2 true', '2 false', '1 false', '1 true'], 3, 'Month 1 in Calendar is February, because months are zero-based.'],
  ['o', `System.out.println(ChronoUnit.DAYS.between(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 3, 1)));`, ['59', '60', '58', '2'], 0, '31 days of January plus 28 of February; the end date is exclusive.'],
  ['o', `LocalDate d = LocalDate.of(2028, 2, 10);
System.out.println(d.with(TemporalAdjusters.lastDayOfMonth()));`, ['2028-02-28', '2028-03-01', '2028-02-29', '2028-02-30'], 2, '2028 is a leap year, so February has 29 days.'],
  ['o', `System.out.println(LocalDateTime.of(2026, 5, 1, 8, 0) + " " + LocalTime.of(8, 0, 5));`, ['2026-05-01T08:00:00 08:00:05', '2026-05-01T08:00 08:00:05', '2026-05-01 08:00 08:00:05', '2026-05-01T08:00 08:00'], 1, 'toString omits seconds when they and the nanos are zero, but prints them when non-zero.'],
  ['t', 'Why was `java.util.Date` replaced, and what are its main design flaws?', 'Date is misnamed: it is an instant (epoch milliseconds), yet toString renders it in the JVM default zone, its deprecated constructors take year-1900 and zero-based months, and it is mutable, so a Date handed to a map key, a getter or another thread can be changed underneath you. java.sql.Date and Timestamp extend it and break equals symmetry.\nCalendar kept zero-based months, added lenient roll-over and is also mutable; SimpleDateFormat is not thread-safe. java.time (Java 8) replaces all three with immutable, thread-safe value types, 1-based months, strict validation and one type per concept (Instant, LocalDate, ZonedDateTime and so on).'],
  ['t', 'Explain the difference between `Instant` and `LocalDateTime`.', 'An Instant is machine time: a point on the UTC timeline stored as seconds plus nanoseconds since 1970-01-01T00:00Z. It is the same everywhere and compares by number, but has no year, month or weekday until you apply a zone.\nA LocalDateTime is human time: calendar and clock fields with no zone or offset, so it is not a moment at all. “2026-03-29T02:30” happens at different instants in every zone and does not exist in Berlin that night. Converting between them always needs a ZoneId: instant.atZone(z).toLocalDateTime() or ldt.atZone(z).toInstant().'],
  ['t', 'When would you use `ZonedDateTime` rather than `OffsetDateTime`?', 'ZonedDateTime carries a region ZoneId whose rules give the offset for each date, so arithmetic across a DST change or a political rule change gets the right offset. Use it for scheduling and calendar arithmetic in a place, like a meeting every Monday at 09:00 Europe/Berlin.\nOffsetDateTime has a fixed offset and no rules. It is exactly what an ISO-8601 timestamp, a JSON API or a database TIMESTAMP WITH TIME ZONE column holds, so it is the natural type on the wire and in storage for moments that already happened. Adding months to it keeps the old offset, which is wrong for future local events.'],
  ['t', 'Is “store everything in UTC” always correct? Explain.', 'For past events, yes: a login or payment happened at one instant, so store an Instant or a UTC timestamp and convert to the viewer’s zone only for display.\nFor future events in a place it can be wrong. If you convert a 09:00 Berlin meeting next year into a UTC instant and Germany later changes its DST rules (the tz database changes several times a year somewhere), the stored instant now shows the meeting at 08:00 or 10:00. Store the local date-time plus the zone id and compute the instant when needed, so the latest rules are applied.'],
  ['t', 'What does immutability give `java.time`, and what bug does it invite?', 'Immutable value types are thread-safe without locking, safe as HashMap keys and constants, and can be shared freely: a method receiving a LocalDate cannot change the caller’s value. Formatters can be static final constants for the same reason.\nThe bug is ignoring the return value. d.plusDays(1); on its own line creates a new date and discards it, so d is unchanged. Write d = d.plusDays(1) or chain calls. Static analysis (IntelliJ, Error Prone’s CheckReturnValue) warns about it, and interviewers use it as a trick question.'],
  ['t', 'Explain how `plusMonths` handles 31 January and why it matters.', 'java.time month arithmetic adds to the month field and then clamps the day to the last valid day: 2026-01-31 plus one month is 2026-02-28, and 29 February plus one year is 28 February. It never overflows into the next month like lenient Calendar did.\nThe consequence is that month arithmetic is not reversible or associative: plusMonths(1).minusMonths(1) gives 28 January, and two plusMonths(1) calls give 28 March while plusMonths(2) gives 31 March. Billing systems must therefore compute each period from the original anchor date (start.plusMonths(n)) rather than repeatedly adding one month.'],
  ['t', 'How do you bridge legacy date APIs and `java.time`?', 'Java 8 added conversion methods to the old types: Date.toInstant() and Date.from(Instant); GregorianCalendar.toZonedDateTime() and GregorianCalendar.from(ZonedDateTime); TimeZone.toZoneId(); java.sql.Date.valueOf(LocalDate)/toLocalDate() and Timestamp.valueOf(LocalDateTime)/toLocalDateTime().\nThe pattern is to convert at the boundary where a legacy value enters, use java.time inside, and convert back only for an old API that demands it. For databases, JDBC 4.2 drivers support setObject and getObject(col, LocalDate.class) directly, JPA 2.2 and Hibernate map java.time natively, and Jackson needs the JavaTimeModule (Spring Boot registers it).'],
  ['t', 'Why can two `ZonedDateTime` values be `isEqual` but not `equals`, and how does it affect collections?', 'equals compares the full state: local date-time, offset and zone id. isEqual, isBefore and isAfter compare only the instant. 13:30 in Kolkata and 03:00 in New York on the same day are the same moment but different state, so isEqual is true and equals is false.\nIn a HashSet or as HashMap keys, the same moment in two zones counts as two entries, which breaks deduplication of events from different sources. Normalise first: convert to Instant, or withZoneSameInstant(ZoneOffset.UTC), before using values as keys or comparing them for “same moment”.'],
  ['t', 'Which `java.time` type would you choose for: a log timestamp, opening hours, a monthly report, a recurring anniversary?', 'A log timestamp is a moment comparable across machines: Instant. Opening hours are a wall-clock rule repeated every day in every branch: LocalTime (perhaps with a DayOfWeek). A monthly report covers a year and month with no day: YearMonth, which has atDay(1) and atEndOfMonth().\nA recurring anniversary is a month and day with no year: MonthDay, which you combine with a Year via atYear(y) (it clamps 29 February in non-leap years). Picking the narrowest type documents intent and prevents fake values such as day 1 standing in for “the whole month”.'],
  ['t', 'What is the tz database, and why does a Java runtime need updates for it?', 'The IANA time-zone database records the offset history and DST rules for each region (Europe/Berlin, Asia/Kolkata and so on). ZoneId region ids resolve through ZoneRules built from a copy of that database bundled in the JDK (tzdb.dat).\nGovernments change rules often, sometimes with weeks of notice, so an old JDK computes wrong local times for affected zones. JDK updates ship new tzdata, and Oracle’s TZUpdater tool can patch a runtime in place. This is also why future local appointments should be stored as local time plus zone id, not as a precomputed instant.'],
  ['c', 'Age in whole years', 'Write `class Ages` with `static long age(java.time.LocalDate born, java.time.LocalDate today)` returning the age in completed years, and `static boolean isAdult(java.time.LocalDate born, java.time.LocalDate today)` true when the age is at least 18.', `class Ages {
    static long age(java.time.LocalDate born, java.time.LocalDate today) {
        return today.getYear() - born.getYear();
    }
    static boolean isAdult(java.time.LocalDate born, java.time.LocalDate today) {
        return age(born, today) > 18;
    }
}`, `LocalDate leap = LocalDate.of(2000, 2, 29);
checkEq(25L, Ages.age(leap, LocalDate.of(2026, 2, 28)), "birthday not reached yet");
checkEq(26L, Ages.age(leap, LocalDate.of(2026, 3, 1)), "birthday passed");
checkEq(0L, Ages.age(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 12, 31)), "same year");
check(Ages.isAdult(LocalDate.of(2008, 5, 1), LocalDate.of(2026, 5, 1)), "18 exactly is adult");
check(!Ages.isAdult(LocalDate.of(2008, 5, 2), LocalDate.of(2026, 5, 1)), "one day short");`, `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

class Ages {
    static long age(LocalDate born, LocalDate today) {
        return ChronoUnit.YEARS.between(born, today);
    }
    static boolean isAdult(LocalDate born, LocalDate today) {
        return age(born, today) >= 18;
    }
}`],
  ['c', 'Last business day', 'Write `class Payday` with `static java.time.LocalDate lastBusinessDay(java.time.YearMonth ym)` returning the last day of the month, moved back to Friday when it falls on a Saturday or Sunday.', `class Payday {
    static java.time.LocalDate lastBusinessDay(java.time.YearMonth ym) {
        return ym.atEndOfMonth();
    }
}`, `checkEq(LocalDate.of(2026, 1, 30), Payday.lastBusinessDay(YearMonth.of(2026, 1)), "Jan 31 2026 is a Saturday");
checkEq(LocalDate.of(2026, 5, 29), Payday.lastBusinessDay(YearMonth.of(2026, 5)), "May 31 2026 is a Sunday");
checkEq(LocalDate.of(2026, 6, 30), Payday.lastBusinessDay(YearMonth.of(2026, 6)), "June 30 2026 is a Tuesday");
checkEq(LocalDate.of(2028, 2, 29), Payday.lastBusinessDay(YearMonth.of(2028, 2)), "leap February, a Tuesday");`, `import java.time.*;
import java.time.temporal.TemporalAdjusters;

class Payday {
    static LocalDate lastBusinessDay(YearMonth ym) {
        LocalDate d = ym.atEndOfMonth();
        DayOfWeek w = d.getDayOfWeek();
        if (w == DayOfWeek.SATURDAY || w == DayOfWeek.SUNDAY) {
            d = d.with(TemporalAdjusters.previous(DayOfWeek.FRIDAY));
        }
        return d;
    }
}`],
  ['c', 'Same moment, local clock', 'Write `class Moments` with `static java.time.LocalTime clockIn(java.time.Instant at, String zone)` returning the wall-clock time of `at` in the zone with that id, and `static boolean sameMoment(java.time.ZonedDateTime a, java.time.ZonedDateTime b)` true when both are the same instant, whatever their zones.', `class Moments {
    static java.time.LocalTime clockIn(java.time.Instant at, String zone) {
        return java.time.LocalTime.ofInstant(at, java.time.ZoneOffset.UTC);
    }
    static boolean sameMoment(java.time.ZonedDateTime a, java.time.ZonedDateTime b) {
        return a.equals(b);
    }
}`, `Instant i = Instant.ofEpochSecond(1_800_000_000L);
checkEq(LocalTime.of(13, 30), Moments.clockIn(i, "Asia/Kolkata"), "Kolkata is UTC+5:30");
checkEq(LocalTime.of(3, 0), Moments.clockIn(i, "America/New_York"), "New York in January is UTC-5");
checkEq(LocalTime.of(8, 0), Moments.clockIn(i, "UTC"), "UTC itself");
check(Moments.sameMoment(i.atZone(ZoneId.of("Asia/Tokyo")), i.atZone(ZoneOffset.UTC)), "same instant, different zones");
check(!Moments.sameMoment(i.atZone(ZoneOffset.UTC), i.plusSeconds(1).atZone(ZoneOffset.UTC)), "one second apart");`, `import java.time.*;

class Moments {
    static LocalTime clockIn(Instant at, String zone) {
        return at.atZone(ZoneId.of(zone)).toLocalTime();
    }
    static boolean sameMoment(ZonedDateTime a, ZonedDateTime b) {
        return a.isEqual(b);
    }
}`],
],
'duration-period-zones': [
  ['m', 'What does a `Duration` measure?', ['Years, months and days', 'A time zone offset', 'A calendar date', 'An exact amount of time in seconds and nanoseconds'], 3, 'Duration is time-based; Period is the date-based counterpart.'],
  ['m', 'What does a `Period` hold?', ['Seconds and nanos', 'A start and an end instant', 'Total days only', 'Years, months and days as separate fields'], 3, 'Period keeps three independent fields and does not convert between them.'],
  ['m', 'How long is `Duration.ofDays(1)`?', ['Always exactly 24 hours', 'One calendar day, 23–25 hours', 'Depends on the default zone', '86,401 seconds in leap-second years'], 0, 'Duration.ofDays is shorthand for 24 hours; it knows nothing about calendars.'],
  ['m', 'What does `Duration.ofMinutes(90).toString()` print?', ['PT1H30M', '90M', 'P1H30M', '01:30'], 0, 'ISO-8601 durations start with P, and T introduces the time part.'],
  ['m', 'Which method gives the minutes part (0–59) of a `Duration`?', ['toMinutes()', 'getMinutes()', 'minutes()', 'toMinutesPart()'], 3, 'toMinutesPart (Java 9) is the display part; toMinutes is the total.'],
  ['m', 'Which two-argument method can NOT take two `LocalDate`s?', ['Period.between', 'ChronoUnit.DAYS.between', 'Duration.between', 'LocalDate.until'], 2, 'Duration.between needs time-based temporals (it asks for seconds); LocalDate has none and throws UnsupportedTemporalTypeException.'],
  ['m', 'What does `Period.ofMonths(14).normalized()` return?', ['P1Y2M', 'P14M', 'P426D', 'P1Y2M0D'], 0, 'normalized folds months into years; days are never folded.'],
  ['m', 'In a zone with DST, how long is the spring-forward calendar day?', ['24 hours', '25 hours', '22 hours', '23 hours'], 3, 'One local hour is skipped, so the day has 23 hours.'],
  ['m', 'What does `LocalDateTime.of(2026, 3, 29, 2, 30).atZone(ZoneId.of("Europe/Berlin"))` return?', ['It throws DateTimeException', '2026-03-29T02:30+01:00', '2026-03-29T03:30+02:00', '2026-03-29T01:30+01:00'], 2, 'In a gap the local time is shifted forward by the length of the gap.'],
  ['m', 'Which offset does `atZone` choose for a local time in a DST overlap?', ['The earlier offset', 'The later offset', 'UTC', 'It throws'], 0, 'The earlier offset is the default; withLaterOffsetAtOverlap() picks the other.'],
  ['m', 'What does `zone.getRules().getValidOffsets(ldt)` return for a time in a gap?', ['One offset', 'Two offsets', 'An empty list', 'null'], 2, 'Empty in a gap, two in an overlap, one otherwise.'],
  ['m', 'Why avoid `ZoneId.of("IST")`?', ['It is deprecated', 'It is slower', 'It ignores DST', 'Three-letter abbreviations are ambiguous and not accepted without an alias map'], 3, 'IST means India, Ireland or Israel; use region ids like Asia/Kolkata.'],
  ['m', 'What is the difference between `ZoneOffset` and a region `ZoneId`?', ['A ZoneOffset is fixed; a region ZoneId has rules that change the offset over time', 'None', 'ZoneOffset supports DST', 'Region ids are always UTC'], 0, 'ZoneOffset is a ZoneId subclass with one constant offset; regions resolve through ZoneRules.'],
  ['m', 'What does `Clock.fixed(instant, zone)` do?', ['Returns the system clock in that zone', 'Ticks once per second', 'Corrects for NTP drift', 'Always reports the same instant'], 3, 'A fixed clock is the standard test double for time.'],
  ['m', 'Which interface, added in Java 17, supplies only the current instant?', ['TimeSource', 'InstantSource', 'Supplier<Instant>', 'Ticker'], 1, 'java.time.InstantSource has instant() and millis(); Clock implements it.'],
  ['m', 'Which call should measure how long a method took?', ['Instant.now() before and after', 'System.currentTimeMillis() deltas', 'System.nanoTime() deltas', 'LocalTime.now() deltas'], 2, 'nanoTime is monotonic; the wall clock can jump with NTP or manual changes.'],
  ['m', 'Which amount fits “this password-reset link is valid for 24 hours”?', ['Period.ofDays(1)', 'Duration.ofHours(24)', 'ChronoUnit.DAYS', 'LocalTime.of(24, 0)'], 1, 'A validity window is physical time: Duration.'],
  ['m', 'Which amount fits “the subscription renews in one month”?', ['Duration.ofDays(30)', 'Period.ofMonths(1)', 'Duration.ofDays(31)', 'ChronoUnit.MONTHS.getDuration()'], 1, 'A month is a calendar unit with variable length: Period.'],
  ['m', 'How many seconds does every day have in `Instant` arithmetic?', ['86,400', '86,401 on leap-second days', '86,399 or 86,400', 'It depends on the zone'], 0, 'java.time uses a smoothed UTC time scale, so leap seconds never appear.'],
  ['m', 'Where do Spring components usually get a `Clock` from?', ['Clock.systemDefaultZone() called inline', 'A @Bean Clock injected by constructor', 'A static field in a util class', 'System properties'], 1, 'Declaring Clock as a bean lets tests replace it with Clock.fixed.'],
  ['o', `Duration d = Duration.ofMinutes(135);
System.out.println(d.toHours() + " " + d.toMinutes());`, ['2 15', '2 135', '2.25 135', '135 2'], 1, 'toHours and toMinutes are both totals: 2 whole hours, 135 minutes.'],
  ['o', `System.out.println(Duration.ofSeconds(3725).toHoursPart() + ":" + Duration.ofSeconds(3725).toMinutesPart() + ":" + Duration.ofSeconds(3725).toSecondsPart());`, ['1:2:5', '1:62:3725', '0:62:5', '1:02:05'], 0, '3725 s = 1 h 2 min 5 s; the part getters return ints, so there is no zero padding.'],
  ['o', `Period p = Period.between(LocalDate.of(2026, 1, 15), LocalDate.of(2026, 3, 10));
System.out.println(p + " " + p.getDays());`, ['P54D 54', 'P1M23D 54', 'P1M23D 23', 'P2M-5D -5'], 2, 'One month to 15 February, then 23 days to 10 March; getDays is just the day field.'],
  ['o', `System.out.println(Period.ofDays(45).normalized());`, ['P1M15D', 'P1M14D', 'P6W3D', 'P45D'], 3, 'normalized only folds months into years; days stay days because months vary in length.'],
  ['o', `ZonedDateTime sat = ZonedDateTime.of(2026, 3, 7, 12, 0, 0, 0, ZoneId.of("America/New_York"));
System.out.println(Duration.between(sat, sat.plusDays(1)).toHours());`, ['24', '25', '23', '0'], 2, 'US clocks spring forward on Sunday 8 March 2026, so that calendar day is 23 hours long.'],
  ['o', `ZoneId ny = ZoneId.of("America/New_York");
System.out.println(LocalDateTime.of(2026, 3, 8, 2, 15).atZone(ny).toLocalTime());`, ['02:15', '03:15', '01:15', 'DateTimeException'], 1, '02:00–02:59 does not exist that night; the time is shifted forward by the one-hour gap.'],
  ['o', `ZonedDateTime t = LocalDateTime.of(2026, 11, 1, 1, 30).atZone(ZoneId.of("America/New_York"));
System.out.println(t.getOffset() + " " + t.withLaterOffsetAtOverlap().getOffset());`, ['-05:00 -04:00', '-04:00 -04:00', '-04:00 -05:00', '-05:00 -05:00'], 2, '01:30 happens twice when the clocks fall back; the default is the earlier offset (EDT, -04:00).'],
  ['o', `Clock c = Clock.fixed(Instant.parse("2026-06-30T22:00:00Z"), ZoneId.of("Asia/Tokyo"));
System.out.println(LocalDate.now(c) + " " + LocalDate.now(c.withZone(ZoneOffset.UTC)));`, ['2026-06-30 2026-06-30', '2026-07-01 2026-06-30', '2026-07-01 2026-07-01', '2026-06-30 2026-07-01'], 1, '22:00 UTC is 07:00 the next day in Tokyo (UTC+9); “today” depends on the clock’s zone.'],
  ['o', `System.out.println(Duration.between(LocalTime.of(23, 0), LocalTime.of(1, 0)));`, ['PT2H', 'PT22H', 'DateTimeException', 'PT-22H'], 3, 'LocalTime has no date, so 01:00 is 22 hours before 23:00 and the result is negative.'],
  ['o', `System.out.println(Duration.ofDays(1).equals(Duration.ofHours(24)) + " " + Period.ofMonths(12).equals(Period.ofYears(1)));`, ['true true', 'true false', 'false false', 'false true'], 1, 'Durations are stored as seconds, so they are equal; Period compares its three fields and P12M is not P1Y.'],
  ['o', `System.out.println(LocalDateTime.of(2026, 3, 28, 12, 0).plusHours(24));`, ['2026-03-29T13:00', '2026-03-29T11:00', '2026-03-29T12:00', '2026-03-28T12:00'], 2, 'LocalDateTime has no zone, so it knows nothing of the Berlin DST change and just adds 24 clock hours.'],
  ['o', `Clock base = Clock.fixed(Instant.parse("2026-01-01T00:00:00Z"), ZoneOffset.UTC);
Clock later = Clock.offset(base, Duration.ofDays(15));
System.out.println(Duration.between(Instant.now(base), Instant.now(later)).toDays() + " " + LocalDate.now(later));`, ['15 2026-01-16', '15 2026-01-15', '0 2026-01-01', '14 2026-01-16'], 0, 'Clock.offset shifts every reading of the base clock by the duration.'],
  ['t', 'Explain the difference between `Duration` and `Period` with an example where they give different results.', 'Duration is an exact amount of time stored as seconds plus nanoseconds (PT24H); Period is a calendar amount stored as independent years, months and days (P1D). For dates without zones they rarely conflict, but on a ZonedDateTime they diverge whenever a calendar day is not 24 hours long.\nIn Berlin, Saturday 28 March 2026 12:00 plus Period.ofDays(1) is Sunday 12:00, only 23 hours later, because the clocks jumped forward that night. Plus Duration.ofDays(1) is Sunday 13:00, exactly 24 hours later. Use Period for “same time tomorrow” and Duration for “valid for 24 hours”.'],
  ['t', 'What happens when you create a `ZonedDateTime` for a local time in a DST gap or overlap?', 'In a gap (spring forward) the local time does not exist; java.time shifts it forward by the length of the gap, so 02:30 in Berlin on 29 March 2026 becomes 03:30+02:00. No exception is thrown; ZonedDateTime.ofStrict rejects such input if you prefer.\nIn an overlap (fall back) the local time occurs twice; atZone chooses the earlier offset (summer time), and withLaterOffsetAtOverlap selects the second occurrence. ZoneRules.getValidOffsets(ldt) lets code detect both cases: an empty list for a gap, two offsets for an overlap.'],
  ['t', 'How do you make code that depends on the current time testable?', 'Treat time as a dependency: give the class a java.time.Clock (or the Java 17 InstantSource) through its constructor and call Instant.now(clock), LocalDate.now(clock) and so on instead of the static no-argument now(). In production pass Clock.systemUTC(), typically as a Spring @Bean.\nTests pass Clock.fixed(instant, zone) to pin the exact moment, including awkward ones like 23:59:59 on 31 December or just before a DST transition, and Clock.offset(fixed, duration) to move time forward. No sleeping, no static mocking, and the tests are deterministic on any machine and in any zone.'],
  ['t', 'Why should you not measure elapsed time with `System.currentTimeMillis()`?', 'currentTimeMillis and Instant.now read the wall clock, which can be adjusted at any moment: NTP slews or steps it, an administrator changes it, a virtual machine resumes after a pause. The difference between two readings can be negative or far too large, which breaks timeouts, metrics and rate limiters.\nSystem.nanoTime is monotonic within a JVM: its origin is arbitrary and meaningless as a date, but differences between readings are reliable elapsed times. Use Duration.ofNanos(t1 - t0) to report them, Instant for “when”, and JMH for proper benchmarks.'],
  ['t', 'Why are three-letter time-zone abbreviations dangerous, and what should you use?', 'Abbreviations are not unique: IST is India, Ireland and Israel Standard Time; CST is US Central and China Standard; BST is British Summer and Bangladesh. They also mix up a zone with a season (EST versus EDT). java.time rejects them in ZoneId.of unless you pass ZoneId.SHORT_IDS, which maps a few to fixed choices.\nUse IANA region ids such as Asia/Kolkata, Europe/Dublin or America/Chicago, which carry the full offset history and future rules. For fixed offsets on the wire use ZoneOffset or the numeric offset in ISO-8601 strings.'],
  ['t', 'Why can `Period.between(a, b).getDays()` mislead, and how do you get the total number of days?', 'A Period keeps years, months and days as separate fields and never converts between them, because months and years have no fixed number of days. Period.between(2024-11-20, 2026-01-31) is P1Y2M11D, so getDays() returns 11 and getMonths() returns 2, not totals.\nFor a total in one unit use ChronoUnit.DAYS.between(a, b) (437 here) or a.until(b, ChronoUnit.DAYS); toTotalMonths() gives total months. Code that computes ages or overdue days from getDays() is a common bug that tests with nearby dates do not catch.'],
  ['t', 'A nightly job runs at 02:30 Europe/Berlin. What can go wrong and how do you fix it?', 'Twice a year the local time misbehaves. In March 02:30 does not exist, so a cron trigger at that time is skipped for the night. In October 02:30 happens twice, so a naive scheduler may run the job twice, for example sending duplicate invoices.\nFixes: schedule at a local time that exists exactly once per day (04:00 is outside the European and US transition windows), or schedule in UTC if the business does not care about local time; make the job idempotent anyway, since retries and multiple instances can also double-run it; and log instants with offsets so incidents can be reconstructed.'],
  ['t', 'Does `java.time` handle leap seconds?', 'java.time defines its own time scale (the Java Time-Scale) which follows UTC but spreads each leap second over the last 1000 seconds of the day (UTC-SLS). So every day in Instant and Duration arithmetic has exactly 86,400 seconds and a leap second never appears as 23:59:60.\nThis keeps arithmetic simple and matches how most operating systems and NTP setups smear leap seconds. Applications needing true TAI or UTC with leap seconds (astronomy, some telecoms) use ThreeTen-Extra’s UtcInstant and TaiInstant. In practice, leap seconds are scheduled to stop by 2035.'],
  ['t', 'How do Spring Boot configuration properties express durations and periods?', 'Spring Boot converts property strings to java.time.Duration and Period automatically. Durations accept simple forms like 30s, 500ms, 5m, 2h or 1d and ISO-8601 such as PT5M; a plain number uses the default unit (milliseconds, or the unit named by @DurationUnit). Periods accept 14d, 2m, 1y or ISO P1Y2M, with @PeriodUnit for plain numbers.\nTyped properties (private Duration timeout = Duration.ofSeconds(30)) remove unit confusion that plagues int timeoutMs fields, document intent and validate at startup. Store the same ISO strings in databases when amounts must be configurable at runtime.'],
  ['t', 'What does `ZonedDateTime` arithmetic do differently from `LocalDateTime` arithmetic?', 'LocalDateTime has no zone, so plusHours(24) and plusDays(1) both just move the clock fields: Saturday 12:00 plus 24 hours is Sunday 12:00, even if the clocks changed that night where the user lives. The result may even be a local time that does not exist in the user\u2019s zone.\nZonedDateTime distinguishes the two timelines. Date-based operations (plusDays, plusMonths, plus(Period)) work on the local date-time and then re-resolve the offset with the zone rules, keeping the wall clock. Time-based operations (plusHours, plus(Duration)) work on the instant, keeping elapsed time exact. Use ZonedDateTime whenever DST can matter.'],
  ['c', 'Human-readable duration', 'Write `class Elapsed` with `static String human(java.time.Duration d)` returning total hours, a space, and minutes padded to two digits: 125 minutes → `"2h 05m"`, 26 hours → `"26h 00m"`. Ignore seconds.', `class Elapsed {
    static String human(java.time.Duration d) {
        return d.toString();
    }
}`, `checkEq("2h 05m", Elapsed.human(Duration.ofMinutes(125)), "two hours five");
checkEq("0h 59m", Elapsed.human(Duration.ofMinutes(59)), "under an hour");
checkEq("26h 00m", Elapsed.human(Duration.ofHours(26)), "more than a day stays in hours");
checkEq("1h 02m", Elapsed.human(Duration.ofSeconds(3725)), "seconds ignored");`, `import java.time.Duration;

class Elapsed {
    static String human(Duration d) {
        return String.format("%dh %02dm", d.toHours(), d.toMinutesPart());
    }
}`],
  ['c', 'Monthly renewals without drift', 'Write `class Subscription` with `static java.time.LocalDate renewal(java.time.LocalDate start, int n)` returning the date of the n-th monthly renewal. Renewals are anchored on the start date: a subscription started on 31 January renews on 28 February and then on 31 March, not 28 March.', `class Subscription {
    static java.time.LocalDate renewal(java.time.LocalDate start, int n) {
        java.time.LocalDate d = start;
        for (int i = 0; i < n; i++) d = d.plusMonths(1);
        return d;
    }
}`, `LocalDate s = LocalDate.of(2026, 1, 31);
checkEq(LocalDate.of(2026, 2, 28), Subscription.renewal(s, 1), "clamped in February");
checkEq(LocalDate.of(2026, 3, 31), Subscription.renewal(s, 2), "back to the 31st, no drift");
checkEq(s, Subscription.renewal(s, 0), "renewal 0 is the start");
checkEq(LocalDate.of(2027, 1, 31), Subscription.renewal(s, 12), "a year later");`, `import java.time.LocalDate;

class Subscription {
    static LocalDate renewal(LocalDate start, int n) {
        return start.plusMonths(n);
    }
}`],
  ['c', 'Tokens with an injected clock', 'Write `class Tokens` with a constructor `Tokens(java.time.Clock clock)`, a method `java.time.Instant issue()` returning the expiry of a new token (now plus 24 hours) and `boolean valid(java.time.Instant expiry)` true while now is strictly before the expiry. Read the time only from the clock.', `class Tokens {
    Tokens(java.time.Clock clock) { }
    java.time.Instant issue() { return java.time.Instant.now().plusSeconds(86_400); }
    boolean valid(java.time.Instant expiry) { return java.time.Instant.now().isBefore(expiry); }
}`, `Instant t0 = Instant.parse("2026-03-28T12:00:00Z");
Clock c = Clock.fixed(t0, ZoneId.of("Europe/Berlin"));
Tokens tk = new Tokens(c);
Instant exp = tk.issue();
checkEq(Instant.parse("2026-03-29T12:00:00Z"), exp, "exactly 24 hours, DST irrelevant");
check(tk.valid(exp), "valid at issue time");
check(new Tokens(Clock.offset(c, Duration.ofHours(23).plusMinutes(59))).valid(exp), "valid one minute before expiry");
check(!new Tokens(Clock.offset(c, Duration.ofHours(24))).valid(exp), "invalid at expiry");`, `import java.time.*;

class Tokens {
    private final Clock clock;
    Tokens(Clock clock) { this.clock = clock; }
    Instant issue() { return Instant.now(clock).plus(Duration.ofHours(24)); }
    boolean valid(Instant expiry) { return Instant.now(clock).isBefore(expiry); }
}`],
],
'formatting-parsing': [
  ['m', 'What does `LocalDate.toString()` produce?', ['ISO-8601, e.g. 2026-01-31', 'The default locale’s short format', 'dd/MM/yyyy', 'Epoch days'], 0, 'All java.time types print and parse ISO-8601 by default.'],
  ['m', 'Which constant formats `2027-01-15T03:00:00-05:00`?', ['ISO_LOCAL_DATE_TIME', 'BASIC_ISO_DATE', 'RFC_1123_DATE_TIME', 'ISO_OFFSET_DATE_TIME'], 3, 'ISO_OFFSET_DATE_TIME adds the offset; the LOCAL variant has none.'],
  ['m', 'In a `DateTimeFormatter` pattern, what is `mm`?', ['Minutes', 'Month', 'Milliseconds', 'Month name'], 0, 'MM is month, mm is minute: a classic swap.'],
  ['m', 'What is `YYYY` in a pattern?', ['Calendar year', 'Year of era', 'Two-digit year', 'Week-based year'], 3, 'Y is week-based-year; it differs from the calendar year around New Year.'],
  ['m', 'What does `DD` print?', ['Day of year', 'Day of month, padded', 'Day of week number', 'Days since epoch'], 0, 'D is day-of-year; dd is day-of-month.'],
  ['m', 'Why should a pattern with `hh` also contain `a`?', ['It does not compile otherwise', 'a adds the zone', 'a pads the hour', 'hh is 1–12, so without AM/PM 9 AM and 9 PM look the same'], 3, 'hh is clock-hour-of-am-pm; use HH for 0–23 or add the AM/PM marker.'],
  ['m', 'Which formatter type is immutable and thread-safe?', ['DateTimeFormatter', 'SimpleDateFormat', 'DecimalFormat', 'MessageFormat'], 0, 'DateTimeFormatter is immutable; the java.text formatters keep mutable state.'],
  ['m', 'What happens if you call `ofPattern("EEE d MMM")` without a locale?', ['It uses English', 'It uses Locale.ROOT', 'It uses the default FORMAT locale, so names depend on the machine', 'It fails'], 2, 'Text fields use Locale.getDefault(Category.FORMAT); pass a locale explicitly.'],
  ['m', 'Since which version does the JDK use Unicode CLDR locale data by default?', ['Java 6', 'Java 8', 'Java 9', 'Java 17'], 2, 'JEP 252 in Java 9 made CLDR the default locale data provider.'],
  ['m', 'What changed in English time formats in Java 20 (CLDR 42)?', ['AM/PM became lower case', 'Seconds are always shown', '24-hour clock became default', 'A narrow no-break space (U+202F) appears before AM/PM'], 3, 'Localized “9:05 AM” now contains U+202F, which broke string comparisons and parsing.'],
  ['m', 'What does `getErrorIndex()` on `DateTimeParseException` return?', ['The position in the text where parsing failed', 'The line number', 'The field that was invalid', 'Always 0'], 0, 'It is the character index where the text stopped matching.'],
  ['m', 'What is the default `ResolverStyle`?', ['STRICT', 'LENIENT', 'SMART', 'NONE'], 2, 'SMART: fields must be in range, but day-of-month beyond the month end is clamped.'],
  ['m', 'Why does `ofPattern("dd/MM/yyyy").withResolverStyle(STRICT)` reject valid dates?', ['dd is wrong', 'STRICT needs a zone', 'It does not; it works', 'yyyy is year-of-era, which needs an era field in STRICT mode'], 3, 'Use uuuu (proleptic year) with STRICT.'],
  ['m', 'What do square brackets do in `appendPattern("uuuu-MM-dd[ HH:mm]")`?', ['Mark an optional section', 'Literal brackets', 'Repeat the section', 'Group for back-references'], 0, 'Optional sections parse if present and are skipped otherwise.'],
  ['m', 'What does `parseDefaulting(ChronoField.HOUR_OF_DAY, 0)` do?', ['Forces every hour to 0', 'Rejects missing hours', 'Rounds to the hour', 'Supplies 0 when the text has no hour'], 3, 'It provides a default only when the field was not parsed.'],
  ['m', 'Which rounding mode does `DecimalFormat` use by default?', ['HALF_EVEN', 'HALF_UP', 'DOWN', 'CEILING'], 0, 'Banker’s rounding: halves go to the even neighbour.'],
  ['m', 'What does `NumberFormat.getInstance(Locale.US).parse("12abc")` do?', ['Throws ParseException', 'Returns 0', 'Returns null', 'Returns 12'], 3, 'NumberFormat.parse stops at the first unparsable character; check a ParsePosition to validate.'],
  ['m', 'Which Java version added `NumberFormat.getCompactNumberInstance`?', ['Java 8', 'Java 11', 'Java 12', 'Java 17'], 2, 'Compact number formatting (1M, 1.2K) arrived in Java 12.'],
  ['m', 'Why is `String.format("%.2f", x)` risky for CSV output?', ['It is slow', 'It uses the default locale, so the decimal separator may be a comma', 'It truncates', 'It adds grouping'], 1, 'Pass Locale.ROOT for machine-readable output.'],
  ['m', 'How do you write a literal apostrophe in a `MessageFormat` pattern?', ['\\\'', '\'\'', '&apos;', 'It needs no escaping'], 1, 'A single apostrophe starts quoted text; two produce one apostrophe.'],
  ['o', `LocalDate d = LocalDate.of(2026, 12, 28);
System.out.println(d.format(DateTimeFormatter.ofPattern("YYYY", Locale.US)) + " " + d.format(DateTimeFormatter.ofPattern("uuuu", Locale.US)));`, ['2026 2026', '2027 2026', '2026 2027', '2027 2027'], 1, 'In the US week rules, the week of 28 December 2026 is week 1 of week-based-year 2027.'],
  ['o', `LocalTime t = LocalTime.of(21, 7);
System.out.println(t.format(DateTimeFormatter.ofPattern("hh:mm", Locale.US)) + " " + t.format(DateTimeFormatter.ofPattern("HH:mm", Locale.US)));`, ['21:07 21:07', '09:07 09:07', '09:07 21:07', '9:07 21:07'], 2, 'hh is the 1–12 clock hour, padded; HH is 0–23.'],
  ['o', `System.out.println(LocalDate.of(2026, 2, 1).format(DateTimeFormatter.ofPattern("DD/MM", Locale.US)));`, ['01/02', '32/02', '1/2', '02/01'], 1, 'DD is day-of-year: 1 February is day 32.'],
  ['o', `System.out.println(LocalDateTime.of(2026, 7, 4, 10, 30).format(DateTimeFormatter.ofPattern("uuuu-mm-dd", Locale.US)));`, ['2026-07-04', '2026-10-04', '2026-30-04', '2026-07-30'], 2, 'mm is minutes (30), not months.'],
  ['o', `System.out.println(LocalDate.parse("31/04/2026", DateTimeFormatter.ofPattern("dd/MM/uuuu")));`, ['2026-05-01', 'DateTimeParseException', '2026-04-31', '2026-04-30'], 3, 'The default SMART resolver clamps day 31 to the last day of April.'],
  ['o', `try {
    LocalDate d = LocalDate.parse("15/04/2026", DateTimeFormatter.ofPattern("dd/MM/yyyy").withResolverStyle(ResolverStyle.STRICT));
    System.out.println(d);
} catch (DateTimeParseException e) {
    System.out.println("error");
}`, ['2026-04-15', 'error', '2026-04-15T00:00', 'null'], 1, 'Under STRICT, yyyy (year-of-era) cannot resolve without an era; uuuu would work.'],
  ['o', `try {
    LocalDate.parse("2026-02-3");
} catch (DateTimeParseException e) {
    System.out.println(e.getErrorIndex());
}`, ['9', '7', '8', '0'], 2, 'ISO needs two-digit days; the text stops matching at index 8, where the day starts.'],
  ['o', `DecimalFormat f = new DecimalFormat("0", DecimalFormatSymbols.getInstance(Locale.ROOT));
System.out.println(f.format(0.5) + " " + f.format(1.5) + " " + f.format(2.5));`, ['1 2 3', '0 2 2', '0 1 2', '1 2 2'], 1, 'HALF_EVEN sends each half to the even neighbour: 0, 2, 2.'],
  ['o', `System.out.println(NumberFormat.getPercentInstance(Locale.US).format(0.125));`, ['12.5%', '13%', '12%', '0.125%'], 2, 'The percent format has no fraction digits and rounds HALF_EVEN: 12.5 → 12.'],
  ['o', `System.out.println(MessageFormat.format("don't {0}", "stop"));`, ['don\'t stop', 'dont {0}', 'don\'t {0}', 'dont stop'], 1, 'The apostrophe opens a quoted section that runs to the end, so {0} is literal text and the quote vanishes.'],
  ['o', `System.out.println(String.format(Locale.GERMANY, "%.2f|%,d", 1.5, 1234567));`, ['1.50|1,234,567', '1,50|1.234.567', '1,50|1,234,567', '1.50|1.234.567'], 1, 'Germany uses a comma for decimals and a dot for grouping.'],
  ['o', `Number n = NumberFormat.getInstance(Locale.US).parse("12abc");
System.out.println(n);`, ['12', 'ParseException', '0', '12abc'], 0, 'parse reads the longest valid prefix and ignores the rest without complaint.'],
  ['t', 'Why is `YYYY` in a date pattern a bug, and how do you prevent it?', 'Y is the week-based year from ISO-like week numbering, not the calendar year. It equals the calendar year except for a few days around New Year: in Locale.US the week containing 1 January 2027 starts on 27 December 2026, so 28 December 2026 formats as 2027-12-28. Tests written in mid-year pass, and production breaks at the end of December (Twitter had such an outage in 2014).\nPrevent it with uuuu or yyyy for years, a code-review or static-analysis rule (Error Prone has MisusedWeekYear), and tests with dates in the last week of December. Similar traps are MM/mm, dd/DD and hh without a.'],
  ['t', 'Compare `DateTimeFormatter` with `SimpleDateFormat`.', 'SimpleDateFormat (java.text) formats java.util.Date, keeps a mutable Calendar as a field, and is therefore not thread-safe: sharing one across request threads gives wrong output with no exception. It is also lenient by default, so 31/02 rolls into March.\nDateTimeFormatter (java.time.format, Java 8) is immutable and thread-safe, so a static final constant is correct. It works with all java.time types, has ISO constants, localized styles, resolver styles (SMART by default, STRICT for validation) and a builder for optional sections and defaults. Errors are DateTimeParseException with the failing index.'],
  ['t', 'Explain SMART, STRICT and LENIENT resolving, and the `uuuu` vs `yyyy` trap.', 'After parsing text into fields the resolver builds a date. SMART (default) checks ranges but clamps a day beyond the month’s end, so 30/02/2026 becomes 2026-02-28. LENIENT rolls over (2026-03-02). STRICT rejects any invalid combination and is the right mode for validating input.\nIn STRICT mode yyyy means year-of-era, which only resolves together with an era field (G), so a pattern like dd/MM/yyyy rejects even valid dates. uuuu is the proleptic year and resolves on its own. Writing uuuu in all patterns avoids the trap and prints the same for modern years.'],
  ['t', 'How should you parse dates from user input robustly?', 'Use one explicit DateTimeFormatter with an explicit locale, STRICT resolving and uuuu for the year. Catch DateTimeParseException at the boundary and turn it into a validation message, using getErrorIndex to point at the problem and showing the expected format.\nFor genuinely variable input, use DateTimeFormatterBuilder: parseCaseInsensitive, optional sections in square brackets and parseDefaulting for missing fields, or try a short ordered list of formatters. Convert to the narrowest correct type (LocalDate for a date field), never parse localized output from another program, and prefer a date picker that submits ISO text.'],
  ['t', 'Why can localized date and number output change between JDK versions?', 'Since Java 9 (JEP 252) the JDK takes locale data from the Unicode CLDR project, and each JDK release updates CLDR. Patterns, month abbreviations, separators and spaces change: Java 20’s CLDR 42 inserted a narrow no-break space (U+202F) before AM/PM in English, breaking code that parsed or string-compared “9:05 AM”.\nSo localized output is for people only. Machine formats must be fixed and locale-independent: ISO-8601 and Locale.ROOT. Tests that assert localized strings should build the expected value with the same formatter or pin the locale data (-Djava.locale.providers=COMPAT was a temporary escape hatch, removed in Java 23).'],
  ['t', 'What are the pitfalls of `NumberFormat` and `DecimalFormat`?', 'They are mutable and not thread-safe, so a shared static instance corrupts output under concurrency; create one per use or per thread. Their default rounding is HALF_EVEN, so 2.5 formats as 2 and 12.5% as 12% unless you call setRoundingMode. Their parse method is lenient: it returns the longest valid prefix (12 for “12abc”), so validation needs a ParsePosition and a check that the whole string was consumed.\nThey also depend on locale for separators, and DecimalFormat supports only one grouping size, so Indian lakh grouping (12,34,567) needs ICU4J. Format BigDecimal amounts, not doubles.'],
  ['t', 'How do you format money correctly in Java?', 'Keep amounts in BigDecimal (or a long count of minor units) with a Currency, never double, because binary floating point cannot represent 0.1 and rounding then goes the wrong way. Round once, explicitly, with setScale(currency.getDefaultFractionDigits(), RoundingMode.HALF_UP) or whatever rule the business or regulator specifies.\nFormat only for display, using NumberFormat.getCurrencyInstance(userLocale) with setCurrency(currency) when the currency differs from the locale’s. APIs send the amount as a decimal string plus an ISO 4217 code (“1234.50”, “INR”); libraries like JSR 354 Moneta (javax.money) add a full Money type.'],
  ['t', 'What is `MessageFormat` for, and what are its traps?', 'MessageFormat builds a whole localized sentence from a pattern with numbered, typed placeholders, such as “{0} has {1,number,integer} files”, so translators can reorder words per language instead of developers gluing fragments with +. Plurals use embedded ChoiceFormat: {1,choice,0#no files|1#one file|1<{1,number,integer} files}.\nTraps: a single apostrophe starts quoted text, so “don’t {0}” prints “dont {0}”: write two apostrophes. The static MessageFormat.format uses the default locale; construct new MessageFormat(pattern, locale) instead. It is not thread-safe, and ChoiceFormat cannot express plural rules of languages like Polish or Arabic, for which ICU4J’s MessageFormat with plural selectors is used.'],
  ['t', 'Why must machine-readable output use `Locale.ROOT`?', 'String.format, printf, formatted, NumberFormat and toUpperCase all read the default locale. On a German machine %.2f writes a decimal comma, which breaks CSV columns, SQL literals and JSON built by hand; on a Turkish machine “title”.toUpperCase() gives “TİTLE” with a dotted capital I, breaking keyword comparisons.\nLocale.ROOT is the neutral locale: dot for decimals, no grouping surprises, invariant case mapping. Pass it explicitly (String.format(Locale.ROOT, ...), toUpperCase(Locale.ROOT)) wherever another program reads the result, and keep the user’s locale for text shown to people.'],
  ['t', 'How do Spring and Jackson format `java.time` values in a REST API?', 'Spring Boot registers Jackson’s JavaTimeModule and disables WRITE_DATES_AS_TIMESTAMPS, so LocalDate becomes “2026-01-31”, Instant becomes “2027-01-15T08:00:00Z” and OffsetDateTime keeps its offset; deserialisation parses the same ISO forms. @JsonFormat(pattern = …) overrides a single field, and spring.jackson.* properties set global behaviour.\nFor request parameters and path variables, Spring MVC uses @DateTimeFormat(iso = ISO.DATE) or the spring.mvc.format.date / date-time properties. The good API design is ISO text and plain decimal numbers on the wire, with localization done by the client using the user’s locale.'],
  ['c', 'Strict date input', 'Write `class Dates` with `static java.time.LocalDate parseStrict(String s)` that parses `dd/MM/uuuu` strictly and returns `null` for any invalid input (wrong format or impossible date such as 30/02/2026).', `class Dates {
    static java.time.LocalDate parseStrict(String s) {
        return java.time.LocalDate.parse(s, java.time.format.DateTimeFormatter.ofPattern("dd/MM/uuuu"));
    }
}`, `checkEq(LocalDate.of(2026, 1, 31), Dates.parseStrict("31/01/2026"), "valid date");
checkEq(null, Dates.parseStrict("30/02/2026"), "impossible date rejected, not clamped");
checkEq(null, Dates.parseStrict("1/2/2026"), "single digits rejected");
checkEq(null, Dates.parseStrict("abc"), "garbage rejected");
checkEq(LocalDate.of(2028, 2, 29), Dates.parseStrict("29/02/2028"), "leap day accepted");`, `import java.time.LocalDate;
import java.time.format.*;

class Dates {
    private static final DateTimeFormatter F =
            DateTimeFormatter.ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT);

    static LocalDate parseStrict(String s) {
        try {
            return LocalDate.parse(s, F);
        } catch (DateTimeParseException e) {
            return null;
        }
    }
}`],
  ['c', 'Two decimal places, half up', 'Write `class Money` with `static String twoPlaces(java.math.BigDecimal amount)` returning the amount with comma grouping and exactly two decimals, rounded HALF_UP, independent of the machine’s locale: 1234567.891 → `"1,234,567.89"`, 0.125 → `"0.13"`.', `class Money {
    static String twoPlaces(java.math.BigDecimal amount) {
        return new java.text.DecimalFormat("#,##0.00").format(amount);
    }
}`, `checkEq("1,234,567.89", Money.twoPlaces(new java.math.BigDecimal("1234567.891")), "grouping");
checkEq("0.13", Money.twoPlaces(new java.math.BigDecimal("0.125")), "half up, not half even");
checkEq("2.35", Money.twoPlaces(new java.math.BigDecimal("2.345")), "half up again");
checkEq("0.00", Money.twoPlaces(java.math.BigDecimal.ZERO), "zero");`, `import java.math.*;
import java.text.*;
import java.util.Locale;

class Money {
    static String twoPlaces(BigDecimal amount) {
        DecimalFormat f = new DecimalFormat("#,##0.00", DecimalFormatSymbols.getInstance(Locale.ROOT));
        f.setRoundingMode(RoundingMode.HALF_UP);
        return f.format(amount);
    }
}`],
  ['c', 'Plural messages', 'Write `class Plurals` with `static String files(int n)` returning `"no files"`, `"one file"`, or the count with US grouping and `" files"` (`"1,200 files"`), using a `MessageFormat` with a choice format.', `class Plurals {
    static String files(int n) {
        return n + " files";
    }
}`, `checkEq("no files", Plurals.files(0), "zero");
checkEq("one file", Plurals.files(1), "one");
checkEq("2 files", Plurals.files(2), "two");
checkEq("1,200 files", Plurals.files(1200), "grouped");`, `import java.text.MessageFormat;
import java.util.Locale;

class Plurals {
    static String files(int n) {
        MessageFormat f = new MessageFormat("{0,choice,0#no files|1#one file|1<{0,number,integer} files}", Locale.US);
        return f.format(new Object[] {n});
    }
}`],
],
'regex': [
  ['m', 'Which class is the compiled, immutable form of a regular expression?', ['Pattern', 'Matcher', 'Regex', 'MatchResult'], 0, 'Pattern.compile builds an immutable, thread-safe Pattern; Matcher holds per-input state.'],
  ['m', 'Is `Matcher` thread-safe?', ['Yes', 'Only after reset()', 'Only for find()', 'No: it holds the input and current position'], 3, 'Create one Matcher per input per thread; share the Pattern instead.'],
  ['m', 'What does `matcher.find()` do?', ['Checks the whole input', 'Checks the prefix', 'Searches for the next match anywhere in the input', 'Counts matches'], 2, 'find() advances to the next match and can be called in a loop.'],
  ['m', 'What does `lookingAt()` require?', ['A match starting at the beginning of the input', 'A match of the whole input', 'A match at the end', 'Any match'], 0, 'lookingAt anchors at the start but not the end.'],
  ['m', 'Why avoid `line.matches(regex)` inside a loop over a million lines?', ['It is not thread-safe', 'It only checks prefixes', 'It is deprecated', 'It compiles the pattern on every call'], 3, 'String.matches calls Pattern.matches, which compiles each time; hoist a static final Pattern.'],
  ['m', 'How is the regex `\\d+` written as a Java string literal?', ['"\\\\d+"', '"\\d+"', '"/d+"', '"d+"'], 0, 'The string literal consumes one backslash, so each regex backslash is doubled.'],
  ['m', 'What does `\\w` match by default in Java?', ['Any letter in any language', 'Whitespace', 'Any character', '[a-zA-Z_0-9]'], 3, 'Unless UNICODE_CHARACTER_CLASS is set, \\w is ASCII word characters.'],
  ['m', 'What does `(?:…)` create?', ['A non-capturing group', 'A capturing group', 'A lookahead', 'A named group'], 0, 'It groups for quantifiers or alternation without a group number.'],
  ['m', 'How do you read the named group `year` after a match?', ['m.group(year)', 'm.named("year")', 'm.get("year")', 'm.group("year")'], 3, 'group(String) reads a named group; it still has a number as well.'],
  ['m', 'In a replacement string, how do you refer to the named group `day`?', ['\\day', '$day', '${day}', '#{day}'], 2, '${name} for named groups, $1 for numbered ones.'],
  ['m', 'Which Java 9 method returns a stream of all matches?', ['Matcher.results()', 'Pattern.stream()', 'Matcher.all()', 'String.matchesAll()'], 0, 'results() returns Stream<MatchResult>.'],
  ['m', 'What is the difference between `asPredicate()` and `asMatchPredicate()`?', ['None', 'asMatchPredicate is deprecated', 'asPredicate ignores case', 'asPredicate uses find (contains a match); asMatchPredicate uses matches (whole string)'], 3, 'asPredicate (8) tests with find; asMatchPredicate (11) requires a full match.'],
  ['m', 'What does a reluctant quantifier such as `.*?` do?', ['Takes as little as possible and grows only if needed', 'Takes as much as possible', 'Never backtracks', 'Matches nothing'], 0, 'Reluctant quantifiers start small; greedy ones start big.'],
  ['m', 'What is special about the possessive quantifier `.*+`?', ['It is reluctant', 'It matches line breaks', 'It is case-insensitive', 'It never gives characters back during backtracking'], 3, 'Possessive and atomic constructs disable backtracking into them.'],
  ['m', 'What does `(?=\\d)` do?', ['Consumes a digit', 'Asserts that a digit follows, without consuming it', 'Asserts no digit follows', 'Captures a digit'], 1, 'Lookahead is zero-width: it tests and consumes nothing.'],
  ['m', 'Without the `MULTILINE` flag, what does `^` match?', ['The start of every line', 'Only the start of the input', 'A literal ^', 'The end of the input'], 1, 'MULTILINE ((?m)) makes ^ and $ work per line.'],
  ['m', 'Which flag makes `.` match line terminators?', ['MULTILINE', 'DOTALL', 'COMMENTS', 'LITERAL'], 1, 'DOTALL, inline (?s).'],
  ['m', 'What is the safest way to use arbitrary text as a replacement in `replaceAll`?', ['Escape $ by hand', 'Matcher.quoteReplacement(text)', 'Pattern.quote(text)', 'String.valueOf(text)'], 1, 'quoteReplacement escapes $ and \\; Pattern.quote is for the pattern side.'],
  ['m', 'Which pattern shape causes catastrophic backtracking?', ['\\d{4}', 'Nested quantifiers over the same characters, like (a+)+', 'Character classes', 'Anchors'], 1, 'Ambiguous nested repetition gives exponentially many ways to fail.'],
  ['m', 'Which engine guarantees linear-time matching for untrusted patterns?', ['java.util.regex', 'RE2/J', 'Nashorn', 'PCRE'], 1, 'RE2/J (Google) uses automata without backtracking; it drops back-references and lookarounds.'],
  ['o', `System.out.println(Pattern.compile("\\\\d+").matcher("abc123").matches() + " " + Pattern.compile("\\\\d+").matcher("abc123").find());`, ['true true', 'false true', 'false false', 'true false'], 1, 'matches() needs the whole input to be digits; find() finds 123 inside.'],
  ['o', `System.out.println("a1b22c333".replaceAll("\\\\d+", "#"));`, ['a#b##c###', 'a#b#c#', '#', 'a1b22c333'], 1, '\\d+ matches each run of digits as one match.'],
  ['o', `Matcher m = Pattern.compile("\\\\[(.*)\\\\]").matcher("[x] and [y]");
m.find();
System.out.println(m.group(1));`, ['x', 'y', 'x] and [y', '[x]'], 2, 'Greedy .* runs to the end and backs off only to the last ].'],
  ['o', `Matcher m = Pattern.compile("\\\\[(.*?)\\\\]").matcher("[x] and [y]");
m.find();
System.out.println(m.group(1));`, ['x', 'x] and [y', 'y', '[x]'], 0, 'Reluctant .*? stops at the first ] that lets the match succeed.'],
  ['o', `System.out.println("a,b,,c,".split(",").length);`, ['5', '3', '4', '6'], 2, 'Elements a, b, "", c; the trailing empty string is dropped.'],
  ['o', `System.out.println("a.b.c".split(".").length);`, ['3', '5', '1', '0'], 3, '. matches every character, so every piece is empty, and trailing empty strings are all removed.'],
  ['o', `Matcher m = Pattern.compile("(\\\\w+)@(\\\\w+)\\\\.com").matcher("mail asha@example.com now");
if (m.find()) System.out.println(m.groupCount() + " " + m.group(2));`, ['2 example', '3 example', '2 asha', '1 example.com'], 0, 'Two capturing groups; group 2 is the domain name before .com.'],
  ['o', `System.out.println("2026-01-31".replaceAll("(\\\\d+)-(\\\\d+)-(\\\\d+)", "$3.$2.$1"));`, ['2026.01.31', '$3.$2.$1', '31.01.2026', '31-01-2026'], 2, '$n in the replacement inserts group n.'],
  ['o', `System.out.println(Pattern.matches("[a-z]+", "Hello") + " " + Pattern.compile("[a-z]+", Pattern.CASE_INSENSITIVE).matcher("Hello").matches());`, ['true true', 'false false', 'false true', 'true false'], 2, 'H is not in [a-z] unless the pattern is case-insensitive.'],
  ['o', `System.out.println(Pattern.compile("^\\\\w+$").matcher("one\\ntwo").find() + " " + Pattern.compile("(?m)^\\\\w+$").matcher("one\\ntwo").results().count());`, ['true 2', 'false 1', 'false 2', 'true 1'], 2, 'Without MULTILINE, ^…$ must span the whole input; with (?m) each line matches.'],
  ['o', `try {
    System.out.println("price: 10".replaceAll("10", "$20"));
} catch (IndexOutOfBoundsException e) {
    System.out.println(e.getClass().getSimpleName());
}`, ['price: $20', 'price: 20', 'price: 0', 'IndexOutOfBoundsException'], 3, '$2 is read as a group reference and the pattern has no group 2; use Matcher.quoteReplacement.'],
  ['o', `System.out.println(Pattern.compile("(?<=\\\\$)\\\\d+").matcher("pay $40 or 50").results().map(MatchResult::group).toList());`, ['[40, 50]', '[$40]', '[40]', '[]'], 2, 'The lookbehind requires a $ before the digits but does not include it in the match.'],
  ['t', 'Explain the difference between `matches()`, `lookingAt()` and `find()`.', 'All three run the same compiled Pattern but differ in where the match must be. matches() succeeds only if the entire input matches, as if the pattern were wrapped in ^…$. lookingAt() requires a match at the start but allows trailing text. find() scans for the next match anywhere, starting after the previous one, so it is called in a loop to extract every occurrence.\nValidation uses matches() (is this string a valid id?), extraction uses find() or results() (which ids appear in this text?). A common bug is using find() for validation, which accepts “xxJIRA-12yy”. String.matches is the matches() variant and compiles the pattern each call.'],
  ['t', 'Why should `Pattern` objects be static constants, and what about `Matcher`?', 'Compiling a regex parses it and builds a node graph, which often costs more than matching a short string. Pattern is immutable and thread-safe, so compiling once into a static final field and sharing it across threads is both faster and correct. String.matches, replaceAll and split (except single-character fast paths) compile on every call.\nMatcher is the opposite: it holds the input, current position and group positions, so it is not thread-safe. Create one per input (pattern.matcher(text)), use it on one thread, and discard it or reset it with a new input.'],
  ['t', 'Explain greedy, reluctant and possessive quantifiers with an example.', 'Java’s matcher backtracks. A greedy quantifier (.*) first consumes as much as possible, then gives characters back until the rest of the pattern matches: <b>.*</b> on “<b>one</b> and <b>two</b>” matches from the first <b> to the last </b>. A reluctant quantifier (.*?) consumes as little as possible and grows on demand, so <b>.*?</b> matches each tag pair.\nA possessive quantifier (.*+) consumes as much as possible and never gives back, so a*+a cannot match “aaa”. Possessive quantifiers and atomic groups (?>…) are used to forbid backtracking, which both speeds up failing matches and prevents catastrophic backtracking.'],
  ['t', 'What is catastrophic backtracking (ReDoS) and how do you prevent it?', 'A backtracking engine tries alternative ways to match when a later part fails. If a pattern can split the same text in many ways, such as (a+)+$, (\\w+\\s?)*$ or .*(?:.*=.*), a near-miss input forces it to try them all: exponential (or high polynomial) time. One crafted request can pin a CPU core for minutes, which is a denial-of-service attack (ReDoS).\nPrevention: remove ambiguity (a+$ instead of (a+)+$), make inner repetition possessive or atomic, bound input length before matching, test patterns against long near-miss strings, and run untrusted or user-supplied patterns in a linear-time engine such as RE2/J. java.util.regex has no timeout.'],
  ['t', 'What are lookarounds and when are they useful?', 'Lookarounds are zero-width assertions: (?=…) positive lookahead, (?!…) negative lookahead, (?<=…) positive lookbehind and (?<!…) negative lookbehind. They check what comes before or after the current position without consuming characters, so several can test the same position and the matched text excludes them.\nThey express “and” conditions (a password must contain a digit and a capital: ^(?=.*\\d)(?=.*[A-Z]).{8,}$), context-sensitive extraction (digits preceded by $: (?<=\\$)\\d+), and position finding (inserting thousands separators with \\B(?=(\\d{3})+(?!\\d))). Keep lookbehinds short, since they are evaluated backwards at each position.'],
  ['t', 'Describe the traps in `String.split`.', 'split takes a regular expression, so metacharacters must be escaped: “a|b”.split(“|”) splits between every character because | is an empty alternation, and “a.b”.split(“.”) returns an empty array. Use split(“\\\\|”), split(Pattern.quote(“|”)), or a library for real CSV.\nsplit also removes trailing empty strings: “a,b,,”.split(“,”) gives [a, b], silently losing columns, and a leading empty string is kept. A negative limit, split(“,”, -1), keeps all fields; a positive limit caps the number of pieces. Splitting on a single non-meta character uses a fast path without the regex engine.'],
  ['t', 'What are named groups, and what did Java 20 add?', 'A named group (?<name>…) captures like a numbered group but can be read by name: m.group(“year”) instead of m.group(1), and referenced as ${year} in replacement strings or \\k<year> inside the pattern. Names make long patterns self-documenting and survive edits that would renumber positional groups.\nJava 20 added Pattern.namedGroups() and MatchResult.namedGroups(), which return the map from names to group numbers. Generic code, like a log parser that turns every named group into a field, can now discover the names from the pattern instead of keeping a duplicate list.'],
  ['t', 'When should you not use a regular expression?', 'For literal operations String methods are clearer and faster: contains, startsWith, indexOf, replace (literal, not regex), strip and isBlank. For nested or recursive formats (HTML, XML, JSON, SQL, source code) regex cannot track structure; use a real parser such as Jsoup, Jackson or ANTLR.\nFor formats with complex official grammars (email per RFC 5322, URLs, phone numbers) use a library (URI, libphonenumber) or a deliberately loose check plus confirmation, because an exact regex is unreadable and still wrong. Regex shines for flat, well-defined tokens: ids, dates, log prefixes, simple validation.'],
  ['t', 'Describe a real outage caused by a regex and what it teaches.', 'In July 2019 Cloudflare deployed a WAF rule whose pattern contained .*(?:.*=.*). The nested .* constructs backtracked catastrophically on ordinary traffic and drove CPU to 100% on every edge server for about 27 minutes. In 2016 Stack Overflow went down for 34 minutes when a whitespace-trimming regex hit a post with about 20,000 spaces and did quadratic work on each home-page render.\nThe lessons: test patterns against long near-miss input, avoid nested ambiguous quantifiers, bound input size, use linear-time engines for user-facing or frequently changed rules, and roll out pattern changes gradually so one bad rule cannot reach every machine.'],
  ['t', 'Why must replacement strings and literal patterns be quoted, and how?', 'In replaceAll and replaceFirst the replacement is a mini-language: $1 and ${name} insert groups and a backslash escapes the next character. A replacement that comes from data, such as a price “$20” or a Windows path “C:\\temp”, is misread: “$20” throws IndexOutOfBoundsException (No group 2) and backslashes disappear. Matcher.quoteReplacement(s) escapes both characters.\nThe pattern side has the same issue: user input or a constant like “1+1” or “a.b” contains metacharacters. Pattern.quote(s) wraps it in \\Q…\\E so it matches literally, and Pattern.LITERAL does the same as a flag. When no regex is intended at all, String.replace(CharSequence, CharSequence) replaces literally and is simpler.'],
  ['c', 'Extract ticket ids', 'Write `class Tickets` with `static java.util.List<String> ids(String text)` returning every ticket id in order: 2 to 5 upper-case letters, a dash, one or more digits, as a whole word. Compile the pattern once.', `class Tickets {
    static java.util.List<String> ids(String text) {
        return java.util.List.of();
    }
}`, `checkEq(List.of("JIRA-12", "OPS-7"), Tickets.ids("Fixed JIRA-12 and OPS-7, not ab-1 or TOOLONGX-3"), "two valid ids");
checkEq(List.of(), Tickets.ids("nothing here"), "no ids");
checkEq(List.of("AB-1"), Tickets.ids("AB-1"), "whole input");
checkEq(List.of(), Tickets.ids("XAB-1Z"), "must be a whole word at the end too");`, `import java.util.List;
import java.util.regex.*;

class Tickets {
    private static final Pattern ID = Pattern.compile("\\\\b[A-Z]{2,5}-\\\\d+\\\\b");

    static List<String> ids(String text) {
        return ID.matcher(text).results().map(MatchResult::group).toList();
    }
}`],
  ['c', 'Parse a log line with named groups', 'Write `class LogLine` with `static java.util.Map<String, String> parse(String line)` for lines like `2026-01-31T10:15:00 ERROR [db] Connection lost`, returning keys `time`, `level`, `source`, `msg`. Level is upper-case letters. Return an empty map when the line does not match.', `class LogLine {
    static java.util.Map<String, String> parse(String line) {
        return new java.util.HashMap<>();
    }
}`, `checkEq(Map.of("time", "2026-01-31T10:15:00", "level", "ERROR", "source", "db", "msg", "Connection lost"), LogLine.parse("2026-01-31T10:15:00 ERROR [db] Connection lost"), "full line");
checkEq(Map.of("time", "2026-02-01T00:00:01", "level", "INFO", "source", "web-1", "msg", "ok"), LogLine.parse("2026-02-01T00:00:01 INFO [web-1] ok"), "short message");
checkEq(Map.of(), LogLine.parse("garbage"), "no match");`, `import java.util.*;
import java.util.regex.*;

class LogLine {
    private static final Pattern P = Pattern.compile(
            "(?<time>\\\\S+) (?<level>[A-Z]+) \\\\[(?<source>[^\\\\]]+)\\\\] (?<msg>.*)");

    static Map<String, String> parse(String line) {
        Matcher m = P.matcher(line);
        if (!m.matches()) return Map.of();
        Map<String, String> out = new HashMap<>();
        for (String name : List.of("time", "level", "source", "msg")) out.put(name, m.group(name));
        return out;
    }
}`],
  ['c', 'Split on a pipe, keep empty fields', 'Write `class Fields` with `static java.util.List<String> split(String line)` splitting on the literal character `|` and keeping every field, including trailing empty ones.', `class Fields {
    static java.util.List<String> split(String line) {
        return java.util.Arrays.asList(line.split("|"));
    }
}`, `checkEq(List.of("a", "b", "", ""), Fields.split("a|b||"), "trailing empties kept");
checkEq(List.of("x"), Fields.split("x"), "no separator");
checkEq(List.of("", ""), Fields.split("|"), "only a separator");
checkEq(List.of("1.5", "2"), Fields.split("1.5|2"), "dots are not special");`, `import java.util.*;
import java.util.regex.Pattern;

class Fields {
    static List<String> split(String line) {
        return Arrays.asList(line.split(Pattern.quote("|"), -1));
    }
}`],
],
'i18n': [
  ['m', 'What does “i18n” stand for?', ['Internationalisation (i + 18 letters + n)', 'Interface 18', 'ISO standard 18', 'Input 18n'], 0, 'Numeronym: i, 18 letters, n. Localisation is l10n.'],
  ['m', 'Which method parses a BCP 47 tag such as `de-CH`?', ['Locale.forLanguageTag("de-CH")', 'new Locale("de-CH")', 'Locale.parse("de-CH")', 'Locale.valueOf("de-CH")'], 0, 'forLanguageTag understands BCP 47; the constructor would treat the whole string as a language.'],
  ['m', 'Which factory replaced the deprecated `Locale` constructors in Java 19?', ['Locale.of', 'Locale.create', 'Locale.from', 'Locale.builder'], 0, 'Locale.of(language, country) arrived in Java 19, when the constructors were deprecated.'],
  ['m', 'What is `Locale.ROOT` for?', ['The OS locale', 'English (US)', 'The first locale in a bundle', 'Locale-neutral, machine-oriented operations'], 3, 'ROOT is the neutral locale with invariant behaviour for case mapping and formatting.'],
  ['m', 'Which two categories does the default locale have?', ['DISPLAY and FORMAT', 'READ and WRITE', 'TEXT and NUMBER', 'INPUT and OUTPUT'], 0, 'Locale.Category.DISPLAY for UI text, FORMAT for dates, numbers and currencies.'],
  ['m', 'What does `"title".toUpperCase()` return when the default locale is Turkish?', ['TITLE', 'title', 'It throws', 'TİTLE (dotted capital I)'], 3, 'Turkish maps i to İ; pass Locale.ROOT for keys and identifiers.'],
  ['m', 'Which `String` method compares ignoring case without depending on the default locale?', ['equalsIgnoreCase', 'toUpperCase().equals', 'compareTo', 'matches'], 0, 'equalsIgnoreCase compares character by character with Character case mapping, no locale.'],
  ['m', 'For `getBundle("messages", de_CH)`, which bundle is tried right after `messages_de`?', ['messages', 'messages_en', 'The bundles for the JVM default locale', 'None'], 2, 'The chain is de_CH, de, then the default locale’s candidates, then the base bundle.'],
  ['m', 'What happens when a key is in no bundle of the chain?', ['Returns null', 'Returns the key', 'Throws MissingResourceException', 'Returns ""'], 2, 'getString throws MissingResourceException; Spring MessageSource can fall back to a default message.'],
  ['m', 'Since which Java version are `.properties` resource bundles read as UTF-8?', ['Java 6', 'Java 8', 'Java 9', 'Java 18'], 2, 'JEP 226 (Java 9) made PropertyResourceBundle read UTF-8, with ISO-8859-1 fallback.'],
  ['m', 'How does `Properties.load(InputStream)` decode its input?', ['UTF-8', 'The default charset', 'UTF-16', 'ISO-8859-1'], 3, 'Only ResourceBundle loading changed in Java 9; use load(Reader) with UTF-8 for your own files.'],
  ['m', 'What is a Java `char`?', ['A UTF-16 code unit (16 bits)', 'A Unicode character', 'A byte', 'A grapheme'], 0, 'Characters above U+FFFF need two chars, a surrogate pair.'],
  ['m', 'Which method counts Unicode code points in a string?', ['length()', 'chars().count()', 'getBytes().length', 'codePointCount(0, s.length())'], 3, 'length and chars() count UTF-16 units.'],
  ['m', 'Why can `"caf\\u00e9".equals("cafe\\u0301")` be false although both show “café”?', ['One is precomposed é, the other e plus a combining accent', 'A JVM bug', 'equals ignores accents', 'Strings are interned differently'], 0, 'Different code point sequences; normalise with Normalizer to compare.'],
  ['m', 'Which normalisation form composes characters (é as one code point)?', ['NFD', 'NFKD', 'NFC', 'ASCII'], 2, 'NFC composes, NFD decomposes; the K forms also fold compatibility characters.'],
  ['m', 'Why is `String.compareTo` wrong for sorting names shown to users?', ['It is slow', 'It is locale-sensitive', 'It ignores case', 'It compares UTF-16 values: capitals before lower case, accents after z'], 3, 'Use Collator.getInstance(locale) for human ordering.'],
  ['m', 'Which `Collator` strength treats `état` and `Etat` as equal?', ['TERTIARY', 'SECONDARY', 'PRIMARY', 'IDENTICAL'], 2, 'PRIMARY considers only base letters; SECONDARY adds accents, TERTIARY case.'],
  ['m', 'How many bytes does `é` take in UTF-8?', ['1', '2', '3', '4'], 1, 'U+00E9 is encoded as C3 A9.'],
  ['m', 'What did JEP 400 (Java 18) change?', ['String internals became UTF-8', 'The default charset became UTF-8 on all platforms', 'Removed ISO-8859-1', 'Made source files UTF-16'], 1, 'Charset.defaultCharset() is UTF-8 everywhere; native.encoding keeps the OS value.'],
  ['m', 'What does text like `JosÃ©` usually mean?', ['The data is corrupt on disk', 'UTF-8 bytes were decoded as ISO-8859-1 or windows-1252', 'A font is missing', 'The text was normalised'], 1, 'Each two-byte UTF-8 sequence became two Latin-1 characters: mojibake.'],
  ['o', `System.out.println("ID".toLowerCase(Locale.forLanguageTag("tr-TR")) + " " + "ID".toLowerCase(Locale.ROOT));`, ['id id', 'ıd id', 'ıd ıd', 'id ıd'], 1, 'In Turkish, capital I lower-cases to dotless ı.'],
  ['o', `String s = "a\\uD83D\\uDE00b";
System.out.println(s.length() + " " + s.codePoints().count());`, ['3 3', '4 4', '4 3', '3 4'], 2, 'The emoji is one code point but two UTF-16 chars.'],
  ['o', `System.out.println("na\\u00efve".getBytes(java.nio.charset.StandardCharsets.UTF_8).length);`, ['5', '6', '10', '7'], 1, 'ï takes two bytes in UTF-8, the other four letters one each.'],
  ['o', `Locale l = Locale.forLanguageTag("pt-BR");
System.out.println(l + " " + l.toLanguageTag());`, ['pt-BR pt-BR', 'pt_BR pt_BR', 'pt_BR pt-BR', 'pt-BR pt_BR'], 2, 'toString uses an underscore; toLanguageTag gives the BCP 47 form with a hyphen.'],
  ['o', `System.out.println("stra\\u00dfe".toUpperCase(Locale.ROOT).length());`, ['6', '5', '8', '7'], 3, 'ß upper-cases to SS, so STRASSE has 7 characters.'],
  ['o', `List<String> l = new ArrayList<>(List.of("banana", "Cherry", "apple"));
Collections.sort(l);
System.out.println(l);`, ['[apple, banana, Cherry]', '[Cherry, apple, banana]', '[banana, Cherry, apple]', '[apple, Cherry, banana]'], 1, 'Natural String order compares UTF-16 values, and every capital comes before every lower-case letter.'],
  ['o', `List<String> l = new ArrayList<>(List.of("banana", "Cherry", "apple"));
l.sort(Collator.getInstance(Locale.ENGLISH));
System.out.println(l);`, ['[apple, banana, Cherry]', '[Cherry, apple, banana]', '[apple, Cherry, banana]', '[banana, apple, Cherry]'], 0, 'A Collator sorts alphabetically, treating case as a minor difference.'],
  ['o', `String d = "e\\u0301";
System.out.println(d.length() + " " + Normalizer.normalize(d, Normalizer.Form.NFC).length());`, ['1 1', '2 2', '1 2', '2 1'], 3, 'e plus a combining accent is two code points; NFC composes them into é.'],
  ['o', `byte[] b = "\\u00e9".getBytes(java.nio.charset.StandardCharsets.UTF_8);
System.out.println(new String(b, java.nio.charset.StandardCharsets.ISO_8859_1).length());`, ['1', '2', '3', '4'], 1, 'The two UTF-8 bytes decode as two Latin-1 characters (Ã and ©).'],
  ['o', `Collator c = Collator.getInstance(Locale.FRENCH);
c.setStrength(Collator.PRIMARY);
boolean a = c.compare("R\\u00e9sum\\u00e9", "resume") == 0;
c.setStrength(Collator.TERTIARY);
System.out.println(a + " " + (c.compare("R\\u00e9sum\\u00e9", "resume") == 0));`, ['true true', 'false false', 'true false', 'false true'], 2, 'PRIMARY ignores accents and case; TERTIARY counts both.'],
  ['o', `System.out.println(Integer.toHexString(new StringBuilder("a\\uD83D\\uDE00").reverse().codePointAt(0)));`, ['de00', 'd83d', '61', '1f600'], 3, 'StringBuilder.reverse keeps surrogate pairs together, so the emoji is intact at the front.'],
  ['o', `System.out.println("Ab".equalsIgnoreCase("aB") + " " + "I".equalsIgnoreCase("\\u0131"));`, ['true false', 'true true', 'false false', 'false true'], 1, 'equalsIgnoreCase compares upper-cased chars without a locale, and dotless ı upper-cases to I.'],
  ['t', 'Explain the Turkish i problem and how to avoid it.', 'Turkish distinguishes dotted i/İ from dotless ı/I. String.toUpperCase() and toLowerCase() without arguments use the default locale, so on a machine with a Turkish locale “title”.toUpperCase() is “TİTLE” and “TITLE”.toLowerCase() is “tıtle”. Code that normalises keywords, enum names, HTTP headers or config keys by changing case and then compares them breaks only on those machines.\nThe fix is to pass Locale.ROOT for any string a program interprets (s.toUpperCase(Locale.ROOT)), use equalsIgnoreCase or CASE_INSENSITIVE_ORDER for ASCII keyword comparison, and keep locale-aware case mapping for text shown to people.'],
  ['t', 'How does `ResourceBundle` find a message, and what surprises people?', 'getBundle(base, locale) builds candidate names from most to least specific, such as messages_de_CH, messages_de, and loads the first that exists, chaining parents so missing keys fall through to less specific bundles. A key found nowhere throws MissingResourceException. Bundles can be properties files (UTF-8 since Java 9) or ListResourceBundle classes.\nThe surprise is that before the base bundle, the search tries the JVM default locale’s candidates. A French user on a server whose default is German gets German text if there is no French bundle. Set the server default deliberately or use ResourceBundle.Control.getNoFallbackControl to skip that step.'],
  ['t', 'Why can `String.length()` disagree with what a user sees?', 'A Java String is a sequence of UTF-16 code units. Code points above U+FFFF, such as most emoji, need two units (a surrogate pair), so length() counts them twice: “hi 😀” has length 5 but 4 code points. charAt and substring can split a pair and create invalid text.\nWhat a person sees as one character can also be several code points: e plus a combining accent, a flag made of two regional indicators, or a family emoji joined with zero-width joiners. Those are grapheme clusters, counted with BreakIterator.getCharacterInstance (full emoji support since Java 20) or the regex \\X. Limits on user names or tweets should count graphemes or code points, not chars.'],
  ['t', 'What is Unicode normalisation and when do you need it?', 'The same visible text can be encoded with different code point sequences: é as one precomposed code point (U+00E9) or as e followed by U+0301. They render identically but are not equals, have different lengths and hash codes, and can create duplicate usernames or failed lookups. macOS file systems and some keyboards produce the decomposed form.\nNormalizer.normalize(s, Form.NFC) converts to the composed form (NFD to decomposed). Normalise user input once, at the boundary, before storing, hashing or comparing. NFKC additionally folds compatibility characters (ligatures, full-width forms), which suits search keys and identifiers but should not be applied to displayed text.'],
  ['t', 'Why use a `Collator` instead of `compareTo` to sort names?', 'compareTo orders by UTF-16 code unit values: all capitals before all lower-case letters and accented letters after z, so “Zoe” sorts before “adam” and “émile” after “zebra”. That suits map keys and binary search but not a list shown to people.\nCollator.getInstance(locale) applies the locale’s alphabet rules (in Swedish ä sorts after z, in German with a) and is a Comparator, so list.sort(collator) works. Its strength decides what counts as different: PRIMARY base letters, SECONDARY plus accents, TERTIARY plus case. Collators are not thread-safe, and CollationKey speeds up repeated comparisons in large sorts. Databases have the same concept as collations.'],
  ['t', 'Explain charsets and how mojibake happens.', 'Text is abstract characters; storage and networks carry bytes. A charset maps between them: UTF-8 uses 1 to 4 bytes per code point, ISO-8859-1 one byte for 256 characters, windows-1252 a Microsoft variant, UTF-16 two or four bytes. Every conversion between bytes and String needs a charset, explicitly via StandardCharsets.UTF_8 or implicitly via the default.\nMojibake appears when bytes are decoded with a different charset than they were encoded with. The UTF-8 bytes C3 A9 for é, decoded as Latin-1, become the two characters Ã©, so José becomes JosÃ©. Fix the decode site and make the charset an explicit part of every file, protocol and database contract.'],
  ['t', 'What did JEP 400 change in Java 18, and what are the migration risks?', 'Before Java 18 the default charset came from the operating system: UTF-8 on Linux and macOS, usually windows-1252 on Windows. APIs without a charset parameter (FileReader, FileWriter, String.getBytes(), new String(bytes), Scanner(File), PrintStream) behaved differently per platform. JEP 400 made the default UTF-8 everywhere, exposing the old value as the native.encoding property.\nThe risk is on Windows: an application upgraded from 17 reads files that older versions wrote in windows-1252 and now decodes them as UTF-8, corrupting non-ASCII text. Mitigations: specify charsets explicitly, test with real files, use -Dfile.encoding=COMPAT temporarily. Console output uses stdout.encoding (Java 19), so the terminal still needs a UTF-8 code page.'],
  ['t', 'How should a Spring web application handle the user’s locale?', 'The browser sends Accept-Language with weighted preferences (de-CH, de;q=0.9, en;q=0.8). Spring MVC’s LocaleResolver (AcceptHeaderLocaleResolver by default, or cookie or session based with a LocaleChangeInterceptor) picks a Locale per request and exposes it via LocaleContextHolder; plain Java can do the same with Locale.LanguageRange.parse and Locale.lookup against the supported locales.\nMessageSource then resolves keys from UTF-8 bundles with MessageFormat arguments, including Bean Validation messages. APIs stay locale-neutral, sending ISO dates, codes and raw numbers, and only human-facing text such as error messages, emails and server-rendered pages is localised, with the Locale passed explicitly rather than read from a default.'],
  ['t', 'Why must you always specify a charset, even with UTF-8 as the default?', 'An explicit charset documents the contract and makes the code independent of the JVM version and flags: code run on Java 17 or with -Dfile.encoding=COMPAT still uses the platform default, and library or container settings can change it. Explicit StandardCharsets constants also avoid the checked UnsupportedEncodingException of string-named overloads.\nThe other side of each conversion matters too: HTTP needs charset=UTF-8 in Content-Type, MySQL needs utf8mb4 (its utf8 holds at most 3 bytes and rejects emoji), CSV files for Excel need a BOM, and Properties.load(InputStream) still reads ISO-8859-1. Bugs appear where two sides assume different defaults.'],
  ['t', 'What is the difference between `Locale.ROOT`, the default locale and a user’s locale?', 'Locale.ROOT is a fixed, neutral locale: invariant case mapping, dot decimal separator, no grouping surprises. It is for anything a program reads: keys, identifiers, protocol text, CSV, logs. The default locale comes from the OS or -Duser.language and differs between laptops, CI and containers, so depending on it makes behaviour machine-dependent.\nThe user’s locale comes from the request or profile and is for human-facing output: messages, dates, numbers, sorting. Good code never relies on the default: it passes Locale.ROOT or the user’s locale explicitly to toUpperCase, String.format, NumberFormat, DateTimeFormatter, Collator and ResourceBundle.'],
  ['c', 'Normalise a lookup key', 'Write `class Keys` with `static String normalizeKey(String s)` that strips surrounding whitespace, normalises to NFC, and lower-cases with `Locale.ROOT`, so visually equal keys compare equal on every machine.', `class Keys {
    static String normalizeKey(String s) {
        return s.trim().toLowerCase();
    }
}`, `checkEq("title", Keys.normalizeKey("  TITLE "), "trim and lower");
checkEq("caf\\u00e9", Keys.normalizeKey("Cafe\\u0301"), "composed to NFC");
checkEq(Keys.normalizeKey("CAF\\u00c9"), Keys.normalizeKey("cafe\\u0301"), "two spellings, one key");
checkEq("id", Keys.normalizeKey("ID"), "no Turkish dotless i");`, `import java.text.Normalizer;
import java.util.Locale;

class Keys {
    static String normalizeKey(String s) {
        return Normalizer.normalize(s.strip(), Normalizer.Form.NFC).toLowerCase(Locale.ROOT);
    }
}`],
  ['c', 'Reverse without breaking emoji', 'Write `class Text` with `static String reverse(String s)` that reverses by code point (so surrogate pairs stay intact) and `static int length(String s)` returning the number of code points.', `class Text {
    static String reverse(String s) {
        char[] c = s.toCharArray();
        StringBuilder out = new StringBuilder();
        for (int i = c.length - 1; i >= 0; i--) out.append(c[i]);
        return out.toString();
    }
    static int length(String s) { return s.length(); }
}`, `String e = "\\uD83D\\uDE00";
checkEq(e + "ba", Text.reverse("ab" + e), "emoji stays whole");
checkEq("cba", Text.reverse("abc"), "plain text");
checkEq(3, Text.length("ab" + e), "three code points");
checkEq(0, Text.length(""), "empty");`, `class Text {
    static String reverse(String s) {
        int[] cps = s.codePoints().toArray();
        StringBuilder out = new StringBuilder();
        for (int i = cps.length - 1; i >= 0; i--) out.appendCodePoint(cps[i]);
        return out.toString();
    }
    static int length(String s) { return s.codePointCount(0, s.length()); }
}`],
  ['c', 'Sort names for people', 'Write `class Names` with `static java.util.List<String> sorted(java.util.List<String> names, java.util.Locale locale)` returning a new list sorted with that locale’s `Collator`, leaving the input unchanged.', `class Names {
    static java.util.List<String> sorted(java.util.List<String> names, java.util.Locale locale) {
        java.util.List<String> out = new java.util.ArrayList<>(names);
        java.util.Collections.sort(out);
        return out;
    }
}`, `List<String> in = List.of("\\u00e9mile", "Zoe", "adam", "Bea");
checkEq(List.of("adam", "Bea", "\\u00e9mile", "Zoe"), Names.sorted(in, Locale.FRENCH), "alphabetical, accents and case minor");
checkEq(List.of("\\u00e9mile", "Zoe", "adam", "Bea"), in, "input untouched");
checkEq(List.of(), Names.sorted(List.of(), Locale.ENGLISH), "empty");`, `import java.text.Collator;
import java.util.*;

class Names {
    static List<String> sorted(List<String> names, Locale locale) {
        List<String> out = new ArrayList<>(names);
        out.sort(Collator.getInstance(locale));
        return out;
    }
}`],
],
};
