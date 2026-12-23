import { lesson } from '../mk.js';
export default {
'spring-batch': lesson({
  min: 26,
  learn: ['Say when a batch job is the right tool, and when a loop is enough', 'Take a job apart: job, step, chunk, tasklet', 'Explain what happens in one chunk and where the transaction begins and ends', 'Tell JobInstance, JobExecution and StepExecution apart', 'Write readers, processors and writers with ready-made parts', 'Start and test a job in Spring Boot'],
  met: ['Question', 'Batch term', 'Trap'],
  boxes: [['op', 'JobOperator', 'play', 'starts and restarts'], ['job', 'Job', 'layers', 'steps in order'], ['rd', 'Reader', 'doc', 'one item at a time'], ['pr', 'Processor', 'gear', 'change or filter'], ['wr', 'Writer', 'db', 'a whole chunk'], ['repo', 'JobRepository', 'doc', 'what has been done']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CHUNK', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two million rows, every night, and at 3 o’clock the power fails',
      p: ['Every night a supplier sends a file with two million products. A first version is quickly written: read all lines into a list, `saveAll(list)`, done. With the real file the memory is full. So you read line by line and save each one: now it takes four hours. And when the program dies after 1.3 million rows, nobody knows what has already been saved.',
          '**Spring Batch** solves exactly these three problems: constant memory, few transactions, and a record of how far it got. It is not a scheduler; it does not decide *when* something runs, only *how*. If your job handles 500 rows in two seconds, a method with `@Scheduled` is enough. From the point where restart, statistics and large amounts matter, the framework pays off.'],
      c: ['key', 'Batch = large amounts, no user waiting, must be restartable.'], on: ['op', 'job'], bad: ['wr'], note: 'repository.saveAll(readAllLines(file))   // OutOfMemoryError at 2,000,000 rows', m: ['how much, how safe?', 'Spring Batch', 'one big list'] },
    { tag: 'CONCEPT', n: 'Job, step', h: 'A job consists of steps, a step is one of two kinds',
      p: ['A `Job` is a sequence of `Step`s. There are two kinds. A **chunk** step reads, processes and writes many items: import, export, conversion. A **tasklet** step does one thing: unpack a file, delete a table, send a mail. It returns `RepeatStatus.FINISHED`. In the first code tab the job loads with a chunk step and then writes a report with a tasklet.',
          'The order is built with `start(load).next(report)`. Branches are possible: `.on("FAILED").to(cleanup)`, `.from(load).on("*").to(report)`, and with a `JobExecutionDecider` your own condition. Two steps can also run in parallel with `split`. Keep it flat, however: if the flow looks like a program, it probably belongs in Java code, not in the job definition.'],
      table: [['', 'Chunk', 'Tasklet'], ['for', 'many items', 'one action'], ['transaction', 'one per chunk', 'one per call'], ['restart', 'at the last commit', 'from its beginning'], ['example', 'CSV → table', 'unzip, truncate, mail']],
      c: ['key', 'Many items: chunk. One action: tasklet.'], on: ['job'], o: { mem: { l: 'JOB importProducts', c: ['step load (chunk 2)', 'step report (tasklet)'], hl: [0] } }, note: 'new JobBuilder("importProducts", repo).start(load).next(report).build()', m: ['how divided?', 'step', 'everything in one tasklet'] },
    { tag: 'THEORY', n: 'The chunk', h: 'Read singly, write together, commit once',
      p: ['With `chunk(1000)`, the step reads up to 1,000 items one by one, passes each through the processor, and gives the results to the writer as **one list**. Then it commits. All of this is **one** transaction, and in the same transaction Batch notes how far it has read. So data and position can never contradict each other: either both are saved, or neither.',
          'That gives the three properties. Memory: at most one chunk is held at a time. Speed: 1,000 rows need one commit, and the writer can send them as one JDBC batch. Safety: after a crash, at most one chunk is lost, and it will simply be processed again. The second code tab builds this in plain Java: after the error in the second chunk, the table contains exactly the first one.'],
      c: ['key', 'One chunk = one transaction, with data and position together.'], on: ['rd', 'pr', 'wr', 'repo'], f: [['rd', 'pr', 'good', '1 by 1'], ['pr', 'wr', 'good', 'list'], ['wr', 'repo', 'good', 'position']], o: { mem: { l: 'CHUNK SIZE 3', c: ['10, 20, – → commit', '40, x, 60 → rollback', 'table: 10, 20'], hl: [1] } }, note: 'begin → read × n → process × n → write(list) → save position → commit', m: ['when is it saved?', 'per chunk', 'row by row'] },
    { tag: 'TRADE-OFF', n: 'Chunk size', h: 'How big should a chunk be?',
      p: ['Size 1 means a million commits, each of which waits for the disk. Size 100 brings it to 10,000, size 1,000 to 1,000. So the first step up gains a great deal, the next one little. At the same time the price rises: locks are held longer, the database needs more undo information, a rollback throws more work away, and with skips (next lesson) more has to be repeated.',
          'Start with 100 to 1,000 and measure. If the processor calls a remote service, choose smaller, since a transaction must not wait for the network for minutes. The **fetch size** of the reader is something else: how many rows the driver fetches per round trip. PostgreSQL fetches **everything** at once by default, unless a fetch size is set and auto-commit is off. For the second, the builder of the cursor reader has `connectionAutoCommit(false)`.'],
      table: [['Chunk', 'Commits per million'], ['1', '1,000,000'], ['100', '10,000'], ['1,000', '1,000'], ['100,000', '10, but long locks']],
      c: ['tip', 'Start at 100–1,000, measure, and make it smaller for slow processors.'], on: ['wr'], note: '.<Line, Product>chunk(500).transactionManager(tx)', m: ['how big?', '100–1,000', '1 or 1,000,000'] },
    { tag: 'CONCEPT', n: 'Reader', h: 'Readers: one item per call, null at the end',
      p: ['An `ItemReader` has one method: `read()` returns the next item, and `null` means finished. There are ready-made ones: `FlatFileItemReader` for CSV and fixed widths, `JsonItemReader`, `StaxEventItemReader` for XML, `JdbcCursorItemReader` and `JdbcPagingItemReader` for tables, readers for JPA, Kafka and MongoDB.',
          'For tables you have the choice. A **cursor** holds one query open and streams the result: fast and simple, but the connection remains occupied for the whole step, and it cannot be used by several threads. **Paging** sends a new query for each page and is thread-safe. It needs a unique sort key, otherwise rows are skipped or appear twice. A trap: if the writer changes the rows by which you filter (`where status = NEW`), then the pages of a reader that counts by offset, such as the JPA one, shift, and half of the rows are left out. `JdbcPagingItemReader` avoids that, because it remembers the last key.'],
      c: ['warn', 'Paging needs a unique sort key.'], on: ['rd'], note: 'new FlatFileItemReaderBuilder<Line>().linesToSkip(1).delimited().delimiter(";").names("sku", "name", "price").targetType(Line.class)', m: ['where from?', 'file, cursor, pages', 'JpaRepository.findAll()'] },
    { tag: 'CONCEPT', n: 'Processor, writer', h: 'The processor changes or filters, the writer gets a list',
      p: ['An `ItemProcessor<I, O>` turns one item into another. If it returns **null**, the item is **filtered**: it does not reach the writer and counts as `filterCount`, not as an error. In the example, “Old sofa” has no price and is left out: read 5, filtered 1, written 4. Several processors are chained with `CompositeItemProcessor`.',
          'The `ItemWriter` gets a `Chunk` of results. `JdbcBatchItemWriter` sends them as one batch; for JPA there is `JpaItemWriter`, for files `FlatFileItemWriter`. Write **idempotently** wherever possible: `merge` or `insert … on conflict do update` instead of a bare `insert`. Then a second run does no harm. The processor should have no side effects, since it can be called several times for the same item when a chunk is repeated.'],
      c: ['key', 'null from the processor = filtered. The writer should be able to run twice.'], on: ['pr', 'wr'], o: { mem: { l: 'READ 5', c: ['A1', 'A2', 'A3 → null', 'A4', 'A5'], hl: [2] } }, note: 'line -> line.price().equals("-") ? null : new Product(…)', m: ['what does it do?', 'change | filter | write', 'mail in the processor'] },
    { tag: 'THEORY', n: 'Three terms', h: 'JobInstance, JobExecution, StepExecution',
      p: ['A **JobInstance** is a job with certain parameters: “import of 2026-12-01”. It exists logically once. A **JobExecution** is one attempt to run it. If the first attempt fails and the second succeeds, there is one instance with two executions. Each step in it has a **StepExecution** with counters: read, filtered, written, skipped, commits, rollbacks.',
          'The consequence surprises beginners: if you start a job with the **same** parameters a second time, you get a `JobInstanceAlreadyCompleteException`. In the first code tab the second start does. That is intended: the import of 1 December has been done and must not run twice by mistake. If it did fail, the same start **continues** it. A new day has a new parameter and therefore a new instance.'],
      c: ['key', 'Same parameters: completed → refused, failed → continued.'], on: ['op', 'repo'], o: { mem: { l: 'INSTANCE file=2026-12-01', c: ['execution 1: FAILED', 'execution 2: COMPLETED', 'third start: refused'], hl: [2] } }, note: 'JobInstance = job name + identifying parameters', m: ['already done?', 'parameters decide', 'why is it refused?'] },
    { tag: 'SOLUTION', n: 'Parameters', h: 'Choose parameters that say what is being processed',
      p: ['A good parameter names the **data**: the file, the business day, the customer. A bad one is the current time. Many examples add `System.currentTimeMillis()` so that the job “always starts”. Then every start is a new instance, a restart can never continue, and the protection against double processing is gone. For information that should not count, there are **non-identifying** parameters: `addString("startedBy", user, false)`.',
          'Parameters reach the reader through **late binding**: a bean with `@StepScope` is only created when the step begins, and then `@Value("#{jobParameters[\'file\']}")` can be resolved. Without `@StepScope` there is an error when the application starts, as no job is running yet. Return the concrete class from the `@Bean` method, not the interface `ItemReader`; otherwise Batch does not see that the reader is an `ItemStream`, does not open it, and the first `read` fails.'],
      c: ['warn', 'A time stamp as a parameter throws away restart and the protection against double runs.'], on: ['op', 'rd'], note: '@Bean @StepScope FlatFileItemReader<Line> reader(@Value("#{jobParameters[\'file\']}") String file)', m: ['which file?', '@StepScope', 'currentTimeMillis()'] },
    { tag: 'CONCEPT', n: 'JobRepository', h: 'The memory: six tables',
      p: ['The `JobRepository` keeps instances, executions, parameters, counters and the **ExecutionContext**, a small map in which readers save their position. With `@EnableJdbcJobRepository` it lies in tables with the prefix `BATCH_`; the scripts are in the core jar. With them you can answer in SQL: when did it run last, how long, how many rows, and why did it stop?',
          'Without a database there is the `ResourcelessJobRepository`, which remembers nothing: fast, for jobs that never have to be continued. From version 6 this is even the **default** if you configure nothing else. So check it, because otherwise a restart starts from the beginning. The tables should be in the same database as your data; otherwise data and position are two transactions, and the guarantee from step 3 no longer holds. Delete old entries regularly.'],
      v: 'Spring Batch 6', c: ['warn', 'Since Batch 6 the default repository remembers nothing: configure the JDBC one.'], on: ['repo'], o: { mem: { l: 'TABLES', c: ['JOB_INSTANCE', 'JOB_EXECUTION', '…_PARAMS', '…_CONTEXT', 'STEP_EXECUTION', '…_CONTEXT'], hl: [4] } }, note: 'select status, read_count, write_count, exit_message from batch_step_execution', m: ['how far?', 'BATCH_ tables', 'no memory by default'] },
    { tag: 'SOLUTION', n: 'With Boot', h: 'In Spring Boot: starter, properties, start',
      p: ['`spring-boot-starter-batch` configures the operator and starts a `Job` bean when the application starts; with JDBC support (`spring-boot-starter-batch-jdbc`) the repository uses your database. For tests and web applications switch the automatic start off: `spring.batch.job.enabled=false`. With several jobs, `spring.batch.job.name` says which one. Do **not** write `@EnableBatchProcessing` in Boot applications, as it switches the automatic configuration off.',
          'As a batch program in a container, the application starts, runs the job and ends. For the platform to notice a failure, the exit code must be right: `System.exit(SpringApplication.exit(SpringApplication.run(App.class, args)))`. From a REST controller you start with `jobOperator.start(job, parameters)`; give the operator a `TaskExecutor`, otherwise the HTTP request waits until the job has finished.'],
      c: ['warn', 'Without SpringApplication.exit a failed job ends with exit code 0.'], on: ['op', 'job'], note: 'java -jar import.jar --spring.batch.job.name=importProducts file=2026-12-01.csv', m: ['how to start?', 'argument, operator', 'exit code 0'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the import that ran for four hours',
      p: ['An import of two million products takes four hours. The step reads with `FlatFileItemReader`, chunk size 1,000, the processor looks up the category with `categoryRepository.findByName(…)`, the writer is a `RepositoryItemWriter`. Where is the time? Not in reading. The processor sends two million queries, and the writer calls `save` for each item, which first does a `SELECT` in JPA, since the id is already set.',
          'Three changes: load the 300 categories once into a map before the step (`@BeforeStep`), write with `JdbcBatchItemWriter`, and set `reWriteBatchedInserts=true` for PostgreSQL. Result: a few minutes. Nothing about Spring Batch was slow; it was **one query per item**, the N+1 problem again. So before you distribute a job to several threads, count the statements per item. The ideal is zero in the processor and one batch per chunk in the writer.'],
      c: ['key', 'First remove queries per item, only then think about parallelism.'], bad: ['pr', 'wr'], o: { mem: { l: 'PER ITEM', c: ['findByName: 1 SELECT', 'save: 1 SELECT + 1 INSERT', '× 2,000,000'], hl: [0, 1] } }, note: '2,000,000 × 3 statements → 2,000 batches', m: ['where is the time?', 'statements per item', 'more threads first'], hub: [['rest', 'n-plus-one']] },
    { tag: 'SOLUTION', n: 'Tests', h: 'Testing: each part, then the whole job',
      p: ['Processors are plain functions: test them without Spring. Readers can be opened by hand: `reader.open(new ExecutionContext())`, then `read()` until null; so you check format and column names with a small file. For the whole there is `@SpringBatchTest`: it provides a `JobOperatorTestUtils` with which you start the job or a single step, and `JobRepositoryTestUtils` for cleaning up between tests.',
          'Check three things: the status, the **counters** (read = written + filtered + skipped) and the result in the table. And write one test that hardly anybody writes: let the job fail in the middle, start it again, and check that nothing is missing and nothing is there twice. That is the promise for which you use the framework.'],
      c: ['tip', 'Test the restart: fail in the middle, start again, compare the table.'], on: ['rd', 'pr', 'wr'], note: 'assertThat(step.getReadCount()).isEqualTo(step.getWriteCount() + step.getFilterCount() + step.getSkipCount())', m: ['does it hold?', 'counters + restart', 'only the happy path'] },
    { tag: 'TRADE-OFF', n: 'Alternatives', h: 'Do you need it at all?',
      p: ['Often the database can do it itself: `COPY` in PostgreSQL loads a CSV with millions of rows in seconds, and an `INSERT … SELECT` transforms without a single row leaving the server. A tasklet with this SQL beats every chunk step. If the data arrive continuously, a consumer on Kafka or RabbitMQ is more suitable than a job at night. For analyses over terabytes there are Spark and warehouses.',
          'Spring Batch is strong in between: rules in Java, several sources, files from partners, counters and restart for the auditors. It is part of many banks and insurance companies, which is why it is asked about in interviews there. Name the alternatives when you are asked; it shows that you choose a tool and do not merely know one.'],
      table: [['Situation', 'Tool'], ['500 rows, 2 s', '@Scheduled + service'], ['CSV → table without rules', 'COPY / LOAD DATA'], ['millions with rules in Java', 'Spring Batch'], ['arrives all the time', 'message consumer'], ['terabytes', 'Spark, warehouse']],
      c: ['tip', 'If one SQL statement can do it, let the database do it.'], on: ['job', 'wr'], note: 'COPY staging FROM STDIN; INSERT INTO product SELECT … FROM staging ON CONFLICT …', m: ['really batch?', 'SQL first', 'framework for 500 rows'], hub: [['sys', 'batch-mapreduce']] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Remember the picture: read singly, write together, commit data and position together. Restart, statistics and constant memory all follow from it. The parameters decide whether something is new or a continuation.',
          'The next lesson is about what goes wrong: bad rows, short failures, restart in detail, and how to distribute a job to several threads without counting anything twice.'],
      table: [['Topic', 'Rule'], ['chunk', 'one transaction, 100–1,000 items'], ['tasklet', 'for a single action'], ['processor', 'null = filter, no side effects'], ['writer', 'idempotent, as a batch'], ['parameter', 'names the data, not the time'], ['reader bean', '`@StepScope`, concrete return type'], ['repository', 'JDBC, same database'], ['speed', 'no queries per item']],
      c: ['key', 'Chunk, repository, parameters: these three explain everything else.'], on: ['op', 'job', 'repo'], note: 'start(job, params) → step → chunk → commit + position', m: ['what remains?', '8 rules', 'time stamp parameter'] },
  ],
  code: { title: 'JAVA', name: 'ImportJob.java', lib: 'Spring Batch 6.1 (JDBC, H2)', src: `import java.util.*;
import javax.sql.DataSource;
import org.springframework.batch.core.*;
import org.springframework.batch.core.configuration.annotation.*;
import org.springframework.batch.core.job.*;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.job.parameters.*;
import org.springframework.batch.core.launch.*;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.*;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.*;
import org.springframework.batch.infrastructure.item.database.*;
import org.springframework.batch.infrastructure.item.database.builder.*;
import org.springframework.batch.infrastructure.item.file.*;
import org.springframework.batch.infrastructure.item.file.builder.*;
import org.springframework.batch.infrastructure.repeat.RepeatStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.embedded.*;
import org.springframework.transaction.PlatformTransactionManager;

public class ImportJob {
    public record Line(String sku, String name, String price) { }
    public record Product(String sku, String name, int cents) { }
    static final String CSV = "sku;name;price\\nA1;Lamp;19.99\\nA2;Chair;45.00\\nA3;Old sofa;-\\nA4;Table;120.50\\nA5;Shelf;33.00\\n";

    @Configuration @EnableBatchProcessing @EnableJdbcJobRepository
    static class Config {
        @Bean DataSource dataSource() {
            return new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2).generateUniqueName(true)
                    .addScript("/org/springframework/batch/core/schema-h2.sql").build();
        }
        @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new DataSourceTransactionManager(ds); }
        @Bean JdbcTemplate jdbc(DataSource ds) {
            var jdbc = new JdbcTemplate(ds);
            jdbc.execute("create table product(sku varchar(10) primary key, name varchar(50), cents int)");
            return jdbc;
        }
        @Bean @StepScope FlatFileItemReader<Line> reader(@Value("#{jobParameters['file']}") String file) {
            return new FlatFileItemReaderBuilder<Line>().name("products").resource(new ByteArrayResource(CSV.getBytes()))
                    .linesToSkip(1).delimited().delimiter(";").names("sku", "name", "price").targetType(Line.class).build();
        }
        @Bean ItemProcessor<Line, Product> processor() {
            return line -> line.price().equals("-") ? null                       // null = filter, do not write
                    : new Product(line.sku(), line.name(), new java.math.BigDecimal(line.price()).movePointRight(2).intValueExact());
        }
        @Bean JdbcBatchItemWriter<Product> writer(DataSource ds) {
            return new JdbcBatchItemWriterBuilder<Product>().dataSource(ds).beanMapped()
                    .sql("merge into product(sku, name, cents) key(sku) values (:sku, :name, :cents)").build();
        }
        @Bean Job importProducts(JobRepository repo, PlatformTransactionManager tx, JdbcTemplate jdbc, FlatFileItemReader<Line> reader,
                                 ItemProcessor<Line, Product> processor, JdbcBatchItemWriter<Product> writer) {
            Step load = new StepBuilder("load", repo).<Line, Product>chunk(2).transactionManager(tx).reader(reader).processor(processor).writer(writer).build();
            Step report = new StepBuilder("report", repo).tasklet((contribution, context) -> {
                System.out.println("  tasklet: " + jdbc.queryForObject("select count(*) || ' products, ' || sum(cents) || ' cents' from product", String.class));
                return RepeatStatus.FINISHED;
            }, tx).build();
            return new JobBuilder("importProducts", repo).start(load).next(report).build();
        }
    }

    static void run(JobOperator operator, Job job, String file) throws Exception {
        System.out.println("start file=" + file);
        try {
            JobExecution e = operator.start(job, new JobParametersBuilder().addString("file", file).toJobParameters());
            System.out.println("  instance " + e.getJobInstanceId() + ", execution " + e.getId() + ": " + e.getStatus());
            for (StepExecution s : e.getStepExecutions())
                System.out.println("  " + s.getStepName() + ": read " + s.getReadCount() + ", filtered " + s.getFilterCount() + ", written " + s.getWriteCount() + ", commits " + s.getCommitCount());
        } catch (JobExecutionException e) { System.out.println("  " + e.getClass().getSimpleName()); }
    }
    public static void main(String[] args) throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            var operator = ctx.getBean(JobOperator.class);
            var job = ctx.getBean(Job.class);
            run(operator, job, "2026-12-01.csv");
            run(operator, job, "2026-12-01.csv");                                // the same parameters: already done
            run(operator, job, "2026-12-02.csv");
            ctx.getBean(JdbcTemplate.class).queryForList("select job_execution_id id, status, exit_code from batch_job_execution order by 1")
                    .forEach(r -> System.out.println("BATCH_JOB_EXECUTION " + r.values()));
        }
    }
}`, out: `start file=2026-12-01.csv
  tasklet: 4 products, 21849 cents
  instance 1, execution 1: COMPLETED
  load: read 5, filtered 1, written 4, commits 3
  report: read 0, filtered 0, written 0, commits 1
start file=2026-12-01.csv
  JobInstanceAlreadyCompleteException
start file=2026-12-02.csv
  tasklet: 4 products, 21849 cents
  instance 2, execution 2: COMPLETED
  load: read 5, filtered 1, written 4, commits 3
  report: read 0, filtered 0, written 0, commits 1
BATCH_JOB_EXECUTION [1, COMPLETED, COMPLETED]
BATCH_JOB_EXECUTION [2, COMPLETED, COMPLETED]`, note: 'A complete job with H2: CSV reader, processor that filters, JDBC writer, then a tasklet. It is started three times, the second time with the same parameters. The last lines come straight from the BATCH_ table.' },
  codes: [
    { title: 'JAVA', name: 'MiniBatch.java', src: `import java.util.*;
import java.util.function.*;

public class MiniBatch {
    /** What the repository remembers of a step, outside of the data. */
    static class StepState { int position, read, filtered, written, commits, rollbacks; String status = "NEW"; }

    /** Read one by one, process one by one, write as a list; then commit data and position together. */
    static <I, O> void run(List<I> input, int chunk, Function<I, O> process, Consumer<List<O>> write, List<O> table, StepState st) {
        st.status = "STARTED";
        while (true) {
            int from = st.position, to = Math.min(input.size(), from + chunk), filtered = 0;
            List<O> out = new ArrayList<>();
            List<O> before = List.copyOf(table);                                 // begin of the transaction
            try {
                for (I item : input.subList(from, to)) {
                    O o = process.apply(item);
                    if (o == null) filtered++; else out.add(o);
                }
                write.accept(out);
                table.addAll(out);
                st.position = to; st.read += to - from; st.filtered += filtered; st.written += out.size(); st.commits++;
                System.out.println("  commit   " + input.subList(from, to) + " -> " + out);
            } catch (RuntimeException e) {
                table.clear(); table.addAll(before);                             // rollback: data and position stay together
                st.rollbacks++; st.status = "FAILED";
                System.out.println("  rollback " + input.subList(from, to) + ": " + e.getMessage());
                return;
            }
            if (to == input.size()) { st.status = "COMPLETED"; return; }
        }
    }
    static void show(StepState s, List<?> table) {
        System.out.println("  " + s.status + " read=" + s.read + " filtered=" + s.filtered + " written=" + s.written + " commits=" + s.commits + " table=" + table);
    }

    public static void main(String[] args) {
        List<String> file = new ArrayList<>(List.of("10", "20", "-", "40", "x", "60", "70"));
        List<Integer> table = new ArrayList<>();
        StepState state = new StepState();
        Function<String, Integer> process = s -> s.equals("-") ? null : Integer.valueOf(Integer.parseInt(s) * 100);

        System.out.println("first run, chunk 3");
        run(file, 3, process, o -> { }, table, state);
        show(state, table);

        file.set(4, "50");                                                       // somebody corrects line 5
        System.out.println("restart: goes on at position " + state.position);
        run(file, 3, process, o -> { }, table, state);
        show(state, table);

        System.out.println("commits for 1,000,000 rows:");
        for (int chunk : new int[]{1, 100, 1000}) System.out.println("  chunk " + chunk + ": " + 1_000_000 / chunk);
    }
}`, out: `first run, chunk 3
  commit   [10, 20, -] -> [1000, 2000]
  rollback [40, x, 60]: For input string: "x"
  FAILED read=3 filtered=1 written=2 commits=1 table=[1000, 2000]
restart: goes on at position 3
  commit   [40, 50, 60] -> [4000, 5000, 6000]
  commit   [70] -> [7000]
  COMPLETED read=7 filtered=1 written=6 commits=3 table=[1000, 2000, 4000, 5000, 6000, 7000]
commits for 1,000,000 rows:
  chunk 1: 1000000
  chunk 100: 10000
  chunk 1000: 1000`, note: 'The principle in plain Java: chunks with commit and rollback, the position saved with the data, a filtered item, an error and a restart.' },
    { title: 'JAVA', name: 'ImportJobConfig.java', norun: true, note: 'The same job as it looks in a Spring Boot application (without the infrastructure beans), with a test. Not run here, because it needs the project around it.', src: `@Configuration
class ImportJobConfig {                                          // no @EnableBatchProcessing in Boot
    @Bean Job importProducts(JobRepository repo, Step load, Step report) {
        return new JobBuilder("importProducts", repo).start(load).next(report).build();
    }
    @Bean Step load(JobRepository repo, PlatformTransactionManager tx, FlatFileItemReader<Line> reader,
                    ProductProcessor processor, JdbcBatchItemWriter<Product> writer) {
        return new StepBuilder("load", repo).<Line, Product>chunk(500).transactionManager(tx)
                .reader(reader).processor(processor).writer(writer).build();
    }
    @Bean @StepScope
    FlatFileItemReader<Line> reader(@Value("#{jobParameters['file']}") Resource file) {   // concrete type, not ItemReader
        return new FlatFileItemReaderBuilder<Line>().name("products").resource(file)
                .linesToSkip(1).delimited().delimiter(";").names("sku", "name", "price").targetType(Line.class).build();
    }
}

@SpringBatchTest @SpringBootTest(properties = "spring.batch.job.enabled=false")
class ImportJobTest {
    @Autowired JobOperatorTestUtils utils;
    @Autowired JdbcTemplate jdbc;

    @Test void loadsAndFilters() throws Exception {
        var params = new JobParametersBuilder().addString("file", "classpath:five-products.csv").toJobParameters();
        JobExecution run = utils.startJob(params);
        assertThat(run.getStatus()).isEqualTo(BatchStatus.COMPLETED);
        var load = run.getStepExecutions().iterator().next();
        assertThat(load.getReadCount()).isEqualTo(5);
        assertThat(load.getFilterCount()).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from product", Integer.class)).isEqualTo(4);
    }
}` },
  ],
  quiz: [
    ['Chunk size 100, and item 250 throws an exception that is not skipped. How many items are saved?', ['0', '200', '249', '250'], 1, 'Two chunks were committed, the third is rolled back completely.'],
    ['A job has completed with file=a.csv. You start it again with file=a.csv. What happens?', ['It runs again', 'JobInstanceAlreadyCompleteException', 'It continues', 'It is queued'], 1, 'Same identifying parameters = same instance, and that is finished.'],
    ['A processor returns null. What does this mean?', ['The step ends', 'The item is filtered', 'The item is skipped as an error', 'A NullPointerException follows'], 1, 'It counts as filterCount; the reader is the one that ends with null.'],
  ],
  cheat: ['Job → steps; step = chunk (many items) or tasklet (one action).', 'Chunk: read singly, process singly, write as a list, commit with position.', 'Processor `null` = filtered; reader `null` = end.', 'Instance = name + identifying parameters; execution = attempt.', 'Completed → refused, failed → continued.', '`@StepScope` + `#{jobParameters[…]}`; return the concrete type.', 'JDBC repository in the same database (Batch 6 default: no memory).', 'Speed: no query per item, JDBC batch writer.'],
}),

