// Guided project P1: employee management in core Java, from a spreadsheet to a tested program with a database.
const J = String.raw;      // Java sources keep their backslashes; no backticks or ${ inside

/* ---------- the finished project files (all compiled together by tools/verify-projects.mjs) ---------- */
const files = {
  'Department.java': J`enum Department {
  ENGINEERING, SALES, HR, FINANCE;

  static Department parse(String text) {
    for (Department d : values()) if (d.name().equalsIgnoreCase(text.strip())) return d;
    throw new IllegalArgumentException("unknown department: " + text);
  }
}`,
  'Status.java': J`enum Status {
  ACTIVE, ON_LEAVE, LEFT;

  boolean canBecome(Status next) {
    return switch (this) {
      case ACTIVE -> next == ON_LEAVE || next == LEFT;
      case ON_LEAVE -> next == ACTIVE || next == LEFT;
      case LEFT -> false;
    };
  }
}`,
  'Employee.java': J`import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Objects;

/** One employee. Immutable; an instance that exists is valid. id 0 means “not saved yet”. */
record Employee(long id, String name, String email, Department department, BigDecimal salary,
                LocalDate hiredOn, Long managerId, Status status) {

  Employee {
    if (name == null || name.isBlank()) throw new IllegalArgumentException("name is required");
    if (email == null || !email.strip().matches("[^@\\s]+@[^@\\s]+\\.[^@\\s]+"))
      throw new IllegalArgumentException("not an email address: " + email);
    if (salary == null || salary.signum() <= 0) throw new IllegalArgumentException("salary must be positive");
    Objects.requireNonNull(department, "department");
    Objects.requireNonNull(hiredOn, "hiredOn");
    Objects.requireNonNull(status, "status");
    name = name.strip();
    email = email.strip().toLowerCase(Locale.ROOT);
    salary = salary.setScale(2, RoundingMode.HALF_UP);
  }

  Employee withId(long newId) { return new Employee(newId, name, email, department, salary, hiredOn, managerId, status); }
  Employee withSalary(BigDecimal s) { return new Employee(id, name, email, department, s, hiredOn, managerId, status); }
  Employee withDepartment(Department d) { return new Employee(id, name, email, d, salary, hiredOn, managerId, status); }
  Employee withManager(Long m) { return new Employee(id, name, email, department, salary, hiredOn, m, status); }
  Employee withStatus(Status s) { return new Employee(id, name, email, department, salary, hiredOn, managerId, s); }
}`,
  'HrException.java': J`/** Something the user asked for is not possible. The message is meant to be shown to them. */
class HrException extends RuntimeException {
  HrException(String message) { super(message); }
}

class DuplicateEmailException extends HrException {
  DuplicateEmailException(String email) { super("email already in use: " + email); }
}

class EmployeeNotFoundException extends HrException {
  EmployeeNotFoundException(long id) { super("no employee with id " + id); }
}`,
  'EmployeeRepository.java': J`import java.util.List;
import java.util.Optional;

/** Where employees are kept. Says what the program needs, not how it is stored. */
interface EmployeeRepository {
  /** Inserts when id is 0 and returns the employee with its new id; otherwise replaces the stored one. */
  Employee save(Employee e);
  /** Saves all of them or, if one fails, none. */
  List<Employee> saveAll(List<Employee> batch);
  Optional<Employee> findById(long id);
  Optional<Employee> findByEmail(String email);
  /** Everyone, ordered by id. The list is a copy. */
  List<Employee> findAll();
}`,
  'InMemoryEmployeeRepository.java': J`import java.util.*;

class InMemoryEmployeeRepository implements EmployeeRepository {
  private Map<Long, Employee> byId = new TreeMap<>();
  private Map<String, Long> idByEmail = new HashMap<>();
  private long nextId = 1;

  @Override public Employee save(Employee e) {
    Employee old = byId.get(e.id());
    if (e.id() != 0 && old == null) throw new EmployeeNotFoundException(e.id());
    Long owner = idByEmail.get(e.email());
    if (owner != null && owner != e.id()) throw new DuplicateEmailException(e.email());

    Employee saved = e.id() == 0 ? e.withId(nextId++) : e;
    if (old != null) idByEmail.remove(old.email());
    byId.put(saved.id(), saved);
    idByEmail.put(saved.email(), saved.id());
    return saved;
  }

  @Override public List<Employee> saveAll(List<Employee> batch) {
    var idsBefore = new TreeMap<>(byId);
    var emailsBefore = new HashMap<>(idByEmail);
    long nextBefore = nextId;
    try {
      return batch.stream().map(this::save).toList();
    } catch (RuntimeException ex) {
      byId = idsBefore; idByEmail = emailsBefore; nextId = nextBefore;     // all or nothing
      throw ex;
    }
  }

  @Override public Optional<Employee> findById(long id) { return Optional.ofNullable(byId.get(id)); }

  @Override public Optional<Employee> findByEmail(String email) {
    return Optional.ofNullable(idByEmail.get(email.strip().toLowerCase(Locale.ROOT))).map(byId::get);
  }

  @Override public List<Employee> findAll() { return List.copyOf(byId.values()); }
}`,
  'SalaryRules.java': J`import java.math.BigDecimal;
import java.math.RoundingMode;

final class SalaryRules {
  static final BigDecimal MAX_PERCENT = new BigDecimal("30");
  private static final BigDecimal HUNDRED = new BigDecimal("100");
  private SalaryRules() { }

  static BigDecimal raise(BigDecimal salary, BigDecimal percent) {
    if (percent.signum() <= 0 || percent.compareTo(MAX_PERCENT) > 0)
      throw new HrException("a raise must be above 0 and at most 30 percent, not " + percent.toPlainString());
    return salary.multiply(HUNDRED.add(percent)).divide(HUNDRED, 2, RoundingMode.HALF_UP);
  }
}`,
  'OrgChart.java': J`import java.util.HashSet;
import java.util.Set;
import java.util.function.Function;

final class OrgChart {
  private OrgChart() { }

  /** Walks up from the new manager. Meeting the employee on the way means they would report to themselves. */
  static boolean wouldCreateCycle(long employeeId, Long newManagerId, Function<Long, Long> managerOf) {
    Set<Long> seen = new HashSet<>();
    for (Long m = newManagerId; m != null; m = managerOf.apply(m)) {
      if (m == employeeId) return true;
      if (!seen.add(m)) return true;                                       // the stored data already has a loop
    }
    return false;
  }
}`,
  'EmployeeService.java': J`import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

class EmployeeService {
  private final EmployeeRepository repo;
  private final Clock clock;

  EmployeeService(EmployeeRepository repo, Clock clock) { this.repo = repo; this.clock = clock; }

  Employee hire(String name, String email, Department department, BigDecimal salary, Long managerId) {
    if (managerId != null) requireEmployed(managerId);
    return repo.save(new Employee(0, name, email, department, salary, LocalDate.now(clock), managerId, Status.ACTIVE));
  }

  Employee raise(long id, BigDecimal percent) {
    Employee e = requireEmployed(id);
    return repo.save(e.withSalary(SalaryRules.raise(e.salary(), percent)));
  }

  /** Everyone still employed in the department gets the raise, or nobody does. */
  List<Employee> raiseDepartment(Department d, BigDecimal percent) {
    return repo.saveAll(repo.findAll().stream()
        .filter(e -> e.department() == d && e.status() != Status.LEFT)
        .map(e -> e.withSalary(SalaryRules.raise(e.salary(), percent))).toList());
  }

  Employee transfer(long id, Department to) { return repo.save(requireEmployed(id).withDepartment(to)); }

  Employee changeManager(long id, Long managerId) {
    Employee e = requireEmployed(id);
    if (managerId != null) requireEmployed(managerId);
    if (OrgChart.wouldCreateCycle(id, managerId, m -> get(m).managerId()))
      throw new HrException(e.name() + " would report to themselves");
    return repo.save(e.withManager(managerId));
  }

  Employee changeStatus(long id, Status next) {
    Employee e = get(id);
    if (!e.status().canBecome(next)) throw new HrException(e.name() + " cannot go from " + e.status() + " to " + next);
    if (next == Status.LEFT && repo.findAll().stream().anyMatch(r -> r.status() != Status.LEFT && Long.valueOf(id).equals(r.managerId())))
      throw new HrException(e.name() + " still has direct reports");
    return repo.save(e.withStatus(next));
  }

  Employee get(long id) { return repo.findById(id).orElseThrow(() -> new EmployeeNotFoundException(id)); }

  private Employee requireEmployed(long id) {
    Employee e = get(id);
    if (e.status() == Status.LEFT) throw new HrException(e.name() + " has left the company");
    return e;
  }
}`,
  'Reports.java': J`import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

final class Reports {
  private Reports() { }

  /** Name or email contains the text, ignoring case; highest salary first, then by name. */
  static List<Employee> search(List<Employee> staff, String text) {
    String t = text.strip().toLowerCase(Locale.ROOT);
    return staff.stream()
        .filter(e -> e.name().toLowerCase(Locale.ROOT).contains(t) || e.email().contains(t))
        .sorted(Comparator.comparing(Employee::salary).reversed().thenComparing(Employee::name))
        .toList();
  }

  /** Total salary per department, every department present, people who left not counted. */
  static Map<Department, BigDecimal> payroll(List<Employee> staff) {
    var totals = new EnumMap<Department, BigDecimal>(Department.class);
    for (Department d : Department.values()) totals.put(d, new BigDecimal("0.00"));
    staff.stream().filter(e -> e.status() != Status.LEFT)
        .forEach(e -> totals.merge(e.department(), e.salary(), BigDecimal::add));
    return totals;
  }

  static Map<Department, Long> headcount(List<Employee> staff) {
    return staff.stream().filter(e -> e.status() != Status.LEFT)
        .collect(Collectors.groupingBy(Employee::department, () -> new EnumMap<>(Department.class), Collectors.counting()));
  }
}`,
  'Csv.java': J`import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/** One CSV record per line: commas separate, quotes protect, a doubled quote is a quote. */
final class Csv {
  private Csv() { }

  static List<String> parseLine(String line) {
    var cells = new ArrayList<String>();
    var cell = new StringBuilder();
    boolean quoted = false;
    for (int i = 0; i < line.length(); i++) {
      char c = line.charAt(i);
      if (quoted) {
        if (c != '"') cell.append(c);
        else if (i + 1 < line.length() && line.charAt(i + 1) == '"') { cell.append('"'); i++; }
        else quoted = false;
      } else if (c == '"') quoted = true;
      else if (c == ',') { cells.add(cell.toString()); cell.setLength(0); }
      else cell.append(c);
    }
    if (quoted) throw new IllegalArgumentException("a quote is never closed");
    cells.add(cell.toString());
    return cells;
  }

  static String toLine(List<String> cells) { return cells.stream().map(Csv::cell).collect(Collectors.joining(",")); }

  private static String cell(String s) {
    if (!s.isEmpty() && "=+-@".indexOf(s.charAt(0)) >= 0) s = "'" + s;      // a spreadsheet would run it as a formula
    return s.contains(",") || s.contains("\"") || s.contains("\n") ? '"' + s.replace("\"", "\"\"") + '"' : s;
  }
}`,
  'EmployeeImporter.java': J`import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

record ImportReport(int imported, List<String> errors) { }

/** Lines: name,email,department,salary,manager_email (the first line is the header). */
class EmployeeImporter {
  private final EmployeeService service;
  private final EmployeeRepository repo;

  EmployeeImporter(EmployeeService service, EmployeeRepository repo) { this.service = service; this.repo = repo; }

  ImportReport run(List<String> lines) {
    int imported = 0;
    var errors = new ArrayList<String>();
    for (int n = 2; n <= lines.size(); n++) {                               // people count lines from 1; line 1 is the header
      String line = lines.get(n - 1);
      if (line.isBlank()) continue;
      try {
        importLine(line);
        imported++;
      } catch (HrException | IllegalArgumentException ex) {
        errors.add("line " + n + ": " + ex.getMessage());
      }
    }
    return new ImportReport(imported, List.copyOf(errors));
  }

  private void importLine(String line) {
    List<String> c = Csv.parseLine(line);
    if (c.size() != 5) throw new IllegalArgumentException("expected 5 columns, found " + c.size());
    Long manager = null;
    if (!c.get(4).isBlank()) manager = repo.findByEmail(c.get(4))
        .orElseThrow(() -> new IllegalArgumentException("unknown manager " + c.get(4))).id();
    service.hire(c.get(0), c.get(1), Department.parse(c.get(2)), money(c.get(3)), manager);
  }

  private static BigDecimal money(String text) {
    try { return new BigDecimal(text.strip()); }
    catch (NumberFormatException ex) { throw new IllegalArgumentException("salary is not a number: " + text); }
  }
}`,
  'Tx.java': J`import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;

interface SqlWork<T> { T run(Connection c) throws SQLException; }

final class Tx {
  private Tx() { }

  /** Runs the work on one connection: commit if it returns, roll back if it throws, close in both cases. */
  static <T> T run(DataSource ds, SqlWork<T> work) throws SQLException {
    try (Connection c = ds.getConnection()) {
      c.setAutoCommit(false);
      try {
        T result = work.run(c);
        c.commit();
        return result;
      } catch (SQLException | RuntimeException | Error ex) {
        try { c.rollback(); } catch (SQLException second) { ex.addSuppressed(second); }
        throw ex;
      }
    }
  }
}`,
  'JdbcEmployeeRepository.java': J`import java.sql.*;
import java.time.LocalDate;
import java.util.*;
import javax.sql.DataSource;

class JdbcEmployeeRepository implements EmployeeRepository {
  static final String SCHEMA = """
      create table if not exists employee (
        id          bigint generated always as identity primary key,
        name        varchar(100)  not null,
        email       varchar(200)  not null,
        department  varchar(20)   not null,
        salary      numeric(12,2) not null check (salary > 0),
        hired_on    date          not null,
        manager_id  bigint        references employee(id),
        status      varchar(10)   not null,
        constraint employee_email_unique unique (email)
      )""";
  private final DataSource ds;

  JdbcEmployeeRepository(DataSource ds) { this.ds = ds; }

  @Override public Employee save(Employee e) { return saveAll(List.of(e)).get(0); }

  @Override public List<Employee> saveAll(List<Employee> batch) {
    try {
      return Tx.run(ds, c -> {
        var saved = new ArrayList<Employee>();
        for (Employee e : batch) saved.add(e.id() == 0 ? insert(c, e) : update(c, e));
        return List.copyOf(saved);
      });
    } catch (SQLException ex) { throw new IllegalStateException("database error", ex); }
  }

  private static Employee insert(Connection c, Employee e) throws SQLException {
    String sql = "insert into employee(name, email, department, salary, hired_on, manager_id, status) values (?, ?, ?, ?, ?, ?, ?)";
    try (PreparedStatement p = c.prepareStatement(sql, new String[] {"id"})) {
      bind(p, e);
      execute(p, e);
      try (ResultSet keys = p.getGeneratedKeys()) { keys.next(); return e.withId(keys.getLong(1)); }
    }
  }

  private static Employee update(Connection c, Employee e) throws SQLException {
    String sql = "update employee set name = ?, email = ?, department = ?, salary = ?, hired_on = ?, manager_id = ?, status = ? where id = ?";
    try (PreparedStatement p = c.prepareStatement(sql)) {
      bind(p, e);
      p.setLong(8, e.id());
      if (execute(p, e) == 0) throw new EmployeeNotFoundException(e.id());
      return e;
    }
  }

  private static void bind(PreparedStatement p, Employee e) throws SQLException {
    p.setString(1, e.name());
    p.setString(2, e.email());
    p.setString(3, e.department().name());
    p.setBigDecimal(4, e.salary());
    p.setObject(5, e.hiredOn());
    p.setObject(6, e.managerId(), Types.BIGINT);
    p.setString(7, e.status().name());
  }

  private static int execute(PreparedStatement p, Employee e) throws SQLException {
    try { return p.executeUpdate(); }
    catch (SQLException ex) {
      if ("23505".equals(ex.getSQLState())) throw new DuplicateEmailException(e.email());      // unique constraint
      throw ex;
    }
  }

  @Override public Optional<Employee> findById(long id) { return query("where id = ?", id).stream().findFirst(); }
  @Override public Optional<Employee> findByEmail(String email) {
    return query("where email = ?", email.strip().toLowerCase(Locale.ROOT)).stream().findFirst();
  }
  @Override public List<Employee> findAll() { return query("order by id"); }

  private List<Employee> query(String tail, Object... params) {
    String sql = "select id, name, email, department, salary, hired_on, manager_id, status from employee " + tail;
    try (Connection c = ds.getConnection(); PreparedStatement p = c.prepareStatement(sql)) {
      for (int i = 0; i < params.length; i++) p.setObject(i + 1, params[i]);
      try (ResultSet rs = p.executeQuery()) {
        var out = new ArrayList<Employee>();
        while (rs.next()) out.add(Rows.employee(rs));
        return List.copyOf(out);
      }
    } catch (SQLException ex) { throw new IllegalStateException("database error", ex); }
  }
}`,
  'Rows.java': J`import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;

final class Rows {
  private Rows() { }

  /** The current row as an Employee. manager_id may be NULL. */
  static Employee employee(ResultSet rs) throws SQLException {
    return new Employee(rs.getLong("id"), rs.getString("name"), rs.getString("email"),
        Department.valueOf(rs.getString("department")), rs.getBigDecimal("salary"),
        rs.getObject("hired_on", LocalDate.class), rs.getObject("manager_id", Long.class),
        Status.valueOf(rs.getString("status")));
  }
}`,
  'Command.java': J`import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/** What the user typed: a lower-case verb and its arguments. Quotes keep spaces together. */
record Command(String verb, List<String> args) {
  static Command parse(String line) {
    var words = new ArrayList<String>();
    var word = new StringBuilder();
    boolean quoted = false, started = false;
    for (char c : line.toCharArray()) {
      if (c == '"') { quoted = !quoted; started = true; }
      else if (Character.isWhitespace(c) && !quoted) {
        if (started) words.add(word.toString());
        word.setLength(0); started = false;
      } else { word.append(c); started = true; }
    }
    if (quoted) throw new IllegalArgumentException("a quote is never closed");
    if (started) words.add(word.toString());
    if (words.isEmpty()) return new Command("", List.of());
    return new Command(words.get(0).toLowerCase(Locale.ROOT), List.copyOf(words.subList(1, words.size())));
  }
}`,
  'ConsoleApp.java': J`import java.io.PrintStream;
import java.math.BigDecimal;
import java.util.List;
import java.util.Scanner;

/** Reads commands, calls the service, prints. No rules live here. */
class ConsoleApp {
  private final EmployeeService service;
  private final EmployeeRepository repo;
  private final Scanner in;
  private final PrintStream out;

  ConsoleApp(EmployeeService service, EmployeeRepository repo, Scanner in, PrintStream out) {
    this.service = service; this.repo = repo; this.in = in; this.out = out;
  }

  void run() {
    while (in.hasNextLine()) {
      try {
        if (!execute(Command.parse(in.nextLine()))) return;
      } catch (HrException | IllegalArgumentException ex) {
        out.println("! " + ex.getMessage());                                // the user’s mistake: say so and go on
      }
    }
  }

  private boolean execute(Command c) {
    List<String> a = c.args();
    switch (c.verb()) {
      case "" -> { }
      case "quit" -> { return false; }
      case "hire" -> { need(a, 4, "hire <name> <email> <department> <salary>"); print(service.hire(a.get(0), a.get(1), Department.parse(a.get(2)), money(a.get(3)), null)); }
      case "raise" -> { need(a, 2, "raise <id> <percent>"); print(service.raise(id(a.get(0)), money(a.get(1)))); }
      case "find" -> { need(a, 1, "find <text>"); Reports.search(repo.findAll(), a.get(0)).forEach(this::print); }
      case "payroll" -> Reports.payroll(repo.findAll()).forEach((d, sum) -> out.printf("%-12s %12s%n", d, sum));
      default -> out.println("! unknown command: " + c.verb());
    }
    return true;
  }

  private void print(Employee e) { out.printf("#%d %s <%s> %s %s%n", e.id(), e.name(), e.email(), e.department(), e.salary()); }
  private static void need(List<String> a, int n, String usage) { if (a.size() != n) throw new IllegalArgumentException("usage: " + usage); }
  private static long id(String s) {
    try { return Long.parseLong(s); } catch (NumberFormatException ex) { throw new IllegalArgumentException("not an id: " + s); }
  }
  private static BigDecimal money(String s) {
    try { return new BigDecimal(s); } catch (NumberFormatException ex) { throw new IllegalArgumentException("not a number: " + s); }
  }
}`,
};

