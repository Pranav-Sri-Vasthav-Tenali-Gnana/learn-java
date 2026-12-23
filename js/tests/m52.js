export default {
'spring-batch': [
  ['m', 'What is Spring Batch **not**?', ['A framework for chunks', 'A scheduler', 'A way to restart jobs', 'A library with readers and writers'], 1, 'When a job starts is decided by cron, a CronJob or a person.'],
  ['m', 'What does a chunk step do with `chunk(100)`?', ['It opens 100 connections', 'It reads the file 100 times', 'It writes up to 100 items together and commits once', 'It starts 100 threads'], 2, 'Read singly, write together, one transaction.'],
  ['m', 'For which task is a tasklet step suitable?', ['Unpacking a file', 'Converting two million rows', 'Reading a large table', 'Exporting all customers'], 0, 'One action without items.'],
  ['m', 'How does a reader report that there is no more data?', ['With an exception', 'With `false`', 'With an empty object', 'It returns `null`'], 3, 'Then the last, perhaps smaller, chunk is written.'],
  ['m', 'What does it mean if the processor returns `null`?', ['The step ends', 'The item is filtered', 'It is an error', 'The chunk is rolled back'], 1, 'It is counted in filterCount and does not reach the writer.'],
  ['m', 'What does an `ItemWriter` receive?', ['A single item', 'The whole file', 'A chunk of items', 'The transaction'], 2, 'So it can send them as a JDBC batch.'],
  ['m', 'What identifies a `JobInstance`?', ['Job name and identifying parameters', 'The start time', 'The process id', 'The number of steps'], 0, 'Several executions can belong to one instance.'],
  ['m', 'A job completed successfully and is started again with the same parameters. Result?', ['It runs again', 'It continues in the middle', 'Nothing happens', '`JobInstanceAlreadyCompleteException`'], 3, 'This protects against processing the same data twice.'],
  ['m', 'Why is `System.currentTimeMillis()` a bad job parameter?', ['It is too long', 'Each start becomes a new instance, so nothing can be continued', 'It is not allowed', 'It slows the job down'], 1, 'And the protection against double runs is lost too.'],
  ['m', 'What is saved in the same transaction as the data of a chunk?', ['The log file', 'The source code', 'The position and the counters', 'Nothing'], 2, 'So data and position never contradict each other.'],
  ['m', 'What does `@StepScope` make possible?', ['Access to job parameters when the bean is created', 'Parallel jobs', 'Bigger chunks', 'Transactions'], 0, 'The bean is created when the step starts, and then the parameters exist.'],
  ['m', 'Why should a `@Bean` method return `FlatFileItemReader` and not `ItemReader`?', ['It is shorter', 'Because of the generics', 'The interface is deprecated', 'So that Batch recognises the `ItemStream` and opens the reader'], 3, 'A proxy of the interface type hides open, update and close.'],
  ['m', 'What does Spring Batch 6 use as a repository if nothing is configured?', ['PostgreSQL', 'One without memory', 'A text file', 'Redis'], 1, 'The ResourcelessJobRepository; for restarts you need the JDBC one.'],
  ['m', 'Where should the `BATCH_` tables be?', ['On another server', 'In a file', 'In the same database as the data', 'In the cache'], 2, 'Then one transaction covers both.'],
  ['m', 'What does `@EnableBatchProcessing` do in a Spring Boot application?', ['It switches off the automatic configuration for batch', 'Nothing', 'It is mandatory', 'It starts all jobs'], 0, 'With Boot it is left out.'],
  ['m', 'What is needed for a paging reader?', ['A cursor', 'An index on every column', 'A lock on the table', 'A unique sort key'], 3, 'Otherwise rows may be missing or appear twice.'],
  ['m', 'Which writer is usually the fastest for many rows in a relational database?', ['`RepositoryItemWriter`', '`JdbcBatchItemWriter`', 'A writer with one `save` per item', '`FlatFileItemWriter`'], 1, 'One statement, sent as a batch.'],
  ['m', 'A failed job in a container ends with exit code 0. What is missing?', ['A larger heap', 'A new image', '`System.exit(SpringApplication.exit(…))`', 'A second step'], 2, 'Otherwise the platform thinks that all went well.'],
  ['m', 'Which counter equation should hold?', ['read = written + filtered + skipped', 'read = commits', 'written = commits × 2', 'read = rollbacks'], 0, 'It is a good check in tests and in monitoring.'],
  ['m', 'A CSV has to be loaded into a table without any rules. What do you try first?', ['Ten partitions', 'Spark', 'A bigger chunk', 'The load command of the database, such as COPY'], 3, 'No row has to pass through Java.'],
  ['o', `int items = 1050, chunk = 100;
System.out.println((items + chunk - 1) / chunk);`, ['10', '11', '105', '1050'], 1, 'Ten full chunks and one with 50 items.'],
  ['o', `int chunk = 100, errorAt = 250;          // the 250th item fails, no skip
System.out.println((errorAt - 1) / chunk * chunk);`, ['250', '249', '200', '0'], 2, 'Only complete chunks before it have been committed.'],
  ['o', `List<String> lines = List.of("5", "-", "7");
List<Integer> out = new ArrayList<>();
int filtered = 0;
for (String s : lines) { Integer r = s.equals("-") ? null : Integer.valueOf(s); if (r == null) filtered++; else out.add(r); }
System.out.println(out + " " + filtered);`, ['[5, 7] 1', '[5, null, 7] 0', '[5, 7] 0', '[5, 0, 7] 1'], 0, 'null is filtered and counted.'],
  ['o', `Iterator<Integer> it = List.of(1, 2, 3, 4, 5).iterator();
int commits = 0;
while (it.hasNext()) {
    List<Integer> chunk = new ArrayList<>();
    while (chunk.size() < 2 && it.hasNext()) chunk.add(it.next());
    System.out.print(chunk);
    commits++;
}
System.out.println(" " + commits);`, ['[1, 2, 3, 4, 5] 1', '[1][2][3][4][5] 5', '[1, 2][3, 4] 2', '[1, 2][3, 4][5] 3'], 3, 'The last chunk may be smaller.'],
  ['o', `Set<String> done = new HashSet<>();
for (String p : List.of("day=1", "day=1", "day=2"))
    System.out.print((done.add(p) ? "run" : "refused") + " ");`, ['run run run ', 'run refused run ', 'run refused refused ', 'refused refused run '], 1, 'Same parameters = same instance.'],
  ['o', `List<Integer> table = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));    // all NEW
List<Integer> done = new ArrayList<>();
for (int page = 0; page < 3; page++) {
    List<Integer> rows = table.stream().skip(page * 2L).limit(2).toList();   // offset on a list that shrinks
    done.addAll(rows); table.removeAll(rows);
}
System.out.println(done);`, ['[1, 2, 3, 4, 5, 6]', '[1, 2, 3, 4]', '[1, 2, 5, 6]', '[1, 2]'], 2, 'After the first page 3 and 4 slide into the skipped range.'],
  ['o', `Map<String, Integer> table = new TreeMap<>();
for (int run = 0; run < 2; run++)
    for (String sku : List.of("A1", "A2")) table.merge(sku, 100, (a, b) -> b);
System.out.println(table);`, ['{A1=100, A2=100}', '{A1=200, A2=200}', '{A1=100, A1=100, A2=100, A2=100}', 'an exception'], 0, 'A merge that sets the value can be repeated without harm.'],
  ['o', `Map<String, Integer> stock = new TreeMap<>(Map.of("A1", 5));
for (int run = 0; run < 2; run++) stock.merge("A1", 10, Integer::sum);
System.out.println(stock.get("A1"));`, ['15', '10', '5', '25'], 3, 'Adding is not idempotent: a repeated chunk counts twice.'],
  ['o', `import org.springframework.batch.core.job.parameters.*;
public class Main {
    public static void main(String[] args) {
        var a = new JobParametersBuilder().addString("day", "1").addString("by", "ana", false).toJobParameters();
        var b = new JobParametersBuilder().addString("day", "1").addString("by", "ben", false).toJobParameters();
        System.out.println(a.getIdentifyingParameters().equals(b.getIdentifyingParameters()) + " " + a.getString("by").equals(b.getString("by")));
    }
}`, ['false false', 'true false', 'true true', 'false true'], 1, 'Only identifying parameters decide about the instance.', { lib: 'Spring Batch 6.1' }],
  ['o', `import java.util.*;
import org.springframework.batch.infrastructure.item.support.ListItemReader;
public class Main {
    public static void main(String[] args) throws Exception {
        var r = new ListItemReader<>(List.of("a", "b"));
        System.out.println(r.read() + " " + r.read() + " " + r.read());
    }
}`, ['a b a', 'a b an exception', 'a b null', 'a a a'], 2, 'null means: no more data.', { lib: 'Spring Batch 6.1' }],
  ['o', `import java.util.*;
import org.springframework.batch.infrastructure.item.support.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var p = new CompositeItemProcessor<String, Integer>(List.of(
                (org.springframework.batch.infrastructure.item.ItemProcessor<String, String>) s -> s.isBlank() ? null : s.trim(),
                (org.springframework.batch.infrastructure.item.ItemProcessor<String, Integer>) Integer::valueOf));
        System.out.println(p.process(" 7 ") + " " + p.process(" "));
    }
}`, ['7 null', '7 an exception', ' 7  null', 'null null'], 0, 'The chain ends as soon as one processor returns null.', { lib: 'Spring Batch 6.1' }],
  ['o', `import org.springframework.batch.infrastructure.item.file.transform.DelimitedLineTokenizer;
public class Main {
    public static void main(String[] args) {
        var t = new DelimitedLineTokenizer(";");
        t.setNames("sku", "name", "price");
        var f = t.tokenize("A1;\\"Lamp; large\\";19.99");
        System.out.println(f.readString("name") + " " + f.readBigDecimal("price") + " " + f.getFieldCount());
    }
}`, ['"Lamp 19.99 4', 'Lamp 19.99 3', '"Lamp; large" 19.99 3', 'Lamp; large 19.99 3'], 3, 'The tokenizer knows quotes; split(";") does not.', { lib: 'Spring Batch 6.1' }],
  ['t', 'Explain chunk-oriented processing and why it is used.', 'The step reads items one by one, passes each through the processor and collects the results. When the chunk is full, the writer gets all of them as a list, and the transaction is committed. In the same transaction the repository notes counters and position.\nThree advantages: memory is constant, since at most one chunk is held; it is fast, because there is one commit for hundreds of items and the writer can use JDBC batches; and it is safe, since after a failure only the current chunk is rolled back and the job continues after the last commit. The size is a compromise between number of commits and duration of locks.'],
  ['t', 'What is the difference between JobInstance, JobExecution and StepExecution?', 'A JobInstance is the logical run: job name plus identifying parameters, for example the import for 1 December. A JobExecution is one attempt at it, with status, start and end time. If the first attempt fails and the second succeeds, one instance has two executions. A StepExecution describes one step within an attempt with counters for read, written, filtered, skipped, commits and rollbacks.\nFrom this follows the behaviour: a completed instance cannot be started again, a failed one is continued with the same parameters. So the choice of parameters is an important design decision.'],
  ['t', 'When do you use Spring Batch, and when something simpler?', 'I use it when large amounts are processed without a user, with rules in Java, and when restart, counters and traceability matter: imports from partners, invoices at the end of the month, migrations.\nFor a few hundred rows a scheduled method is enough. If the work can be expressed in SQL, the database does it better, for instance COPY and INSERT … SELECT. If data arrive all the time, a message consumer is more suitable, and for analyses over very large amounts Spark or a warehouse. The framework has its price: six tables, terms to learn, configuration.'],
  ['t', 'How do you choose the chunk size?', 'Too small means many commits, each with a disk access and a round trip; too big means long transactions, locks, much undo information and a lot of repeated work after a rollback. From 1 to 100 the gain is large, from 1,000 to 10,000 small.\nI start with a few hundred and measure with realistic data. If the processor calls remote services, I choose smaller chunks, so that a transaction is not open for minutes. Fetch size of the reader and batch size of the driver are separate settings, but should fit to it. If skips in the writer are frequent, a smaller chunk reduces the repetition.'],
  ['t', 'An import takes four hours. How do you proceed?', 'First I measure where the time is spent: duration of read, process and write from metrics, and the number of SQL statements per item. Most often there is a query per item in the processor, and a writer that saves entities singly, with an additional SELECT each.\nI load reference data once before the step or per chunk, write with JdbcBatchItemWriter, and switch on batch rewriting in the driver. Then I adjust chunk and fetch size, and consider dropping indexes on a staging table. Only after that come parallel processing or partitions, limited by the connection pool. For pure copying I would use the load command of the database.'],
  ['t', 'What is `@StepScope`, and which mistakes happen with it?', 'A bean in step scope is created when a step execution begins and belongs to it. Therefore expressions like #{jobParameters[\'file\']} or #{stepExecutionContext[\'from\']} can be resolved, and each partition gets its own reader.\nMistakes: without the scope the expression fails at application start. If the method returns the interface ItemReader, the proxy does not implement ItemStream, so open and update are not called, and the reader fails or cannot be restarted; so I return the concrete class or register it with stream(). And outside a step, for example in a test, the bean can only be used with a step scope test execution listener.'],
  ['t', 'How do you test a batch job?', 'Processors are tested as normal classes. A reader is opened with a new ExecutionContext and read until null, with a small file that contains the special cases. For the whole job I use @SpringBatchTest with JobOperatorTestUtils and a real database, for example with Testcontainers, since SQL such as merge differs.\nI check status, counters and the content of the table. An important test is the restart: a processor throws at the fifth item, the job fails, then the error is removed and the job is started with the same parameters; at the end every row has to be there exactly once. Automatic starting is switched off with spring.batch.job.enabled=false.'],
  ['t', 'Cursor or paging reader: what do you use?', 'The cursor reader keeps one query open and streams the rows. It is simple, fast and sees a consistent state, but occupies one connection for the whole step, and a broken connection ends the step. It is not thread-safe. With PostgreSQL a fetch size and auto-commit off are needed, otherwise the driver loads everything.\nThe paging reader sends one query per page with a unique sort key. The JDBC variant continues after the last key, so it stays fast and can be restarted easily. It is my choice if processing takes long. If the step changes the rows that the query filters, readers with an offset lose rows, those with a key do not.'],
  ['t', 'How does a batch job run in Kubernetes?', 'As a Job or CronJob: a container starts, the application runs the job with the parameters from the arguments and ends. The exit code must reflect the result, so main uses System.exit(SpringApplication.exit(…)). The restart policy and backoffLimit repeat the container; thanks to the repository the job then continues.\nI set concurrencyPolicy to Forbid, a deadline and own memory limits. On SIGTERM the job should stop after the current chunk, for which the grace period must be long enough. If it was killed hard, the execution remains STARTED and must be recovered. Monitoring checks the time of the last success, not only failures.'],
  ['t', 'What information does the JobRepository contain, and what do you use it for?', 'It stores instances, parameters, executions with status and times, step executions with counters and exit message, and the execution contexts with the position of readers. On the basis of this the framework decides whether a start is new, a continuation or forbidden.\nFor operation it is a history: how long did the import take in the last weeks, how many rows, why did it fail? Queries on it feed dashboards or alarms, for example if no successful run has existed for 26 hours. The tables grow, so old entries are deleted regularly. They should lie in the same database as the data, so that chunk and position are one transaction.'],
  ['c', 'Chunks from an iterator', 'Write `class Chunks { static <T> List<List<T>> of(Iterator<T> it, int size) }`: groups of at most `size`, the last one may be smaller, no empty group. `size < 1` → `IllegalArgumentException`.', `import java.util.*;
class Chunks {
    static <T> List<List<T>> of(Iterator<T> it, int size) { return List.of(); }
}`, `checkEq(List.of(List.of(1, 2), List.of(3, 4), List.of(5)), Chunks.of(List.of(1, 2, 3, 4, 5).iterator(), 2), "5 by 2");
checkEq(List.of(List.of(1, 2)), Chunks.of(List.of(1, 2).iterator(), 2), "exactly full: no empty chunk");
checkEq(List.of(), Chunks.of(Collections.emptyIterator(), 3), "nothing");
try { Chunks.of(List.of(1).iterator(), 0); check(false, "size 0"); } catch (IllegalArgumentException e) { check(true, "size 0"); }`, `import java.util.*;
class Chunks {
    static <T> List<List<T>> of(Iterator<T> it, int size) {
        if (size < 1) throw new IllegalArgumentException("size " + size);
        List<List<T>> out = new ArrayList<>();
        while (it.hasNext()) {
            List<T> chunk = new ArrayList<>();
            while (chunk.size() < size && it.hasNext()) chunk.add(it.next());
            out.add(chunk);
        }
        return out;
    }
}`],
  ['c', 'A step with counters', 'Write `class Step1 { record Result(int read, int filtered, int written, int commits) { }  static <I, O> Result run(Iterator<I> reader, Function<I, O> processor, Consumer<List<O>> writer, int chunk) }`. Per chunk: read up to `chunk` items, `null` from the processor = filtered, then **one** call of the writer (not if the list is empty) and one commit per chunk read.', `import java.util.*;
import java.util.function.*;
class Step1 {
    record Result(int read, int filtered, int written, int commits) { }
    static <I, O> Result run(Iterator<I> reader, Function<I, O> processor, Consumer<List<O>> writer, int chunk) {
        int n = 0;
        while (reader.hasNext()) { writer.accept(List.of(processor.apply(reader.next()))); n++; }
        return new Result(n, 0, n, n);
    }
}`, `List<List<Integer>> written = new ArrayList<>();
var r = Step1.<String, Integer>run(List.of("1", "-", "3", "-", "-", "6", "7").iterator(), s -> s.equals("-") ? null : Integer.valueOf(s), written::add, 2);
checkEq(List.of(List.of(1), List.of(3), List.of(6), List.of(7)), written, "written chunks");
checkEq(new Step1.Result(7, 3, 4, 4), r, "counters");
written.clear();
var e = Step1.<String, Integer>run(List.of("-", "-").iterator(), s -> null, written::add, 2);
checkEq(0, written.size(), "writer not called for nothing");
checkEq(new Step1.Result(2, 2, 0, 1), e, "one commit all the same");`, `import java.util.*;
import java.util.function.*;
class Step1 {
    record Result(int read, int filtered, int written, int commits) { }
    static <I, O> Result run(Iterator<I> reader, Function<I, O> processor, Consumer<List<O>> writer, int chunk) {
        int read = 0, filtered = 0, written = 0, commits = 0;
        while (reader.hasNext()) {
            List<O> out = new ArrayList<>();
            for (int i = 0; i < chunk && reader.hasNext(); i++) {
                O o = processor.apply(reader.next());
                read++;
                if (o == null) filtered++; else out.add(o);
            }
            if (!out.isEmpty()) writer.accept(out);
            written += out.size();
            commits++;
        }
        return new Result(read, filtered, written, commits);
    }
}`],
  ['c', 'May the job start?', 'Write `class Starter` with `String start(Map<String, String> identifying)` and `void finish(Map<String, String> identifying, boolean success)`. `start` returns `"NEW"` for unknown parameters, `"RESTART"` after a failure; it throws `IllegalStateException` with the message `"already complete"` or `"already running"`.', `import java.util.*;
class Starter {
    String start(Map<String, String> identifying) { return "NEW"; }
    void finish(Map<String, String> identifying, boolean success) { }
}`, `Starter s = new Starter();
var a = Map.of("day", "1");
checkEq("NEW", s.start(a), "first");
String m = ""; try { s.start(a); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("already running", m, "running");
s.finish(a, false);
checkEq("RESTART", s.start(new HashMap<>(a)), "after a failure");
s.finish(a, true);
m = ""; try { s.start(a); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("already complete", m, "complete");
checkEq("NEW", s.start(Map.of("day", "2")), "other day");`, `import java.util.*;
class Starter {
    private final Map<Map<String, String>, String> status = new HashMap<>();
    String start(Map<String, String> identifying) {
        var key = Map.copyOf(identifying);
        String old = status.get(key);
        if ("RUNNING".equals(old)) throw new IllegalStateException("already running");
        if ("COMPLETED".equals(old)) throw new IllegalStateException("already complete");
        status.put(key, "RUNNING");
        return old == null ? "NEW" : "RESTART";
    }
    void finish(Map<String, String> identifying, boolean success) {
        status.put(Map.copyOf(identifying), success ? "COMPLETED" : "FAILED");
    }
}`],
],
'batch-advanced': [
  ['m', 'How is a failed job continued?', ['With new parameters', 'By deleting the tables', 'With the same parameters', 'It continues by itself'], 2, 'Then it is the same instance, and the saved position is used.'],
  ['m', 'When is `update(ExecutionContext)` of a reader called?', ['Before each commit of a chunk', 'Once at the end', 'Only on errors', 'At the start of the application'], 0, 'So the position is stored together with the data.'],
  ['m', 'A file row has the price “n/a”. What fits?', ['Retry', 'More memory', 'A new instance', 'Skip with a limit'], 3, 'The row stays wrong however often one tries.'],
  ['m', 'The database reports a deadlock. What fits?', ['Skip', 'Retry', 'Delete the row', 'A smaller file'], 1, 'The next attempt usually succeeds.'],
  ['m', 'Why does skip need a limit?', ['Because of memory', 'Because Java demands it', 'So that a completely wrong file stops the job', 'For the statistics'], 2, 'A few bad rows are dirt, very many are a changed format.'],
  ['m', 'What is wrong with `skip(Exception.class)`?', ['It also hides bugs such as a NullPointerException', 'It does not compile', 'It is slower', 'It skips nothing'], 0, 'Name exceptions that come from the data.'],
  ['m', 'What does Spring Batch do if the writer fails for a chunk and skip is allowed?', ['It skips the whole chunk', 'It ends the job', 'It halves the chunk size for ever', 'It processes and writes the items of the chunk one by one'], 3, 'So it finds the guilty item.'],
  ['m', 'What follows for the processor from this?', ['It must be static', 'It must not have side effects, since it can run twice per item', 'It must be asynchronous', 'It must return null'], 1, 'A mail sent in the processor would go out twice.'],
  ['m', 'Which counter shows rows left out because of errors?', ['filterCount', 'commitCount', 'skipCount', 'readCount'], 2, 'filterCount is for null from the processor.'],
  ['m', 'What does each partition have of its own?', ['Reader, ExecutionContext and StepExecution', 'Its own JVM in every case', 'Its own source code', 'Its own database'], 0, 'So the parts share nothing and are restarted separately.'],
  ['m', 'One of four partitions fails. What does the restart repeat?', ['All', 'None', 'The first', 'Only the failed one'], 3, 'The others are marked as completed.'],
  ['m', 'Why must the reader of a partitioned step be `@StepScope`?', ['For speed', 'So that each partition gets its own object with its own range', 'For logging', 'It must not be'], 1, 'Otherwise all threads would share one reader.'],
  ['m', 'After `kill -9`, a job cannot be started: “already running”. Why?', ['The port is occupied', 'The file is locked', 'Its status is still STARTED in the repository', 'The JVM is still running'], 2, 'It has to be recovered (set to FAILED) first.'],
  ['m', 'Three instances with `@Scheduled` start the same job. What is the cleanest solution?', ['A distributed lock or one CronJob of the platform', 'Different times', 'Three databases', 'Nothing, that is fine'], 0, 'Identical parameters protect as well, but only with exceptions in the log.'],
  ['m', 'Which alarm also finds a job that was never started?', ['Error rate above 1 %', 'CPU above 80 %', 'Exceptions in the log', 'Last success longer than 26 hours ago'], 3, 'A job that does not run reports no error.'],
  ['m', 'The first column of a CSV from Excel is not found, though it is called `sku`. Probable cause?', ['Too many columns', 'A byte order mark in front of it', 'A wrong separator', 'Capital letters'], 1, 'The name is \\uFEFFsku.'],
  ['m', 'What is a trailer in a file good for?', ['Compression', 'The date format', 'Noticing that a file is incomplete', 'Sorting'], 2, 'It contains the promised number of rows.'],
  ['m', 'How is a date stored in an Excel cell?', ['As a number with a date format', 'As ISO text', 'As a separate type DATE', 'As milliseconds since 1970'], 0, 'Days since 1900; only the format tells that it is a date.'],
  ['m', 'What is `SXSSFWorkbook` for?', ['Password protection', 'Reading old xls files', 'Charts', 'Writing big files with few rows in memory'], 3, 'Older rows are moved to a temporary file.'],
  ['m', 'What is the advantage of a staging table?', ['Less disk space', 'The data can be checked as a whole before the real table changes', 'No transactions are needed', 'The file is encrypted'], 1, 'Then the takeover happens in one step.'],
  ['o', `int position = 0, runs = 0;
int[] data = {1, 2, 3, 4, 5, 6, 7, 8};
boolean broken = true;
List<Integer> table = new ArrayList<>();
while (position < data.length) {
    runs++;
    int to = Math.min(position + 3, data.length);
    if (broken && position <= 4 && 4 < to) { broken = false; continue; }   // error at index 4, then repaired
    for (int i = position; i < to; i++) table.add(data[i]);
    position = to;
}
System.out.println(table + " " + runs);`, ['[1, 2, 3, 4, 5, 6, 7, 8] 4', '[1, 2, 3, 6, 7, 8] 3', '[1, 2, 3, 1, 2, 3, 4, 5, 6, 7, 8] 4', '[1, 2, 3, 4, 5, 6, 7, 8] 3'], 0, 'Three chunks and one repeated, nothing double.'],
  ['o', `List<Integer> chunk = List.of(1, 2, 3);
StringBuilder log = new StringBuilder();
java.util.function.Predicate<List<Integer>> write = c -> { log.append("w").append(c); return !c.contains(2); };
int written = 0, skipped = 0;
if (write.test(chunk)) written = 3;
else for (int i : chunk) if (write.test(List.of(i))) written++; else skipped++;
System.out.println(log + " " + written + " " + skipped);`, ['w[1, 2, 3] 0 3', 'w[1, 2, 3]w[1]w[3] 2 0', 'w[1, 2, 3]w[1]w[2]w[3] 2 1', 'w[1]w[2]w[3] 2 1'], 2, 'First all together, then one by one.'],
  ['o', `int limit = 2, skipped = 0;
String status = "COMPLETED";
for (String s : List.of("1", "x", "y", "4", "z", "6")) {
    try { Integer.parseInt(s); }
    catch (NumberFormatException e) { if (++skipped > limit) { status = "FAILED"; break; } }
}
System.out.println(status + " " + skipped);`, ['COMPLETED 3', 'FAILED 3', 'FAILED 2', 'COMPLETED 2'], 1, 'The third bad row is one more than allowed.'],
  ['o', `int[] calls = {0};
Supplier<String> flaky = () -> { if (++calls[0] < 3) throw new IllegalStateException(); return "ok"; };
String r = "failed";
for (int attempt = 1; attempt <= 3; attempt++)
    try { r = flaky.get(); break; } catch (IllegalStateException e) { }
System.out.println(r + " " + calls[0]);`, ['failed 3', 'ok 1', 'failed 2', 'ok 3'], 3, 'Two failures, the third attempt succeeds.'],
  ['o', `int from = 101, to = 200, grid = 4, size = (to - from + 1) / grid;
for (int i = 0; i < grid; i++) System.out.print((from + i * size) + "-" + (from + (i + 1) * size - 1) + " ");`, ['101-125 126-150 151-175 176-200 ', '101-126 126-151 151-176 176-201 ', '100-125 125-150 150-175 175-200 ', '101-200 101-200 101-200 101-200 '], 0, 'Ranges without a gap and without overlapping.'],
  ['o', `System.out.println(Arrays.toString("A1;\\"Lamp; large\\";5".split(";")) + " " + "a;b;;".split(";").length);`, ['[A1, Lamp; large, 5] 4', '[A1, "Lamp; large", 5] 2', '[A1, "Lamp,  large", 5] 2', '[A1, "Lamp,  large", 5] 4'], 2, 'split knows no quotes and drops empty fields at the end.'],
  ['o', `System.out.println("a;b;;".split(";", -1).length);`, ['2', '4', '3', '5'], 1, 'A negative limit keeps the empty fields at the end.'],
  ['o', `String heading = "\\uFEFFsku";
System.out.println(heading.equals("sku") + " " + heading.length() + " " + heading.trim().equals("sku"));`, ['true 3 true', 'false 3 false', 'false 4 true', 'false 4 false'], 3, 'The mark is invisible, and trim does not remove it.'],
  ['o', `byte[] utf8 = "ü".getBytes(java.nio.charset.StandardCharsets.UTF_8);
System.out.println(utf8.length + " " + new String(utf8, java.nio.charset.StandardCharsets.ISO_8859_1).length());`, ['2 2', '1 1', '2 1', '1 2'], 0, 'Two bytes become two wrong characters, “Ã¼”.'],
  ['o', `import org.springframework.batch.infrastructure.item.ExecutionContext;
public class Main {
    public static void main(String[] args) {
        var c = new ExecutionContext();
        System.out.print(c.getInt("next", 1) + " " + c.isDirty() + " ");
        c.putInt("next", 4);
        System.out.println(c.getInt("next", 1) + " " + c.isDirty());
    }
}`, ['1 false 1 true', '0 false 4 true', '1 false 4 true', '1 true 4 true'], 2, 'The second argument is the value for the first start.', { lib: 'Spring Batch 6.1' }],
  ['o', `import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var wb = new XSSFWorkbook()) {
            Row r = wb.createSheet().createRow(0);
            r.createCell(0).setCellValue(7);
            r.createCell(1).setCellValue("007");
            System.out.println(r.getCell(0).getCellType() + " " + r.getCell(1).getCellType() + " " + new DataFormatter().formatCellValue(r.getCell(0)) + " " + r.getCell(2));
        }
    }
}`, ['NUMERIC NUMERIC 7 null', 'NUMERIC STRING 7 null', 'STRING STRING 7.0 null', 'NUMERIC STRING 7.0 '], 1, 'A cell that was never created is null; the formatter shows 7, not 7.0.', { lib: 'Apache POI 6.0' }],
  ['o', `import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var wb = new XSSFWorkbook()) {
            Cell c = wb.createSheet().createRow(0).createCell(0);
            c.setCellFormula("1+2");
            double before = c.getNumericCellValue();
            wb.getCreationHelper().createFormulaEvaluator().evaluateFormulaCell(c);
            System.out.println(before + " " + c.getNumericCellValue() + " " + c.getCellType());
        }
    }
}`, ['3.0 3.0 NUMERIC', '3.0 3.0 FORMULA', '0.0 3.0 NUMERIC', '0.0 3.0 FORMULA'], 3, 'POI does not calculate by itself; the cell only holds the last result.', { lib: 'Apache POI 6.0' }],
  ['t', 'Explain skip, retry and restart with one example each.', 'Skip leaves out an item that is wrong in itself: a row with “n/a” as a price. The exception is named, there is a limit, and the row is written into a list of rejects. Retry repeats an operation that failed because of a passing condition: a deadlock or a short loss of the connection, a few times with a waiting time.\nRestart is for everything else: the disk is full, the database is away for longer. The job ends as FAILED, someone removes the cause, and it is started with the same parameters. It continues after the last committed chunk, because position and data were saved together.'],
  ['t', 'What happens internally when the writer fails, and what does this mean for your code?', 'The writer receives the whole chunk, so it is not known which item is to blame. The transaction is rolled back. If the exception may be skipped, the framework goes through the chunk again item by item, each with its own transaction: process, write, commit. The guilty one fails again and is skipped.\nSo the processor is called twice for each item. It must not send mails, increase counters or call services that change something. In addition a chunk of 1,000 becomes 1,000 transactions, so frequent write errors make the job slow. Therefore I check as much as possible in the processor and write with merge.'],
  ['t', 'How do you speed up a batch job? Give the order of your measures.', 'First I measure read, process and write time and the statements per item. Queries in the processor are replaced by a map loaded once, or one query per chunk. Then batch inserts with a suitable chunk size, and a driver that combines them.\nIf the processor waits for remote services, parallel processing within the step helps. For large amounts of data I use partitions: ranges of ids or files, each with its own reader and position, with no more parts than the connection pool permits. Finally several machines by remote partitioning. At each step I check whether the database has become the bottleneck, since then more threads only make it worse.'],
  ['t', 'What is partitioning, and how does it differ from a multi-threaded step?', 'In partitioning a partitioner divides the data into ranges and creates one execution context for each. A worker step runs for each part, with its own reader, counters and position. The parts share nothing, and a restart only repeats those that failed. With remote partitioning the parts run on other machines.\nA multi-threaded step has one reader. Up to version 5 every thread worked on its own chunk, so the reader had to be synchronised and restart was hardly possible. In version 6 only the processing is parallel, while one thread reads and writes. This helps if the processor waits; partitions help if reading and writing also have to be faster.'],
  ['t', 'A job was killed and cannot be started any more. Explain and solve it.', 'The process ended without being able to write its status, so the execution remains STARTED in the repository. A new start with the same parameters is refused with JobExecutionAlreadyRunningException, since the framework cannot know whether somebody is still working.\nFirst I make sure that no process is really running. Then the execution is set to FAILED with an end time; version 6 has recover in the JobOperator for this, earlier one used SQL. After that a normal start continues it. As a precaution the job reacts to SIGTERM by stopping after the chunk, and the platform gives it enough time.'],
  ['t', 'How do you make sure that an import job runs exactly once a day although the application has three instances?', 'The best way is to take it out of the application: a CronJob of the platform starts one container, with concurrencyPolicy Forbid. If it stays in the application, a lock such as ShedLock lets only one instance start.\nIn addition the job parameter is the business day and not a time stamp. Then the repository refuses a second start for the same day even if the lock fails. The writer is idempotent, so that even a third mistake does no harm. And monitoring raises an alarm when there has been no successful run for more than a day, since a job that was never started reports nothing.'],
  ['t', 'Which problems do you expect with CSV files from partners?', 'Encoding: UTF-8 or Windows-1252, perhaps with a byte order mark that spoils the first column name. Separator semicolon or comma, decimal comma, quotes containing separators and line breaks. Empty fields at the end, additional columns, headings with other names. Files that are still being written or were transferred only half.\nSo I use a real tokenizer, set encoding and separator explicitly, compare the heading, and agree on a trailer with the number of rows. The partner writes under a temporary name and renames at the end. Bad rows are skipped up to a limit and reported with line number and reason.'],
  ['t', 'What has to be considered when importing Excel files with Apache POI?', 'Cells have types: a price can be a number, text or a formula, a date is a number with a format, and article numbers with leading zeros may have been turned into numbers. DataFormatter gives the displayed text. Rows and cells can be null or empty although they were formatted.\nThe usual model loads the complete file and needs a multiple of its size, so for large files one reads with the streaming API and writes with SXSSF. Uploads need limits on size, and the zip bomb protection stays on. Error messages name the cell, for example C4, so that users can correct it. If possible I agree on CSV instead.'],
  ['t', 'Why load into a staging table first instead of writing directly to the target?', 'Chunks are visible after each commit. If the job stops halfway, half of the prices are new and half old, and customers see both. With staging, the file is loaded unchecked into a table of its own, where nobody reads.\nThen the data are checked as a whole with SQL: number of rows, duplicates, unknown keys, and plausibility, such as that at most 20 % of prices change. Only then a single transaction takes over everything by MERGE, or the tables are swapped. The original data remain for questions, and a restart does not need to read the file again. The price is more disk space and one more step.'],
  ['t', 'Can a batch job guarantee “exactly once”?', 'Within one database yes: data and position are committed in the same transaction, so after a crash the chunk either counts completely or not at all. As soon as the writer calls a remote service, sends a message or writes a file, this no longer applies. If the process dies after the call and before the commit, the chunk is repeated.\nSo the outside world gets at least once. It becomes effectively once if the receiver recognises duplicates, for example by an id made from file and row number, or if the operation sets a value instead of adding. Alternatively the job writes to an outbox table, and a separate process sends.'],
  ['c', 'Skip with a limit', 'Write `class Skipper { record Result(List<Integer> good, List<String> rejects) { }  static Result parse(List<String> lines, int limit) }`. Bad numbers are noted as `"line 2: x"` (counted from 1). If more than `limit` rows are bad, throw `IllegalStateException`.', `import java.util.*;
class Skipper {
    record Result(List<Integer> good, List<String> rejects) { }
    static Result parse(List<String> lines, int limit) {
        List<Integer> good = new ArrayList<>();
        for (String s : lines) good.add(Integer.parseInt(s));
        return new Result(good, List.of());
    }
}`, `var r = Skipper.parse(List.of("1", "x", "3", ""), 2);
checkEq(List.of(1, 3), r.good(), "good rows");
checkEq(List.of("line 2: x", "line 4: "), r.rejects(), "rejects with line number");
checkEq(new Skipper.Result(List.of(), List.of()), Skipper.parse(List.of(), 0), "empty");
try { Skipper.parse(List.of("1", "x", "y"), 1); check(false, "limit"); } catch (IllegalStateException e) { check(true, "limit"); }
catch (RuntimeException e) { check(false, "wrong exception"); }`, `import java.util.*;
class Skipper {
    record Result(List<Integer> good, List<String> rejects) { }
    static Result parse(List<String> lines, int limit) {
        List<Integer> good = new ArrayList<>();
        List<String> rejects = new ArrayList<>();
        for (int i = 0; i < lines.size(); i++) {
            try { good.add(Integer.parseInt(lines.get(i))); }
            catch (NumberFormatException e) {
                rejects.add("line " + (i + 1) + ": " + lines.get(i));
                if (rejects.size() > limit) throw new IllegalStateException("more than " + limit + " bad rows");
            }
        }
        return new Result(good, rejects);
    }
}`],
  ['c', 'Partition ranges', 'Write `class Ranges { record Range(long from, long to) { }  static List<Range> of(long min, long max, int parts) }`: `parts` ranges without gap or overlap, sizes differ by at most 1, the larger ones first. If there are fewer numbers than parts, only as many ranges as numbers. `max < min` gives an empty list.', `import java.util.*;
class Ranges {
    record Range(long from, long to) { }
    static List<Range> of(long min, long max, int parts) { return List.of(new Range(min, max)); }
}`, `checkEq(List.of(new Ranges.Range(1, 5), new Ranges.Range(6, 10)), Ranges.of(1, 10, 2), "even");
checkEq(List.of(new Ranges.Range(1, 4), new Ranges.Range(5, 7), new Ranges.Range(8, 10)), Ranges.of(1, 10, 3), "10 by 3");
checkEq(List.of(new Ranges.Range(7, 7), new Ranges.Range(8, 8)), Ranges.of(7, 8, 5), "fewer numbers than parts");
checkEq(List.of(), Ranges.of(5, 4, 3), "empty table");`, `import java.util.*;
class Ranges {
    record Range(long from, long to) { }
    static List<Range> of(long min, long max, int parts) {
        List<Range> out = new ArrayList<>();
        long n = max - min + 1, from = min;
        if (n <= 0) return out;
        int k = (int) Math.min(parts, n);
        for (int i = 0; i < k; i++) {
            long size = n / k + (i < n % k ? 1 : 0);
            out.add(new Range(from, from + size - 1));
            from += size;
        }
        return out;
    }
}`],
  ['c', 'CSV record', 'Write `class Csv { static List<String> parse(String line, char sep) }`: fields in quotes may contain the separator, `""` inside quotes is one quote, empty fields count (also at the end), a byte order mark at the start is removed. An open quote at the end → `IllegalArgumentException`.', `import java.util.*;
class Csv {
    static List<String> parse(String line, char sep) { return List.of(line.split(String.valueOf(sep))); }
}`, `checkEq(List.of("a", "b"), Csv.parse("a;b", ';'), "simple");
checkEq(List.of("a", "", ""), Csv.parse("a;;", ';'), "empty at the end");
checkEq(List.of("x;y", "2"), Csv.parse("\\"x;y\\";2", ';'), "separator in quotes");
checkEq(List.of("20\\" wide"), Csv.parse("\\"20\\"\\" wide\\"", ';'), "double quote");
checkEq(List.of("sku", "n"), Csv.parse("\\uFEFFsku,n", ','), "byte order mark");
try { Csv.parse("\\"open;1", ';'); check(false, "open quote"); } catch (IllegalArgumentException e) { check(true, "open quote"); }`, `import java.util.*;
class Csv {
    static List<String> parse(String line, char sep) {
        if (line.startsWith("\\uFEFF")) line = line.substring(1);
        List<String> out = new ArrayList<>();
        StringBuilder f = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (quoted) {
                if (c != '"') f.append(c);
                else if (i + 1 < line.length() && line.charAt(i + 1) == '"') { f.append(c); i++; }
                else quoted = false;
            } else if (c == '"') quoted = true;
            else if (c == sep) { out.add(f.toString()); f.setLength(0); }
            else f.append(c);
        }
        if (quoted) throw new IllegalArgumentException("open quote");
        out.add(f.toString());
        return out;
    }
}`],
],
'eip-patterns': [
  ['m', 'What does a message consist of?', ['Headers and payload', 'Class and method', 'Question and answer', 'Key and lock'], 0, 'Headers are for the infrastructure, the payload for the business.'],
  ['m', 'Ten consumers listen on a point-to-point channel. How many get one message?', ['All ten', 'None', 'Two', 'Exactly one'], 3, 'This way work is distributed.'],
  ['m', 'Which channel fits the event “order was paid”?', ['Point-to-point', 'Publish-subscribe', 'Dead letter', 'None'], 1, 'Several parties are interested, and each gets a copy.'],
  ['m', 'What does a content-based router change in a message?', ['The payload', 'All headers', 'Nothing', 'The id'], 2, 'It only chooses the channel.'],
  ['m', 'What must never be missing in a router?', ['A default route for everything unknown', 'A timer', 'A database', 'A loop'], 0, 'Otherwise unexpected messages disappear.'],
  ['m', 'Which pattern adds an address from a database to a message?', ['Splitter', 'Claim check', 'Wire tap', 'Content enricher'], 3, 'The receiver needs data the sender does not have.'],
  ['m', 'A 40 MB file should go through a queue. Which pattern?', ['Aggregator', 'Claim check', 'Routing slip', 'Content filter'], 1, 'Store it and send only the key.'],
  ['m', 'Which three pieces of information does a splitter give each part?', ['Date, time, zone', 'Name, price, amount', 'Correlation, number, size', 'Queue, topic, partition'], 2, 'Only with them can the parts be joined again.'],
  ['m', 'Which of these patterns has a state?', ['Aggregator', 'Filter', 'Router', 'Translator'], 0, 'It keeps unfinished groups.'],
  ['m', 'What does the completeness condition of an aggregator say?', ['Which message comes first', 'Where the groups are stored', 'Who the sender is', 'When a group can be released'], 3, 'For example when size parts have arrived.'],
  ['m', 'Why does an aggregator need a time limit?', ['For sorting', 'Because a part may never come', 'Because of the network', 'For the log'], 1, 'Otherwise groups pile up for ever.'],
  ['m', 'What does `replyTo` contain in request-reply?', ['The question', 'The user', 'The address for the answer', 'The time limit'], 2, 'So the answering side does not need to know the callers.'],
  ['m', 'What is the correlation id for in request-reply?', ['It assigns an answer to its question', 'It encrypts the answer', 'It sorts the queue', 'It counts retries'], 0, 'Answers may arrive in any order.'],
  ['m', 'What does “guaranteed delivery” imply for the receiver?', ['Each message comes exactly once', 'Messages come sorted', 'Nothing', 'Messages can arrive more than once'], 3, 'Without a confirmation the broker delivers again.'],
  ['m', 'How does an idempotent receiver recognise duplicates reliably?', ['By the time', 'By a stored message id in the same transaction as the work', 'By the length', 'By a HashSet in memory'], 1, 'Memory is gone after a restart, and two instances do not share it.'],
  ['m', 'What does a wire tap do?', ['It cuts the connection', 'It limits the speed', 'It copies messages to a second channel', 'It deletes duplicates'], 2, 'For audit or debugging; best asynchronously.'],
  ['m', 'What is scatter-gather?', ['Ask several at once and combine the answers', 'Delete messages at random', 'Sort by key', 'Send a file in parts'], 0, 'A broadcast plus an aggregator with a time limit.'],
  ['m', 'What does a routing slip contain?', ['The price list', 'The sender’s password', 'The dead letters', 'The list of stations a message still has to visit'], 3, 'Each station removes itself and passes the message on.'],
  ['m', 'A filter between splitter and aggregator drops one part. What helps?', ['A bigger queue', 'Send on a negative result instead of dropping', 'More consumers', 'A second splitter'], 1, 'Then the number of parts is right again.'],
  ['m', 'What does “smart endpoints, dumb pipes” mean?', ['Rules belong in the broker', 'Pipes should be encrypted', 'Business logic belongs in the services, the broker only transports', 'Only one service is allowed'], 2, 'The opposite was the enterprise service bus.'],
  ['o', `Map<String, String> routes = Map.of("DE", "berlin", "FR", "lyon");
for (String c : List.of("FR", "XX", "DE")) System.out.print(routes.getOrDefault(c, "unknown") + " ");`, ['lyon null berlin ', 'lyon unknown berlin ', 'berlin unknown lyon ', 'lyon berlin '], 1, 'The default route catches unknown countries.'],
  ['o', `int systems = 6;
System.out.println(systems * (systems - 1) + " " + systems * 2);`, ['36 12', '15 6', '12 30', '30 12'], 3, 'Translators for each pair and direction against those with a common format.'],
  ['o', `Map<String, SortedMap<Integer, String>> groups = new TreeMap<>();
String[][] parts = {{"A", "2", "chair"}, {"B", "1", "rug"}, {"A", "1", "lamp"}, {"A", "2", "chair"}};
for (String[] p : parts) groups.computeIfAbsent(p[0], k -> new TreeMap<>()).put(Integer.valueOf(p[1]), p[2]);
System.out.println(groups);`, ['{A={1=lamp, 2=chair}, B={1=rug}}', '{A={2=chair, 1=lamp, 2=chair}, B={1=rug}}', '{A={2=chair, 1=lamp}, B={1=rug}}', '{B={1=rug}, A={1=lamp, 2=chair}}'], 0, 'The number sorts the parts and removes the duplicate.'],
  ['o', `Map<String, Integer> got = new HashMap<>();
int size = 3;
String result = "waiting";
for (String part : List.of("a", "b", "b")) { got.put(part, 1); if (got.size() == size) result = "complete"; }
System.out.println(result + " " + got.size());`, ['complete 3', 'waiting 3', 'waiting 2', 'complete 2'], 2, 'A duplicate must not count as a missing part.'],
  ['o', `Set<Integer> seen = new HashSet<>();
int balance = 0;
for (int id : new int[]{1, 2, 1, 3}) if (seen.add(id)) balance += 10;
System.out.println(balance);`, ['40', '30', '20', '10'], 1, 'The second message with id 1 is a duplicate.'],
  ['o', `int balance = 0;
String status = "NEW";
for (int delivery = 0; delivery < 2; delivery++) { balance += 10; status = "PAID"; }
System.out.println(balance + " " + status);`, ['10 PAID', '10 NEW', '20 NEW', '20 PAID'], 3, 'Setting a status is idempotent, adding is not.'],
  ['o', `Deque<String> slip = new ArrayDeque<>(List.of("check", "enrich", "send"));
StringBuilder way = new StringBuilder();
while (!slip.isEmpty()) {
    String station = slip.poll();
    way.append(station).append(" ");
    if (station.equals("check")) slip.addFirst("translate");
}
System.out.println(way);`, ['check translate enrich send ', 'check enrich send translate ', 'translate check enrich send ', 'check enrich send '], 0, 'A station may change the remaining list.'],
  ['o', `import java.util.*;
import java.util.concurrent.CompletableFuture;
public class Main {
    public static void main(String[] args) {
        Map<String, CompletableFuture<String>> waiting = new LinkedHashMap<>();
        for (String q : List.of("lamp", "chair")) waiting.put("id-" + q, new CompletableFuture<>());
        var lamp = waiting.get("id-lamp");
        for (String answer : List.of("id-chair=45", "id-lamp=20")) {
            String[] a = answer.split("=");
            waiting.remove(a[0]).complete(a[1]);
        }
        System.out.println(lamp.join() + " " + waiting.size());
    }
}`, ['45 0', '20 2', '20 0', '45 2'], 2, 'The id decides, not the order of arrival.'],
  ['o', `Map<String, Integer> offers = new LinkedHashMap<>(Map.of());
offers.put("slow", 10); offers.put("a", 45); offers.put("b", 39);
Set<String> inTime = Set.of("a", "b");
System.out.println(offers.entrySet().stream().filter(e -> inTime.contains(e.getKey())).min(Map.Entry.comparingByValue()).get().getKey());`, ['slow', 'b', 'a', 'null'], 1, 'The best of the answers that arrived within the time limit.'],
  ['o', `List<String> payload = new ArrayList<>(List.of("a"));
List<String> audit = payload;                    // wire tap without a copy
payload.add("changed later");
System.out.println(audit.size());`, ['1', '0', 'an exception', '2'], 3, 'Both have the same object, so messages should be immutable.'],
  ['o', `import java.util.*;
public class Main {
    record Message(Map<String, Object> headers, String payload) {
        Message with(String k, Object v) { var h = new TreeMap<>(headers); h.put(k, v); return new Message(h, payload); }
    }
    public static void main(String[] args) {
        var a = new Message(Map.of("id", 1), "x");
        var b = a.with("country", "DE");
        System.out.println(a.headers().size() + " " + b.headers().keySet());
    }
}`, ['1 [country, id]', '2 [country, id]', '1 [country]', '2 [id, country]'], 0, 'with() creates a new message, the old one is unchanged.'],
  ['o', `int size = 3, arrived = 0;
for (String line : List.of("ok", "deleted", "ok")) {
    if (line.equals("deleted")) continue;        // the filter drops it
    arrived++;
}
System.out.println(arrived == size ? "released" : "waits for " + (size - arrived));`, ['released', 'waits for 2', 'waits for 1', 'waits for 3'], 2, 'The header still says three parts.'],
  ['t', 'Explain the splitter and aggregator pair and its pitfalls.', 'A splitter divides a message, for example an order into its lines, so that each part can go its own way. Each part gets correlation key, number and total. The aggregator collects parts with the same key, and when the group is complete, it makes one message of it.\nPitfalls: a part is lost or filtered, so the group is never complete; a time limit is needed and a decision for partial results. Parts come twice or in the wrong order, for which the number helps. Late parts must not open a new group. The state must survive a restart and be shared between instances, so it needs a store and a lock.'],
  ['t', 'How does request-reply over messaging work, and when would you avoid it?', 'The requester sends a message with a return address and a unique correlation id and remembers the id. The replier does the work and sends the answer with the same id to the address. The requester looks up the waiting caller and completes it. A time limit is necessary, and late answers are discarded.\nI avoid it if the caller waits anyway and both sides must be available: then a direct HTTP or gRPC call is simpler, with clear errors and no additional queues. It is useful if the replier is often not reachable, load has to be smoothed, or the answer may come minutes later.'],
  ['t', 'What is an idempotent receiver, and how do you implement it?', 'Brokers with reliable delivery send a message again if the confirmation is missing, so a message can arrive twice. An idempotent receiver has the same effect for one and for several deliveries.\nEither the operation is idempotent by nature, such as setting a status, or the receiver stores the message id in a table with a unique key, in the same transaction as the business change. If the insert fails, it was a duplicate, and the message is just confirmed. A set in memory is not enough, since it does not survive a restart and is not shared. Old ids are deleted after a period longer than the broker’s redelivery.'],
  ['t', 'What are Enterprise Integration Patterns, and why are they still useful?', 'They are a catalogue of 65 solutions for connecting systems by messages, published by Hohpe and Woolf in 2003: channels, routers, translators, splitters, aggregators, endpoints and patterns for operation such as wire tap and dead letter channel.\nThey are useful because the problems have not changed: messages come twice, late or in the wrong format, whether through JMS or Kafka. The names allow a team to discuss a flow with a drawing. Frameworks such as Spring Integration and Camel use the same terms, and architectures with microservices use many of them, for example the saga as a process manager.'],
  ['t', 'What is the claim check pattern, and which questions does it raise?', 'Large contents are put into a store such as S3, and the message only contains the reference, as with a ticket at a cloakroom. Brokers are made for small messages; large ones cost memory, slow down replication and exceed limits.\nQuestions: who deletes the content, and when, since several receivers may need it; usually an expiry rule of the store longer than the retention of the messages. What about access rights: the receiver needs permission, or the message contains a link with a limited validity. And the order: first store, then send, otherwise the receiver finds nothing. A checksum in the message protects against mix-ups.'],
  ['t', 'What was the problem with the enterprise service bus, and how do you do it today?', 'The bus was a central product that did routing, conversion, rules and orchestration for all. More and more business logic moved into it. One team was responsible, everybody had to wait for it, a change could affect any system, and it was a single point of failure.\nToday the rule is smart endpoints and dumb pipes: the broker only transports, and each service translates and decides for itself. The patterns are used inside the services. A light gateway or a platform for connectors can still exist, but without business rules. For legacy systems an adapter service at the border does the translation.'],
  ['t', 'How do you deal with messages that cannot be processed?', 'I distinguish. A message that is wrong in itself, for example not readable, goes straight to an invalid message channel, as repetition is pointless. A passing failure is repeated a few times with growing intervals. If it still fails, the message goes to the dead letter channel with the original content, reason, station and number of attempts.\nAn alarm goes off when this channel is not empty, and there is a tool to look at messages and send them back after the correction. Important is that a bad message does not block the others, and that with ordered processing one decides whether the following messages of the same key have to wait.'],
  ['t', 'Which decisions do you have to make for an aggregator?', 'First the correlation key: what belongs together, for instance the order number. Second the completeness: a number of parts, a final message or a time. Third the function: list, sum, best offer. Fourth the time limit and what happens then: partial result, error, or compensation.\nFifth, how late parts are treated; the finished keys are remembered for a while. Sixth, where the state is: in a database or Redis with a lock per group, or partitioned by key as with Kafka Streams. And finally observation: number of open groups and age of the oldest one as metrics.'],
  ['t', 'Compare a router, a filter and a selective consumer.', 'A router receives every message and chooses one of several channels by its content; it knows the targets. A filter has one exit: the message goes on or is discarded, ideally to a discard channel, where it is counted. Both sit in the flow, before the receivers.\nWith a selective consumer the receivers decide: each states which messages it wants, as with a JMS selector or a binding in RabbitMQ. The sender and the flow do not need to know them, new receivers are added without a change. The danger is that no one wants a message, which should be monitored. Central router: clear overview; selection by receivers: looser coupling.'],
  ['t', 'Design a flow: an order is to be distributed to several warehouses, and the customer should get one confirmation.', 'The order arrives in a channel, an idempotent receiver removes duplicates by order id. An enricher adds the customer’s e-mail. A splitter makes one message per line with order id, number and total. A router chooses the warehouse, and a translator per warehouse converts to its format. Each warehouse returns a result, including “not available”.\nAn aggregator collects by order id with a stored state and a time limit of, say, two minutes. After that it releases with the missing lines marked as open. The result goes to the mail service. Errors end up in a dead letter channel with an alarm. A trace id runs through all the headers.'],
  ['c', 'Aggregator', 'Write `class Agg` with `Optional<List<String>> add(String key, int number, int size, String part)`: returns the parts sorted by number when the group is complete, otherwise empty. A part with the same number counts once. After completion, late or repeated parts of this key give empty and open no new group. `int open()` = number of unfinished groups.', `import java.util.*;
class Agg {
    Optional<List<String>> add(String key, int number, int size, String part) { return Optional.empty(); }
    int open() { return 0; }
}`, `Agg a = new Agg();
checkEq(Optional.empty(), a.add("A", 2, 2, "chair"), "first part");
checkEq(Optional.empty(), a.add("A", 2, 2, "chair"), "duplicate");
checkEq(Optional.empty(), a.add("B", 1, 2, "rug"), "other group");
checkEq(2, a.open(), "two open");
checkEq(Optional.of(List.of("lamp", "chair")), a.add("A", 1, 2, "lamp"), "complete and sorted");
checkEq(Optional.empty(), a.add("A", 1, 2, "lamp"), "late");
checkEq(1, a.open(), "no new group for A");
checkEq(Optional.of(List.of("x")), a.add("C", 1, 1, "x"), "size 1");`, `import java.util.*;
class Agg {
    private final Map<String, SortedMap<Integer, String>> groups = new HashMap<>();
    private final Set<String> done = new HashSet<>();
    Optional<List<String>> add(String key, int number, int size, String part) {
        if (done.contains(key)) return Optional.empty();
        var g = groups.computeIfAbsent(key, k -> new TreeMap<>());
        g.putIfAbsent(number, part);
        if (g.size() < size) return Optional.empty();
        groups.remove(key);
        done.add(key);
        return Optional.of(List.copyOf(g.values()));
    }
    int open() { return groups.size(); }
}`],
  ['c', 'Pipes and filters', 'Write `class Pipe<T>` (immutable): `static <T> Pipe<T> start()`, `Pipe<T> filter(Predicate<T> p)`, `Pipe<T> map(UnaryOperator<T> f)`, `Pipe<T> tap(Consumer<T> c)` and `Optional<T> send(T message)`. Steps run in order; a dropped message gives an empty Optional, later steps do not see it. An exception in `tap` must not disturb the flow.', `import java.util.*;
import java.util.function.*;
class Pipe<T> {
    static <T> Pipe<T> start() { return new Pipe<>(); }
    Pipe<T> filter(Predicate<T> p) { return this; }
    Pipe<T> map(UnaryOperator<T> f) { return this; }
    Pipe<T> tap(Consumer<T> c) { return this; }
    Optional<T> send(T message) { return Optional.of(message); }
}`, `List<String> seen = new ArrayList<>();
Pipe<String> base = Pipe.<String>start().map(String::trim);
Pipe<String> p = base.filter(s -> !s.isEmpty()).tap(seen::add).map(String::toUpperCase);
checkEq(Optional.of("LAMP"), p.send(" lamp "), "trim, then upper case");
checkEq(Optional.empty(), p.send("   "), "dropped");
checkEq(List.of("lamp"), seen, "tap sees the state at its place, and only what got through");
checkEq(Optional.of("x"), base.send(" x"), "base is unchanged");
checkEq(Optional.of("a"), Pipe.<String>start().tap(s -> { throw new IllegalStateException(); }).send("a"), "failing tap");`, `import java.util.*;
import java.util.function.*;
class Pipe<T> {
    private final Function<T, Optional<T>> way;
    private Pipe(Function<T, Optional<T>> way) { this.way = way; }
    static <T> Pipe<T> start() { return new Pipe<>(Optional::of); }
    Pipe<T> filter(Predicate<T> p) { return new Pipe<>(m -> way.apply(m).filter(p)); }
    Pipe<T> map(UnaryOperator<T> f) { return new Pipe<>(m -> way.apply(m).map(f)); }
    Pipe<T> tap(Consumer<T> c) {
        return new Pipe<>(m -> {
            Optional<T> r = way.apply(m);
            try { r.ifPresent(c); } catch (RuntimeException e) { /* a tap never disturbs the flow */ }
            return r;
        });
    }
    Optional<T> send(T message) { return way.apply(message); }
}`],
  ['c', 'Request-reply', 'Write `class Asker` with constructor `Asker(BiConsumer<String, String> sender)` (id, text), `CompletableFuture<String> ask(String text)`, `boolean onReply(String id, String answer)` (false if nobody is waiting) and `int waiting()`. Ids are unique. The answer may already arrive **during** the call of `sender`.', `import java.util.concurrent.CompletableFuture;
import java.util.function.BiConsumer;
class Asker {
    final BiConsumer<String, String> sender;
    Asker(BiConsumer<String, String> sender) { this.sender = sender; }
    CompletableFuture<String> ask(String text) { sender.accept("1", text); return new CompletableFuture<>(); }
    boolean onReply(String id, String answer) { return false; }
    int waiting() { return 0; }
}`, `Map<String, String> sent = new LinkedHashMap<>();
Asker a = new Asker(sent::put);
var x = a.ask("lamp"); var y = a.ask("chair");
checkEq(2, sent.size(), "unique ids"); checkEq(2, a.waiting(), "two waiting");
List<String> ids = new ArrayList<>(sent.keySet());
check(a.onReply(ids.get(1), "45"), "answer to the second");
check(y.isDone() && !x.isDone(), "the right one is done");
check(a.onReply(ids.get(0), "20"), "answer to the first"); checkEq("20", x.join(), "lamp");
check(!a.onReply(ids.get(0), "21"), "second answer is refused"); checkEq(0, a.waiting(), "nobody waits");
Asker[] self = new Asker[1];
self[0] = new Asker((id, t) -> self[0].onReply(id, t + "!"));
check(self[0].ask("fast").isDone(), "answer during sending");`, `import java.util.Map;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;
import java.util.function.BiConsumer;
class Asker {
    private final Map<String, CompletableFuture<String>> open = new ConcurrentHashMap<>();
    private final AtomicLong next = new AtomicLong();
    private final BiConsumer<String, String> sender;
    Asker(BiConsumer<String, String> sender) { this.sender = sender; }
    CompletableFuture<String> ask(String text) {
        String id = "q" + next.incrementAndGet();
        var f = new CompletableFuture<String>();
        open.put(id, f);                        // first remember, then send
        sender.accept(id, text);
        return f;
    }
    boolean onReply(String id, String answer) {
        var f = open.remove(id);
        return f != null && f.complete(answer);
    }
    int waiting() { return open.size(); }
}`],
],
'spring-integration-camel': [
  ['m', 'What do Spring Integration and Apache Camel have in common?', ['Both are message brokers', 'Both need Kubernetes', 'Both implement the Enterprise Integration Patterns', 'Both replace the database'], 2, 'They are libraries inside your application.'],
  ['m', 'What is an `IntegrationFlow` in a Spring application?', ['A bean that describes a chain of steps', 'A thread', 'A table', 'An HTTP endpoint'], 0, 'Each step becomes an endpoint, connected by channels.'],
  ['m', 'A lambda flow has the bean name `billing`. How is its input channel called?', ['billing', 'billingChannel', 'in.billing', 'billing.input'], 3, 'The name costs many people an hour once.'],
  ['m', 'In which thread does the step after a `DirectChannel` run?', ['In a new one', 'In the thread of the sender', 'In the poller', 'In the main thread'], 1, 'Sending is simply a method call.'],
  ['m', 'What happens to the transaction at a `QueueChannel`?', ['It goes on', 'It is repeated', 'It ends there, the receiver has its own', 'It becomes read-only'], 2, 'Another thread takes the message out later.'],
  ['m', 'A process with a `QueueChannel` without a store is killed. What about the messages in it?', ['They are lost', 'They are in the log', 'They are sent back', 'They are in the dead letter queue'], 0, 'The queue is in memory.'],
  ['m', 'What does `@MessagingGateway` offer?', ['A login page', 'A load balancer', 'An FTP server', 'A normal Java interface in front of a flow'], 3, 'Callers do not see any messages.'],
  ['m', 'A filter drops the message of a gateway call with a return value. What does the caller get?', ['An empty string', 'null after the reply timeout', 'The original message', 'Status 404'], 1, 'Better let the filter throw an exception.'],
  ['m', 'What does the poller of a file adapter do?', ['It writes files', 'It encrypts files', 'It looks for new files at intervals', 'It sorts lines'], 2, 'With maxMessagesPerPoll the amount per round is limited.'],
  ['m', 'How can half-written files be avoided most reliably?', ['The sender writes under a temporary name and renames at the end', 'By polling faster', 'By reading twice', 'With bigger files'], 0, 'Renaming in the same file system is atomic.'],
  ['m', 'Where does an exception in an asynchronous flow of Spring Integration go?', ['To the original sender', 'It vanishes without a trace', 'To the operating system', 'To the error channel'], 3, 'As an ErrorMessage with the failed message inside.'],
  ['m', 'How do you repeat only one call within a flow of Spring Integration?', ['By restarting the application', 'With a retry advice on this endpoint', 'With a second flow', 'Not possible'], 1, 'RequestHandlerRetryAdvice wraps this one handler.'],
  ['m', 'What does a Camel URI such as `file:inbox?move=done` consist of?', ['Protocol, port and host', 'Class and method', 'Component, name and options', 'User and password'], 2, 'The same notation applies to all components.'],
  ['m', 'What does an `Exchange` contain in Camel?', ['Message with body and headers, properties, possibly an exception', 'Only the file name', 'A database connection', 'All routes'], 0, 'It travels through the whole route.'],
  ['m', 'What is `.end()` for after `choice()`?', ['It stops the application', 'It deletes the message', 'It sends the answer', 'It closes the block, so that the next step applies to all branches'], 3, 'Otherwise it belongs to the last branch.'],
  ['m', 'What does Camel repeat with `maximumRedeliveries(3)`?', ['The complete route', 'The failed step', 'The sender', 'The first step'], 1, 'Up to three additional attempts.'],
  ['m', 'What does `useOriginalMessage()` do?', ['It repeats the first message', 'It deletes the headers', 'It puts the message as it arrived into the dead letter channel', 'It disables conversion'], 2, 'Not the half-converted one.'],
  ['m', 'Where are the groups of an aggregator by default in both libraries?', ['In memory', 'In a database', 'In Redis', 'In a file'], 0, 'Production needs a store, for example JDBC.'],
  ['m', 'What is `mock:` for in Camel?', ['Simulating a slow network', 'Mail', 'Encryption', 'Recording messages in tests and checking expectations'], 3, 'It replaces the ends of a route.'],
  ['m', 'One queue, one service call, no conversion. What do you take?', ['Camel with Kubernetes', 'A listener method of a few lines', 'Spring Integration with an aggregator', 'An enterprise service bus'], 1, 'A framework for flows would only add layers.'],
  ['o', `Deque<String> queue = new ArrayDeque<>();
int capacity = 2;
for (String m : List.of("a", "b", "c")) System.out.print((queue.size() < capacity && queue.add(m)) + " ");`, ['true true true ', 'true true false ', 'false false false ', 'true false false '], 1, 'A bounded queue refuses the third message.'],
  ['o', `String uri = "file:inbox?move=done&include=.*csv";
String scheme = uri.substring(0, uri.indexOf(':'));
String options = uri.substring(uri.indexOf('?') + 1);
System.out.println(scheme + " " + options.split("&").length);`, ['inbox 2', 'file: 1', 'file 1', 'file 2'], 3, 'Component before the colon, options after the question mark.'],
  ['o', `int[] calls = {0};
Runnable step = () -> { if (++calls[0] < 3) throw new IllegalStateException(); };
int redeliveries = 2;
boolean ok = false;
for (int i = 0; i <= redeliveries && !ok; i++) try { step.run(); ok = true; } catch (IllegalStateException e) { }
System.out.println(ok + " " + calls[0]);`, ['true 3', 'false 2', 'true 2', 'false 3'], 0, 'One call plus two redeliveries.'],
  ['o', `Set<String> seen = new HashSet<>();
for (String f : List.of("a.csv", "notes.txt", "a.csv", "b.csv"))
    if (f.endsWith(".csv") && seen.add(f)) System.out.print(f + " ");`, ['a.csv notes.txt b.csv ', 'a.csv a.csv b.csv ', 'a.csv b.csv ', 'b.csv '], 2, 'Pattern plus “accept once”.'],
  ['o', `StringBuilder log = new StringBuilder();
String country = "FR";
switch (country) { case "DE": log.append("berlin "); break; default: log.append("abroad "); }
log.append("archive");                      // after .end()
System.out.println(log);`, ['abroad', 'abroad archive', 'berlin archive', 'archive'], 1, 'After the end of the choice, the step applies to everyone.'],
  ['o', `import java.util.function.*;
public class Main {
    public static void main(String[] args) {
        BinaryOperator<String> strategy = (old, now) -> old == null ? now : old + "+" + now;
        String result = null;
        for (String part : "lamp,chair,rug".split(",")) result = strategy.apply(result, part);
        System.out.println(result);
    }
}`, ['null+lamp+chair+rug', 'rug', 'lamp', 'lamp+chair+rug'], 3, 'In Camel, too, the first call has null as the old exchange.'],
  ['o', `import org.springframework.integration.channel.*;
import org.springframework.messaging.support.GenericMessage;
public class Main {
    public static void main(String[] args) {
        var c = new DirectChannel();
        c.subscribe(m -> { throw new IllegalStateException("boom"); });
        try { c.send(new GenericMessage<>("x")); System.out.println("sent"); }
        catch (Exception e) { System.out.println("sender sees " + (e.getCause() == null ? e : e.getCause()).getMessage()); }
    }
}`, ['sender sees boom', 'sent', 'sender sees null', 'nothing'], 0, 'Same thread: the exception comes back to the sender.', { lib: 'Spring Integration 7.2' }],
  ['o', `import org.springframework.integration.channel.*;
import org.springframework.messaging.support.GenericMessage;
public class Main {
    public static void main(String[] args) {
        var c = new DirectChannel();
        c.subscribe(m -> System.out.print("A" + m.getPayload() + " "));
        c.subscribe(m -> System.out.print("B" + m.getPayload() + " "));
        for (int i = 1; i <= 3; i++) c.send(new GenericMessage<>(i));
        System.out.println();
    }
}`, ['A1 B1 A2 B2 A3 B3 ', 'A1 A2 A3 ', 'A1 B2 A3 ', 'B1 B2 B3 '], 2, 'Point-to-point: the subscribers take turns.', { lib: 'Spring Integration 7.2' }],
  ['o', `import org.springframework.integration.channel.*;
import org.springframework.messaging.support.GenericMessage;
public class Main {
    public static void main(String[] args) {
        var c = new PublishSubscribeChannel();
        c.subscribe(m -> System.out.print("A" + m.getPayload() + " "));
        c.subscribe(m -> System.out.print("B" + m.getPayload() + " "));
        for (int i = 1; i <= 2; i++) c.send(new GenericMessage<>(i));
        System.out.println();
    }
}`, ['A1 B2 ', 'A1 B1 A2 B2 ', 'A1 A2 B1 B2 ', 'B1 A1 B2 A2 '], 1, 'Every subscriber gets each message, one after another in the same thread.', { lib: 'Spring Integration 7.2' }],
  ['o', `import org.apache.camel.builder.RouteBuilder;
import org.apache.camel.impl.DefaultCamelContext;
public class Main {
    public static void main(String[] args) throws Exception {
        try (var ctx = new DefaultCamelContext()) {
            ctx.addRoutes(new RouteBuilder() {
                public void configure() { from("direct:a").choice().when(body().contains("x")).setBody(constant("X")).otherwise().setBody(constant("other")).end().transform(body().append("!")); }
            });
            ctx.start();
            var t = ctx.createProducerTemplate();
            System.out.println(t.requestBody("direct:a", "axb", String.class) + " " + t.requestBody("direct:a", "abc", String.class));
        }
    }
}`, ['X other', 'X! other', 'axb! abc!', 'X! other!'], 3, 'After .end() the last step applies to both branches.', { lib: 'Apache Camel 4.24' }],
  ['o', `import org.apache.camel.builder.RouteBuilder;
import org.apache.camel.impl.DefaultCamelContext;
public class Main {
    static int calls;
    public static void main(String[] args) throws Exception {
        try (var ctx = new DefaultCamelContext()) {
            ctx.addRoutes(new RouteBuilder() {
                public void configure() {
                    onException(IllegalStateException.class).maximumRedeliveries(2).redeliveryDelay(0).handled(true).setBody(constant("sorry"));
                    from("direct:a").process(e -> { calls++; throw new IllegalStateException(); });
                }
            });
            ctx.start();
            System.out.println(ctx.createProducerTemplate().requestBody("direct:a", "x", String.class) + " " + calls);
        }
    }
}`, ['sorry 3', 'sorry 2', 'an exception', 'x 3'], 0, 'One attempt and two redeliveries; handled(true) returns the replacement.', { lib: 'Apache Camel 4.24' }],
  ['o', `import org.apache.camel.builder.RouteBuilder;
import org.apache.camel.impl.DefaultCamelContext;
public class Main {
    static int calls;
    public static void main(String[] args) throws Exception {
        try (var ctx = new DefaultCamelContext()) {
            ctx.addRoutes(new RouteBuilder() {
                public void configure() { from("direct:a").process(e -> { calls++; throw new IllegalStateException("boom"); }); }
            });
            ctx.start();
            try { ctx.createProducerTemplate().requestBody("direct:a", "x"); }
            catch (Exception e) { System.out.println(e.getCause().getMessage() + " " + calls); }
        }
    }
}`, ['boom 3', 'null 1', 'boom 1', 'boom 2'], 2, 'Without configuration there is no repetition, and the caller gets the exception.', { lib: 'Apache Camel 4.24' }],
  ['t', 'Spring Integration or Apache Camel: how do you choose?', 'First I ask whether a framework is needed at all. For one queue and one service call a listener is enough. If files, FTP or mail, splitting and aggregating with state are needed in an application that already uses Spring, Spring Integration is obvious: beans, transactions, tests and configuration are the same.\nCamel is stronger with many foreign systems: over 300 components with the same URI notation, routes in Java, XML or YAML with an editor, and it also runs without Spring, for instance on Quarkus. Both use the same patterns, so knowledge can be transferred. In the end the required connectors and the experience of the team decide.'],
  ['t', 'Explain the channel types of Spring Integration and their consequences.', 'A DirectChannel calls the subscriber in the thread of the sender; with several subscribers they take turns. Transaction and exception behave as with a method call. A PublishSubscribeChannel passes the message to all subscribers, by default one after another in the same thread.\nAn ExecutorChannel hands over to a thread pool, a QueueChannel keeps messages until a poller fetches them. Both decouple, but the transaction ends there, exceptions go to the error channel, and messages in memory are lost in a crash unless a message store is configured. So I begin with direct channels and only decouple at a place where I have considered the loss.'],
  ['t', 'How does error handling work in Spring Integration?', 'If the flow is synchronous, the exception reaches the caller, wrapped in a MessagingException that contains the failed message. Behind a poller, a queue or an executor nobody is waiting, so an ErrorMessage is sent to the error channel: the one of the poller or the header, otherwise the global errorChannel, which only logs.\nRepetitions are attached to the endpoint with advice classes for retry and circuit breaker, so only this step is repeated. With a broker as the source I let the exception out in the end, so that the broker delivers again or moves the message to its dead letter queue. I monitor the error channel with a metric.'],
  ['t', 'How does error handling work in Apache Camel?', 'Without configuration nothing is repeated, and the exception goes back to the caller. With errorHandler(deadLetterChannel(…)) one defines the number of redeliveries, delay and backoff and an endpoint for messages that finally fail. Camel repeats the failed step, not the whole route.\nonException defines rules per exception type: validation errors are not repeated and are marked as handled with an answer of their own, connection errors are repeated. useOriginalMessage puts the incoming message into the dead letter channel instead of a half-converted one. For JMS sources I use transacted routes, so the broker keeps the message until the end.'],
  ['t', 'How do you build a reliable import of files from a partner’s SFTP server?', 'The partner writes under a temporary name and renames, or I wait until the size no longer changes. The adapter polls with a pattern and a persistent record of the files already taken, so that a restart or a second instance does not read them again; additionally only one instance polls.\nThe file is moved to a working directory, processed, and then moved to done or failed, never deleted before success. Large files are read line by line. Errors go to an error channel with the file name, and a person is notified. Processing itself is idempotent, with an id made of file name and line. An alarm fires if no file has come for too long.'],
  ['t', 'What is a messaging gateway, and which traps does it have?', 'It is an interface for which Spring Integration creates the implementation. The caller calls a method with domain objects, the gateway packs them into a message, sends it into a flow and returns the reply. The application code thus does not depend on messaging and is easy to test.\nTraps: if the flow produces no reply, for example because a filter drops the message, the caller waits until the reply timeout and gets null. So I set the timeout and let filters throw. In asynchronous flows exceptions only come back if the reply channel header is preserved. A void method does not wait, and a future allows parallel calls.'],
  ['t', 'Your flow with an aggregator runs with two instances and loses groups. Why?', 'By default the groups are in the memory of one instance. If a broker distributes the parts to both, each has only some of them, and neither group becomes complete. A restart also deletes everything half finished.\nThe remedy is a common store, such as JdbcMessageStore or Redis in Spring Integration or JdbcAggregationRepository in Camel, with a lock per group, so that two instances do not release at the same time. Alternatively all parts with the same key go to the same consumer, as with a Kafka key. In both cases I set a time limit for groups, define what happens with partial ones, and monitor the number of open groups.'],
  ['t', 'How do you test routes and flows?', 'The logic is in ordinary classes and is tested without a framework. For the route I replace the ends: in Camel with mock endpoints, on which expectations are set, and with AdviceWith, which replaces from or intercepts calls. In Spring Integration I send into the input channel and receive from a QueueChannel with a time limit, and prevent adapters from starting.\nThe bad cases are the most important ones: duplicate, unreadable content, a service that fails twice and then works, a missing part of a group. In addition a few tests run against real servers in containers, for example SFTP or Artemis, since settings like move or lock can only be checked there.'],
  ['t', 'What makes large integration flows hard to maintain, and what do you do against it?', 'Steps are connected by channel names and headers, which the compiler does not check. If business data are carried in headers, they act like global variables. Stack traces contain nearly only framework code, and nobody has an overview.\nI keep flows short, one per task, with descriptive names. Logic is in beans with typed parameters, headers only for the patterns. Each flow has a test with the typical and the bad cases. The graph can be exported and is part of the documentation. A trace id runs through all steps. And I replace flows which only read and call with a simple listener.'],
  ['t', 'What does the `split` with an aggregation strategy do in Camel, compared with a separate aggregator?', 'With split and a strategy, splitting and joining are in one block. Camel knows how many parts there are and calls the strategy after each one with the previous result and the new part; the first time the old one is null. No key, time limit or store is needed, because everything happens within one exchange. With parallelProcessing the parts can run in parallel.\nA separate aggregator is needed if the parts leave the route, for example over queues to other services, and come back at different times. Then correlation, completeness, time limit and a persistent repository are necessary. As long as the first variant is possible, I prefer it because it is simpler.'],
  ['c', 'Retry advice', 'Write `class Advice { static <T> T call(Callable<T> c, int maxAttempts, Predicate<Exception> retryable) throws Exception }`. Repeat only if the exception is `retryable`, at most `maxAttempts` calls in total; at the end the **last** exception is thrown unchanged. `maxAttempts < 1` → `IllegalArgumentException`.', `import java.util.concurrent.Callable;
import java.util.function.Predicate;
class Advice {
    static <T> T call(Callable<T> c, int maxAttempts, Predicate<Exception> retryable) throws Exception { return c.call(); }
}`, `int[] n = {0};
Predicate<Exception> io = e -> e instanceof java.io.IOException;
String r = "";
try { r = Advice.call(() -> { if (++n[0] < 3) throw new java.io.IOException("x"); return "ok"; }, 3, io); } catch (Exception e) { r = "failed"; }
checkEq("ok 3", r + " " + n[0], "third attempt");
n[0] = 0; String m = "";
try { Advice.call(() -> { throw new java.io.IOException("call " + ++n[0]); }, 2, io); } catch (Exception e) { m = e.getMessage(); }
checkEq("call 2", m, "last exception");
n[0] = 0;
try { Advice.call(() -> { n[0]++; throw new IllegalStateException("bug"); }, 5, io); } catch (Exception e) { m = e.getMessage(); }
checkEq("bug 1", m + " " + n[0], "not retryable: one call");
try { Advice.call(() -> "x", 0, io); check(false, "0 attempts"); } catch (IllegalArgumentException e) { check(true, "0 attempts"); } catch (Exception e) { check(false, "wrong"); }`, `import java.util.concurrent.Callable;
import java.util.function.Predicate;
class Advice {
    static <T> T call(Callable<T> c, int maxAttempts, Predicate<Exception> retryable) throws Exception {
        if (maxAttempts < 1) throw new IllegalArgumentException("maxAttempts " + maxAttempts);
        for (int attempt = 1; ; attempt++) {
            try { return c.call(); }
            catch (Exception e) { if (attempt == maxAttempts || !retryable.test(e)) throw e; }
        }
    }
}`],
  ['c', 'Endpoint URI', 'Write `class Uri { record Parts(String component, String name, Map<String, String> options) { }  static Parts parse(String uri) }` for Camel addresses such as `file:in/box?move=done&delay=500`. `//` after the colon is ignored. An option without `=` or a missing component → `IllegalArgumentException`. Values are URL-decoded.', `import java.util.*;
class Uri {
    record Parts(String component, String name, Map<String, String> options) { }
    static Parts parse(String uri) { return new Parts(uri, "", Map.of()); }
}`, `checkEq(new Uri.Parts("file", "in/box", Map.of("move", "done", "delay", "500")), Uri.parse("file:in/box?move=done&delay=500"), "full");
checkEq(new Uri.Parts("direct", "a", Map.of()), Uri.parse("direct:a"), "no options");
checkEq(new Uri.Parts("sftp", "host/out", Map.of("x", "a b")), Uri.parse("sftp://host/out?x=a%20b"), "slashes and decoding");
checkEq("10:30", Uri.parse("timer:t?at=10:30").options().get("at"), "colon in a value");
int bad = 0;
for (String s : new String[]{"inbox", ":x", "file:a?move"}) try { Uri.parse(s); } catch (IllegalArgumentException e) { bad++; }
checkEq(3, bad, "invalid");`, `import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
class Uri {
    record Parts(String component, String name, Map<String, String> options) { }
    static Parts parse(String uri) {
        int c = uri.indexOf(':');
        if (c < 1) throw new IllegalArgumentException("component missing: " + uri);
        String rest = uri.substring(c + 1);
        if (rest.startsWith("//")) rest = rest.substring(2);
        int q = rest.indexOf('?');
        Map<String, String> options = new LinkedHashMap<>();
        if (q >= 0)
            for (String o : rest.substring(q + 1).split("&")) {
                int e = o.indexOf('=');
                if (e < 1) throw new IllegalArgumentException("option " + o);
                options.put(o.substring(0, e), URLDecoder.decode(o.substring(e + 1), StandardCharsets.UTF_8));
            }
        return new Parts(uri.substring(0, c), q < 0 ? rest : rest.substring(0, q), options);
    }
}`],
  ['c', 'A direct channel', 'Write `class Direct<T>` with `void subscribe(Consumer<T> c)` and `void send(T m)`: point-to-point, subscribers take turns (round robin). If one throws, the **next** one is tried for the same message; if all fail, the last exception is thrown. Without subscribers: `IllegalStateException`.', `import java.util.*;
import java.util.function.Consumer;
class Direct<T> {
    final List<Consumer<T>> all = new ArrayList<>();
    void subscribe(Consumer<T> c) { all.add(c); }
    void send(T m) { for (Consumer<T> c : all) c.accept(m); }
}`, `StringBuilder log = new StringBuilder();
Direct<Integer> d = new Direct<>();
try { d.send(0); check(false, "nobody"); } catch (IllegalStateException e) { check(true, "nobody"); }
d.subscribe(i -> log.append("A").append(i)); d.subscribe(i -> log.append("B").append(i));
for (int i = 1; i <= 3; i++) d.send(i);
checkEq("A1B2A3", log.toString(), "in turns");
Direct<Integer> f = new Direct<>(); StringBuilder l2 = new StringBuilder();
f.subscribe(i -> { throw new IllegalArgumentException("first"); }); f.subscribe(i -> l2.append("ok").append(i));
f.send(7);
checkEq("ok7", l2.toString(), "failover");
Direct<Integer> g = new Direct<>(); g.subscribe(i -> { throw new IllegalArgumentException("only"); });
String m = ""; try { g.send(1); } catch (IllegalArgumentException e) { m = e.getMessage(); }
checkEq("only", m, "all failed");`, `import java.util.*;
import java.util.function.Consumer;
class Direct<T> {
    private final List<Consumer<T>> all = new ArrayList<>();
    private int next;
    void subscribe(Consumer<T> c) { all.add(c); }
    void send(T m) {
        if (all.isEmpty()) throw new IllegalStateException("no subscribers");
        int first = next;
        next = (next + 1) % all.size();
        RuntimeException last = null;
        for (int i = 0; i < all.size(); i++) {
            try { all.get((first + i) % all.size()).accept(m); return; }
            catch (RuntimeException e) { last = e; }
        }
        throw last;
    }
}`],
],
};