'batch-advanced': lesson({
  min: 26,
  learn: ['Restart a failed job without losing or doubling a row', 'Tell skip from retry and choose limits', 'Follow what the framework does when a writer fails', 'Speed up a job with threads and partitions, safely', 'Schedule jobs with several instances', 'Import CSV and Excel files that people have edited'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['tim', 'Trigger', 'clock', 'cron, one instance'], ['rd', 'Reader', 'doc', 'open, read, update'], ['ctx', 'ExecutionContext', 'doc', 'position'], ['pr', 'Processor', 'gear', 'may run twice'], ['wr', 'Writer', 'db', 'idempotent'], ['bad', 'Rejects', 'flag', 'skipped rows']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One bad row in line 1,300,412',
      p: ['The job from the last lesson runs well until the supplier writes “n/a” in a price field. Row 1,300,412 throws a `NumberFormatException`, the step fails, and in the morning the shop has half of the new prices. Or the database is not reachable for two seconds because of a failover, and the job dies although a second attempt would have worked.',
          'These are two different problems with two different answers. A **bad row** stays bad: put it aside, note it, go on. A **passing failure** goes away: wait a moment, try again. And if nothing helps, the job stops, somebody repairs the cause, and it goes on **where it stopped**. In this lesson you learn the three tools for this, skip, retry and restart, and then how to make a job faster.'],
      c: ['key', 'Bad data: skip. Passing failure: retry. Everything else: stop and restart.'], bad: ['pr'], on: ['ctx', 'bad'], note: 'row 1,300,412: NumberFormatException: n/a', m: ['what now?', 'skip | retry | restart', 'start from the beginning'] },
    { tag: 'THEORY', n: 'Restart', h: 'Restart: same parameters, saved position',
      p: ['A reader that supports restart is an `ItemStream` with three methods. `open(context)` is called at the start and reads the saved position; `update(context)` is called before each commit and writes the current one; `close()` tidies up. The `ExecutionContext` is saved in the same transaction as the data. The ready-made readers do all this if they have a `name`.',
          'In the first code tab the job stops at number 5 with chunk size 3. In the table are 1, 2, 3, and the context says “next is 4”. After the repair the same job is started with the **same parameters**: the reader goes on at 4, and at the end every number is there exactly once. There is one instance with two executions. Steps that were already completed are not repeated, unless `allowStartIfComplete(true)` is set, for example for a check that always has to run.'],
      c: ['key', 'open → read the position, update → save it, together with each chunk.'], on: ['rd', 'ctx'], f: [['rd', 'ctx', 'good', 'update'], ['ctx', 'rd', 'good', 'open']], o: { mem: { l: 'CHUNK 3, ERROR AT 5', c: ['1 2 3 committed', '4 5 6 rolled back', 'next = 4', 'restart: 4 … 8'], hl: [2] } }, note: 'c.putInt("next", next)   →   next = c.getInt("next", from)', m: ['where to go on?', 'ExecutionContext', 'other parameters'] },
    { tag: 'PROBLEM', n: 'Restart traps', h: 'When restart does not work after all',
      p: ['Four causes. The file was **changed**: somebody deletes the broken line, everything slides up, and the saved line number now points to the wrong place. Better to correct the row, not remove it, or to import a new file as a new instance. The reader has **no state**: an own `ItemReader` without `ItemStream`, or one wrapped in a lambda. The result is not saved in the same database, so that data and position drift apart.',
          'And the fourth: the process was killed with `kill -9`. Then the execution stands in the database as `STARTED` for ever, and a new start is refused with `JobExecutionAlreadyRunningException`, since Batch cannot know that nobody is working any more. Somebody has to set it to FAILED: `jobOperator.recover(execution)` does this in version 6; before, one changed the row by hand. On a normal `SIGTERM`, as with Kubernetes, let the job stop cleanly.'],
      c: ['warn', 'After a kill the status remains STARTED: recover it before the restart.'], bad: ['ctx'], on: ['rd'], o: { mem: { l: 'KILL -9', c: ['status STARTED', 'end_time null', 'new start refused'], hl: [0] } }, note: 'JobExecutionAlreadyRunningException', m: ['why refused?', 'recover', 'line deleted in the file'] },
    { tag: 'SOLUTION', n: 'Skip', h: 'Skip: leave out bad rows, but count them',
      p: ['`.faultTolerant().skip(FlatFileParseException.class).skipLimit(100)`: rows that cause this exception are left out, up to 100. The 101st makes the step fail. The limit is important. Ten bad rows of a million are dirt; 300,000 mean that the supplier has changed the format, and then the job has to stop instead of emptying the catalogue.',
          'Name only exceptions that come from the **data**, never `Exception.class`, otherwise you skip `NullPointerException`s from your own bugs. And a skipped row must not disappear: with a `SkipListener` you write it into a table or an error file with line number and reason. Somebody has to be able to correct it. In the first code tab the listener reports `skipped 12: line 12`, and the counters say read 6, written 5, skipped 1.'],
      c: ['warn', 'Never skip(Exception.class), and never without writing down what was skipped.'], on: ['pr', 'bad'], f: [['pr', 'bad', 'bad', 'line + reason']], o: { mem: { l: 'COUNTERS', c: ['read 6', 'written 5', 'skipped 1'], hl: [2] } }, note: '.skip(NumberFormatException.class).skipLimit(2).listener(skipListener)', m: ['bad row?', 'skip + limit + list', 'skip(Exception.class)'] },
    { tag: 'SOLUTION', n: 'Retry', h: 'Retry: only for what passes by itself',
      p: ['`.retry(TransientDataAccessException.class).retryLimit(3)` repeats an operation when a failure is probably over soon: deadlock, lost connection, lock timeout, 503 from a service. In the example the writer loses the connection once, is repeated, and the step ends as COMPLETED. Nothing of it appears in the skip counter.',
          'A `NumberFormatException` stays the same even after the hundredth attempt, so it does not belong here. Between the attempts there should be a waiting time that grows; since version 6 you can give a `retryPolicy` from Spring’s own retry support with delay, multiplier and maximum. Keep in mind that the transaction is held open while you wait. Retries in the range of seconds are sensible, minutes are not. If the database is away for longer, let the job fail and restart it.'],
      table: [['Exception', 'Reaction'], ['deadlock, connection lost', 'retry'], ['HTTP 503, timeout', 'retry with waiting time'], ['wrong format in a row', 'skip'], ['unique key violated', 'skip or merge'], ['NullPointerException', 'fail: a bug'], ['disk full', 'fail, then restart']],
      c: ['key', 'Would the same call succeed in a second? Then retry, otherwise not.'], on: ['wr'], note: '.retry(TransientDataAccessException.class).retryLimit(3)', m: ['does it pass?', 'retry', 'retry on bad data'] },
    { tag: 'THEORY', n: 'If the writer fails', h: 'Write errors: the whole chunk again, one by one',
      p: ['If the **processor** fails, it is clear which item is to blame. If the **writer** fails, it got 1,000 rows at once, and the database only says “unique constraint violated”. Which one was it? Spring Batch rolls the chunk back and then goes through it **item by item**: process one, write one, commit. The one that fails again is skipped, the others are saved.',
          'With a chunk of 1, 2, 3 and a writer that does not like the 2, the order of the calls in version 6.1 is: `p1 p2 p3 w[1,2,3]`, then `p1 w[1]`, `p2 w[2]`, `p3 w[3]`. So the processor ran **twice** for each item, and the chunk became three transactions. Two conclusions: the processor must not have side effects, such as sending mails or adding to counters. And many write errors make a job very slow. So check rows in the processor, where an error costs only one item.'],
      c: ['warn', 'After a write error each item of the chunk is processed a second time.'], bad: ['wr'], on: ['pr'], o: { mem: { l: 'WRITER DISLIKES 2', c: ['w[1,2,3] ✗', 'w[1] ✓', 'w[2] ✗ skip', 'w[3] ✓'], hl: [2] } }, note: 'p1 p2 p3 w[1,2,3] → p1 w[1] → p2 w[2] → p3 w[3]', m: ['which row was it?', 'singly', 'mail sent twice'] },
    { tag: 'TRADE-OFF', n: 'More threads', h: 'Several threads in one step',
      p: ['First remove queries per item; that usually brings more than threads. If the processor waits for a remote service, give the step a `TaskExecutor`: then several items are **processed** at the same time. In version 6 reading and writing remain with one thread, only processing is distributed. That makes things simpler than before, since the reader no longer has to be thread-safe.',
          'In older versions (up to 5) with a `taskExecutor` each thread took a complete chunk: reading, processing, writing. A `JdbcCursorItemReader` or `FlatFileItemReader` then mixed up rows, unless it was wrapped in a `SynchronizedItemStreamReader`, and the position for a restart was no longer reliable (`saveState(false)`). If you find an old job with these settings, you know why. In both cases your processor must be thread-safe: no fields that change.'],
      v: 'Spring Batch 6: new model', c: ['key', 'Threads help when the processor waits, not when the database is the bottleneck.'], on: ['pr'], note: '.<Line, Product>chunk(100).transactionManager(tx).reader(r).processor(p).writer(w).taskExecutor(executor)', m: ['faster?', 'parallel processing', 'shared reader in old jobs'] },
    { tag: 'SOLUTION', n: 'Partitions', h: 'Partitioning: divide the data, not the threads',
      p: ['With **partitioning** a `Partitioner` divides the data into ranges: ids 101–125, 126–150 and so on, or one file each. Each part gets its own `ExecutionContext` and its own **step execution** with its own reader. The threads share nothing, and each part has its own position. If part 3 fails, a restart repeats only part 3.',
          'The first code tab divides 100 numbers into four parts; you see `worker:p0` to `worker:p3` with 25 rows each and the manager with the sum. For this the reader must be `@StepScope`, so that each part gets its own object, with `#{stepExecutionContext[\'from\']}`. Divide evenly: ranges of ids are often lopsided, because old ids have been deleted. And do not take more parts than the connection pool has connections. With remote partitioning the parts go to other machines through a queue; before that, try what one machine can do.'],
      c: ['key', 'Each partition: own range, own reader, own position, own restart.'], on: ['rd', 'ctx'], o: { mem: { l: '4 PARTITIONS', c: ['p0: 101–125', 'p1: 126–150', 'p2: 151–175', 'p3: 176–200'], hl: [0, 1, 2, 3] } }, note: 'new StepBuilder("manager", repo).partitioner("worker", partitioner).step(worker).gridSize(4).taskExecutor(executor)', m: ['how to divide?', 'ranges, files', 'reader not @StepScope'] },
    { tag: 'CONCEPT', n: 'Schedule', h: 'When it runs: cron, and exactly once',
      p: ['Batch does not contain a clock. Possible are `@Scheduled(cron = "0 0 3 * * *", zone = "Europe/Berlin")` with `jobOperator.start(…)`, a Kubernetes **CronJob**, or a scheduler of the company such as Control-M. With `@Scheduled` and three instances the job is started three times. If the parameter is the business day, only one gets through: the others receive an exception, because the instance is already running or complete. Nevertheless use a lock such as ShedLock, as that is clearer.',
          'A CronJob suits batch well: a container starts, works and ends, with its own memory limits, and it does not take CPU from the web application. Set `concurrencyPolicy: Forbid`. In all cases, monitor that the job **ran**, not only that it failed: a job that never started reports no error. An alarm “no successful import for 26 hours” finds both.'],
      c: ['tip', 'Alarm on “last success too long ago”, not only on failures.'], on: ['tim'], note: 'addLocalDate("day", LocalDate.now(zone))   // not a time stamp', m: ['who starts it?', 'CronJob | @Scheduled + lock', '3 instances, 3 starts'] },
    { tag: 'CASE', n: 'CSV', h: 'CSV from people: encoding, separators, quotes',
      p: ['CSV is not a standard that everybody follows. A German Excel separates by **semicolon**, writes 19,99 with a comma, and older versions save in Windows-1252, so “Stühle” becomes “St�hle”. Saved as “CSV UTF-8”, the file starts with a byte order mark, and your first column is then not called `sku` but `\\uFEFFsku`. A name may contain the separator, `"Lamp; large"`, or even a line break in quotes.',
          'So never use `line.split(";")`. The `DelimitedLineTokenizer` knows quotes, and for line breaks inside quotes there is the `DefaultRecordSeparatorPolicy`. Set the encoding explicitly. Agree on the format with the supplier: separator, encoding, decimal point, a heading and, most useful of all, a **trailer** with the number of rows. With it you notice a file that was transferred only half; without it, a half file is simply a short one.'],
      c: ['warn', 'split(";") breaks at the first quoted separator.'], on: ['rd'], bad: ['bad'], o: { mem: { l: 'ONE LINE', c: ['A1', '"Lamp; large"', '19,99'], hl: [1] } }, note: '.encoding("UTF-8").delimited().delimiter(";").quoteCharacter(\'"\')', m: ['how is it built?', 'tokenizer, encoding', 'split, half file'] },
    { tag: 'CASE', n: 'Excel', h: 'Excel with Apache POI: cells have types',
      p: ['An `.xlsx` is a zip with XML files. **Apache POI** opens it: workbook, sheet, row, cell. The surprises come from the types. A date is a **number**, 46357.0, and only the format makes it a date. An article number 007 is either the text “007” or the number 7, depending on how somebody typed it. A price can be a number, a text or a formula, and an empty row may exist or be `null`.',
          'The third code tab deals with all of these: `DataFormatter` gives the text as the user sees it, `getCachedFormulaResultType` the result of a formula, and an error message names the cell, `C4: not a price: cheap`. That is what the user needs. For large files do not use `XSSFWorkbook`, since it needs many times the file size as memory. Read with the streaming API (`XSSFReader`), and write with `SXSSFWorkbook`, which keeps only the last 100 rows in memory. Limit the size of uploads.'],
      c: ['key', 'Tell the user the cell: “C4: not a price”, not “import failed”.'], on: ['rd', 'bad'], o: { mem: { l: 'CELLS', c: ['A2 text 007', 'D2 number 46357.0', 'C5 formula', 'C4 “cheap”'], hl: [3] } }, note: 'new DataFormatter(Locale.ROOT).formatCellValue(cell)', m: ['what is in the cell?', 'type + format', 'XSSF for 200 MB'] },
    { tag: 'SOLUTION', n: 'Staging', h: 'Staging: first bring it in, then check, then change',
      p: ['Prices must never be half old and half new. With chunks they would be, since each one is visible at once. The usual solution is a **staging table**: step 1 loads the file unchecked as text into `product_import`. Step 2 checks with SQL: number of rows as in the trailer, no duplicates, at most 20 % changed prices. Step 3 takes over everything in **one** transaction with `MERGE`, or swaps tables.',
          'The advantages: the real table is only touched when everything is right; the check sees all rows at the same time, not one by one; and the original data remain for questions. A restart after step 1 does not read the file again. A limit such as “not more than 20 % changed” has already saved many a shop from a file in which the prices were in cents instead of euros.'],
      c: ['key', 'Load → check as a whole → take over in one transaction.'], on: ['wr', 'ctx'], note: 'load → staging → check (count, duplicates, plausibility) → MERGE INTO product', m: ['half new prices?', 'staging', 'chunks straight into the shop'] },
    { tag: 'INTERVIEW', n: 'Questions', h: 'What is asked about batch',
      p: ['Interviewers like cases: “An import processes ten million rows. It breaks off after six million. What happens, and what have you done beforehand?” Go through it in order: chunk with commit, position in the repository, start with the same parameters, idempotent writer, rejected rows in a list, an alarm. Then the speed: statements per item, batch insert, then partitions.',
          'The second classic is **exactly once**. Be honest: if the writer calls a remote service or writes a file, that is not part of the database transaction. After a crash, a chunk can be sent a second time. So the receiver has to recognise duplicates, for example by an id for each row. Only if data and repository are in one database do you get “exactly once” for free.'],
      table: [['Question', 'Short answer'], ['skip or retry?', 'bad data or passing failure'], ['processor called twice?', 'yes, after a write error'], ['threads or partitions?', 'partitions: own reader and position'], ['killed job?', 'recover, then same parameters'], ['exactly once?', 'only within one database']],
      c: ['tip', 'Answer with the sequence: chunk, position, same parameters, idempotent writer.'], on: ['rd', 'ctx', 'wr'], note: 'at-least-once + idempotent receiver = effectively once', m: ['how safe?', 'in this order', '“exactly once, always”'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['A robust job makes three decisions deliberately: what is skipped, what is repeated, and where it stops. Everything else is the job of the framework, provided that position and data are in the same database and the parameters name the data.',
          'Batch moves large amounts at fixed times. The next lesson is about single messages between systems, and about a set of patterns that has been valid for over twenty years: the Enterprise Integration Patterns.'],
      table: [['Topic', 'Rule'], ['restart', 'same parameters, reader with state'], ['skip', 'named exceptions, limit, list of rejects'], ['retry', 'only passing failures, a few times'], ['processor', 'may run twice: no side effects'], ['parallel', 'partitions with `@StepScope` reader'], ['schedule', 'one start per day, alarm on missing success'], ['files', 'encoding, quotes, trailer'], ['take over', 'staging, then one transaction']],
      c: ['key', 'Skip bad rows, retry hiccups, restart the rest, and count everything.'], on: ['rd', 'ctx', 'bad'], note: 'read = written + filtered + skipped', m: ['what remains?', '8 rules', 'silent losses'] },
  ],
  code: { title: 'JAVA', name: 'RobustJob.java', lib: 'Spring Batch 6.1 (JDBC, H2)', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import javax.sql.DataSource;
import org.springframework.batch.core.*;
import org.springframework.batch.core.configuration.annotation.*;
import org.springframework.batch.core.job.*;
import org.springframework.batch.core.job.builder.JobBuilder;
import org.springframework.batch.core.job.parameters.*;
import org.springframework.batch.core.launch.*;
import org.springframework.batch.core.listener.SkipListener;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.*;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.batch.infrastructure.item.*;
import org.springframework.batch.infrastructure.item.support.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.task.SimpleAsyncTaskExecutor;
import org.springframework.dao.TransientDataAccessResourceException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.embedded.*;
import org.springframework.transaction.PlatformTransactionManager;

public class RobustJob {
    static final AtomicBoolean BROKEN = new AtomicBoolean(true);
    static final AtomicInteger HICCUPS = new AtomicInteger(1);

    /** Remembers its position in the ExecutionContext, which is saved together with each chunk. */
    static class Numbers implements ItemStreamReader<Integer> {
        final int from, to; int next;
        Numbers(int from, int to) { this.from = from; this.to = to; }
        public void open(ExecutionContext c) { next = c.getInt("next", from); if (next != from) System.out.println("  reader goes on at " + next); }
        public void update(ExecutionContext c) { c.putInt("next", next); }
        public Integer read() { return next <= to ? next++ : null; }
    }

    @Configuration @EnableBatchProcessing @EnableJdbcJobRepository
    static class Config {
        @Bean DataSource dataSource() { return new EmbeddedDatabaseBuilder().setType(EmbeddedDatabaseType.H2).generateUniqueName(true).addScript("/org/springframework/batch/core/schema-h2.sql").build(); }
        @Bean PlatformTransactionManager transactionManager(DataSource ds) { return new DataSourceTransactionManager(ds); }
        @Bean JdbcTemplate jdbc(DataSource ds) { var j = new JdbcTemplate(ds); j.execute("create table result(n int primary key)"); return j; }

        ItemWriter<Integer> insert(JdbcTemplate jdbc) { return chunk -> chunk.forEach(n -> jdbc.update("insert into result values (?)", n)); }

        @Bean Job restartable(JobRepository repo, PlatformTransactionManager tx, JdbcTemplate jdbc) {
            Step s = new StepBuilder("numbers", repo).<Integer, Integer>chunk(3).transactionManager(tx).reader(new Numbers(1, 8))
                    .processor(n -> { if (n == 5 && BROKEN.get()) throw new IllegalStateException("5 is broken"); return n; }).writer(insert(jdbc)).build();
            return new JobBuilder("restartable", repo).start(s).build();
        }
        @Bean Job tolerant(JobRepository repo, PlatformTransactionManager tx, JdbcTemplate jdbc) {
            Step s = new StepBuilder("tolerant", repo).<Integer, Integer>chunk(3).transactionManager(tx).reader(new Numbers(11, 16))
                    .processor(n -> { if (n == 12) throw new NumberFormatException("line 12"); return n; })
                    .writer(chunk -> {
                        if (HICCUPS.getAndDecrement() > 0) { System.out.println("  writer: connection lost, once"); throw new TransientDataAccessResourceException("lost"); }
                        insert(jdbc).write(chunk);
                    })
                    .faultTolerant().skip(NumberFormatException.class).skipLimit(2)
                    .retry(TransientDataAccessResourceException.class).retryLimit(3)
                    .listener(new SkipListener<Integer, Integer>() {
                        public void onSkipInProcess(Integer item, Throwable t) { System.out.println("  skipped " + item + ": " + t.getMessage()); }
                    }).build();
            return new JobBuilder("tolerant", repo).start(s).build();
        }
        @Bean @StepScope ItemStreamReader<Integer> range(@Value("#{stepExecutionContext['from']}") int from, @Value("#{stepExecutionContext['to']}") int to) { return new Numbers(from, to); }
        @Bean Job partitioned(JobRepository repo, PlatformTransactionManager tx, JdbcTemplate jdbc, ItemStreamReader<Integer> range) {
            Step worker = new StepBuilder("worker", repo).<Integer, Integer>chunk(10).transactionManager(tx).reader(range).writer(insert(jdbc)).build();
            Step manager = new StepBuilder("manager", repo).partitioner("worker", grid -> {
                Map<String, ExecutionContext> parts = new HashMap<>();
                for (int i = 0; i < grid; i++) { var c = new ExecutionContext(); c.putInt("from", 101 + i * 25); c.putInt("to", 125 + i * 25); parts.put("p" + i, c); }
                return parts;
            }).step(worker).gridSize(4).taskExecutor(new SimpleAsyncTaskExecutor("part-")).build();
            return new JobBuilder("partitioned", repo).start(manager).build();
        }
    }

    static void run(JobOperator op, Job job, JobParameters p) throws Exception {
        JobExecution e = op.start(job, p);
        System.out.println(job.getName() + ", instance " + e.getJobInstanceId() + ": " + e.getStatus() + " / " + e.getExitStatus().getExitCode());
        e.getStepExecutions().stream().sorted(Comparator.comparing(StepExecution::getStepName)).forEach(s -> System.out.println("  " + s.getStepName() + ": read " + s.getReadCount()
                + ", written " + s.getWriteCount() + ", skipped " + s.getSkipCount() + ", commits " + s.getCommitCount() + ", rollbacks " + s.getRollbackCount()));
    }
    public static void main(String[] args) throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            var op = ctx.getBean(JobOperator.class); var jdbc = ctx.getBean(JdbcTemplate.class);
            var day = new JobParametersBuilder().addLocalDate("day", java.time.LocalDate.of(2026, 12, 1)).toJobParameters();
            run(op, ctx.getBean("restartable", Job.class), day);
            System.out.println("  in the table: " + jdbc.queryForList("select n from result order by n", Integer.class));
            BROKEN.set(false);                                                   // repaired; start with the same parameters again
            run(op, ctx.getBean("restartable", Job.class), day);
            System.out.println("  in the table: " + jdbc.queryForList("select n from result order by n", Integer.class));
            run(op, ctx.getBean("tolerant", Job.class), day);
            run(op, ctx.getBean("partitioned", Job.class), day);
            System.out.println("  rows from 101: " + jdbc.queryForObject("select count(*) from result where n > 100", Integer.class));
        }
    }
}`, out: `restartable, instance 1: FAILED / FAILED
  numbers: read 6, written 3, skipped 0, commits 1, rollbacks 1
  in the table: [1, 2, 3]
  reader goes on at 4
restartable, instance 1: COMPLETED / COMPLETED
  numbers: read 5, written 5, skipped 0, commits 2, rollbacks 0
  in the table: [1, 2, 3, 4, 5, 6, 7, 8]
  skipped 12: line 12
  writer: connection lost, once
tolerant, instance 2: COMPLETED / COMPLETED
  tolerant: read 6, written 5, skipped 1, commits 2, rollbacks 0
partitioned, instance 3: COMPLETED / COMPLETED
  manager: read 100, written 100, skipped 0, commits 12, rollbacks 0
  worker:p0: read 25, written 25, skipped 0, commits 3, rollbacks 0
  worker:p1: read 25, written 25, skipped 0, commits 3, rollbacks 0
  worker:p2: read 25, written 25, skipped 0, commits 3, rollbacks 0
  worker:p3: read 25, written 25, skipped 0, commits 3, rollbacks 0
  rows from 101: 100`, note: 'Three jobs with H2: one that fails and is continued with the same parameters, one that skips a bad row and repeats a short failure, and one with four partitions in parallel.' },
  codes: [
    { title: 'JAVA', name: 'CsvLine.java', src: `import java.util.*;

public class CsvLine {
    /** Splits one record; quotes may contain the separator, "" stands for one quote. */
    static List<String> parse(String line, char separator) {
        List<String> out = new ArrayList<>();
        StringBuilder field = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (quoted) {
                if (c != '"') field.append(c);
                else if (i + 1 < line.length() && line.charAt(i + 1) == '"') { field.append('"'); i++; }
                else quoted = false;
            }
            else if (c == '"') quoted = true;
            else if (c == separator) { out.add(field.toString()); field.setLength(0); }
            else field.append(c);
        }
        if (quoted) throw new IllegalArgumentException("record goes on in the next line");
        out.add(field.toString());
        return out;
    }

    public static void main(String[] args) {
        String line = "A1;\\"Lamp; 20\\"\\" wide\\";19,99";
        System.out.println("split:  " + Arrays.asList(line.split(";")));
        System.out.println("parser: " + parse(line, ';'));
        System.out.println("empty at the end: split " + "a;b;;".split(";").length + ", parser " + parse("a;b;;", ';').size());

        String heading = "\\uFEFFsku;name";                                        // “CSV UTF-8” from Excel
        System.out.println("first column is sku: " + parse(heading, ';').get(0).equals("sku"));
        System.out.println("without the mark:    " + parse(heading.replace("\\uFEFF", ""), ';').get(0).equals("sku"));

        byte[] old = "Stühle".getBytes(java.nio.charset.Charset.forName("windows-1252"));
        System.out.println("wrong encoding: " + new String(old, java.nio.charset.StandardCharsets.UTF_8).contains("\\uFFFD"));

        List<String> file = List.of("H;products", "A1;Lamp", "A2;Chair", "T;3");     // T = trailer with the number of rows
        int rows = file.size() - 2, promised = Integer.parseInt(file.get(file.size() - 1).split(";")[1]);
        System.out.println(rows == promised ? "complete" : "incomplete: " + rows + " of " + promised + " rows");
    }
}`, out: `split:  [A1, "Lamp,  20"" wide", 19,99]
parser: [A1, Lamp; 20" wide, 19,99]
empty at the end: split 2, parser 4
first column is sku: false
without the mark:    true
wrong encoding: true
incomplete: 2 of 3 rows`, note: 'Why split(";") is not a CSV parser, plus the byte order mark, a wrong encoding and a trailer that uncovers a truncated file. Plain Java.' },
    { title: 'JAVA', name: 'ExcelImport.java', lib: 'Apache POI 6.0', src: `import java.io.*;
import java.time.LocalDate;
import java.util.*;
import java.util.zip.*;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.util.CellReference;
import org.apache.poi.xssf.streaming.SXSSFWorkbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;

public class ExcelImport {
    record Product(String sku, String name, int cents, LocalDate from) { }
    static class CellProblem extends RuntimeException {
        CellProblem(Cell c, String what) { super(new CellReference(c.getRowIndex(), c.getColumnIndex()).formatAsString() + ": " + what); }
    }

    static byte[] sampleFile() throws IOException {
        try (var wb = new XSSFWorkbook(); var out = new ByteArrayOutputStream()) {
            Sheet s = wb.createSheet("Products");
            CellStyle date = wb.createCellStyle(); date.setDataFormat(wb.createDataFormat().getFormat("yyyy-mm-dd"));
            Object[][] rows = {{"sku", "name", "price", "from"}, {"007", "Lamp", 19.99, LocalDate.of(2026, 12, 1)}, {8, "Chair", "45.00", LocalDate.of(2026, 12, 2)},
                    {"009", "Sofa", "cheap", LocalDate.of(2026, 12, 3)}, {"010", "Table", "=100+20.5", LocalDate.of(2026, 12, 4)}, {null, null, null, null}};
            for (int r = 0; r < rows.length; r++)
                for (int c = 0; c < 4; c++) {
                    Cell cell = (s.getRow(r) == null ? s.createRow(r) : s.getRow(r)).createCell(c);
                    switch (rows[r][c]) {
                        case null -> cell.setBlank();
                        case LocalDate d -> { cell.setCellValue(d); cell.setCellStyle(date); }
                        case Number n -> cell.setCellValue(n.doubleValue());
                        case String t when t.startsWith("=") -> cell.setCellFormula(t.substring(1));
                        default -> cell.setCellValue(rows[r][c].toString());
                    }
                }
            wb.getCreationHelper().createFormulaEvaluator().evaluateAll();
            wb.write(out);
            return out.toByteArray();
        }
    }
    static int cents(Cell c) {
        CellType type = c.getCellType() == CellType.FORMULA ? c.getCachedFormulaResultType() : c.getCellType();
        try {
            var amount = type == CellType.NUMERIC ? java.math.BigDecimal.valueOf(c.getNumericCellValue()) : new java.math.BigDecimal(c.getStringCellValue().trim());
            return amount.movePointRight(2).intValueExact();
        } catch (ArithmeticException | NumberFormatException e) { throw new CellProblem(c, "not a price: " + new DataFormatter().formatCellValue(c)); }
    }

    public static void main(String[] args) throws Exception {
        byte[] file = sampleFile();
        List<Product> good = new ArrayList<>(); List<String> problems = new ArrayList<>();
        var text = new DataFormatter(Locale.ROOT);
        try (Workbook wb = WorkbookFactory.create(new ByteArrayInputStream(file))) {
            for (Row row : wb.getSheet("Products")) {
                if (row.getRowNum() == 0 || text.formatCellValue(row.getCell(0)).isBlank()) continue;     // heading, empty rows
                try {
                    good.add(new Product(text.formatCellValue(row.getCell(0)), text.formatCellValue(row.getCell(1)), cents(row.getCell(2)), row.getCell(3).getLocalDateTimeCellValue().toLocalDate()));
                } catch (CellProblem e) { problems.add(e.getMessage()); }
            }
            Cell d = wb.getSheet("Products").getRow(1).getCell(3);
            System.out.println("date inside: " + d.getCellType() + " " + d.getNumericCellValue() + ", formatted as date: " + DateUtil.isCellDateFormatted(d));
        }
        good.forEach(System.out::println);
        System.out.println("problems: " + problems);

        try (var zip = new ZipInputStream(new ByteArrayInputStream(file))) {     // an xlsx is a zip with XML files
            List<String> names = new ArrayList<>();
            for (ZipEntry e; (e = zip.getNextEntry()) != null; ) if (e.getName().startsWith("xl/w") || e.getName().contains("shared")) names.add(e.getName());
            System.out.println("inside: " + new TreeSet<>(names));
        }
        try (var wb = new SXSSFWorkbook(100)) {                                  // for big exports: only 100 rows in memory
            Sheet s = wb.createSheet();
            for (int r = 0; r < 5000; r++) s.createRow(r).createCell(0).setCellValue(r);
            System.out.println("SXSSF: row 0 " + (s.getRow(0) == null ? "already on disk" : "in memory") + ", row 4999 " + (s.getRow(4999) == null ? "on disk" : "in memory"));
        }
    }
}`, out: `date inside: NUMERIC 46357.0, formatted as date: true
Product[sku=007, name=Lamp, cents=1999, from=2026-12-01]
Product[sku=8, name=Chair, cents=4500, from=2026-12-02]
Product[sku=010, name=Table, cents=12050, from=2026-12-04]
problems: [C4: not a price: cheap]
inside: [xl/sharedStrings.xml, xl/workbook.xml, xl/worksheets/sheet1.xml]
SXSSF: row 0 already on disk, row 4999 in memory`, note: 'Apache POI: a file is created in memory with all the usual traps (numbers as text, a formula, a date, an empty row) and read again with messages per cell. At the end the inside of the zip and the streaming writer.' },
  ],
  quiz: [
    ['A row contains “n/a” in the price. Which tool fits?', ['Retry with a waiting time', 'Skip with limit and list of rejects', 'A bigger chunk', 'More threads'], 1, 'The row is just as wrong at the second attempt.'],
    ['The writer fails for one of 100 rows, skip is allowed. What does Batch do?', ['It skips all 100', 'It rolls back and goes through the rows one by one', 'It ends the job', 'It asks the database for the row'], 1, 'So the processor is called again for each item of the chunk.'],
    ['A partitioned step fails in part 3 of 4. What does a restart do?', ['All four parts again', 'Only part 3', 'Nothing', 'Parts 3 and 4'], 1, 'Each part is a step execution with its own status and position.'],
  ],
  cheat: ['Restart = same parameters; reader is an `ItemStream` with a name.', 'Killed job stays STARTED → recover first.', '`skip(X).skipLimit(n)` + `SkipListener`; never `Exception.class`.', '`retry(Transient…)` for deadlocks, lost connections, 503.', 'Write error → chunk again, item by item: processor runs twice.', 'Partition: range + `@StepScope` reader + own position.', 'CSV: tokenizer, encoding, BOM, trailer; Excel: `DataFormatter`, SXSSF for big ones.', 'Staging → check → one transaction.'],
}),

'eip-patterns': lesson({
  min: 25,
  learn: ['Name the building blocks: message, channel, endpoint, pipes and filters', 'Route, filter and translate messages', 'Split an order and put the results together again', 'Give an aggregator a key, a condition and a time limit', 'Do request-reply over queues with a correlation id', 'Deal with duplicates, poison messages and big contents'],
  met: ['Question', 'Pattern', 'Trap'],
  boxes: [['in', 'Channel', 'route', 'orders come in'], ['fil', 'Filter', 'filter', 'only valid ones'], ['spl', 'Splitter', 'cut', 'order → lines'], ['rou', 'Router', 'graph', 'by content'], ['agg', 'Aggregator', 'layers', 'has a memory'], ['dlq', 'Dead letter', 'flag', 'what nobody can handle']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MESSAGES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Six systems that were never meant to talk',
      p: ['The shop sends an order as JSON. The warehouse in Berlin wants XML in a directory, the one in Lyon has a REST service, bookkeeping takes a CSV once a day, and the customer should get **one** mail when everything has been confirmed. You can write this as one long method with `if`, loops, threads and a map for half-finished orders. It will work, until the seventh system arrives.',
          'In 2003 Gregor Hohpe and Bobby Woolf collected 65 solutions for such tasks and gave them names: the **Enterprise Integration Patterns**. They are to integration what the design patterns of the Gang of Four are to classes. Spring Integration, Apache Camel, and much in Kafka and cloud services are built from them. If you know the names, you can draw such a flow in five minutes and discuss it.'],
      c: ['key', 'Integration patterns give names to the parts between the systems.'], on: ['in', 'rou'], bad: ['dlq'], note: 'JSON → filter → split → route(DE | FR) → translate → aggregate → one mail', m: ['how to connect?', 'patterns with names', 'one long method'] },
    { tag: 'CONCEPT', n: 'Message, channel', h: 'Message, channel, pipes and filters',
      p: ['A **message** consists of headers and a payload. The payload belongs to the business, the headers to the transport: id, type, return address, correlation. Steps do not change a message but create a new one, so that nothing surprising happens when two receivers have the same object. A **channel** is the pipe between two steps: the sender knows the channel, not the receiver.',
          'There are two basic kinds. **Point-to-point**: each message goes to exactly one receiver, even if ten are waiting. **Publish-subscribe**: every subscriber gets a copy. The overall style is called **pipes and filters**: small steps that each do one thing, connected by channels. You can test each step by itself, replace it, and insert a new one between two others without either of them noticing.'],
      table: [['Channel', 'Who gets it', 'For'], ['point-to-point', 'exactly one', 'commands, work'], ['publish-subscribe', 'everyone', 'events'], ['dead letter', 'operations', 'what could not be handled']],
      c: ['key', 'Command → point-to-point, event → publish-subscribe.'], on: ['in'], o: { mem: { l: 'MESSAGE', c: ['id: 1', 'country: DE', 'payload: Order A'], hl: [2] } }, note: 'record Message(Map<String, Object> headers, Object payload)', m: ['what flows?', 'headers + payload', 'changing the payload'] },
    { tag: 'CONCEPT', n: 'Router, filter', h: 'Content-based router and filter',
      p: ['A **router** looks into the message and chooses a channel: `country = DE` to Berlin, `FR` to Lyon. It changes nothing in the message. The most important line is the one for **everything else**. In the first code tab an order with the country XX comes in; without a default, it would simply be gone. Many libraries drop it or throw an exception depending on the setting, so look it up.',
          'A **filter** decides whether a message goes on at all: orders without lines are out. The same rule applies here: what is discarded goes to a **discard channel** and is counted, not into nothing. The difference between them: a router always has somewhere to send it, a filter may drop it. If every receiver decides for itself what interests it, with a subject and many filters, this is called *selective consumer*, as with JMS selectors.'],
      c: ['warn', 'Every router needs a default, every filter a discard channel.'], on: ['fil', 'rou'], bad: ['dlq'], f: [['fil', 'dlq', 'bad', 'empty']], o: { mem: { l: 'ROUTES', c: ['DE → Berlin', 'FR → Lyon', 'XX → no route!'], hl: [2] } }, note: 'routes.getOrDefault(key.apply(m), otherwise).send(m)', m: ['where to?', 'router + default', 'silently gone'] },
    { tag: 'CONCEPT', n: 'Translator', h: 'Translator, enricher, claim check, canonical model',
      p: ['A **message translator** turns one format into another: our order into their XML. It is the adapter pattern for messages. A **content enricher** adds something that the receiver needs and the sender does not know, for example the customer’s address from a database. A **content filter** does the opposite, and leaves out what the receiver must not see.',
          'The **claim check** works like the cloakroom at the theatre: a 40 MB file goes into a store such as S3, and only the ticket, the key, goes through the queue. Brokers do not like big messages, and many have limits. A **canonical data model** is a common format in the middle: with six systems you need twelve translators instead of thirty. But be careful, since a “model for the whole company” often becomes a monster with 300 optional fields. Usually one per area is enough.'],
      table: [['Pattern', 'What it does'], ['translator', 'other format, same content'], ['enricher', 'adds data from elsewhere'], ['content filter', 'leaves data out'], ['claim check', 'big content in a store, key in the message'], ['canonical model', 'one format in the middle']],
      c: ['tip', 'Big files never go through the broker: claim check.'], on: ['rou'], note: '6 systems: 6 × 5 = 30 translators, with a common format 6 × 2 = 12', m: ['other format?', 'translator', '40 MB in a queue'], hub: [['sys', 'encoding-formats']] },
    { tag: 'CONCEPT', n: 'Splitter', h: 'Splitter: one message becomes several',
      p: ['An order has two lines from two warehouses. The **splitter** makes one message of each, so that each can take its own way. Every part gets three headers along: which whole it belongs to (`order`), its **number**, and how many there are (`size`). Whoever forgets this now can never put it together again later.',
          'Splitting makes things parallel, and thus uncertain: the parts can overtake each other, one can fail while the others have long been processed. So ask beforehand whether the lines are really **independent**. If all have to succeed or none, you do not need a splitter but a transaction or a saga. For large files split as a stream, one after another, and not a list with a million messages in memory.'],
      c: ['key', 'Each part carries correlation, number and size.'], on: ['spl'], f: [['in', 'spl', 'good', 'order A'], ['spl', 'rou', 'good', '2 lines']], o: { mem: { l: 'ORDER A', c: ['1/2 lamp', '2/2 chair'], hl: [0, 1] } }, note: 'out.send(m.payload(part).with("number", i + 1).with("size", all.size()))', m: ['one or many?', 'splitter + 3 headers', 'no number'] },
    { tag: 'THEORY', n: 'Aggregator', h: 'The aggregator is the only one with a memory',
      p: ['The **aggregator** collects parts that belong together and makes one message of them. It needs three decisions. **Correlation**: what belongs together? The order number. **Completeness**: when is a group finished? With `size` parts, or when a certain message arrives. **Aggregation**: what comes out? A list, a sum, the best offer.',
          'All other patterns are stateless; you can run ten instances of them. The aggregator is not: its half-finished groups are in memory. If the process restarts, they are gone, and with two instances part 1 lands here and part 2 there. So it needs a **store** (JDBC, Redis) and a lock per group, or a broker that sends all messages with the same key to the same consumer, like Kafka. Parts that arrive twice are recognised by their number, and the order is restored with it.'],
      c: ['warn', 'An aggregator in memory loses its groups at a restart.'], on: ['agg'], bad: ['in'], o: { mem: { l: 'GROUP D (3)', c: ['1 sofa ✓', '2 rug …', '3 bed ✓'], hl: [1] } }, note: 'correlation key · completeness condition · aggregation function · time limit', m: ['when complete?', '3 decisions + store', 'two instances'] },
    { tag: 'PROBLEM', n: 'Time limit', h: 'What if the third part never comes?',
      p: ['Lyon does not answer. Without a time limit, order D waits for ever, the group stays in memory, and after a few months there are 80,000 of them. That is a memory leak that nobody sees in the code. So every aggregator needs a **timeout**, and somebody has to decide what then happens: send a partial result, raise an error, or undo what was already done.',
          'In the first code tab the partial result is sent: `timeout, partial [sofa, bed]`. Then the missing part arrives **after all**. If the aggregator has forgotten the group, it opens a new one with a single part, which again never becomes complete. So it has to remember finished groups for a while and send late parts to a discard channel. Two details decide about the quality here: the timeout, and the memory for what has already been completed.'],
      c: ['key', 'Three questions for every aggregator: complete when? how long? what with late ones?'], bad: ['agg'], on: ['dlq'], f: [['agg', 'dlq', 'bad', 'late']], o: { mem: { l: 'ORDER D', c: ['timeout → partial', 'rug arrives late', '→ discard'], hl: [1] } }, note: 'group timeout 30 s → release partial, remember the key as “done”', m: ['and if not?', 'timeout + discard', 'groups for ever'] },
    { tag: 'CONCEPT', n: 'Scatter-gather', h: 'Scatter-gather and routing slip: whole flows',
      p: ['Bigger patterns are made of the small ones. **Scatter-gather**: send the same question to several, collect the answers, take the best. “Who can deliver a sofa most cheaply?” goes to five suppliers; after two seconds the best of the answers received wins. This is a publish-subscribe channel plus an aggregator with a time limit.',
          'With a **routing slip**, the message itself carries the list of its stations, such as `[check, enrich, send]`; each station takes itself off and passes it on. That is flexible without a centre. If the next step depends on the result of the last, you need a **process manager**, a central state machine. In microservices this pattern returns under the name of **saga** with orchestration; there you find the undoing of steps as well.'],
      table: [['Pattern', 'Built from'], ['scatter-gather', 'publish + aggregate with time limit'], ['composed message processor', 'split + route + aggregate'], ['routing slip', 'list of stations in the header'], ['process manager', 'state machine with memory']],
      c: ['tip', 'Split, route, aggregate: this trio is a pattern of its own.'], on: ['spl', 'rou', 'agg'], note: 'best = offers.within(2 s).min(comparing(Offer::price))', m: ['who is cheapest?', 'scatter-gather', 'waiting for all five'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'SOLUTION', n: 'Request-reply', h: 'Question and answer over two one-way roads',
      p: ['A queue goes in one direction. If you want an answer, you need a second one for the way back and two headers. The **return address** (`replyTo`) says where the answer goes, so that the answering side needs to know no caller. The **correlation id** says to which question it belongs, since answers arrive in any order.',
          'The second code tab shows both: three questions from two callers, answered in reverse order, and each goes to the right `CompletableFuture`. The asking side first notes the id, then sends, otherwise a very quick answer could come too early. And it needs a time limit. The work behind it is done nevertheless: the late answer for “table” arrives and is thrown away. If you need this for every call and always wait anyway, ask yourself whether a direct HTTP or gRPC call would not be more honest.'],
      c: ['key', 'replyTo says where, correlationId says for which question.'], on: ['in', 'agg'], o: { mem: { l: 'WAITING', c: ['shop-1: lamp', 'shop-2: chair', 'shop-3: table ✗ timeout'], hl: [2] } }, note: 'waiting.put(id, future);  send(new Message(id, "reply.shop", text));', m: ['which answer is it?', 'correlation id', 'queue instead of a call'] },
    { tag: 'SOLUTION', n: 'Duplicates', h: 'Idempotent receiver and guaranteed delivery',
      p: ['**Guaranteed delivery** means that the broker stores the message before it confirms it, and delivers it again if the receiver does not confirm. This leads directly to duplicates: the receiver has done the work and dies before the confirmation. So whoever wants reliable delivery has to live with receiving messages twice.',
          'The **idempotent receiver** remembers the ids it has seen. In the example the second “order A” is recognised as a `duplicate`. In reality the memory must be in a database, in the **same** transaction as the work: a table with a unique key on the message id. If the insert fails, it was a duplicate. Better still is an operation that is idempotent by nature, such as “set status to PAID” instead of “add 10”. The transactional outbox does the same on the sending side.'],
      c: ['warn', 'Reliable delivery means: at least once. Expect duplicates.'], on: ['in'], bad: ['dlq'], note: 'INSERT INTO processed_message(id) VALUES (?)   -- unique; fails → duplicate', m: ['twice?', 'id + unique key', 'memory in a HashSet'], hub: [['sys', 'delivery-semantics']] },
    { tag: 'CONCEPT', n: 'Observing', h: 'Wire tap, message history, dead letter channel',
      p: ['A flow over eight channels is hard to follow. The **wire tap** copies each message to a second channel, for logging, audit or test, without disturbing the flow. For it not to disturb, it must be asynchronous: if the audit database hangs, orders must go on. A **message history** or a trace id in the headers shows which way a message has taken.',
          'What cannot be processed after some attempts goes to the **dead letter channel**, with the original message, the reason and the station. This is no waste paper basket. Someone needs an alarm if it is not empty, and a tool to send messages back into the flow after the repair. The **invalid message channel** is different: it holds messages that are wrong in themselves, and repeating them is pointless.'],
      c: ['tip', 'Dead letter: original message + reason + station + alarm.'], on: ['dlq'], f: [['rou', 'dlq', 'bad', '3 attempts']], note: 'wireTap(audit::add, next)   ·   dead letter: x-original-queue, x-exception-message', m: ['where is it?', 'trace id, wire tap, DLQ', 'DLQ nobody reads'] },
    { tag: 'CASE', n: 'Case', h: 'Case: the order that waits for a deleted article',
      p: ['A company splits orders into lines, has them checked by three warehouses, and aggregates by order number. After some weeks customers complain: some orders never get a confirmation. In the aggregator there are 1,200 incomplete groups. The cause: a **filter** between splitter and aggregator discards lines with deleted articles. The header says `size = 3`, but only two ever arrive.',
          'So a filter inside a split-aggregate pair is always suspicious. The solution: the station does not drop the line but sends on a result, “not available”, so that the number is right. The same goes for errors: a line that ends in the dead letter channel is missing in the group as well. In addition, a time limit and a metric “age of the oldest group”. The metric alone would have shown the problem on the first day.'],
      c: ['key', 'Between splitter and aggregator nothing may disappear: send on a negative result.'], bad: ['fil', 'agg'], on: ['spl'], o: { mem: { l: 'SIZE = 3', c: ['lamp ✓', 'chair ✓', 'old sofa: filtered'], hl: [2] } }, note: 'new LineResult(sku, NOT_AVAILABLE) instead of discard', m: ['why never complete?', 'negative result', 'filter in between'] },
    { tag: 'TRADE-OFF', n: 'When?', h: 'Smart endpoints, dumb pipes',
      p: ['In the 2000s all of this was put into one central product, the **enterprise service bus**: routing, translation, rules, everything in the middle. The result was a system that belonged to nobody, that every team had to wait for, and in which half of the business logic was hidden. Microservices turned it round: the pipe is dumb (Kafka, RabbitMQ), the intelligence sits in the services.',
          'The patterns have remained; they simply live **inside** the services now. For one conversion and one HTTP call you need no framework: a `@KafkaListener`, a method and a `RestClient` are easier to read. A framework like Spring Integration or Camel pays off with many protocols (FTP, mail, files, SAP), with splitting and aggregating with state, and when a flow is changed often. The next lesson shows both.'],
      table: [['Situation', 'Means'], ['queue → method → database', '@RabbitListener / @KafkaListener'], ['FTP, mail, files, SAP', 'Camel or Spring Integration'], ['split and aggregate with time limits', 'framework with a store'], ['long process with undoing', 'saga, workflow engine'], ['windows and joins on streams', 'Kafka Streams']],
      c: ['tip', 'Use the names always, a framework only when it saves code.'], on: ['in', 'rou'], note: 'ESB: smart pipes → microservices: smart endpoints, dumb pipes', m: ['framework?', 'many protocols or state', 'ESB with business logic'], hub: [['sys', 'message-queues']] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Most integration problems can be drawn with ten symbols: channel, filter, router, translator, enricher, splitter, aggregator, request-reply, idempotent receiver, dead letter. When you draw such a picture, ask at each arrow: what if the message comes twice, never, or in the wrong order?',
          'In interviews the aggregator is the best place to show depth: correlation, completeness, time limit, late parts, and where the state lives. Next you will see the same patterns as finished parts in Spring Integration and Apache Camel.'],
      table: [['Pattern', 'Do not forget'], ['router', 'default route'], ['filter', 'discard channel'], ['splitter', 'key, number, size'], ['aggregator', 'time limit, store, late parts'], ['request-reply', 'correlation id, time limit'], ['receiver', 'idempotent, id in the same transaction'], ['big content', 'claim check'], ['errors', 'dead letter with alarm']],
      c: ['key', 'At each arrow: twice, never, wrong order?'], on: ['spl', 'rou', 'agg'], note: 'channel → filter → split → route → translate → aggregate', m: ['what remains?', '8 patterns', 'the missing part'] },
  ],
  code: { title: 'JAVA', name: 'Eip.java', noviz: true, src: `import java.util.*;
import java.util.function.*;

public class Eip {
    /** A message: headers for the infrastructure, payload for the business. It is never changed, only copied. */
    record Message(Map<String, Object> headers, Object payload) {
        Message with(String key, Object value) { var h = new TreeMap<>(headers); h.put(key, value); return new Message(h, payload); }
        Message payload(Object p) { return new Message(headers, p); }
    }
    record Line(String sku, int pieces) { }
    record Order(String id, String country, List<Line> lines) { }
    interface Channel { void send(Message m); }

    static Channel filter(Predicate<Message> keep, Channel out, Channel discard) { return m -> (keep.test(m) ? out : discard).send(m); }
    static Channel transform(UnaryOperator<Message> f, Channel out) { return m -> out.send(f.apply(m)); }
    static Channel wireTap(Channel tap, Channel out) { return m -> { tap.send(m); out.send(m); }; }
    static Channel router(Function<Message, String> key, Map<String, Channel> routes, Channel otherwise) { return m -> routes.getOrDefault(key.apply(m), otherwise).send(m); }
    static Channel splitter(Function<Message, List<?>> parts, Channel out) {
        return m -> {
            List<?> all = parts.apply(m);
            for (int i = 0; i < all.size(); i++) out.send(m.payload(all.get(i)).with("number", i + 1).with("size", all.size()));
        };
    }
    /** Collects by correlation key until the group is complete; the only part here with a memory. */
    static class Aggregator implements Channel {
        final Map<Object, SortedMap<Integer, Object>> groups = new TreeMap<>(); final Set<Object> done = new HashSet<>(); final String key; final Channel out;
        Aggregator(String key, Channel out) { this.key = key; this.out = out; }
        public void send(Message m) {
            Object k = m.headers().get(key);
            if (done.contains(k)) { System.out.println("  late for " + k + ": " + m.payload()); return; }
            var group = groups.computeIfAbsent(k, x -> new TreeMap<>());
            group.put((Integer) m.headers().get("number"), m.payload());         // the number sorts and removes duplicates
            if (group.size() == (Integer) m.headers().get("size")) release(m, "complete");
        }
        void release(Message m, String why) { Object k = m.headers().get(key); done.add(k); out.send(m.payload(why + " " + groups.remove(k).values())); }
        void timeout() { for (Object k : List.copyOf(groups.keySet())) release(new Message(Map.of(key, k), null), "timeout, partial"); }
    }
    static Channel idempotent(String key, Channel out) {
        Set<Object> seen = new HashSet<>();
        return m -> { if (seen.add(m.headers().get(key))) out.send(m); else System.out.println("  duplicate " + m.headers().get(key)); };
    }

    public static void main(String[] args) {
        List<String> audit = new ArrayList<>();
        var results = new Aggregator("order", m -> System.out.println("  => " + m.headers().get("order") + ": " + m.payload()));
        List<Message> slow = new ArrayList<>();                                  // answers of the warehouse in FR come later

        Channel de = transform(m -> m.payload(((Line) m.payload()).sku() + "@Berlin"), results);
        Channel fr = transform(m -> m.payload(((Line) m.payload()).sku() + "@Lyon"), slow::add);
        Channel lines = router(m -> (String) m.headers().get("country"), Map.of("DE", de, "FR", fr), m -> System.out.println("  no route: " + m.payload()));
        Channel split = splitter(m -> ((Order) m.payload()).lines(), lines);
        Channel valid = filter(m -> !((Order) m.payload()).lines().isEmpty(), split, m -> System.out.println("  discarded " + m.headers().get("order")));
        Channel enrich = transform(m -> m.with("order", ((Order) m.payload()).id()).with("country", ((Order) m.payload()).country()), wireTap(m -> audit.add((String) m.headers().get("order")), valid));
        Channel in = idempotent("id", enrich);

        var a = new Message(Map.of("id", 1), new Order("A", "DE", List.of(new Line("lamp", 2), new Line("chair", 4))));
        System.out.println("order A twice"); in.send(a); in.send(a);
        System.out.println("order B empty"); in.send(new Message(Map.of("id", 2), new Order("B", "DE", List.of())));
        System.out.println("order C, unknown country"); in.send(new Message(Map.of("id", 3), new Order("C", "XX", List.of(new Line("lamp", 1)))));
        System.out.println("order D, answers in the wrong order, one late");
        in.send(new Message(Map.of("id", 4), new Order("D", "FR", List.of(new Line("sofa", 1), new Line("rug", 1), new Line("bed", 1)))));
        results.send(slow.get(2)); results.send(slow.get(0));
        results.timeout();
        results.send(slow.get(1));
        System.out.println("audit " + audit);
    }
}`, out: `order A twice
  => A: complete [lamp@Berlin, chair@Berlin]
  duplicate 1
order B empty
  discarded B
order C, unknown country
  no route: Line[sku=lamp, pieces=1]
order D, answers in the wrong order, one late
  => D: timeout, partial [sofa@Lyon, bed@Lyon]
  late for D: rug@Lyon
audit [A, B, C, D]`, note: 'Ten patterns in plain Java, each a few lines: channel, filter, translator, enricher, wire tap, router with default, splitter, aggregator with time limit and late parts, idempotent receiver. Four orders go through, three of them with a problem.' },
  codes: [
    { title: 'JAVA', name: 'RequestReply.java', src: `import java.util.*;
import java.util.concurrent.*;

public class RequestReply {
    record Message(String correlationId, String replyTo, String payload) { }

    /** Queues with names; a stand-in for RabbitMQ or JMS. */
    static final Map<String, Queue<Message>> QUEUES = new TreeMap<>();
    static Queue<Message> queue(String name) { return QUEUES.computeIfAbsent(name, n -> new ArrayDeque<>()); }

    /** The side that asks: notes who is waiting under a correlation id. */
    static class Requestor {
        final Map<String, CompletableFuture<String>> waiting = new LinkedHashMap<>(); final String replyQueue; int next;
        Requestor(String replyQueue) { this.replyQueue = replyQueue; }
        CompletableFuture<String> ask(String text) {
            String id = replyQueue + "-" + ++next;
            var answer = new CompletableFuture<String>();
            waiting.put(id, answer);                                             // first remember, then send
            queue("prices").add(new Message(id, replyQueue, text));
            return answer;
        }
        void giveUp(int number) { waiting.remove(replyQueue + "-" + number).completeExceptionally(new TimeoutException("no answer")); }
        void receive() {
            for (Message m; (m = queue(replyQueue).poll()) != null; ) {
                var answer = waiting.remove(m.correlationId());
                if (answer == null) System.out.println("  " + replyQueue + ": late answer thrown away: " + m.payload());
                else answer.complete(m.payload());
            }
        }
    }
    /** The side that answers: knows no caller, only the return address in the message. */
    static void replier(boolean reversed) {
        List<Message> work = new ArrayList<>(queue("prices")); queue("prices").clear();
        if (reversed) Collections.reverse(work);
        for (Message m : work) queue(m.replyTo()).add(new Message(m.correlationId(), null, m.payload() + "=" + m.payload().length() * 10));
    }

    public static void main(String[] args) {
        var shop = new Requestor("reply.shop"); var app = new Requestor("reply.app");
        var lamp = shop.ask("lamp"); var chair = shop.ask("chair"); var sofa = app.ask("sofa");
        replier(true);                                                           // answers in another order
        System.out.println("queues: " + queue("reply.shop").size() + " for shop, " + queue("reply.app").size() + " for app");
        shop.receive(); app.receive();
        System.out.println(lamp.join() + " " + chair.join() + " " + sofa.join());

        var slow = shop.ask("table");
        shop.giveUp(3);
        System.out.println("failed: " + slow.isCompletedExceptionally() + ", waiting: " + shop.waiting.size());
        replier(false);                                                          // the work is done nevertheless
        shop.receive();
    }
}`, out: `queues: 2 for shop, 1 for app
lamp=40 chair=50 sofa=40
failed: true, waiting: 0
  reply.shop: late answer thrown away: table=50`, note: 'Request-reply over named queues: return address, correlation id, answers in a different order, a time limit and the late answer.' },
  ],
  quiz: [
    ['A splitter makes three messages, and a filter behind it drops one. What happens in the aggregator?', ['It sends two parts', 'The group never becomes complete', 'It repeats the third', 'An exception'], 1, 'size says 3, so it waits, until a time limit ends it.'],
    ['Why must an aggregator remember finished groups?', ['For statistics', 'So that a late part does not open a new group', 'Because of the order', 'To save memory'], 1, 'Otherwise a group with one part arises that never ends.'],
    ['What is a claim check?', ['A test of the signature', 'Big content in a store, only the key in the message', 'A confirmation to the sender', 'A counter for messages'], 1, 'Like a cloakroom ticket; brokers are made for small messages.'],
  ],
  cheat: ['Message = headers + payload; never change it, copy it.', 'Point-to-point for commands, publish-subscribe for events.', 'Router with default, filter with discard channel.', 'Splitter: correlation, number, size as headers.', 'Aggregator: key, completeness, function, **time limit**, store.', 'Request-reply: `replyTo` + `correlationId`.', 'At least once → idempotent receiver (id in the same transaction).', 'Claim check for big data; dead letter with reason and alarm.'],
}),

'spring-integration-camel': lesson({
  min: 25,
  learn: ['Read and write an `IntegrationFlow` in Spring Integration', 'Choose channels and know in which thread a step runs', 'Hide messaging behind a gateway interface', 'Read and write a Camel route', 'Configure errors: error channel, dead letter, redelivery', 'Decide between Spring Integration, Camel and plain code'],
  met: ['Question', 'Part', 'Trap'],
  boxes: [['src', 'Source', 'folder', 'file, FTP, mail, queue'], ['ch', 'Channel', 'route', 'direct, queue, executor'], ['si', 'IntegrationFlow', 'layers', 'Spring Integration'], ['ca', 'Route', 'graph', 'Apache Camel'], ['gw', 'Gateway', 'user', 'a normal interface'], ['err', 'Error channel', 'flag', 'retry, dead letter']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'FLOW', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A partner puts files on an FTP server at any time',
      p: ['Every few minutes a new file appears on the partner’s server. You have to notice it, wait until it has been written completely, fetch it, not take it twice, split it into orders, call a service for each one, repeat on failure, move the file away and report errors. You can write this yourself. It is about 400 lines, and the first version loses a file when the network breaks down.',
          'Two libraries have ready-made parts for this, and both follow the patterns from the last lesson. **Spring Integration** is part of the Spring family and builds flows of beans. **Apache Camel** is an independent project with over 300 connectors, from FTP to SAP and Salesforce, and a language of its own for routes. You will meet both in companies, so it is worth being able to read both.'],
      c: ['key', 'Both are the Enterprise Integration Patterns as a library, with connectors.'], on: ['src', 'si', 'ca'], note: 'from("sftp://partner/out?delete=true").split(…).to("direct:orders")', m: ['write it yourself?', 'SI | Camel', '400 lines of FTP'] },
    { tag: 'CONCEPT', n: 'IntegrationFlow', h: 'Spring Integration: a flow is a bean',
      p: ['A flow is a `@Bean` of type `IntegrationFlow`, written as a chain: `.filter(…)`, `.split(…)`, `.route(…)`, `.transform(…)`, `.handle(…)`, `.aggregate()`. Each call creates an endpoint, and between two of them there is a channel. In the first code tab the order is checked, split into lines, routed by quantity and joined again. `aggregate()` needs no argument, since the splitter has set the headers for correlation, number and size.',
          'A flow begins either with a source, `IntegrationFlow.from(Files.inboundAdapter(dir), …)`, or as a lambda `f -> f…` with an input channel of its own. The name of that channel is **bean name plus `.input`**, so `orders.input`. If you write `orders` instead, a new, empty channel can be created, the messages vanish or an exception says that there are no subscribers. Remember this; it costs everyone an hour once.'],
      c: ['warn', 'A lambda flow named orders listens to the channel orders.input.'], on: ['si', 'ch'], f: [['ch', 'si', 'good', 'orders.input']], o: { mem: { l: 'FLOW orders', c: ['filter', 'split', 'route', 'aggregate', 'transform'], hl: [1, 3] } }, note: '@Bean IntegrationFlow orders() { return f -> f.filter(…).split(…).route(…).aggregate(); }', m: ['how does it look?', 'chain of steps', 'orders ≠ orders.input'] },
    { tag: 'THEORY', n: 'Channels, threads', h: 'The channel decides about thread and transaction',
      p: ['The default is a `DirectChannel`: sending is a method call, and the next step runs in the **same thread**. Therefore the exception comes back to the sender, and one transaction covers the whole flow. It sounds unspectacular but is the reason why simple flows behave like simple code.',
          'With a `QueueChannel` the message lies in memory until a poller fetches it; with an `ExecutorChannel` another thread takes over at once. In both cases the transaction ends at the channel, and an exception no longer reaches the sender. If the process dies, the messages in the queue are gone, unless it has a persistent store. The first code tab shows a queue with two places: `true true false`, the third does not fit. So before you add a queue “for speed”, consider what gets lost with it.'],
      table: [['Channel', 'Thread', 'Exception goes to'], ['DirectChannel', 'the same', 'sender'], ['PublishSubscribeChannel', 'the same, one after another', 'sender'], ['ExecutorChannel', 'another', 'error channel'], ['QueueChannel', 'the poller’s', 'error channel']],
      c: ['key', 'Direct: same thread, same transaction. Queue or executor: neither.'], on: ['ch'], o: { mem: { l: 'QUEUE (2)', c: ['x', 'x', 'third: false'], hl: [2] } }, note: 'new DirectChannel()  |  new QueueChannel(100)  |  MessageChannels.executor(pool)', m: ['which thread?', 'the channel says', 'queue in memory'] },
    { tag: 'SOLUTION', n: 'Gateway', h: 'Gateway: your code never sees a message',
      p: ['`@MessagingGateway` on an interface, and Spring creates the implementation: `String place(Order order)` puts the order into a message, sends it to `orders.input`, waits for the answer and unpacks it. Your service gets the interface injected and knows nothing of messaging; in tests you replace it with a mock. Together with a direct channel this is an ordinary call.',
          'Set `replyTimeout`. If a filter in the flow drops the message, no answer will ever come; the caller then waits until the limit and gets `null`. In the first code tab the filter therefore throws an exception (`throwExceptionOnRejection(true)`), and the caller immediately sees which order was refused. A method with return type `void` does not wait, `CompletableFuture<String>` allows waiting later.'],
      c: ['warn', 'A dropped message + gateway = waiting until the timeout, then null.'], on: ['gw', 'si'], f: [['gw', 'si', 'good', 'Order'], ['si', 'gw', 'good', 'String']], note: '@Gateway(requestChannel = "orders.input", replyTimeout = 5000) String place(Order order);', m: ['how do I call it?', 'an interface', 'null after 30 s'] },
    { tag: 'SOLUTION', n: 'Files, polling', h: 'Reading files: pattern, once only, complete',
      p: ['`Files.inboundAdapter(inbox).patternFilter("*.csv")` looks into the directory at the rate of the **poller** and creates a message for each new file. It remembers names it has already seen, in memory; for restarts or several instances you need a `FileSystemPersistentAcceptOnceFileListFilter` with a store in JDBC or Redis. There is also `autoCreateDirectory` and a limit `maxMessagesPerPoll`.',
          'Two classics. **Half files**: the partner is still writing while you read. The best remedy is an agreement: write as `a.csv.tmp`, rename when finished; renaming is atomic. Otherwise use a `LastModifiedFileListFilter`, which only takes files unchanged for some time. And **deleting too early**: in the example the file is deleted after reading, even if the processing then fails, as with `b.csv`. In a real system move it to `done` or `failed` at the end.'],
      c: ['tip', 'The partner writes a.csv.tmp and renames it: then there are no half files.'], on: ['src', 'si'], o: { mem: { l: 'INBOX', c: ['a.csv ✓', 'b.csv ✗ bad number', 'c.csv ✓', 'notes.txt –'], hl: [1] } }, note: 'IntegrationFlow.from(Files.inboundAdapter(inbox).patternFilter("*.csv"), e -> e.poller(Pollers.fixedDelay(1000)))', m: ['new file?', 'pattern + memory', 'half written file'] },
    { tag: 'PROBLEM', n: 'Errors in SI', h: 'Errors: to the sender, or to the error channel',
      p: ['In the same thread the exception goes to the caller. In asynchronous flows there is nobody to catch it, so Spring Integration sends an `ErrorMessage` to the **errorChannel**; by default it is only logged there. The payload is a `MessagingException` with the failed message, so you can see file name and original content. In the example the flow `problems` prints `b.csv failed: bad number`.',
          'Retries belong to the individual endpoint, not to the flow: `.handle(service, e -> e.advice(retryAdvice))` with a `RequestHandlerRetryAdvice` repeats only this call. There is also a `RequestHandlerCircuitBreakerAdvice` and one for idempotency. With messages from JMS or RabbitMQ, let the exception through to the container if all attempts fail: then the broker delivers again and in the end moves the message to its dead letter queue.'],
      c: ['key', 'Asynchronous flows need an error channel that somebody reads.'], on: ['err'], bad: ['si'], f: [['si', 'err', 'bad', 'MessagingException']], note: 'e -> e.poller(Pollers.fixedDelay(50).errorChannel("problems.input"))', m: ['who learns of it?', 'errorChannel', 'only logged'] },
    { tag: 'CONCEPT', n: 'Camel', h: 'Apache Camel: from, steps, to',
      p: ['A Camel route begins with `from(uri)` and leads through steps to `to(uri)`. The **URI** says it all: `file:inbox?move=done`, `kafka:orders?groupId=shop`, `direct:berlin`, `timer:tick?period=1000`. Behind the scheme is a **component**, behind the parameters its options. The same notation for 300 systems is Camel’s great strength, and a typing error in the parameters is only reported at start-up.',
          'What flows is an **Exchange**: with a message (`getIn()` or `getMessage()`), headers, properties and possibly an exception. Steps have the names of the patterns: `choice().when(…).otherwise()`, `split()`, `aggregate()`, `filter()`, `idempotentConsumer()`, `wireTap()`. In the second code tab, `split` joins the parts directly with an aggregation strategy. Do not forget `.end()` after `choice` and `split`, otherwise the following steps still belong to the last branch.'],
      c: ['warn', 'Without .end() the next step belongs to the last branch.'], on: ['ca'], f: [['src', 'ca', 'good', 'from(uri)']], o: { mem: { l: 'ROUTE orders', c: ['direct:orders', 'idempotent', 'choice DE | else', 'direct:berlin'], hl: [2] } }, note: 'from("file:inbox?move=done").choice().when(header("country").isEqualTo("DE")).to("direct:berlin").otherwise().to("direct:abroad").end()', m: ['how does it look?', 'from … to', '.end() missing'] },
    { tag: 'CONCEPT', n: 'Camel expressions', h: 'Beans, processors and the simple language',
      p: ['Logic does not belong in the route. Three ways lead out: `.bean(PriceService.class, "calculate")` calls a method and maps body and headers to its parameters; `.process(exchange -> …)` gives full access; and `simple("${header.country} == \'DE\'")` is a small language for conditions and texts. Data formats are converted by `.unmarshal().json(Order.class)` and `.marshal().csv()`.',
          'Camel converts types by itself: `getBody(String.class)` turns a file, a stream or bytes into text. That is convenient and has a trap: a **stream** can only be read once. If a log step reads the body, the next one gets an empty one. *Stream caching* solves this and is on by default in Camel 4. In Spring Boot, `camel-spring-boot-starter` finds all `RouteBuilder` beans, starts them, and reads options from `application.properties` with `{{shop.inbox}}`.'],
      c: ['tip', 'Route = way, bean = logic. Then the logic can be tested without Camel.'], on: ['ca'], note: '.unmarshal().json(Order.class).bean(OrderService.class, "accept").marshal().json()', m: ['where is the logic?', 'in beans', '80 lines in process()'] },
    { tag: 'SOLUTION', n: 'Errors in Camel', h: 'Errors in Camel: redelivery and dead letter channel',
      p: ['`errorHandler(deadLetterChannel("jms:dead").maximumRedeliveries(3).redeliveryDelay(1000).backOffMultiplier(2))` repeats **the failed step**, not the whole route. In the example the step in `flaky` fails twice and succeeds the third time. `useOriginalMessage()` puts the message as it came in into the dead letter channel, not the half-converted one; `broken` shows this: `[original]`, although the body had already been changed.',
          '`onException(IllegalArgumentException.class).handled(true)` treats certain exceptions differently: no repetition, an answer of its own. `handled(true)` means that the caller sees no error, `continued(true)` that the route goes on. The default without any configuration is no repetition, and the exception goes back to the caller. For connections over JMS prefer `transacted()` so that the broker decides about redelivery.'],
      c: ['key', 'Camel repeats the failed step; useOriginalMessage keeps what came in.'], on: ['err'], bad: ['ca'], o: { mem: { l: 'broken', c: ['body: original', 'step 1: changed', '3 × IOException', 'dead: original'], hl: [3] } }, note: 'onException(ValidationException.class).handled(true).to("direct:invalid")', m: ['repeat what?', 'the step', 'half converted message in DLQ'] },
    { tag: 'THEORY', n: 'State', h: 'State needs a store: aggregator and idempotence',
      p: ['Both libraries keep the state of aggregators, idempotent receivers and file filters in **memory** by default. In the test all is well. After a deployment the half-finished groups are missing and files are read again. With two instances each has its own truth.',
          'So for production always look for the store: Spring Integration has a `JdbcMessageStore`, a `JdbcMetadataStore` and the Redis variants, together with a `LockRegistry` so that only one instance works on a group. Camel has the `JdbcAggregationRepository` and the `JdbcMessageIdRepository`. In addition both can make sure that only **one** instance polls a directory: with Spring Integration by a `LeaderInitiator`, in Camel by a route policy or the master component. And time limits for groups: `groupTimeout(30_000)` or `completionTimeout(30000)`.'],
      c: ['warn', 'Default = memory. Two instances or a restart, and groups and “already seen” are gone.'], bad: ['si', 'ca'], on: ['ch'], note: '.aggregate(a -> a.messageStore(jdbcStore).lockRegistry(locks).groupTimeout(30_000).sendPartialResultOnExpiry(true))', m: ['and after a restart?', 'JDBC, Redis', 'works in the test'] },
    { tag: 'SOLUTION', n: 'Tests', h: 'Testing without FTP and SAP',
      p: ['In Camel a test replaces the ends: `mock:stock` records what arrives, and you state expectations: `mock.expectedBodiesReceived("lamp@Berlin")`, then `assertIsSatisfied()`. With `AdviceWith` you change a route for the test: replace `from("sftp:…")` by `direct:start` and intercept calls to `http:*`. `@CamelSpringBootTest` starts the context.',
          'In Spring Integration, `@SpringIntegrationTest(noAutoStartup = "*")` prevents adapters from starting, and `MockIntegration` replaces message handlers. Very often it is easier to send into the input channel and read a `QueueChannel` with a time limit at the end. For real FTP and mail servers there are test containers. Always test the bad ways as well: half file, duplicate, service down. There lies the value of these libraries, and most errors, too.'],
      c: ['tip', 'Replace the ends, test the middle; then one test with a real server.'], on: ['src', 'ca', 'si'], note: 'MockEndpoint stock = context.getEndpoint("mock:stock", MockEndpoint.class); stock.expectedMessageCount(1);', m: ['without a server?', 'mock:, QueueChannel', 'only the good way'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a flow that nobody understands any more',
      p: ['An application has 40 flows with 300 steps. Messages pass over channels with names such as `out2`, headers are set in one place and read in another, 20 classes further on. Nobody dares to change anything. When somebody asks “what happens with an order?”, the answer takes two days. The debugger shows 80 frames of the framework and three of your own.',
          'The rules that would have prevented this: one flow per task, with a name that says what it does; at most ten steps; logic in ordinary classes with ordinary parameters instead of headers; a header only if a pattern needs it. Draw the flow; both can export a diagram, Spring Integration by the `integrationgraph` endpoint. Pass on a trace id. And where a flow consists of “read message, call service”, replace it with a listener with five lines.'],
      c: ['warn', 'Business data in headers = global variables between flows.'], bad: ['ch', 'si'], on: ['gw'], note: 'listener → service.accept(order)   // 5 lines instead of a flow', m: ['who understands it?', 'short flows, logic in beans', 'headers as variables'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Spring Integration, Camel, or neither',
      p: ['**Neither**, if there is one queue and one HTTP call: listener plus `RestClient`. **Spring Integration**, if the application is a Spring application anyway and needs files, FTP, mail or splitting and aggregating with few connectors: same configuration, same transactions, same tests. Spring Cloud Stream and Spring Batch are built on parts of it.',
          '**Camel**, if there are many different systems, above all SAP, Salesforce, AS/400, EDI, or if people who are not Java developers should read the routes: they can also be written in YAML, with a graphical editor. It runs without Spring too, for example with Quarkus as a small native program. In an interview it is good to say that both implement the same patterns, that the choice depends on connectors and team, and that you begin without a framework.'],
      table: [['', 'Spring Integration', 'Camel'], ['notation', 'flow of beans, channels', 'route with URIs'], ['connectors', 'about 30', 'over 300'], ['fits', 'existing Spring application', 'many foreign systems'], ['other notations', 'XML', 'XML, YAML, editor'], ['without Spring', 'no', 'yes']],
      c: ['tip', 'First plain code; then SI in a Spring application; Camel for many connectors.'], on: ['si', 'ca'], note: '@RabbitListener(queues = "orders") void on(Order o) { service.accept(o); }', m: ['which one?', 'connectors + team', 'framework for one queue'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Both libraries take the tedious parts from you: polling, remembering, splitting, joining, repeating. What they do not decide is what happens when something is missing, late or double. That remains your job, and it is now a matter of one line each, if you know the pattern.',
          'With this, the part on integration is complete: you know synchronous styles, messaging, batch and flows. From the next module on it is about running all of this: how do you see what is happening inside?'],
      table: [['Topic', 'Spring Integration', 'Camel'], ['start', '`from(adapter)` / gateway', '`from(uri)`'], ['choose', '`.route`', '`.choice().when()`'], ['split / join', '`.split` / `.aggregate`', '`.split` / `.aggregate`'], ['errors', 'error channel, advice', 'onException, dead letter channel'], ['once only', 'metadata store', 'idempotentConsumer'], ['test', 'QueueChannel', '`mock:`']],
      c: ['key', 'Same patterns, two notations; state always in a store.'], on: ['si', 'ca', 'err'], note: 'source → channel → steps → target, and an error channel for the rest', m: ['what remains?', 'one table', 'state in memory'] },
  ],
  code: { title: 'JAVA', name: 'IntegrationShop.java', lib: 'Spring Integration 7.2', src: `import java.io.File;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.context.annotation.*;
import org.springframework.integration.MessageRejectedException;
import org.springframework.integration.annotation.*;
import org.springframework.integration.channel.*;
import org.springframework.integration.config.EnableIntegration;
import org.springframework.integration.dsl.*;
import org.springframework.integration.file.dsl.Files;
import org.springframework.integration.file.filters.*;
import org.springframework.integration.handler.advice.RequestHandlerRetryAdvice;
import org.springframework.integration.support.MessageBuilder;
import org.springframework.messaging.*;
import org.springframework.messaging.support.*;

public class IntegrationShop {
    public record Line(String sku, int pieces) { }
    public record Order(String id, List<Line> lines) { }

    /** Your code only sees this interface; Spring Integration puts the messages behind it. */
    @MessagingGateway(errorChannel = "")
    interface Shop {
        @Gateway(requestChannel = "orders.input", replyTimeout = 5000) String place(Order order);
    }
    static final CountDownLatch FILES = new CountDownLatch(3);
    static final Queue<String> SEEN = new ConcurrentLinkedQueue<>();

    @Configuration @EnableIntegration @IntegrationComponentScan(basePackageClasses = IntegrationShop.class)
    static class Config {
        @Bean IntegrationFlow orders() {
            return f -> f
                    .<Order>filter(o -> !o.lines().isEmpty(), e -> e.throwExceptionOnRejection(true))
                    .split(Order.class, Order::lines)
                    .<Line, Boolean>route(l -> l.pieces() >= 10, r -> r
                            .subFlowMapping(true, s -> s.<Line>handle((l, h) -> l.sku() + ":wholesale"))
                            .subFlowMapping(false, s -> s.<Line>handle((l, h) -> l.sku() + ":shelf")))
                    .aggregate()                                                 // correlation and size come from the splitter
                    .<List<String>, String>transform(l -> String.join(", ", l));
        }
        @Bean IntegrationFlow files(File inbox) {
            return IntegrationFlow.from(Files.inboundAdapter(inbox).patternFilter("*.csv"), e -> e.poller(Pollers.fixedDelay(50).errorChannel("problems.input")))
                    .transform(Files.toStringTransformer(true))                  // true: delete the file after reading
                    .<String>handle((text, h) -> {
                        if (text.contains("x")) throw new IllegalArgumentException("bad number");
                        SEEN.add(h.get("file_name") + " sum " + Arrays.stream(text.split(";")).mapToInt(Integer::parseInt).sum());
                        FILES.countDown();
                        return null;
                    }).get();
        }
        @Bean IntegrationFlow problems() {
            return f -> f.handle(m -> {
                var e = (MessagingException) m.getPayload();
                SEEN.add(e.getFailedMessage().getHeaders().get("file_name") + " failed: " + e.getMostSpecificCause().getMessage());
                FILES.countDown();
            });
        }
        @Bean File inbox() throws Exception { return java.nio.file.Files.createTempDirectory("inbox").toFile(); }
    }

    public static void main(String[] args) throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            Shop shop = ctx.getBean(Shop.class);
            System.out.println("gateway: " + shop.place(new Order("A", List.of(new Line("lamp", 2), new Line("chair", 40), new Line("rug", 1)))));
            try { shop.place(new Order("B", List.of())); } catch (MessageRejectedException e) { System.out.println("rejected: " + ((Order) e.getFailedMessage().getPayload()).id()); }

            File inbox = ctx.getBean(File.class);
            for (var f : Map.of("a.csv", "1;2;3", "b.csv", "4;x", "c.csv", "10", "notes.txt", "7").entrySet()) java.nio.file.Files.writeString(inbox.toPath().resolve(f.getKey()), f.getValue());
            FILES.await(10, TimeUnit.SECONDS);
            new TreeSet<>(SEEN).forEach(s -> System.out.println("file: " + s));

            var direct = new DirectChannel(); var queue = new QueueChannel(2);
            direct.subscribe(m -> System.out.println("direct: same thread " + Thread.currentThread().getName().equals("main") + ", " + m.getPayload()));
            direct.send(new GenericMessage<>("hello"));
            Message<String> m = MessageBuilder.withPayload("x").setHeader("tenant", "t1").build();
            System.out.println("queue: " + queue.send(m, 0) + " " + queue.send(m, 0) + " " + queue.send(m, 0) + ", header " + queue.receive(0).getHeaders().get("tenant"));
            System.out.println("left in the inbox: " + List.of(inbox.list()));
            for (File f : inbox.listFiles()) f.delete();
            inbox.delete();
        }
    }
}`, out: `gateway: lamp:shelf, chair:wholesale, rug:shelf
rejected: B
file: a.csv sum 6
file: b.csv failed: bad number
file: c.csv sum 10
direct: same thread true, hello
queue: true true false, header t1
left in the inbox: [notes.txt]`, note: 'Spring Integration: a gateway in front of a flow with filter, splitter, router and aggregator; a file inbox with pattern and error channel; a direct and a queue channel compared.' },
  codes: [
    { title: 'JAVA', name: 'CamelShop.java', lib: 'Apache Camel 4.24', src: `import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import org.apache.camel.*;