const MODEL = ['Department.java', 'Status.java', 'Employee.java', 'HrException.java'];
const STORE = [...MODEL, 'EmployeeRepository.java', 'InMemoryEmployeeRepository.java'];
const SERVICE = [...STORE, 'SalaryRules.java', 'OrgChart.java', 'EmployeeService.java'];
const H2 = 'H2 (JDBC)';
const BD = 'import java.math.BigDecimal;';
// A shared helper line for tests: emp(id, name, department, salary)
const EMP = J`interface Emp { Employee of(long id, String name, Department d, String salary); }
Emp emp = (id, name, d, salary) -> new Employee(id, name, name.toLowerCase().replace(' ', '.') + "@corp.in", d, new BigDecimal(salary), LocalDate.of(2024, 4, 1), null, Status.ACTIVE);`;

const ARCH = ['hr', 'cons', 'svc', 'repo', 'note'];

export default {
  min: 420,
  ref: 'Bloch “Effective Java” items 17, 50, 60, 69–75 · Fowler “Patterns of Enterprise Application Architecture” (Repository, Service Layer) · RFC 4180 (CSV)',
  brief: 'A company of about 300 people keeps its staff list in a **spreadsheet**. Two HR colleagues edit copies of it, salaries have been overwritten by accident, one person appears twice with different email spellings, and the monthly payroll total per department is computed by hand. You will replace it with a **Java program**: it stores employees safely, enforces the company’s rules (raises, transfers, reporting lines, leaving), answers questions, **imports the old spreadsheet** and keeps everything in a **database**. No frameworks: core Java, collections, streams and JDBC, structured so that project P2 can put a REST API in front of the same ideas.',
  met: ['Types', 'Rules in code', 'Storage', 'Stage'],
  files, lib: H2,
  nodes: {
    hr: { k: 'user', x: 85, y: 110, l: 'HR staff', n: 2 },
    sheet: { k: 'doc', x: 290, y: 110, l: 'staff.xlsx', i: 'grid', sub: 'copies, by email', w: 170 },
    pain: { k: 'chips', x: 500, y: 300, w: 760, l: 'WHAT GOES WRONG', c: ['two versions', 'duplicate people', 'salary = “45k”', 'typed totals', 'no history', 'anyone can edit'] },
    cons: { x: 290, y: 110, l: 'ConsoleApp', i: 'code', sub: 'read · print', w: 160 },
    svc: { x: 510, y: 110, l: 'EmployeeService', i: 'gear', sub: 'the rules', w: 180 },
    repo: { x: 760, y: 110, l: 'EmployeeRepository', i: 'layers', sub: '«interface»', w: 210 },
    csv: { x: 290, y: 250, l: 'EmployeeImporter', i: 'folder', sub: 'CSV → hire', w: 180 },
    rep: { x: 510, y: 250, l: 'Reports', i: 'chart', sub: 'pure functions', w: 160 },
    mem: { x: 700, y: 250, l: 'InMemory…', i: 'chip', sub: 'maps', w: 150 },
    jdbc: { x: 885, y: 250, l: 'Jdbc…', i: 'route', sub: 'SQL', w: 150 },
    db: { k: 'db', x: 885, y: 375, l: 'H2 database', i: 'db', sub: 'employee table', w: 170, h: 70 },
    emp: { k: 'class', x: 170, y: 215, w: 270, l: 'Employee', sub: '«record»', fs: ['id: long', 'name, email: String', 'department: Department', 'salary: BigDecimal', 'hiredOn: LocalDate', 'managerId: Long?', 'status: Status'], ms: ['validates itself', 'withSalary(s): Employee'] },
    dept: { k: 'class', x: 500, y: 100, w: 240, l: 'Department', sub: '«enum»', fs: ['ENGINEERING · SALES', 'HR · FINANCE'], ms: ['parse(text)'] },
    stat: { k: 'class', x: 500, y: 290, w: 240, l: 'Status', sub: '«enum»', fs: ['ACTIVE · ON_LEAVE · LEFT'], ms: ['canBecome(next)'] },
    ifc: { k: 'class', x: 815, y: 130, w: 290, l: 'EmployeeRepository', sub: '«interface»', fs: [''], ms: ['save(e): Employee', 'saveAll(list)', 'findById(id): Optional', 'findByEmail(mail): Optional', 'findAll(): List'] },
    impl: { k: 'class', x: 815, y: 335, w: 290, l: 'InMemoryEmployeeRepository', fs: ['byId: TreeMap<Long, Employee>', 'idByEmail: HashMap<String, Long>', 'nextId: long'], ms: ['save, find…'] },
    note: { k: 'text', x: 500, y: 480, w: 900, l: 'NOTE', t: '—' },
  },
  steps: [
    // ───────────── 1 · The problem
    { ph: '1 · The problem', n: 'The spreadsheet', tag: 'SETUP', h: 'A staff list that nobody trusts any more',
      p: ['A spreadsheet is a fine start: everyone can open it and there is nothing to install. It breaks when **more than one person** edits it, when a cell can hold anything (`45k`, `45,000`, a space), and when a rule such as “nobody gets a raise above 30 percent” exists only in people’s heads.',
          'Every failure in the picture is a missing **guarantee**: one version of the truth, one row per person, a salary that is really a number, totals that are computed instead of typed. A program is worth writing when it can give those guarantees. Keep that list in mind; at the end we check each item against the code.'],
      c: ['key', 'You are not digitising a table. You are adding guarantees the spreadsheet cannot give.'],
      show: ['hr', 'sheet', 'pain', 'note'], f: [['hr', 'sheet', 'bad', 'edit']], o: { note: { t: 'Goal: one source of truth, valid data, rules in code, totals that are computed' } }, m: ['0', '0', 'file', 'problem'] },
    { ph: '1 · The problem', n: 'The target', tag: 'CONCEPT', h: 'What we are going to build',
      p: ['Three layers, each with one job. The **console** turns typed text into calls and prints results. The **service** holds the company’s rules. The **repository** keeps employees and hides how: first in maps, later in a database, without the other two noticing.',
          'Arrows point in one direction only: console → service → repository. That is what lets P2 replace the console by a web API, and what lets you test the rules without a screen or a database.'],
      c: ['key', 'Console talks, service decides, repository remembers.'],
      show: ARCH, f: [['hr', 'cons', 'good', 'types'], ['cons', 'svc', 'good', 'calls'], ['svc', 'repo', 'good', 'stores']], o: { note: { t: 'Dependencies point one way: a lower layer never calls a higher one' } }, m: ['0', '0', 'none', 'problem'] },
    { ph: '1 · The problem', n: 'Roadmap', tag: 'SETUP', h: 'Ten phases, one working program',
      p: ['Every phase ends with something that runs. Steps marked **✎ YOUR TURN** ask you first: choose, order, estimate or write Java. Code compiles and runs against hidden tests, most of it right here; the two database tasks need the H2 jar and run on your own JDK.',
          'A hint unlocks after one try, the answer after the hint. The project files grow as you go: under each code task, *project files this code uses* shows what is already there.'],
      table: [['Phase', 'You end up with'], ['Requirements', 'a short list of features and rules'], ['Domain model', '`Employee`, `Department`, `Status`'], ['Storage in memory', 'a repository on two maps'], ['Rules', '`EmployeeService`'], ['Reports', 'search, payroll, headcount'], ['CSV', 'import with an error report, export'], ['Database', 'the same repository on JDBC'], ['Console', 'a program people can use'], ['Wrap-up', 'tests, a jar, how to talk about it']],
      c: ['tip', 'Type the code yourself, even when you have seen the answer. The second time it is yours.'], learn: [['b', 'paradigms-sdlc'], ['b', 'design-principles']] },

    // ───────────── 2 · Requirements
    { ph: '2 · Requirements', n: 'Ask first', tag: 'CONCEPT', h: 'Questions whose answers change the code',
      p: ['Before any class, talk to the people who will use it. Good questions are those where a different answer means **different code**. “Which colour should the menu have?” is not one of them.',
          'Notice the last row. Asking what happens when something goes wrong is where most real requirements hide, and where most programs are vague.'],
      table: [['Question', 'HR’s answer', 'Changes'], ['What identifies a person?', 'the work email, never two the same', 'uniqueness rule'], ['Can someone come back after leaving?', 'as a new hire, the old record stays', 'status is final'], ['Who can be a manager?', 'any current employee; no loops', 'a graph check'], ['How big can a raise be?', 'at most 30 percent at once', 'a rule with a limit'], ['A bad line in the import file?', 'import the rest, list the bad ones', 'error report, not a crash']],
      c: ['tip', 'Write the answers down in the customer’s words. They become your test names.'], learn: [['b', 'lld-approach']],
      o: { note: { t: 'Email unique · LEFT is final · no reporting loops · raise ≤ 30 % · import reports bad lines' } }, m: ['0', '0', 'none', 'requirements'] },
    { ph: '2 · Requirements', n: 'Core features', h: 'Your turn: what belongs in version one?',
      p: ['Everybody has wishes. Pick what the brief and HR’s answers really ask for.'],
      task: { k: 'multi', q: 'Which features belong in version one? (select all that apply)',
        opts: ['Hire, raise, transfer, change manager, leave', 'Search people and total the payroll per department', 'Import the existing spreadsheet as CSV', 'Keep the data in a database', 'Compute income tax and print payslips', 'A mobile app for managers'],
        ans: [0, 1, 2, 3], learn: [['b', 'lld-approach'], ['b', 'paradigms-sdlc']],
        hint: 'Go through the brief sentence by sentence and underline verbs. Which two options have no sentence behind them?',
        answer: 'The first four. **Tax and payslips** are a product of their own (laws, yearly changes), and nobody mentioned a mobile app. Writing down what you leave out is as useful as the list itself: it stops the project from growing silently.' } },
    { ph: '2 · Requirements', n: 'Assumptions', tag: 'CONCEPT', h: 'What we assume, so that it can be corrected',
      p: ['Some answers you will not get today. Choose something sensible, **write it down**, and put it where it is cheap to change.',
          'Money deserves a sentence of its own: salaries are yearly amounts in one currency with two decimals. A second currency would need a `Money` type with a currency code; until someone needs it, a `BigDecimal` is enough.'],
      table: [['Topic', 'Assumption'], ['Size', 'hundreds of people, at most a few thousand'], ['Users', 'one program at a time (P2 changes this)'], ['Money', 'one currency, two decimals, round half up'], ['Departments', 'four fixed ones, changed by a developer'], ['Deleting', 'never: people get status `LEFT`']],
      c: ['key', 'An assumption you wrote down is a question. One you did not is a bug.'], learn: [['b', 'bigdecimal-biginteger']] },
    { ph: '2 · Requirements', n: 'The key rule', h: 'Your turn: never delete, but why?',
      p: ['When somebody leaves, HR wants them out of the lists. The obvious method is `delete(id)`. We decided against it.'],
      task: { k: 'mcq', q: 'What is the strongest reason to set a status instead of deleting the record?',
        opts: ['Other data refers to that person: past payroll, reports, who managed whom', 'Deleting from a map is slow', 'Java objects cannot be deleted', 'The garbage collector would keep the object anyway'],
        ans: 0, why: { 1: 'Removing from a map is as fast as adding.', 2: 'Removing the last reference is all it takes.', 3: 'It would collect it once nothing refers to it.' },
        learn: [['h', 'sql', 'constraints-keys'], ['b', 'enum-state-machines']],
        hint: 'Think of last year’s payroll report. What happens to it when the row is gone?',
        answer: 'Records are **referred to**: by reports, by employees who had this manager, by audits. This is called a *soft delete* or, better, a **status in the life of the record**. The price is that every query must remember to leave out people who left, so we will put that filter in few places. Privacy law can still demand real erasure after a period; that is a separate, deliberate job.' } },
    { ph: '2 · Requirements', n: 'Build order', h: 'Your turn: in which order do we build it?',
      p: ['Each part should be usable, and testable, the moment it is finished.'],
      task: { k: 'order', q: 'Put the parts in the order that lets you test each one as soon as it exists.',
        items: ['`Employee` and its value types', 'Repository interface with an in-memory version', '`EmployeeService` with the rules', 'Reports and CSV import', 'JDBC version of the repository', 'Console'],
        learn: [['b', 'clean-hexagonal'], ['b', 'tdd']],
        hint: 'What does a rule such as “raise at most 30 percent” need to exist before you can run it? Does it need a database?',
        answer: 'From the inside out: **model → storage in memory → rules → what uses them → real database → console**. The database comes late on purpose. Until then the rules run in milliseconds in plain tests, and by the time SQL arrives, you have tests that tell you whether it behaves like the version you trust.' } },

    // ───────────── 3 · Domain model
    { ph: '3 · Domain model', n: 'Nouns', tag: 'CONCEPT', h: 'From words to types',
      p: ['Underline the nouns in HR’s sentences: *employee, name, email, department, salary, manager, status, hiring date*. Some have **identity** and a life of their own (an employee is hired, moves, leaves). Others are **values** that only describe (a salary, a date, a department).',
          'Things with identity become classes with an id. Values become fields with the narrowest type that fits. “Manager” is a trap: it is not a second kind of person, it is an employee somebody else points to, so it is a field, not a subclass.'],
      c: ['key', 'A role that people take on and lose is a relationship, not a subclass.'], learn: [['b', 'class-anatomy'], ['b', 'composition-relationships']],
      show: ['emp', 'dept', 'stat', 'note'], f: [['emp', 'dept', 'dim', 'has'], ['emp', 'stat', 'dim', 'has']],
      o: { note: { t: 'Employee has identity. Department, Status, salary and dates are values.' } }, m: ['3', '0', 'none', 'model'] },
    { ph: '3 · Domain model', n: 'Money', tag: 'PROBLEM', h: 'Why a salary is never a double',
      p: ['`double` stores binary fractions. 0.1 has no exact binary form, so sums drift, and a payroll that is one paisa off is a payroll nobody trusts. `BigDecimal` stores decimal digits and lets **you** say how to round.',
          'It has two traps of its own, both in the output. Build it from a **string**, because `new BigDecimal(0.1)` faithfully copies the double’s error. Compare with `compareTo`, because `equals` also compares the number of decimals.'],
      code: { name: 'Money.java', src: J`import java.math.BigDecimal;

public class Money {
  public static void main(String[] args) {
    double sum = 0;
    for (int i = 0; i < 10; i++) sum += 0.10;
    System.out.println(sum + "  equal to 1.0? " + (sum == 1.0));

    BigDecimal exact = BigDecimal.ZERO;
    for (int i = 0; i < 10; i++) exact = exact.add(new BigDecimal("0.10"));
    System.out.println(exact);
    System.out.println(new BigDecimal(0.1).toString().substring(0, 22) + "…");

    var a = new BigDecimal("50000.0");
    var b = new BigDecimal("50000.00");
    System.out.println("equals " + a.equals(b) + ", compareTo " + a.compareTo(b));
  }
}`, out: "0.9999999999999999  equal to 1.0? false\n1.00\n0.10000000000000000555…\nequals false, compareTo 0" },
      c: ['warn', '`equals` says 50000.0 and 50000.00 differ. Fix the scale once, when the employee is created.'], learn: [['b', 'bigdecimal-biginteger'], ['b', 'floating-point']] },
    { ph: '3 · Domain model', n: 'Department', h: 'Your turn: how do we represent a department?',
      p: ['In the spreadsheet it is free text: `Engineering`, `engineering `, `Eng.`. The four departments are fixed for now.'],
      task: { k: 'mcq', q: 'Which representation fits version one best?',
        opts: ['An `enum Department`', 'A `String`, checked whenever it is used', 'An `int` code with constants', 'One subclass of `Employee` per department'],
        ans: 0, why: { 1: 'Every method would have to check again, and one will forget.', 2: 'The compiler accepts `42` as a department.', 3: 'A transfer would have to change the class of an object, which is impossible.' },
        learn: [['b', 'enums-deep'], ['b', 'inheritance']],
        hint: 'Which option makes `Enginering` a compile error?',
        answer: 'An **enum**: the compiler knows all values, `switch` can be checked for completeness and `EnumMap` gives compact, ordered reports. The cost is that a new department means a new release. When HR wants to add departments themselves, it becomes a table, which is exactly what P2 does.' } },
    { ph: '3 · Domain model', n: 'Status', h: 'Your turn: write the status machine',
      p: ['An employee is `ACTIVE`, `ON_LEAVE` or `LEFT`. From active and on leave you can move to the other two; `LEFT` is the end. Moving to the state you are already in is not a change, so it is refused as well.',
          'Put the rule **into the enum**, next to the values it talks about.'],
      task: { k: 'code', q: 'Complete `boolean canBecome(Status next)`.',
        code: { starter: J`enum Status {
  ACTIVE, ON_LEAVE, LEFT;

  boolean canBecome(Status next) {
    return true;   // TODO: only the allowed moves
  }
}`, tests: J`check(Status.ACTIVE.canBecome(Status.ON_LEAVE), "active → on leave");
check(Status.ACTIVE.canBecome(Status.LEFT), "active → left");
check(Status.ON_LEAVE.canBecome(Status.ACTIVE), "on leave → active");
check(Status.ON_LEAVE.canBecome(Status.LEFT), "on leave → left");
for (Status s : Status.values()) {
  check(!Status.LEFT.canBecome(s), "nothing follows LEFT, not even " + s);
  check(!s.canBecome(s), s + " → " + s + " is not a change");
}`, solution: files['Status.java'] },
        learn: [['b', 'enum-state-machines'], ['b', 'switch-evolution']],
        hint: 'A `switch (this)` as an expression, one arrow per state. Without a `default`, the compiler complains when somebody adds a state and forgets this method.',
        answer: 'One case per state, each listing what may follow. Leaving out `default` is deliberate: the switch over an enum is **exhaustive**, so a fourth state does not compile until you decide what it can become.' } },
    { ph: '3 · Domain model', n: 'Valid by birth', tag: 'THEORY', h: 'An object that exists is valid',
      p: ['You can check data where it is *used*, in ten places, or where it is *created*, in one. If the constructor refuses bad values and nothing can change afterwards, every method that receives an `Employee` may simply trust it. That is what **invariant** means: a statement about the object that is always true.',
          'A `record` fits: final fields, accessors, `equals`, `hashCode` and `toString` come for free, and the **compact constructor** is the one door every instance goes through. In it you can also normalise, for example lower-case the email, by assigning to the parameters before they reach the fields.'],
      table: [['Field', 'Check', 'Normalise'], ['name', 'not blank', '`strip()`'], ['email', 'looks like `a@b.c`', '`strip()`, lower case'], ['salary', 'present, above zero', 'scale 2, half up'], ['department, hiredOn, status', 'not null', '—']],
      c: ['key', 'Check once, at the door. Then stop checking.'], learn: [['b', 'records'], ['b', 'immutable-classes'], ['b', 'encapsulation']] },
    { ph: '3 · Domain model', n: 'Employee', h: 'Your turn: write the Employee record',
      p: ['Eight components are given. `managerId` is a `Long` because the boss has none; `id` 0 means *not saved yet*.',
          'Throw `IllegalArgumentException` for a blank name, a bad email and a salary that is missing or not above zero. Strip the name, strip and lower-case the email, set the salary to two decimals (`HALF_UP`). Then add `withSalary`.'],
      task: { k: 'code', q: 'Write the compact constructor and `withSalary`.',
        code: { given: ['Department.java', 'Status.java'], imports: BD, starter: J`import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Locale;

record Employee(long id, String name, String email, Department department, BigDecimal salary,
                LocalDate hiredOn, Long managerId, Status status) {

  Employee {
    // TODO: check, then normalise by assigning to name, email and salary
  }

  Employee withSalary(BigDecimal s) {
    return this;   // TODO: a copy with another salary
  }
}`, tests: J`interface Make { Employee of(String name, String email, String salary); }
Make make = (n, m, s) -> new Employee(1, n, m, Department.HR, s == null ? null : new BigDecimal(s), LocalDate.of(2024, 4, 1), null, Status.ACTIVE);
interface Refused { void check(String n, String m, String s, String what); }
Refused refused = (n, m, s, what) -> { try { make.of(n, m, s); } catch (IllegalArgumentException e) { return; } throw new AssertionError("Test failed: accepted " + what); };

Employee e = make.of("  Asha Rao ", " Asha.Rao@Corp.IN ", "50000");
checkEq("Asha Rao", e.name(), "name is stripped");
checkEq("asha.rao@corp.in", e.email(), "email is stripped and lower case");
checkEq(new BigDecimal("50000.00"), e.salary(), "salary has two decimals");
refused.check(" ", "a@b.in", "1", "a blank name");
refused.check(null, "a@b.in", "1", "a null name");
refused.check("A", "nobody", "1", "an email without @");
refused.check("A", "a@b", "1", "an email without a dot in the domain");
refused.check("A", null, "1", "a null email");
refused.check("A", "a@b.in", "0", "a salary of 0");
refused.check("A", "a@b.in", "-5", "a negative salary");
refused.check("A", "a@b.in", null, "a null salary");
Employee r = e.withSalary(new BigDecimal("55000.005"));
checkEq(new BigDecimal("55000.01"), r.salary(), "withSalary rounds half up");
checkEq(new BigDecimal("50000.00"), e.salary(), "the original is unchanged");
checkEq(e.email(), r.email(), "the rest is copied");`, solution: files['Employee.java'] },
        learn: [['b', 'records'], ['b', 'regex'], ['b', 'bigdecimal-biginteger']],
        hint: 'Checks first, normalising after. `email.strip().matches("[^@\\\\s]+@[^@\\\\s]+\\\\.[^@\\\\s]+")` is enough for the format; only a confirmation mail proves an address. In a compact constructor you assign `name = name.strip();` and the field gets that value.',
        answer: 'The compact constructor runs for **every** instance, including those made by the `with…` methods, so a raise can never produce an invalid employee. `toLowerCase(Locale.ROOT)` matters: with a Turkish default locale, `I` becomes a dotless `ı` and the address no longer matches.' } },
    { ph: '3 · Domain model', n: 'Same person?', h: 'Your turn: what does equals mean here?',
      p: ['Records compare **all** components. After a raise, `before.equals(after)` is false although both describe employee 7.'],
      task: { k: 'mcq', q: 'You need “is this the same person?” in the program. What do you do?',
        opts: ['Compare the ids and leave the record’s `equals` alone', 'Override `equals` in the record to compare only salaries', 'Use `==` on the two objects', 'Put employees into a `HashSet` and rely on it to find duplicates'],
        ans: 0, why: { 1: 'Then two different people with the same pay would be equal.', 2: 'Two loads of the same employee are two objects.', 3: 'The set uses `equals` too: old and new version would both stay in it.' },
        learn: [['b', 'equals-hashcode-contract'], ['b', 'records'], ['b', 'jpa-entities']],
        hint: 'There are two different questions: “same content?” and “same person?”. The record already answers one of them.',
        answer: 'Keep both questions apart: `equals` means **same snapshot**, `a.id() == b.id()` means **same person**. Collections that need identity get the id as **key**: `Map<Long, Employee>`. In P2, JPA entities make the opposite choice, because there one mutable object stands for one row.' } },

    // ───────────── 4 · Storage in memory
    { ph: '4 · Storage in memory', n: 'Repository', tag: 'CONCEPT', h: 'An interface that says what, not how',
      p: ['The service needs five things from storage. Written down as an interface, they contain no map, no SQL and no file: only employees. This is the **Repository** pattern.',
          'Two details carry weight. `findById` returns an `Optional`, so a caller cannot forget the “not there” case. `save` **returns** the employee: the stored one has an id, the one you passed in still has 0, and with immutable objects nobody can fix that behind your back.'],
      code: { file: 'EmployeeRepository.java' }, c: ['key', 'Design the interface from the caller’s needs. The storage has to adapt.'],
      learn: [['b', 'interfaces-deep'], ['b', 'optional'], ['b', 'dp-enterprise']],
      add: ['ifc'], hide: ['stat'], f: [['emp', 'dept', 'dim', 'has'], ['ifc', 'emp', 'dim', 'stores']], o: { note: { t: 'save returns the stored employee: a new one gets its id there' } }, m: ['7', '1', 'interface', 'storage'] },
    { ph: '4 · Storage in memory', n: 'Which map?', h: 'Your turn: pick the collection',
      p: ['The most frequent call is `findById`. `findAll` must return employees **ordered by id**, the same on every run. Ids grow, a few thousand at most.'],
      task: { k: 'mcq', q: 'Which structure serves both calls with the least code?',
        opts: ['`TreeMap<Long, Employee>`', '`ArrayList<Employee>`, searched with a loop', '`HashMap<Long, Employee>`, returned as it comes', '`HashSet<Employee>`'],
        ans: 0, why: { 1: 'Every `findById` would walk the list, and replacing an element needs its position.', 2: 'Lookup is fast, but the order of `values()` is not something you may rely on.', 3: 'A set cannot look up by id at all.' },
        learn: [['b', 'treemap-navigable'], ['b', 'hashmap-internals'], ['b', 'collections-hierarchy']],
        hint: 'One of them keeps its keys sorted all the time.',
        answer: '`TreeMap`: lookup in O(log n), about 12 comparisons for 3,000 people, and iteration in key order for free. A `LinkedHashMap` would also work, since ids are handed out in increasing order; `TreeMap` says “sorted by id” instead of relying on that.' } },
    { ph: '4 · Storage in memory', n: 'Cost of a scan', h: 'Your turn: what does the email check cost?',
      p: ['Emails are unique, so every insert has to ask “is this address taken?”. With only the id map, that means walking through all employees. Imagine importing 5,000 people into an empty list, one by one.'],
      task: { k: 'num', q: 'Roughly how many email comparisons does the whole import need?', calc: '5000*5000/2', tol: 0.15, unit: 'comparisons',
        learn: [['b', 'big-o'], ['b', 'hashmap-internals']],
        ok: '0 + 1 + 2 + … + 4,999 ≈ 12.5 million.',
        hint: 'The first insert compares with nobody, the last with 4,999 people. What is the average, times 5,000?',
        answer: 'About n²/2 = **12.5 million**. Still quick on a modern machine, but with ten times the people it is a hundred times the work. A second map from email to id answers in one lookup. That is what a database calls a **unique index**, and like an index it must be updated on every change.' } },
    { ph: '4 · Storage in memory', n: 'In-memory version', h: 'Your turn: write the repository',
      p: ['`save` has four duties: refuse an unknown id with `EmployeeNotFoundException`, refuse an email that belongs to **somebody else** with `DuplicateEmailException`, give new employees the next id (1, 2, 3, …), and keep both maps in step, also when the email changes.',
          '`findAll` returns a copy, so callers cannot reach into the store.'],
      task: { k: 'code', q: 'Complete `save`, the two finders and `findAll`. `saveAll` comes in the next step.',
        code: { given: [...MODEL, 'EmployeeRepository.java'], imports: BD, starter: J`import java.util.*;

class InMemoryEmployeeRepository implements EmployeeRepository {
  private final Map<Long, Employee> byId = new TreeMap<>();
  private final Map<String, Long> idByEmail = new HashMap<>();
  private long nextId = 1;

  @Override public Employee save(Employee e) {
    return e;   // TODO
  }

  @Override public List<Employee> saveAll(List<Employee> batch) { return batch.stream().map(this::save).toList(); }

  @Override public Optional<Employee> findById(long id) { return Optional.empty(); }          // TODO
  @Override public Optional<Employee> findByEmail(String email) { return Optional.empty(); }  // TODO: ignore case and spaces
  @Override public List<Employee> findAll() { return List.of(); }                              // TODO
}`, tests: EMP + J`
EmployeeRepository repo = new InMemoryEmployeeRepository();
Employee asha = repo.save(emp.of(0, "Asha", Department.HR, "50000"));
Employee ravi = repo.save(emp.of(0, "Ravi", Department.SALES, "40000"));
checkEq(1L, asha.id(), "first id"); checkEq(2L, ravi.id(), "second id");
checkEq(Optional.of(asha), repo.findById(1), "findById");
checkEq(Optional.empty(), repo.findById(99), "unknown id is an empty Optional");
checkEq(Optional.of(ravi), repo.findByEmail(" RAVI@corp.in "), "findByEmail ignores case and spaces");
Employee richer = repo.save(ravi.withSalary(new BigDecimal("41000")));
checkEq(richer, repo.findById(2).orElseThrow(), "saving with an id replaces");
checkEq(2, repo.findAll().size(), "an update does not add a row");
try { repo.save(emp.of(0, "Asha", Department.SALES, "1")); check(false, "a second asha@corp.in must be refused"); }
catch (DuplicateEmailException ex) { check(true, "duplicate"); }
checkEq(2, repo.findAll().size(), "a refused insert leaves nothing behind");
try { repo.save(emp.of(77, "Ghost", Department.HR, "1")); check(false, "an unknown id must be refused"); }
catch (EmployeeNotFoundException ex) { check(true, "not found"); }
Employee moved = repo.save(new Employee(1, "Asha", "asha.rao@corp.in", Department.HR, new BigDecimal("50000"), LocalDate.of(2024, 4, 1), null, Status.ACTIVE));
checkEq(Optional.of(moved), repo.findByEmail("asha.rao@corp.in"), "found under the new email");
checkEq(Optional.empty(), repo.findByEmail("asha@corp.in"), "the old email is free again");
List<Employee> all = repo.findAll();
checkEq(List.of(1L, 2L), all.stream().map(Employee::id).toList(), "ordered by id");
try { all.clear(); } catch (UnsupportedOperationException ex) { }
checkEq(2, repo.findAll().size(), "clearing the returned list does not empty the store");`, solution: files['InMemoryEmployeeRepository.java'] },
        learn: [['b', 'hashmap-internals'], ['b', 'custom-exceptions'], ['b', 'collections-utility']],
        hint: 'Do all checks before the first change. The email is taken only if `idByEmail.get(e.email())` is not null **and** is not this employee’s own id. On an update, remove the old email before you put the new one.',
        answer: 'Checks first, then changes: if a check throws, nothing has been touched. `List.copyOf` gives an unmodifiable copy, and since employees are immutable, the copy needs no deeper copying. Mind `owner != e.id()`: a `Long` compared with a `long` is unboxed, so it compares numbers; two `Long` objects would compare references.' ,
        sol: { add: ['impl'], fa: [['impl', 'ifc', 'acc2', 'implements']] } } },
    { ph: '4 · Storage in memory', n: 'All or nothing', tag: 'CONCEPT', h: 'saveAll: a tiny transaction by hand',
      p: ['A department-wide raise changes 80 people. If number 43 fails, 42 have the raise and 38 do not, and running it again would raise the first 42 twice. The operation must be **atomic**: all of it or nothing.',
          'With immutable employees this is cheap. Remember the maps as they were, try, and put them back on failure. Copying the *maps* is enough, because the employees in them never change. Compare that with a design of mutable objects with setters, where you would have to copy every employee too.'],
      code: { file: 'InMemoryEmployeeRepository.java' }, c: ['tip', 'Immutability makes undo trivial: keep the old reference.'], learn: [['h', 'sql', 'acid'], ['b', 'dp-memento'], ['b', 'immutable-classes']], m: ['8', '3', 'maps', 'storage'] },

    // ───────────── 5 · Rules
    { ph: '5 · Rules', n: 'Where rules live', tag: 'CONCEPT', h: 'Three homes for a rule',
      p: ['“Salary is positive” is true for one employee on its own, so it lives **in the record**. “Emails are unique” needs to see everybody, so it lives **where all of them are**: the repository, later a database constraint. “A raise is at most 30 percent” is about an **action**, and lives in the service.',
          'Ask what a rule needs to know, and put it there. A rule in the console would disappear the day P2 adds a second way in.'],
      table: [['Rule', 'Needs to know', 'Home'], ['Salary above zero', 'one employee', '`Employee`'], ['`LEFT` is final', 'one status', '`Status`'], ['Email unique', 'everybody', 'repository / constraint'], ['Raise at most 30 %', 'old value and request', 'service'], ['No reporting loop', 'the chain of managers', 'service + repository']],
      c: ['key', 'Put a rule in the innermost place that knows enough to check it.'], learn: [['b', 'coupling-cohesion'], ['b', 'clean-hexagonal']],
      show: [...ARCH, 'mem'], f: [['cons', 'svc', 'good', 'calls'], ['svc', 'repo', 'good', 'stores'], ['mem', 'repo', 'acc2', 'implements']], o: { svc: { s: 'good' }, note: { t: 'The service is the only way to change an employee' } }, m: ['8', '4', 'maps', 'rules'] },
    { ph: '5 · Rules', n: 'Which exception?', h: 'Your turn: how does a refusal travel?',
      p: ['`raise(7, 45)` must be refused, and the message should reach the person typing. The console, four calls up, is the only place that can show it.'],
      task: { k: 'mcq', q: 'How should the service report “a raise is at most 30 percent”?',
        opts: ['Throw an unchecked `HrException` with a message for the user', 'Return `null`', 'Print the message and return the old employee', 'Throw `Exception`'],
        ans: 0, why: { 1: 'The caller learns that something failed, not what, and may forget to check.', 2: 'The caller believes the raise happened, and P2 has no console to print to.', 3: 'Every method on the way would need `throws Exception`, and nobody could tell a refusal from a bug.' },
        learn: [['b', 'custom-exceptions'], ['b', 'exception-best-practices']],
        hint: 'Who has to handle it, and who only passes it on? What do the methods in between have to declare?',
        answer: 'A small **unchecked** hierarchy: `HrException` with `DuplicateEmailException` and `EmployeeNotFoundException` below it. Whoever talks to the user catches the parent and shows the message. Everything else (`NullPointerException`, `IllegalStateException`) is a bug and must **not** be caught there. P2 maps the same classes to HTTP status codes.' } },
    { ph: '5 · Rules', n: 'Hire', h: 'Your turn: hire somebody',
      p: ['The service gets its two dependencies in the constructor: the repository and a `java.time.Clock`. A new employee starts today, by that clock, with status `ACTIVE`. If a manager is given, that person must exist (`EmployeeNotFoundException`) and must not have left (`HrException`).'],
      task: { k: 'code', q: 'Write `hire`.',
        code: { given: STORE, imports: BD, starter: J`import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;

class EmployeeService {
  private final EmployeeRepository repo;
  private final Clock clock;

  EmployeeService(EmployeeRepository repo, Clock clock) { this.repo = repo; this.clock = clock; }

  Employee hire(String name, String email, Department department, BigDecimal salary, Long managerId) {
    return null;   // TODO
  }
}`, tests: J`var repo = new InMemoryEmployeeRepository();
var clock = Clock.fixed(Instant.parse("2026-04-01T09:00:00Z"), ZoneOffset.UTC);
var service = new EmployeeService(repo, clock);
Employee boss = service.hire("Meera", "meera@corp.in", Department.HR, new BigDecimal("90000"), null);
checkEq(1L, boss.id(), "the stored employee is returned, with its id");
checkEq(LocalDate.of(2026, 4, 1), boss.hiredOn(), "hired today, by the given clock");
checkEq(Status.ACTIVE, boss.status(), "starts active");
Employee asha = service.hire("Asha", "asha@corp.in", Department.HR, new BigDecimal("50000"), boss.id());
checkEq(boss.id(), asha.managerId(), "manager is stored");
try { service.hire("Ravi", "ravi@corp.in", Department.HR, new BigDecimal("1"), 99L); check(false, "unknown manager accepted"); }
catch (EmployeeNotFoundException ex) { check(true, "unknown manager"); }
repo.save(asha.withStatus(Status.LEFT));
try { service.hire("Ravi", "ravi@corp.in", Department.HR, new BigDecimal("1"), asha.id()); check(false, "a manager who left was accepted"); }
catch (HrException ex) { check(true, "manager left"); }
checkEq(2, repo.findAll().size(), "refused hires are not stored");`, solution: J`import java.math.BigDecimal;
import java.time.Clock;
import java.time.LocalDate;

class EmployeeService {
  private final EmployeeRepository repo;
  private final Clock clock;

  EmployeeService(EmployeeRepository repo, Clock clock) { this.repo = repo; this.clock = clock; }

  Employee hire(String name, String email, Department department, BigDecimal salary, Long managerId) {
    if (managerId != null) requireEmployed(managerId);
    return repo.save(new Employee(0, name, email, department, salary, LocalDate.now(clock), managerId, Status.ACTIVE));
  }

  Employee get(long id) { return repo.findById(id).orElseThrow(() -> new EmployeeNotFoundException(id)); }

  private Employee requireEmployed(long id) {
    Employee e = get(id);
    if (e.status() == Status.LEFT) throw new HrException(e.name() + " has left the company");
    return e;
  }
}` },
        learn: [['b', 'java-time'], ['b', 'optional'], ['b', 'ioc-di']],
        hint: '`LocalDate.now(clock)`; `repo.findById(id).orElseThrow(() -> new EmployeeNotFoundException(id))`. You will need “exists and has not left” in almost every method, so give it a private method.',
        answer: 'Notice what is **not** there: no check for a blank name (the record does it) and none for a duplicate email (the repository does it). The method only adds what nobody else can know.' } },
    { ph: '5 · Rules', n: 'Raise', h: 'Your turn: compute a raise',
      p: ['The percentage must be above 0 and at most 30, otherwise `HrException`. The result is rounded to two decimals, half up. As a pure function it needs no repository and can be tested with one line per case.'],
      task: { k: 'code', q: 'Write `SalaryRules.raise(salary, percent)`.',
        code: { given: ['HrException.java'], imports: BD, starter: J`import java.math.BigDecimal;
import java.math.RoundingMode;

final class SalaryRules {
  static BigDecimal raise(BigDecimal salary, BigDecimal percent) {
    return salary;   // TODO
  }
}`, tests: J`interface R { BigDecimal of(String s, String p); }
R r = (s, p) -> SalaryRules.raise(new BigDecimal(s), new BigDecimal(p));
checkEq(new BigDecimal("55000.00"), r.of("50000.00", "10"), "10 percent of 50000");
checkEq(new BigDecimal("33333.63"), r.of("33000.33", "1.01"), "1.01 percent of 33000.33, rounded");
checkEq(new BigDecimal("0.07"), r.of("0.05", "30.0"), "0.065 rounds half up to 0.07");
checkEq(new BigDecimal("65000.00"), r.of("50000.00", "30.00"), "exactly 30.00 is allowed");
for (String bad : List.of("0", "0.00", "-5", "30.01", "300")) {
  try { r.of("50000", bad); check(false, "accepted " + bad + " percent"); } catch (HrException ex) { check(true, bad); }
}`, solution: files['SalaryRules.java'] },
        learn: [['b', 'bigdecimal-biginteger'], ['b', 'design-principles']],
        hint: 'Multiply by (100 + percent) and divide by 100 with a scale and a rounding mode. Compare with `compareTo` and `signum`, never with `equals`.',
        answer: 'Multiply first, divide **last**: rounding happens once, at the end. `divide` without a scale throws `ArithmeticException` when the result has no finite decimal form; with scale and mode it always works. The limit is a named constant, because HR will change it.' } },
    { ph: '5 · Rules', n: 'Reporting lines', h: 'Your turn: nobody reports to themselves',
      p: ['Asha reports to Meera, Ravi to Asha. Now HR wants Meera to report to Ravi. Each single change looks innocent; together they form a loop with no top, and any code that walks up the chain would never end.',
          'Write the check without a repository: it receives a function that returns the manager of an id, or `null`.'],
      task: { k: 'code', q: 'Write `wouldCreateCycle(employeeId, newManagerId, managerOf)`.',
        code: { starter: J`import java.util.function.Function;

final class OrgChart {
  static boolean wouldCreateCycle(long employeeId, Long newManagerId, Function<Long, Long> managerOf) {
    return false;   // TODO
  }
}`, tests: J`// 1 Meera ← 2 Asha ← 3 Ravi;  1 ← 4 Dev;  5 and 6 already point at each other (bad old data)
Map<Long, Long> boss = new HashMap<>(Map.of(2L, 1L, 3L, 2L, 4L, 1L, 5L, 6L, 6L, 5L, 1000L, 999L));
check(OrgChart.wouldCreateCycle(1, 3L, boss::get), "Meera under Ravi closes a loop");
check(OrgChart.wouldCreateCycle(2, 3L, boss::get), "Asha under her own report");
check(OrgChart.wouldCreateCycle(2, 2L, boss::get), "Asha under herself");
check(OrgChart.wouldCreateCycle(1000, 1000L, boss::get), "ids above 127: do not compare Long objects with ==");
check(!OrgChart.wouldCreateCycle(3, 4L, boss::get), "Ravi may move under Dev");
check(!OrgChart.wouldCreateCycle(3, null, boss::get), "no manager is always fine");
check(!OrgChart.wouldCreateCycle(3, 1L, boss::get), "Ravi may move under Meera");
var t = new Thread(() -> OrgChart.wouldCreateCycle(3, 5L, boss::get)); t.setDaemon(true); t.start(); t.join(3000);
check(!t.isAlive(), "a loop that is already in the data must not hang the program");`, solution: files['OrgChart.java'] },
        learn: [['b', 'graphs-bfs-dfs'], ['b', 'wrappers-autoboxing'], ['b', 'functional-interfaces']],
        hint: 'Start at the new manager and walk up until `null`. If you meet the employee, it is a loop. Remember every id you have seen, in case the stored data already contains one.',
        answer: 'Walk up from the **new manager**. Only that chain matters, so the cost is the depth of the hierarchy, not the size of the company. `m == employeeId` compares a `Long` with a `long` and unboxes; with two `Long` objects, `==` would work up to 127 and fail afterwards. Two people changing two managers at the same moment can still create a loop; a database needs a lock for that.' } },
    { ph: '5 · Rules', n: 'The service', tag: 'SOLUTION', h: 'The finished service reads like the requirements',
      p: ['Each public method is one sentence from HR. Load, check, change a copy, save: the pattern repeats, and what differs is the rule.',
          'Look at `changeStatus`: the enum decides whether the move exists, the service adds the rule that needs other people’s records (nobody leaves while others still report to them). `raiseDepartment` computes **all** new salaries before it saves any, and hands them to `saveAll`.'],
      code: { file: 'EmployeeService.java' }, c: ['tip', 'If a method needs a comment to explain which rule it enforces, give the rule a method with a name.'],
      learn: [['b', 'solid'], ['b', 'code-smells-refactoring']], m: ['11', '8', 'maps', 'rules'] },
    { ph: '5 · Rules', n: 'Why a Clock', h: 'Your turn: explain the Clock',
      p: ['`LocalDate.now()` would have been shorter than passing a `Clock` around. A colleague asks in the review why you made it complicated.'],
      task: { k: 'text', q: 'Answer in two or three sentences: what does the injected `Clock` give us, and what goes wrong without it?',
        learn: [['b', 'java-time'], ['b', 'testing-hard-things']],
        hint: 'Imagine the test for “hired today”. It runs at 23:59:59. Then imagine a rule such as “no raise in the first six months”.',
        answer: 'The current time is an **input**, and `LocalDate.now()` hides it. With an injected `Clock`, a test uses `Clock.fixed(…)` and checks one exact date; a test of “six months later” simply gets another clock. Without it, tests depend on the day they run and fail around midnight, at month ends or in another time zone. Production passes `Clock.system(ZoneId.of("Asia/Kolkata"))`, which also makes the time zone a visible decision.' } },

    // ───────────── 6 · Reports
    { ph: '6 · Reports', n: 'Questions', tag: 'CONCEPT', h: 'Reports are functions from a list to an answer',
      p: ['HR asks: who is called *Rao*? What does each department cost? A report changes nothing, so it does not belong in the service. A **static method that takes the list** and returns the answer is easy to test and works for any repository.',
          'It loads everybody each time. With a few thousand people that is a few milliseconds, and simple. When there are millions, or when P2 has many users, the same questions move into SQL (`where`, `group by`), where only the answer travels.'],
      c: ['key', 'Separate commands, which change something, from queries, which only answer.'], learn: [['b', 'stream-pipeline'], ['b', 'collectors-deep'], ['h', 'sql', 'group-by-having']],
      add: ['rep'], fa: [['cons', 'rep', 'good', 'asks']], o: { svc: { s: '' }, rep: { s: 'good' }, note: { t: 'List<Employee> → Reports → answer. No side effects.' } }, m: ['11', '8', 'maps', 'reports'] },
    { ph: '6 · Reports', n: 'Search', h: 'Your turn: search and sort',
      p: ['Find employees whose name **or** email contains the text, ignoring case. Highest salary first; equal salaries in alphabetical order of the name.'],
      task: { k: 'code', q: 'Write `Reports.search(staff, text)`.',
        code: { given: MODEL, imports: BD, starter: J`import java.util.*;

final class Reports {
  static List<Employee> search(List<Employee> staff, String text) {
    return staff;   // TODO
  }
}`, tests: EMP + J`
var staff = List.of(emp.of(1, "Ravi Rao", Department.SALES, "40000"), emp.of(2, "Asha Rao", Department.HR, "50000"),
    emp.of(3, "Dev Shah", Department.HR, "50000"), emp.of(4, "Bina Rao", Department.HR, "50000"));
checkEq(List.of(2L, 4L, 1L), Reports.search(staff, " rao ").stream().map(Employee::id).toList(), "rao: by salary, then by name");
checkEq(List.of(3L), Reports.search(staff, "dev.shah@").stream().map(Employee::id).toList(), "matches the email too");
checkEq(List.of(), Reports.search(staff, "zzz"), "nobody found");
checkEq(4, Reports.search(staff, "").size(), "empty text finds everybody");`, solution: J`import java.util.*;

final class Reports {
  static List<Employee> search(List<Employee> staff, String text) {
    String t = text.strip().toLowerCase(Locale.ROOT);
    return staff.stream()
        .filter(e -> e.name().toLowerCase(Locale.ROOT).contains(t) || e.email().contains(t))
        .sorted(Comparator.comparing(Employee::salary).reversed().thenComparing(Employee::name))
        .toList();
  }
}` },
        learn: [['b', 'comparable-comparator'], ['b', 'stream-operations']],
        hint: '`Comparator.comparing(Employee::salary).reversed().thenComparing(Employee::name)`. The position of `reversed()` matters: it turns round everything before it.',
        answer: '`reversed()` flips the comparator built **so far**, so it has to come before `thenComparing`; at the end it would also reverse the names. The email needs no `toLowerCase`, because the record guarantees it. That is what an invariant buys.' } },
    { ph: '6 · Reports', n: 'Payroll', h: 'Your turn: payroll per department',
      p: ['The number HR computed by hand. Sum the salaries per department, without people who have left. **Every** department appears in the result, in the order of the enum, with `0.00` if it is empty.'],
      task: { k: 'code', q: 'Write `Reports.payroll(staff)`.',
        code: { given: MODEL, imports: BD, starter: J`import java.math.BigDecimal;
import java.util.*;

final class Reports {
  static Map<Department, BigDecimal> payroll(List<Employee> staff) {
    return Map.of();   // TODO
  }
}`, tests: EMP + J`
var staff = List.of(emp.of(1, "A", Department.SALES, "40000.10"), emp.of(2, "B", Department.HR, "50000"),
    emp.of(3, "C", Department.SALES, "0.20"), emp.of(4, "D", Department.HR, "70000").withStatus(Status.LEFT),
    emp.of(5, "E", Department.HR, "1").withStatus(Status.ON_LEAVE));
var p = Reports.payroll(staff);
checkEq(new BigDecimal("40000.30"), p.get(Department.SALES), "sales");
checkEq(new BigDecimal("50001.00"), p.get(Department.HR), "HR: on leave is paid, left is not");
checkEq(new BigDecimal("0.00"), p.get(Department.FINANCE), "an empty department is listed with 0.00");
checkEq(List.of(Department.values()), List.copyOf(p.keySet()), "all departments, in the order of the enum");`, solution: J`import java.math.BigDecimal;
import java.util.*;

final class Reports {
  static Map<Department, BigDecimal> payroll(List<Employee> staff) {
    var totals = new EnumMap<Department, BigDecimal>(Department.class);
    for (Department d : Department.values()) totals.put(d, new BigDecimal("0.00"));
    staff.stream().filter(e -> e.status() != Status.LEFT)
        .forEach(e -> totals.merge(e.department(), e.salary(), BigDecimal::add));
    return totals;
  }
}` },
        learn: [['b', 'special-maps'], ['b', 'reduce-collect'], ['b', 'bigdecimal-biginteger']],
        hint: 'Fill an `EnumMap` with zeros first, then `merge(department, salary, BigDecimal::add)` for each employee.',
        answer: '`EnumMap` keeps the order of the enum and starting with zeros makes empty departments visible. `groupingBy` would only contain departments that occur. Start from `new BigDecimal("0.00")`, not `BigDecimal.ZERO`: the scale of a sum is the larger one, so an empty department would otherwise print `0`.' } },
    { ph: '6 · Reports', n: 'A printed report', tag: 'SOLUTION', h: 'Everything so far, in one run',
      p: ['A small program on top of the project files: hire four people, raise a department, let one person go, print the report. It runs in your browser.',
          'Follow the last two lines. The headcount map has no `FINANCE` entry, because `groupingBy` never saw one. `payroll` lists it with `0.00`, because we asked for that explicitly. Neither is wrong; you have to know which one you are looking at.'],
      code: { name: 'ReportDemo.java', given: [...SERVICE, 'Reports.java'], src: J`import java.math.BigDecimal;
import java.time.*;

public class ReportDemo {
  public static void main(String[] args) {
    var repo = new InMemoryEmployeeRepository();
    var service = new EmployeeService(repo, Clock.fixed(Instant.parse("2026-04-01T09:00:00Z"), ZoneOffset.UTC));
    var meera = service.hire("Meera Iyer", "meera@corp.in", Department.ENGINEERING, new BigDecimal("90000"), null);
    var asha = service.hire("Asha Rao", "asha@corp.in", Department.ENGINEERING, new BigDecimal("61000.50"), meera.id());
    service.hire("Ravi Rao", "ravi@corp.in", Department.SALES, new BigDecimal("40000"), meera.id());
    var dev = service.hire("Dev Shah", "dev@corp.in", Department.HR, new BigDecimal("52000"), meera.id());

    service.raiseDepartment(Department.ENGINEERING, new BigDecimal("7.5"));
    service.changeStatus(dev.id(), Status.LEFT);
    for (Runnable bad : new Runnable[] {
        () -> service.changeManager(meera.id(), asha.id()),
        () -> service.changeStatus(meera.id(), Status.LEFT),
        () -> service.raise(dev.id(), BigDecimal.ONE) }) {
      try { bad.run(); } catch (HrException e) { System.out.println("refused: " + e.getMessage()); }
    }
    for (Employee e : Reports.search(repo.findAll(), "rao")) System.out.printf("%-10s %10s%n", e.name(), e.salary());
    System.out.println("payroll   " + Reports.payroll(repo.findAll()));
    System.out.println("headcount " + Reports.headcount(repo.findAll()));
  }
}`, out: "refused: Meera Iyer would report to themselves\nrefused: Meera Iyer still has direct reports\nrefused: Dev Shah has left the company\nAsha Rao     65575.54\nRavi Rao     40000.00\npayroll   {ENGINEERING=162325.54, SALES=40000.00, HR=0.00, FINANCE=0.00}\nheadcount {ENGINEERING=2, SALES=1}" },
      c: ['tip', 'A demo program is not a test, but it shows you at once whether the parts fit together.'], learn: [['b', 'formatting-output'], ['b', 'collectors-deep']], m: ['12', '9', 'maps', 'reports'] },

    // ───────────── 7 · CSV
    { ph: '7 · CSV', n: 'The format', tag: 'PROBLEM', h: 'Why line.split(",") is not a CSV parser',
      p: ['HR exports the spreadsheet as CSV. The first real file breaks `split`: a cell may contain a comma, and then it is wrapped in quotes. A quote inside such a cell is written twice. `split` also silently drops empty cells at the end of a line, so a missing manager changes the number of columns.',
          'In a real project you would use a library such as Apache Commons CSV. We write the parser once, because a scanner with a **state** (inside or outside quotes) is a tool you will need again, and appears in interviews.'],
      code: { name: 'Split.java', src: J`public class Split {
  public static void main(String[] args) {
    String line = "\"Rao, Asha\",asha@corp.in,HR,50000,";
    String[] cells = line.split(",");
    System.out.println(cells.length + " cells, the first is " + cells[0]);
  }
}`, out: "5 cells, the first is \"Rao" },
      c: ['warn', 'Five columns went in: a comma split one in two, and the empty last one vanished.'], learn: [['b', 'file-import-export'], ['b', 'string-api']],
      add: ['csv'], fa: [['csv', 'svc', 'good', 'hire()']], o: { rep: { s: '' }, csv: { s: 'good' }, note: { t: '"Rao, Asha",asha@corp.in,HR,50000,   →   5 cells, the last one empty' } }, m: ['12', '9', 'maps', 'CSV'] },
    { ph: '7 · CSV', n: 'Parse a line', h: 'Your turn: write the parser',
      p: ['Commas separate cells, except inside quotes. Inside quotes, `""` stands for one quote. Quotes themselves are not part of the value. A quote that is never closed is an `IllegalArgumentException`. Line breaks inside cells are not supported: one line is one record.'],
      task: { k: 'code', q: 'Write `Csv.parseLine(line)`.',
        code: { starter: J`import java.util.*;

final class Csv {
  static List<String> parseLine(String line) {
    return List.of(line.split(","));   // TODO: quotes, empty cells
  }
}`, tests: J`checkEq(List.of("a", "b", "c"), Csv.parseLine("a,b,c"), "plain cells");
checkEq(List.of("Rao, Asha", "HR"), Csv.parseLine("\"Rao, Asha\",HR"), "a comma inside quotes");
checkEq(List.of("a", "", ""), Csv.parseLine("a,,"), "empty cells at the end count");
checkEq(List.of(""), Csv.parseLine(""), "an empty line is one empty cell");
checkEq(List.of("Asha \"Ash\" Rao", "x"), Csv.parseLine("\"Asha \"\"Ash\"\" Rao\",x"), "a doubled quote is a quote");
checkEq(List.of("", "\""), Csv.parseLine("\"\",\"\"\"\""), "an empty quoted cell, and a cell that is one quote");
try { Csv.parseLine("\"open,b"); check(false, "an open quote must be refused"); } catch (IllegalArgumentException ex) { check(true, "open quote"); }`, solution: files['Csv.java'] },
        learn: [['b', 'stringbuilder-buffer'], ['b', 'if-loops'], ['x', 'RFC 4180: the CSV format', 'https://www.rfc-editor.org/rfc/rfc4180', 'IETF']],
        hint: 'Walk through the characters with a boolean `quoted` and a `StringBuilder` for the current cell. When you meet a quote inside quotes, look at the next character: another quote means “append one and skip it”, anything else means “the quoted part ends here”.',
        answer: 'A **state machine** with two states. The last cell is added after the loop, since no comma follows it; forgetting that is the usual bug. The check for `quoted` at the end turns a broken file into a clear message.' } },
    { ph: '7 · CSV', n: 'Bad lines', h: 'Your turn: one bad line in five hundred',
      p: ['Line 214 has the salary `45k`. HR was asked and said: import the rest and list the bad ones.'],
      task: { k: 'mcq', q: 'Which design follows from that answer?',
        opts: ['Handle each line on its own, collect “line 214: …” messages, return a report', 'Stop at the first error with a stack trace', 'Skip bad lines silently so the import always succeeds', 'Set the salary of bad lines to 0'],
        ans: 0, why: { 1: 'HR would fix one line per run, two hundred runs in a row.', 2: 'Then somebody is missing from the payroll and nobody knows.', 3: 'The record refuses 0, and for good reason: it would be invented data.' },
        learn: [['b', 'errors-in-practice'], ['b', 'file-import-export']],
        hint: 'What does the person at the other end need in order to fix the file in one go?',
        answer: 'Each line is a **unit of work** that succeeds or fails alone, and the result is a value: how many were imported, and a message with a **line number** for every one that was not. The alternative, all or nothing, is right when a half-imported file is worse than none, for example for bank transfers. It is a question for the customer, not for you.' } },
    { ph: '7 · CSV', n: 'Importer', h: 'Your turn: import the file',
      p: ['Columns: `name,email,department,salary,manager_email`. Line 1 is the header, blank lines are skipped, and line numbers in messages count from 1, as an editor shows them. The manager is given by email and must already be there.',
          'Use `service.hire`, so that every rule applies to imported people too. Errors look like `line 3: …`.'],
      task: { k: 'code', q: 'Write `EmployeeImporter.run(lines)`.',
        code: { given: [...SERVICE, 'Csv.java'], imports: BD, starter: J`import java.math.BigDecimal;
import java.util.*;

record ImportReport(int imported, List<String> errors) { }

class EmployeeImporter {
  private final EmployeeService service;
  private final EmployeeRepository repo;

  EmployeeImporter(EmployeeService service, EmployeeRepository repo) { this.service = service; this.repo = repo; }

  ImportReport run(List<String> lines) {
    return new ImportReport(0, List.of());   // TODO
  }
}`, tests: J`var repo = new InMemoryEmployeeRepository();
var service = new EmployeeService(repo, Clock.fixed(Instant.parse("2026-04-01T09:00:00Z"), ZoneOffset.UTC));
var report = new EmployeeImporter(service, repo).run(List.of(
    "name,email,department,salary,manager_email",
    "\"Iyer, Meera\",Meera@corp.in,hr,90000,",
    "Asha,asha@corp.in,HR,45k,",
    "",
    "Ravi,ravi@corp.in,Sales,40000,meera@corp.in",
    "Ravi Again,RAVI@corp.in,Sales,1,",
    "Dev,dev@corp.in,Marketing,100,",
    "Too,few,columns",
    "Bina,bina@corp.in,HR,100,ghost@corp.in"));
checkEq(2, report.imported(), "two good lines");
checkEq(List.of("line 3", "line 6", "line 7", "line 8", "line 9"), report.errors().stream().map(s -> s.split(":")[0]).toList(), "each bad line is reported with its number");
check(report.errors().stream().noneMatch(s -> s.endsWith("null")), "every error says what is wrong: " + report.errors());
checkEq("Iyer, Meera", repo.findById(1).orElseThrow().name(), "quoted name");
checkEq(1L, repo.findByEmail("ravi@corp.in").orElseThrow().managerId(), "the manager is found by email");
checkEq(2, repo.findAll().size(), "nothing else was stored");`, solution: files['EmployeeImporter.java'] },
        learn: [['b', 'try-catch-finally'], ['b', 'file-import-export'], ['b', 'dp-facade']],
        hint: 'A private method imports one line and throws; the loop catches `HrException | IllegalArgumentException` and adds the line number. `NumberFormatException` is an `IllegalArgumentException`, but translate it into a message HR understands.',
        answer: 'Two methods with one job each: `importLine` knows the columns, `run` knows about lines and errors. The `catch` lists exactly the exceptions that mean *bad input*. A `NullPointerException` still escapes, as it should: it would be our bug, not HR’s.' } },
    { ph: '7 · CSV', n: 'Export', h: 'Your turn: the dangerous cell',
      p: ['Writing CSV is the reverse: quote a cell when it contains a comma, a quote or a line break, and double its quotes. Now somebody has registered under the name `=HYPERLINK("http://evil.example","Payslip")`. Our export contains it, correctly quoted, and the boss opens the file in a spreadsheet program.'],
      task: { k: 'mcq', q: 'What happens, and what should `Csv.toLine` do about it?',
        opts: ['The cell is run as a formula; prefix cells that start with `=`, `+`, `-` or `@` with an apostrophe', 'Nothing, because the cell is in quotes', 'The file cannot be opened; delete such employees', 'The JVM runs the formula while exporting; use a `StringBuilder`'],
        ans: 0, why: { 1: 'Quotes only protect commas. The spreadsheet removes them and then looks at the content.', 2: 'It opens without complaint, which is the danger.', 3: 'Java only writes characters; the spreadsheet interprets them.' },
        learn: [['b', 'secure-coding'], ['b', 'file-import-export'], ['x', 'CSV injection', 'https://owasp.org/www-community/attacks/CSV_Injection', 'OWASP']],
        hint: 'Which program gives `=` a meaning?',
        answer: 'This is **CSV injection**. As with SQL and HTML, data turns into code in the program that reads it, so it has to be neutralised for **that** reader. The apostrophe makes spreadsheets treat the cell as text. It also changes the data (a number `-5` becomes text), so do it in exports for people, not in files other programs read. `Csv.toLine` in the project files does it.' } },

    // ───────────── 8 · Database
    { ph: '8 · Database', n: 'Schema', tag: 'CONCEPT', h: 'The same guarantees, now in the database',
      p: ['So far everything disappears when the program ends. A relational database keeps it, and can enforce rules itself, no matter which program writes: `not null`, `unique`, `check`, and `references` for managers that must exist.',
          'Is that not duplicated work? Partly, on purpose. The Java checks give friendly messages early. The constraints are the **last line of defence** against a second program, a manual `update`, or two requests at the same moment, which no check in Java can see.'],
      code: { title: 'SQL', name: 'employee table', src: J`create table employee (
  id          bigint generated always as identity primary key,
  name        varchar(100)  not null,
  email       varchar(200)  not null,
  department  varchar(20)   not null,          -- the enum's name, never its ordinal
  salary      numeric(12,2) not null check (salary > 0),
  hired_on    date          not null,
  manager_id  bigint        references employee(id),
  status      varchar(10)   not null,
  constraint employee_email_unique unique (email)
);` },
      c: ['warn', 'Store an enum by name. Ordinals change meaning when somebody inserts a value in the middle.'], learn: [['h', 'sql', 'constraints-keys'], ['h', 'sql', 'create-tables-types'], ['b', 'db-fundamentals-recap']],
      add: ['jdbc', 'db'], fa: [['jdbc', 'repo', 'acc2', 'implements'], ['jdbc', 'db', 'good', 'SQL']], o: { csv: { s: '' }, jdbc: { s: 'good' }, note: { t: 'Constraints hold for every program that writes to the table' } }, m: ['15', '9', 'maps + H2', 'database'] },
    { ph: '8 · Database', n: 'Parameters', h: 'Your turn: find by email, safely',
      p: ['The first draft of the finder: `"select * from employee where email = \'" + email + "\'"`. Somebody searches for `x\' or \'1\'=\'1`.'],
      task: { k: 'mcq', q: 'What is the fix, and why does it work?',
        opts: ['A `PreparedStatement` with `?`: the SQL is parsed first and the value can never become part of it', 'Remove quotes from the input with `replace`', 'Check that the input contains an `@`', 'Run the query in a transaction and roll back'],
        ans: 0, why: { 1: 'It breaks names such as O’Brien and still misses other tricks.', 2: '`x\' or \'1\'=\'1\' --@` contains one as well.', 3: 'The data has been read by then; a rollback does not un-read it.' },
        learn: [['b', 'jdbc-deep'], ['h', 'sql', 'capstone-sql-injection'], ['b', 'secure-coding']],
        hint: 'Filtering tries to recognise bad input. Which option makes it impossible for input to be SQL at all?',
        answer: 'With `where email = ?` the statement’s structure is fixed **before** the value arrives; the driver sends the value as data. You also get type conversion, and the database can reuse the plan. `?` works for values only: a table name or a sort column must come from a fixed list in your code, which you will meet again in P2.' } },
    { ph: '8 · Database', n: 'Row to object', h: 'Your turn: turn a row into an Employee',
      p: ['Every query ends in the same translation, so it gets one method. Two columns need care: `hired_on` is a `date` without time or zone, and `manager_id` may be `NULL`, which `getLong` reports as **0**.'],
      task: { k: 'code', q: 'Write `Rows.employee(rs)` for the current row. Do not call `rs.next()`: moving is the caller’s job.',
        code: { lib: H2, given: MODEL, imports: BD + ' import java.sql.*;', starter: J`import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;

final class Rows {
  static Employee employee(ResultSet rs) throws SQLException {
    return null;   // TODO
  }
}`, tests: J`try (Connection c = DriverManager.getConnection("jdbc:h2:mem:rows"); Statement s = c.createStatement()) {
  s.execute("create table employee(id bigint, name varchar(100), email varchar(200), department varchar(20), salary numeric(12,2), hired_on date, manager_id bigint, status varchar(10))");
  s.execute("insert into employee values (1, 'Meera', 'meera@corp.in', 'HR', 90000, date '2026-04-01', null, 'ACTIVE'), (2, 'Asha', 'asha@corp.in', 'SALES', 50000.5, date '2024-02-29', 1, 'ON_LEAVE')");
  try (ResultSet rs = s.executeQuery("select * from employee order by id")) {
    rs.next();
    Employee m = Rows.employee(rs);
    checkEq(new Employee(1, "Meera", "meera@corp.in", Department.HR, new BigDecimal("90000.00"), LocalDate.of(2026, 4, 1), null, Status.ACTIVE), m, "first row; NULL manager stays null");
    rs.next();
    checkEq(new Employee(2, "Asha", "asha@corp.in", Department.SALES, new BigDecimal("50000.50"), LocalDate.of(2024, 2, 29), 1L, Status.ON_LEAVE), Rows.employee(rs), "second row");
  }
}`, solution: files['Rows.java'] },
        learn: [['b', 'jdbc-deep'], ['b', 'java-time'], ['h', 'sql', 'null-logic']],
        hint: '`rs.getObject("manager_id", Long.class)` returns `null` for NULL, and `rs.getObject("hired_on", LocalDate.class)` avoids `java.sql.Date`. Enums come back with `valueOf`.',
        answer: '`getObject(column, Class)` is the modern way: it knows `java.time` and keeps `NULL` as `null`. The old way is `getLong` followed by `wasNull()`, which is easy to forget. The constructor validates the row as well: broken data in the table is noticed when it is read, not three layers later.' } },
    { ph: '8 · Database', n: 'Transaction order', h: 'Your turn: the life of a transaction',
      p: ['A department raise is 80 `UPDATE` statements. By default JDBC commits **each** of them separately.'],
      task: { k: 'order', q: 'Put the calls of a successful transaction in order.',
        items: ['`ds.getConnection()`', '`setAutoCommit(false)`', 'run every statement on this connection', '`commit()`', '`close()`, which returns it to the pool'],
        learn: [['b', 'jdbc-transactions-batch'], ['h', 'sql', 'acid'], ['b', 'connection-pooling']],
        hint: 'A transaction belongs to a connection. What must you switch off before the first statement?',
        answer: 'Connection, auto-commit off, work, commit, close. The transaction belongs to **one connection**: a helper method that fetches its own connection is outside it. If anything throws, `rollback()` takes the place of `commit()`, and `close()` still has to happen. That is the method you write next.' } },
    { ph: '8 · Database', n: 'Tx', h: 'Your turn: commit, roll back, always close',
      p: ['Write the pattern once and never again. `Tx.run(ds, work)` passes a connection to the work, commits if it returns and rolls back if it throws **anything**, then rethrows the original exception. The connection is closed in every case.'],
      task: { k: 'code', q: 'Write `Tx.run`.',
        code: { lib: H2, imports: 'import java.sql.*;', starter: J`import java.sql.Connection;
import java.sql.SQLException;
import javax.sql.DataSource;

interface SqlWork<T> { T run(Connection c) throws SQLException; }

final class Tx {
  static <T> T run(DataSource ds, SqlWork<T> work) throws SQLException {
    return work.run(ds.getConnection());   // TODO: one transaction, always closed
  }
}`, tests: J`var ds = new org.h2.jdbcx.JdbcDataSource();
ds.setURL("jdbc:h2:mem:tx;DB_CLOSE_DELAY=-1");
var opened = new ArrayList<Connection>();
var spy = (javax.sql.DataSource) java.lang.reflect.Proxy.newProxyInstance(BcTests.class.getClassLoader(), new Class<?>[] {javax.sql.DataSource.class}, (p, m, a) -> {
  Object r = m.invoke(ds, a); if (r instanceof Connection c) opened.add(c); return r; });
interface Count { int rows() throws Exception; }
Count count = () -> { try (var c = ds.getConnection(); var rs = c.createStatement().executeQuery("select count(*) from t")) { rs.next(); return rs.getInt(1); } };
try (var c = ds.getConnection()) { c.createStatement().execute("create table t(x int primary key)"); }

checkEq("done", Tx.run(spy, c -> { c.createStatement().execute("insert into t values (1), (2)"); return "done"; }), "returns the result");
checkEq(2, count.rows(), "committed");
try { Tx.run(spy, c -> { c.createStatement().execute("insert into t values (3)"); c.createStatement().execute("insert into t values (1)"); return null; }); check(false, "the exception must come out"); }
catch (SQLException ex) { checkEq("23505", ex.getSQLState(), "the original SQLException"); }
checkEq(2, count.rows(), "row 3 was rolled back with the failed row");
try { Tx.run(spy, c -> { c.createStatement().execute("insert into t values (4)"); throw new IllegalStateException("rule"); }); check(false, "the exception must come out"); }
catch (IllegalStateException ex) { checkEq("rule", ex.getMessage(), "a RuntimeException comes out unchanged"); }
checkEq(2, count.rows(), "a RuntimeException rolls back too");
checkEq(3, opened.size(), "one connection per call");
for (Connection c : opened) check(c.isClosed(), "every connection is closed");`, solution: files['Tx.java'] },
        learn: [['b', 'jdbc-transactions-batch'], ['b', 'try-with-resources'], ['b', 'dp-template-method']],
        hint: 'try-with-resources for the connection outside, an ordinary `try/catch` inside. Catch `SQLException | RuntimeException | Error`, roll back, `throw ex`.',
        answer: 'The precise rethrow keeps the original type, so callers still see a `DuplicateEmailException`. If `rollback()` fails as well, its exception is attached with `addSuppressed` instead of hiding the first one. In P2, Spring’s `@Transactional` does this job, with one famous difference: by default it does **not** roll back for checked exceptions.' } },
    { ph: '8 · Database', n: 'JDBC repository', tag: 'SOLUTION', h: 'The second implementation of the same interface',
      p: ['`save` is `saveAll` with one element, so there is a single write path and it is always transactional. `insert` asks for the generated key by column name and returns a copy with the id.',
          'The unique constraint reports SQL state `23505`. One place translates it into the `DuplicateEmailException` the rest of the program already knows. There is no “select first, then insert”: between the two, somebody else could insert the same address. Let the database decide and translate its answer.'],
      code: { file: 'JdbcEmployeeRepository.java' }, c: ['key', 'Do not ask whether you may insert. Insert, and handle the refusal.'], learn: [['b', 'jdbc-deep'], ['b', 'postgres-mysql-for-java'], ['h', 'sql', 'locking-deadlocks']] },
    { ph: '8 · Database', n: 'Contract test', tag: 'SOLUTION', h: 'One set of checks, two implementations',
      p: ['Both repositories promise the same thing, so they get the **same test**. If the in-memory version behaves differently from the database, every fast test that uses it proves nothing.',
          'The program runs one contract against both. The only difference is visible in the last line: after a rolled-back insert, H2 has used up an id, because sequences do not roll back. Gaps in ids are normal; never build a rule on ids being consecutive.'],
      code: { name: 'ContractDemo.java', lib: H2, given: [...STORE, 'Tx.java', 'Rows.java', 'JdbcEmployeeRepository.java'], src: J`import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class ContractDemo {
  static Employee person(String name) {
    return new Employee(0, name, name.toLowerCase() + "@corp.in", Department.HR, new BigDecimal("100"), LocalDate.of(2026, 4, 1), null, Status.ACTIVE);
  }
  static void require(boolean ok, String what) { if (!ok) throw new AssertionError(what); }

  static String contract(EmployeeRepository repo) {
    Employee asha = repo.save(person("Asha")), ravi = repo.save(person("Ravi"));
    require(repo.findById(asha.id()).orElseThrow().equals(asha), "what goes in comes out");
    require(repo.findByEmail(" ASHA@corp.in ").isPresent(), "email lookup ignores case");
    repo.save(ravi.withManager(asha.id()).withSalary(new BigDecimal("120.5")));
    require(repo.findById(ravi.id()).orElseThrow().salary().equals(new BigDecimal("120.50")), "update");
    try { repo.saveAll(List.of(person("Dev"), person("Asha"))); require(false, "duplicate accepted"); }
    catch (DuplicateEmailException expected) { }
    require(repo.findByEmail("dev@corp.in").isEmpty(), "saveAll is all or nothing");
    try { repo.save(person("Ghost").withId(99)); require(false, "unknown id accepted"); }
    catch (EmployeeNotFoundException expected) { }
    return "contract holds, " + repo.findAll().size() + " people, next id " + repo.save(person("Bina")).id();
  }

  public static void main(String[] args) throws Exception {
    System.out.println("memory: " + contract(new InMemoryEmployeeRepository()));
    var ds = new org.h2.jdbcx.JdbcDataSource();
    ds.setURL("jdbc:h2:mem:hr;DB_CLOSE_DELAY=-1");
    try (var c = ds.getConnection(); var s = c.createStatement()) { s.execute(JdbcEmployeeRepository.SCHEMA); }
    System.out.println("h2:     " + contract(new JdbcEmployeeRepository(ds)));
  }
}`, out: "memory: contract holds, 2 people, next id 3\nh2:     contract holds, 2 people, next id 5" },
      c: ['key', 'A fake is only useful while it passes the same tests as the real thing.'], learn: [['b', 'test-pyramid'], ['b', 'testing-hard-things']], o: { mem: { s: 'good' }, note: { t: 'One contract test, run against both implementations' } }, m: ['19', '9', 'maps + H2', 'database'] },
    { ph: '8 · Database', n: 'Two users', h: 'Your turn: two raises at the same moment',
      p: ['Two HR colleagues now run the program against the same database. Both load Asha with 50,000. One gives 10 percent, the other 5 percent, and both save.'],
      task: { k: 'mcq', q: 'What does the table contain afterwards?',
        opts: ['The result of whoever saved last: one raise is lost, without an error', '57,750: both raises, one after the other', 'The transaction fails for the second one', '50,000: they cancel each other out'],
        ans: 0, why: { 1: 'That would need the second one to read the first one’s result.', 2: 'Each transaction only contains an UPDATE; the reading happened before it.', 3: 'Nothing is rolled back here.' },
        learn: [['h', 'sys', 'lost-updates-write-skew'], ['h', 'sql', 'isolation-levels'], ['b', 'caching-locking']],
        hint: 'The new salary was computed in Java from a value read earlier. Does the `UPDATE` know that value has changed since?',
        answer: 'A **lost update**: 55,000 or 52,500, depending on who was last. Transactions alone do not help, because read and write are in different ones. The usual cure is a `version` column: `update … where id = ? and version = ?`; zero rows changed means somebody was faster. We assumed a single user in P1. P2 has many, and its phase on concurrency fixes exactly this.' } },

    // ───────────── 9 · Console
    { ph: '9 · Console', n: 'Read a command', h: 'Your turn: parse what people type',
      p: ['`hire "Asha Rao" asha@corp.in HR 50000` is a verb with four arguments. Words are separated by any amount of white space; quotes keep words together and are not part of the value. The verb is lower case, whatever was typed. An empty line gives an empty verb; an open quote is an `IllegalArgumentException`.'],
      task: { k: 'code', q: 'Write `Command.parse(line)`.',
        code: { starter: J`import java.util.*;

record Command(String verb, List<String> args) {
  static Command parse(String line) {
    var words = List.of(line.split(" "));   // TODO: quotes, several spaces, empty line
    return new Command(words.get(0), words.subList(1, words.size()));
  }
}`, tests: J`checkEq(new Command("raise", List.of("7", "10")), Command.parse("raise 7 10"), "plain words");
checkEq(new Command("hire", List.of("Asha Rao", "asha@corp.in")), Command.parse("  HIRE   \"Asha Rao\"  asha@corp.in "), "quotes and extra spaces");
checkEq(new Command("", List.of()), Command.parse("   "), "blank line");
checkEq(new Command("find", List.of("")), Command.parse("find \"\""), "an empty quoted argument counts");
checkEq(new Command("payroll", List.of()), Command.parse("payroll"), "no arguments");
try { Command.parse("hire \"Asha"); check(false, "open quote accepted"); } catch (IllegalArgumentException ex) { check(true, "open quote"); }`, solution: files['Command.java'] },
        learn: [['b', 'string-api'], ['b', 'records'], ['b', 'dp-command']],
        hint: 'The CSV scanner again, with white space instead of commas. You need a second flag, `started`, to tell “no word yet” from “an empty word in quotes”.',
        answer: 'The same state machine as in `Csv`, with the twist that several separators in a row count as one. Returning a **value** (`Command`) instead of acting right away is what makes the parser testable without a console.' } },
    { ph: '9 · Console', n: 'The app', tag: 'SOLUTION', h: 'A console that contains no rules',
      p: ['`ConsoleApp` gets a `Scanner` and a `PrintStream` instead of using `System.in` and `System.out` directly. The demo feeds it five commands; a test can do the same and read the output from a byte array.',
          'Each command ends in one call to the service or to `Reports`. That makes the class boring, which is what you want at the edge: P2 throws it away and keeps the rest.'],
      code: { name: 'ConsoleDemo.java', given: [...SERVICE, 'Reports.java', 'Command.java', 'ConsoleApp.java'], stdin: 'hire "Asha Rao" asha@corp.in hr 50000\nraise 1 45\nraise 1 10\nhire Ravi ravi@corp.in marketing 40000\nfind rao\nquit\n', src: J`import java.time.Clock;
import java.util.Scanner;

public class ConsoleDemo {
  public static void main(String[] args) {
    var repo = new InMemoryEmployeeRepository();           // one line decides where the data lives
    var service = new EmployeeService(repo, Clock.systemDefaultZone());
    new ConsoleApp(service, repo, new Scanner(System.in), System.out).run();
  }
}`, out: "#1 Asha Rao <asha@corp.in> HR 50000.00\n! a raise must be above 0 and at most 30 percent, not 45\n#1 Asha Rao <asha@corp.in> HR 55000.00\n! unknown department: marketing\n#1 Asha Rao <asha@corp.in> HR 55000.00" },
      c: ['key', '`main` is the only place that knows every class: it builds the objects and connects them.'], learn: [['b', 'ioc-di'], ['b', 'io-streams'], ['b', 'solid']],
      o: { cons: { s: 'good' }, jdbc: { s: '' }, mem: { s: '' }, note: { t: 'main wires it up: repository → service → console' } }, m: ['21', '9', 'maps + H2', 'console'] },
    { ph: '9 · Console', n: 'Where to catch', h: 'Your turn: which exceptions end the program?',
      p: ['`ConsoleApp.run` catches `HrException | IllegalArgumentException`, prints the message and reads the next command. A reviewer suggests `catch (Exception e)` to make it “more robust”.'],
      task: { k: 'mcq', q: 'What is wrong with catching everything there?',
        opts: ['Bugs and a lost database would look like typing mistakes, and the program would go on in an unknown state', 'It does not compile', 'It is much slower', '`Exception` does not include `HrException`'],
        ans: 0, why: { 1: 'It compiles without complaint.', 2: 'A catch clause costs nothing until something is thrown.', 3: '`HrException` is a `RuntimeException`, which is an `Exception`.' },
        learn: [['b', 'exception-best-practices'], ['b', 'errors-in-practice']],
        hint: 'What should happen after a `NullPointerException` in our own code? And who needs to hear about it?',
        answer: 'Catch what you can **handle**. A refused raise can be handled: say so and go on. A `NullPointerException` is our bug: it needs a stack trace in a log and somebody to fix it, not a cheerful `! null`. In `main`, one last handler may log the unexpected exception and exit with a code other than 0.' } },

    // ───────────── 10 · Wrap-up
    { ph: '10 · Wrap-up', n: 'Test plan', tag: 'CONCEPT', h: 'What the tests look like by now',
      p: ['You have been writing tests all along; the hidden ones are listed under each solved task. In a real project they are JUnit classes in `src/test/java`, and their names are HR’s sentences.',
          'Look at the proportions. Most tests need no database and no console and finish in milliseconds. That is not an accident of this small project, but a result of keeping rules away from input and output.'],
      table: [['Kind', 'What it covers', 'How many'], ['Unit', '`Status`, `Employee`, `SalaryRules`, `OrgChart`, `Csv`, `Command`', 'many'], ['Service with the in-memory repository', 'hire, raise, transfer, leave, import', 'some'], ['Contract', 'both repositories, one set of checks', 'one class'], ['End to end', 'commands in, text out', 'two or three']],
      c: ['tip', 'When a bug is reported, write the failing test first. It proves that you understood the bug.'], learn: [['b', 'junit5'], ['b', 'test-pyramid'], ['b', 'tdd']],
      m: ['21', '9', 'maps + H2', 'wrap-up'] },
    { ph: '10 · Wrap-up', n: 'Ship it', h: 'Your turn: from sources to a program HR can start',
      p: ['HR does not have an IDE. They get one file and a command. The build runs on a server, not on your laptop.'],
      task: { k: 'order', q: 'Order the steps of the release build.',
        items: ['compile `src/main/java`', 'run the tests; stop if one fails', 'package classes, a manifest with `Main-Class` and the H2 driver into one jar', 'start the jar once against an empty database (smoke test)', 'copy the jar to HR’s machine and back up the database file'],
        learn: [['b', 'maven-basics'], ['b', 'jar-javap-jshell'], ['b', 'ci-pipelines']],
        hint: 'Which step must be able to stop all the following ones? And which one checks the thing you really deliver?',
        answer: 'Compile, test, package, smoke test, deliver. The smoke test looks at the **artifact**: unit tests pass with a wrong `Main-Class` or a missing driver, the jar does not start. An ordinary `jar` contains only your classes; the driver gets in with the Maven Shade plugin, or next to it with a `Class-Path` entry.' } },
    { ph: '10 · Wrap-up', n: 'Check the promise', h: 'Your turn: which guarantees do we really have?',
      p: ['Back to the list from step 1. The program is used by one person at a time, against the H2 database.'],
      task: { k: 'multi', q: 'Which of these does the finished program guarantee? (select all that apply)',
        opts: ['No two employees with the same email, whatever the spelling', 'A salary is always a positive number with two decimals', 'A department-wide raise reaches everybody or nobody', 'Payroll totals match the stored salaries', 'You can see who changed a salary, and when'],
        ans: [0, 1, 2, 3], learn: [['b', 'encapsulation'], ['h', 'sql', 'acid'], ['b', 'specifications-auditing']],
        hint: 'For each one, name the line of code or the constraint that enforces it. For which one is there none?',
        answer: 'The first four. **History** is still missing: `save` overwrites. That needs an audit table with who, when, old and new value, written in the same transaction as the change. Being able to say precisely what your program does *not* do is a sign that you understand it.' } },
    { ph: '10 · Wrap-up', n: 'Tell the story', h: 'Your turn: “Tell me about a project of yours”',
      p: ['An interviewer has two minutes for this. Listing technologies is what everybody does.'],
      task: { k: 'text', q: 'Write four or five sentences: the problem, the structure, one decision with its alternative, one thing you would do differently for more users.',
        learn: [['b', 'career-portfolio'], ['b', 'interview-core-java']],
        hint: 'Pick a decision where you can defend both sides: in-memory repository first, records instead of setters, partial import, soft delete.',
        answer: 'For example: “A 300-person company kept staff in a spreadsheet with duplicates and wrong totals. I built a Java program with three layers: console, service, repository. Employees are **immutable records that validate themselves**, so the rest of the code never checks for bad data. I wrote the rules against an in-memory repository and added JDBC later; **one contract test runs against both**, which caught differences early. The import accepts good lines and reports bad ones with line numbers, because HR preferred that to all or nothing. For several users at once it would need optimistic locking and an audit trail, and that is what I did in the REST version.”' } },
    { ph: '10 · Wrap-up', n: 'What next', tag: 'RECAP', h: 'What you built, and what P2 adds',
      p: ['Twenty-one types, and nearly every one can be explained in a sentence. The most valuable part is not the console but the middle: a domain model and rules that know nothing about how they are called or stored.',
          'P2 puts HTTP in front and JPA behind. Some of today’s decisions will be turned round there, for good reasons: departments become a table, entities become mutable, and transactions become an annotation. You will know what each of them replaces.'],
      table: [['Decision in P1', 'Why', 'In P2'], ['Immutable record', 'valid by birth', 'JPA entity + record DTOs'], ['Repository interface', 'swap the storage', 'Spring Data writes it'], ['`Tx.run`', 'all or nothing', '`@Transactional`'], ['`HrException` family', 'refusals with a message', 'HTTP status + problem details'], ['Enum for departments', 'fixed set', 'a table'], ['One user', 'simple', '`@Version` and ETags']],
      c: ['key', 'Rules in the middle, input and output at the edges. Everything else can be replaced.'], learn: [['b', 'clean-hexagonal'], ['b', 'boot-basics']],
      o: { svc: { s: 'good' }, cons: { s: '' }, note: { t: 'Next: P2 · Employee REST API' } }, m: ['21', '9', 'maps + H2', 'done'] },
  ],
};