import org.apache.camel.builder.*;
import org.apache.camel.component.mock.MockEndpoint;
import org.apache.camel.impl.DefaultCamelContext;
import org.apache.camel.support.processor.idempotent.MemoryIdempotentRepository;

public class CamelShop {
    static final AtomicInteger CALLS = new AtomicInteger();

    static class Routes extends RouteBuilder {
        @Override public void configure() {
            onException(IllegalArgumentException.class).handled(true)                    // our mistake or theirs: no repetition
                    .setBody(simple("invalid: \${exception.message}")).to("mock:invalid");
            errorHandler(deadLetterChannel("mock:dead").maximumRedeliveries(2).redeliveryDelay(10).useOriginalMessage());

            from("direct:orders").routeId("orders")
                    .idempotentConsumer(header("orderId"), MemoryIdempotentRepository.memoryIdempotentRepository(100))
                    .choice()
                        .when(body().isEqualTo("")).throwException(new IllegalArgumentException("empty order"))
                        .when(header("country").isEqualTo("DE")).to("direct:berlin")
                        .otherwise().to("mock:abroad")
                    .end();

            from("direct:berlin").routeId("berlin")
                    .split(body().tokenize(","), (old, now) -> {                          // splitter with aggregation in one
                        if (old == null) return now;
                        old.getIn().setBody(old.getIn().getBody(String.class) + "+" + now.getIn().getBody(String.class));
                        return old;
                    }).transform(body().append("@Berlin")).end()
                    .to("mock:stock");

            from("direct:flaky").routeId("flaky")
                    .process(e -> { if (CALLS.incrementAndGet() < 3) throw new java.io.IOException("connection lost"); })
                    .to("mock:done");
            from("direct:broken").routeId("broken")
                    .setBody(constant("changed")).process(e -> { throw new java.io.IOException("still down"); });
            from("direct:price").transform(body().append("=19.99"));                      // InOut: the body is the answer
        }
    }

    static List<Object> bodies(CamelContext ctx, String name) { return ctx.getEndpoint("mock:" + name, MockEndpoint.class).getReceivedExchanges().stream().map(e -> e.getIn().getBody()).toList(); }

    public static void main(String[] args) throws Exception {
        try (CamelContext ctx = new DefaultCamelContext()) {
            ctx.addRoutes(new Routes());
            ctx.start();
            try (ProducerTemplate send = ctx.createProducerTemplate()) {
                send.sendBodyAndHeaders("direct:orders", "lamp,chair", Map.of("orderId", "A", "country", "DE"));
                send.sendBodyAndHeaders("direct:orders", "lamp,chair", Map.of("orderId", "A", "country", "DE"));   // duplicate
                send.sendBodyAndHeaders("direct:orders", "sofa", Map.of("orderId", "B", "country", "FR"));
                send.sendBodyAndHeaders("direct:orders", "", Map.of("orderId", "C", "country", "DE"));
                System.out.println("stock:   " + bodies(ctx, "stock"));
                System.out.println("abroad:  " + bodies(ctx, "abroad"));
                System.out.println("invalid: " + bodies(ctx, "invalid"));

                send.sendBody("direct:flaky", "x");
                System.out.println("flaky:   " + bodies(ctx, "done") + " after " + CALLS + " calls");
                send.sendBody("direct:broken", "original");
                System.out.println("dead:    " + bodies(ctx, "dead"));
                System.out.println("reply:   " + send.requestBody("direct:price", "lamp", String.class));
            }
        }
    }
}`, out: `stock:   [lamp@Berlin+chair@Berlin]
abroad:  [sofa]
invalid: [invalid: empty order]
flaky:   [x] after 3 calls
dead:    [original]
reply:   lamp=19.99`, note: 'Apache Camel without Spring: duplicate check, content-based router, split with aggregation, redelivery of a failing step, dead letter channel with the original message, and request-reply. The ends are mock endpoints, as in a test.' },
    { title: 'YAML', name: 'orders.camel.yaml', note: 'The same kind of route in Camel’s YAML notation, as the graphical editors save it. Compare it with the Java route.', src: `- onException:
    exception: [java.lang.IllegalArgumentException]
    handled: { constant: { expression: "true" } }
    steps:
      - to: file:failed
- route:
    id: orders
    from:
      uri: file:inbox
      parameters:
        include: ".*\\\\.csv"
        readLock: changed            # wait until the file no longer grows
        move: done                   # only after success
        moveFailed: failed
      steps:
        - split:
            tokenize: { token: "\\n" }
            streaming: true          # line by line, not the whole file in memory
            steps:
              - choice:
                  when:
                    - simple: "\${body} contains ';DE;'"
                      steps:
                        - to: direct:berlin
                  otherwise:
                    steps:
                      - to: direct:abroad` },
  ],
  quiz: [
    ['A flow bean is called `orders` and is written as a lambda. To which channel do you send?', ['orders', 'orders.input', 'ordersChannel', 'input'], 1, 'The input channel of a lambda flow is called bean name + .input.'],
    ['After a `QueueChannel`, a step fails. Who gets the exception?', ['The original sender', 'The error channel', 'The database', 'Nobody, the JVM stops'], 1, 'Another thread is working; the sender is long gone.'],
    ['What does Camel repeat with `maximumRedeliveries(3)`?', ['The whole route', 'The step that failed', 'The last file', 'The sender'], 1, 'With the message as it was before this step.'],
  ],
  cheat: ['SI: `@Bean IntegrationFlow x() { return f -> f…; }` listens on `x.input`.', 'DirectChannel = same thread and transaction; Queue/Executor = neither.', '`@MessagingGateway` hides messages; set `replyTimeout`.', 'Files: pattern, persistent accept-once filter, rename when finished.', 'Camel: `from(uri)….to(uri)`; `.end()` after choice and split.', 'Errors: SI error channel + advice; Camel `onException`, `deadLetterChannel`.', 'State (aggregator, seen ids) in JDBC or Redis, not in memory.', 'One queue + one call: a listener is enough.'],
}),
};
