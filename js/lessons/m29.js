import { lesson } from '../mk.js';
export default {
'reflection': lesson({
  min: 22,
  learn: ['Get a Class object in three ways and say what is loaded', 'Read fields, methods and constructors, also private ones', 'Create objects and call methods by name', 'Handle the exceptions, above all InvocationTargetException', 'Explain what modules and final fields forbid', 'Judge cost and alternatives'],
  met: ['Operation', 'Checked', 'Can throw'],
  boxes: [['cls', 'Class<?>', 'folder', 'the blueprint'], ['member', 'Field · Method', 'gear', 'Constructor'], ['obj', 'Object', 'db', 'target of the call'], ['guard', 'Access check', 'shield', 'private, modules']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'REFLECTION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does Jackson know your fields?',
      p: ['`mapper.readValue(json, Order.class)` returns a filled `Order`. The people who wrote Jackson have never seen your class. JUnit finds your methods with `@Test`, Spring creates your services, Hibernate fills private fields. None of these libraries contains a line with the name of your class in it. So how do they do it?',
        'With **reflection**: a program asks at run time which fields, methods and constructors a class has, and uses them by name. It is the foundation of practically all frameworks. In application code you need it rarely, but those who know it understand stack traces with `Method.invoke`, error messages about `--add-opens`, and the limits of the magic.'],
      c: ['key', 'Reflection: the class is data. Its names are strings, calls are objects.'], on: ['cls', 'member'], f: [['cls', 'member', 'good', 'getDeclaredFields()']], o: { mem: { c: ['{"id": 7}', '→ field “id”', '→ order.id = 7'], hl: [1] } }, note: 'for (Field f : Order.class.getDeclaredFields()) …', m: ['ask', '-', '-'] },
    { tag: 'CONCEPT', n: 'Class objects', h: 'Three ways to the blueprint',
      p: ['`Order.class`: the type is known when compiling; loads the class but does **not** initialize it. `order.getClass()`: the actual class of the object, so possibly a subclass or a proxy. `Class.forName("com.shop.Order")`: by name, with a `ClassNotFoundException` if it does not exist, and it runs the **static initializers**. In this way JDBC drivers used to be registered.',
        'There is one `Class` object per class **and class loader**, so you may compare with `==`. Primitive types and arrays have one too: `int.class`, `int[].class`. `getName()` gives the binary name (`com.shop.Order$Line`), `getSimpleName()` the short one, and `getTypeName()` a readable one for arrays too: `int[]` instead of `[I`.'],
      c: ['key', 'X.class does not initialize; Class.forName(name) does.'], on: ['cls'], o: { mem: { c: ['Order.class', 'o.getClass()', 'Class.forName(…)'], hl: [0, 1, 2] } }, note: 'Class.forName("java.util.ArrayList") == ArrayList.class   // true', m: ['find the class', 'name', 'ClassNotFoundException'] },
    { tag: 'CONCEPT', n: 'get or getDeclared', h: 'Public and inherited, or own and all',
      p: ['`getMethods()` returns all **public** methods, including the inherited ones, even those of `Object`. `getDeclaredMethods()` returns all methods of **this** class, including private ones, but none inherited. It is the same with fields and constructors. If you want everything, private fields of the superclass as well, go up with `getSuperclass()` in a loop; this is how Hibernate and Jackson work.',
        'Two pitfalls. The **order** is not specified, so do not build a file format on it. And the compiler generates additional, **synthetic** members: `this$0` in inner classes, bridge methods with generics, `$jacocoData` with test coverage. Filter them out with `isSynthetic()`, otherwise your test fails only on the build server.'],
      c: ['warn', 'The order of getDeclaredFields() is not guaranteed. Filter synthetic members.'], on: ['cls', 'member'], o: { mem: { c: ['getMethods: public + inherited', 'getDeclaredMethods: own, all'], hl: [0, 1] } }, note: 'for (Class<?> c = o.getClass(); c != null; c = c.getSuperclass()) …', m: ['list members', '-', '-'],
      table: [['', 'private', 'inherited'], ['getFields / getMethods', 'no', 'yes'], ['getDeclaredFields / Methods', 'yes', 'no'], ['getConstructors', 'no', 'never'], ['getDeclaredConstructors', 'yes', 'never'], ['getRecordComponents (16)', 'in declaration order', '-']] },
    { tag: 'CONCEPT', n: 'Reading and writing fields', h: 'field.get(object)',
      p: ['A `Field` is no value but a description: “the field `id` in `Order`”. For the value it needs the object: `f.get(order)`. For static fields you pass `null`. Primitive values are boxed; `getInt` avoids it. `f.set(order, 7)` writes. If the type does not fit, an `IllegalArgumentException` comes at run time: the compiler can no longer protect you.',
        'For private fields you need `f.setAccessible(true)` beforehand, otherwise `IllegalAccessException`. This applies to this **one `Field` object** and does not change the class. `trySetAccessible()` returns false instead of throwing. That private can be bypassed is no security hole in the language: private is a help for people, real separation is given by modules.'],
      c: ['key', 'A Field or Method describes the member; the object comes as the first argument.'], on: ['member', 'obj', 'guard'], f: [['member', 'obj', 'good', 'get / set']], o: { mem: { c: ['Field id', '+ order', '= 7'], hl: [0, 1] } }, note: 'Field f = Order.class.getDeclaredField("id"); f.setAccessible(true); f.set(order, 7);', m: ['read, write', 'type, access', 'NoSuchField, IllegalAccess'] },
    { tag: 'CONCEPT', n: 'Calling methods', h: 'method.invoke(object, arguments)',
      p: ['`getDeclaredMethod("discount", int.class)` searches with name **and parameter types**, exactly: `int.class` and `Integer.class` are different things. Overload resolution as in the compiler does not exist. `invoke(order, 10)` calls it, with the usual dynamic binding: if the object is a subclass which overrides it, that version runs.',
        'The result comes as `Object`, for `void` as `null`. If the method called throws an exception, it arrives wrapped in an **`InvocationTargetException`**; the real one is in `getCause()`. So whoever just logs `e.getMessage()` sees `null`. Frameworks unwrap it, and you should do so too.'],
      c: ['warn', 'InvocationTargetException is only the wrapping. Always look at getCause().'], on: ['member', 'obj'], f: [['member', 'obj', 'good', 'invoke']], bad: ['guard'], o: { mem: { c: ['invoke', '→ method throws X', '→ InvocationTargetException', 'getCause() = X'], hl: [3] } }, note: 'catch (InvocationTargetException e) { throw e.getCause(); }', m: ['call', 'number, types', 'InvocationTargetException'] },
    { tag: 'CONCEPT', n: 'Creating objects', h: 'Why frameworks want an empty constructor',
      p: ['`Order.class.getDeclaredConstructor().newInstance()` calls the constructor without parameters, even a private one after `setAccessible`. The older `Class.newInstance()` has been deprecated since Java 9, because it passes on checked exceptions unwrapped. If the empty constructor is missing, there is a `NoSuchMethodException: Order.<init>()`.',
        'This is the reason for the rule that JPA entities need an empty constructor: Hibernate first creates the object and then fills the fields. Spring works differently and looks for the constructor with the dependencies. With **records** you take `getRecordComponents()`, which are in the declared order, and with them find the canonical constructor. So JSON libraries need no empty constructor there.'],
      c: ['tip', '`<init>` in an error message means constructor, `<clinit>` static initializer.'], on: ['cls', 'member', 'obj'], f: [['member', 'obj', 'good', 'newInstance']], o: { mem: { c: ['<init>() → empty object', '→ fill fields'], hl: [0] } }, note: 'type.getDeclaredConstructor().newInstance()', m: ['create', 'constructor present', 'NoSuchMethod, Instantiation'], v: 'records: 16' },
    { tag: 'CODE', n: 'A mini mapper', h: 'Forty lines, and you understand Jackson',
      p: ['On the right there are two functions. `toJson` walks through the class hierarchy, reads every field which is neither static nor transient nor synthetic, and writes name and value. `fromMap` creates an object by the empty constructor and sets the fields by name, with a conversion to the field’s type. Records get their own way through the components.',
        'What distinguishes Jackson from this is work, not magic: it **remembers** per class what it has found (the reflection is done once), calls getters rather than fields, handles generics, cycles and dates, and reads annotations such as `@JsonProperty`. The second tab shows the typical errors with their messages.'],
      c: ['tip', 'Search once per class and keep the result. Searching costs far more than calling.'], on: ['cls', 'member', 'obj'], o: { mem: { c: ['Order', '→ fields', '→ {"id": 7, "customer": "Anna"}'], hl: [2] } }, note: 'if (Modifier.isStatic(f.getModifiers()) || f.isSynthetic()) continue;', m: ['read all', '-', '-'] },
    { tag: 'CONCEPT', n: 'Generics', h: 'What is left despite erasure',
      p: ['Objects do not know their type argument: a `List<String>` is at run time just a list. But **declarations** are kept in the class file. `field.getGenericType()` returns a `ParameterizedType` for `List<Order> orders`, and `getActualTypeArguments()[0]` is `Order.class`. The same goes for method parameters, return types and superclasses.',
        'That is why Spring can inject a `List<PaymentMethod>` with the right beans, and why Jackson needs a trick for a local variable: `new TypeReference<List<Order>>() {}` is an anonymous **subclass**, and in its superclass the type argument is recorded for ever. This pattern is called the super type token.'],
      c: ['key', 'Erasure applies to objects. Fields, parameters and superclasses keep their type arguments.'], on: ['member', 'cls'], o: { mem: { c: ['object: List', 'field: List<Order>', 'TypeReference<List<Order>>(){}'], hl: [1, 2] } }, note: '((ParameterizedType) f.getGenericType()).getActualTypeArguments()[0]', m: ['read types', '-', 'TypeNotPresent'] },
    { tag: 'PROBLEM', n: 'Modules', h: 'InaccessibleObjectException',
      p: ['`setAccessible(true)` on `String.value` fails: “Unable to make field private final byte[] java.lang.String.value accessible: module java.base does not "opens java.lang" to unnamed module”. Since Java 9 a module decides which packages may be entered with deep reflection; from 16 on this has been enforced for the JDK by default, and since 17 there is no longer a global switch.',
        'It usually strikes **old libraries**: Lombok, ByteBuddy, Mockito or Spring in versions which do not match the JDK. The right solution is an update. The plaster is `--add-opens java.base/java.lang=ALL-UNNAMED` in the start command, also in the test configuration. Between your own classes on the classpath nothing changes: they all lie in one and the same open module.'],
      c: ['warn', '--add-opens is a plaster. Update the library that needs it.'], bad: ['guard'], on: ['member'], f: [['member', 'guard', 'bad', 'module closed']], o: { mem: { c: ['String.value', 'java.base', 'not open ✗'], hl: [2] } }, note: '--add-opens java.base/java.lang=ALL-UNNAMED', m: ['setAccessible', 'module', 'InaccessibleObjectException'], v: 'closed by default: 16' },
    { tag: 'VERSION', n: 'final fields', h: 'Changing final, and why this is coming to an end',
      p: ['Reflection may overwrite an **instance field** that is `final`, after `setAccessible(true)`. Deserializers do so. It does not work with `static final`, records and hidden classes: `IllegalAccessException: Can not set final int field … to java.lang.Integer`. And even if it succeeds, others may still see the old value, if the compiler had inserted a constant.',
        'Since **Java 26** (JEP 500) the JVM warns: “Final field name in class … has been mutated reflectively”. A future version will forbid it, unless you permit it with `--enable-final-field-mutation`. The reason: final shall really mean final, so that the JIT may rely on it. The way out for libraries is the constructor, or records.'],
      c: ['key', 'final is becoming final: warnings since 26, later an error.'], bad: ['guard'], o: { mem: { c: ['instance final: works, warning in 26', 'static final ✗', 'record ✗'], hl: [0] } }, note: 'WARNING: Mutating final fields will be blocked in a future release …', m: ['set on final', 'kind of class', 'IllegalAccessException'], v: 'warning: 26' },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Expensive is the search, not the call',
      p: ['Looking up a method with `getMethod` costs some hundred nanoseconds and creates a **copy** of the `Method` object each time. `invoke` itself has been based on method handles since Java 18 (JEP 416) and costs a few nanoseconds, plus the array for the arguments and boxing. If the `Method` is in a `static final` field, the JIT can even inline it.',
        'What remains lost is safety. The compiler checks nothing, renaming in the IDE does not find the string, “unused” code is deleted although the framework calls it, and native image does not see it. So in application code there is nearly always something better: an interface, a `Map<String, Supplier<…>>`, a `switch` on a sealed type, method references.'],
      c: ['tip', 'First ask: would an interface or a map of lambdas do it as well?'], on: ['member'], bad: [], o: { mem: { c: ['getMethod: 300 ns', 'invoke: ≈ 5 ns', 'direct: < 1 ns'], hl: [0] } }, note: 'static final Method M = …;   // search once, call often', m: ['call', 'at run time', 'instead of at compile time'], v: 'based on method handles: 18' },
    { tag: 'CASE', n: 'Testing private methods', h: 'One may, but one should not',
      p: ['A favourite question: “How do you test a private method?” With `getDeclaredMethod`, `setAccessible(true)` and `invoke` it is possible. But then the test depends on a name that nobody expects to matter: each refactoring breaks it, although the behaviour is still right. Spring’s `ReflectionTestUtils.setField` has the same problem.',
        'Better: test it through the public method. If this is too laborious, the private method obviously contains a concept of its own: move it into its own small class, where it is public and easy to test. Reflection in a test is at most legitimate for old code which you cannot change yet, or to check a **rule**, such as “no field is annotated with `@Autowired`” (ArchUnit does this better).'],
      c: ['tip', 'A private method which needs its own test wants to be a class of its own.'], on: ['member'], bad: ['obj'], o: { mem: { c: ['reflection: depends on the name', 'public method: stable', 'class of its own: best'], hl: [2] } }, note: 'PriceRounding.round(…)   instead of   invoke("round")', m: ['-', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about reflection',
      p: ['“What is reflection, and where is it used?” Examining and using classes at run time; dependency injection, ORM, JSON, test runners, proxies. “Can a singleton be broken with it?” Yes: make the private constructor accessible and create a second instance. Protection: an **enum**; `newInstance` refuses with “Cannot reflectively create enum objects”.',
        '“What is the difference between `getMethod` and `getDeclaredMethod`?” Public and inherited against own and private. “What disadvantages are there?” No check by the compiler, slower search, breaks encapsulation, hindered by modules and native image. “Does it see annotations?” Only those with `RetentionPolicy.RUNTIME`; that is the next lesson.'],
      c: ['key', 'An enum is the only singleton which is also safe against reflection.'], on: ['cls', 'member', 'guard'], o: { mem: { c: ['private constructor', 'setAccessible(true)', 'second “singleton”'], hl: [2] } }, note: 'IllegalArgumentException: Cannot reflectively create enum objects', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Reflection in one table',
      p: ['You now know what is behind a framework: find, remember, call. Nothing more.',
        'How does it know **what** it should do with the things found? From annotations, the subject of the next lesson.'],
      c: ['key', 'Search once, unwrap exceptions, respect modules, prefer an interface.'], on: ['cls', 'member', 'obj', 'guard'], note: 'Class → member → setAccessible → get / set / invoke', m: ['-', '-', '-'],
      table: [['Task', 'Call', 'Typical exception'], ['Class by name', 'Class.forName(n)', 'ClassNotFoundException'], ['Find a method', 'getDeclaredMethod(n, types…)', 'NoSuchMethodException'], ['Open a private one', 'setAccessible(true)', 'InaccessibleObjectException'], ['Call', 'invoke(obj, args…)', 'InvocationTargetException'], ['Create', 'getDeclaredConstructor().newInstance()', 'NoSuchMethodException'], ['Write final', 'set(obj, v)', 'IllegalAccessException (static, record)']] },
  ],
  code: { title: 'JAVA', name: 'MiniMapper.java', noviz: true, src: `import java.lang.reflect.*;
import java.util.*;

class Entity { private long id; }
class Order extends Entity {
    static int count = 0;                       // static: is skipped
    private String customer;
    private int items;
    private transient String secret = "x";      // transient: is skipped
}
record Point(int x, int y) { }

public class Main {
    static List<Field> fields(Class<?> type) {
        LinkedList<Field> all = new LinkedList<>();
        for (Class<?> c = type; c != Object.class; c = c.getSuperclass()) {
            List<Field> own = new ArrayList<>();
            for (Field f : c.getDeclaredFields()) {
                int m = f.getModifiers();
                if (Modifier.isStatic(m) || Modifier.isTransient(m) || f.isSynthetic()) continue;
                f.setAccessible(true);
                own.add(f);
            }
            all.addAll(0, own);                 // superclass first
        }
        return all;
    }

    static String toJson(Object o) throws IllegalAccessException {
        StringJoiner j = new StringJoiner(", ", "{", "}");
        for (Field f : fields(o.getClass())) {
            Object v = f.get(o);
            j.add("\\"" + f.getName() + "\\": " + (v instanceof String ? "\\"" + v + "\\"" : v));
        }
        return j.toString();
    }

    static <T> T fromMap(Map<String, ?> data, Class<T> type) throws ReflectiveOperationException {
        if (type.isRecord()) {                  // components are in the declared order
            RecordComponent[] rc = type.getRecordComponents();
            Class<?>[] types = Arrays.stream(rc).map(RecordComponent::getType).toArray(Class<?>[]::new);
            Object[] values = Arrays.stream(rc).map(c -> data.get(c.getName())).toArray();
            return type.getDeclaredConstructor(types).newInstance(values);
        }
        Constructor<T> c = type.getDeclaredConstructor();
        c.setAccessible(true);
        T o = c.newInstance();                  // create empty, then fill
        for (Field f : fields(type))
            if (data.containsKey(f.getName())) f.set(o, data.get(f.getName()));
        return o;
    }

    public static void main(String[] args) throws Exception {
        Order order = fromMap(Map.of("id", 7L, "customer", "Anna", "items", 3), Order.class);
        System.out.println(toJson(order));
        System.out.println(fromMap(Map.of("x", 1, "y", 2), Point.class));
    }
}`, out: `{"id": 7, "customer": "Anna", "items": 3}
Point[x=1, y=2]` },
  codes: [
    { title: 'JAVA', name: 'Errors.java', noviz: true, local: 'exception messages differ in the browser JVM', src: `import java.lang.reflect.*;

public class Main {
    static class Account {
        private static final String BANK = "B1";
        private int balance = 10;
        private int withdraw(int n) {
            if (n > balance) throw new IllegalStateException("only " + balance);
            return balance -= n;
        }
    }
    enum Single { INSTANCE }
    interface Task { Object run() throws Exception; }

    static void attempt(String what, Task t) {
        try { System.out.println(what + ": " + t.run()); }
        catch (InvocationTargetException e) { System.out.println(what + ": " + e + " ← " + e.getCause()); }
        catch (Exception e) { System.out.println(what + ": " + e.getClass().getSimpleName() + ": " + e.getMessage().split(" to unnamed")[0]); }
    }

    public static void main(String[] args) throws Exception {
        Account a = new Account();
        Method m = Account.class.getDeclaredMethod("withdraw", int.class);
        attempt("call", () -> m.invoke(a, 4));
        attempt("the method throws", () -> m.invoke(a, 100));
        attempt("wrong type", () -> m.invoke(a, "4"));
        attempt("Integer is not int", () -> Account.class.getDeclaredMethod("withdraw", Integer.class));
        attempt("private is not public", () -> Account.class.getMethod("withdraw", int.class));
        attempt("static final", () -> { Field f = Account.class.getDeclaredField("BANK"); f.setAccessible(true); f.set(null, "B2"); return "?"; });
        attempt("second enum", () -> { Constructor<?> c = Single.class.getDeclaredConstructors()[0]; c.setAccessible(true); return c.newInstance("X", 1); });
        attempt("into the JDK", () -> { String.class.getDeclaredField("value").setAccessible(true); return "?"; });
    }
}`, out: `call: 6
the method throws: java.lang.reflect.InvocationTargetException ← java.lang.IllegalStateException: only 6
wrong type: IllegalArgumentException: argument type mismatch
Integer is not int: NoSuchMethodException: Main$Account.withdraw(java.lang.Integer)
private is not public: NoSuchMethodException: Main$Account.withdraw(int)
static final: IllegalAccessException: Can not set static final java.lang.String field Main$Account.BANK to java.lang.String
second enum: IllegalArgumentException: Cannot reflectively create enum objects
into the JDK: InaccessibleObjectException: Unable to make field private final byte[] java.lang.String.value accessible: module java.base does not "opens java.lang"` },
    { title: 'JAVA', name: 'TypeTokens.java', noviz: true, src: `import java.lang.reflect.*;
import java.util.*;

abstract class TypeRef<T> {                          // like Jackson’s TypeReference
    Type type() { return ((ParameterizedType) getClass().getGenericSuperclass()).getActualTypeArguments()[0]; }
}
class Shop { List<String> names; Map<String, Integer> stock; List raw; }

public class Main {
    public static void main(String[] args) throws Exception {
        for (String n : List.of("names", "stock", "raw")) {
            Type t = Shop.class.getDeclaredField(n).getGenericType();
            System.out.println(n + ": " + (t instanceof ParameterizedType p ? Arrays.toString(p.getActualTypeArguments()) : "no type arguments"));
        }
        System.out.println(new TypeRef<List<Integer>>() { }.type());
        System.out.println(new ArrayList<String>().getClass() == new ArrayList<Integer>().getClass());
    }
}`, out: `names: [class java.lang.String]
stock: [class java.lang.String, class java.lang.Integer]
raw: no type arguments
java.util.List<java.lang.Integer>
true` },
  ],
  quiz: [
    ['A method called by `invoke` throws an `IllegalStateException`. What arrives?', ['IllegalStateException directly', 'InvocationTargetException with the cause IllegalStateException', 'IllegalAccessException', 'Nothing, it is swallowed'], 1, 'Look at getCause().'],
    ['Which call returns private methods of the class itself?', ['getMethods()', 'getPublicMethods()', 'getDeclaredMethods()', 'getAllMethods()'], 2, 'But no inherited ones.'],
    ['Why do JPA entities need a constructor without parameters?', ['The provider creates an empty object by reflection and then fills the fields', 'For serialization', 'Because of equals', 'The compiler demands it'], 0, 'getDeclaredConstructor().newInstance().'],
  ],
  cheat: ['X.class (no initialization) · o.getClass() · Class.forName(n) (initializes).', 'getX: public + inherited. getDeclaredX: own, private too.', 'Order not guaranteed; filter isSynthetic().', 'setAccessible(true) per object; modules can refuse (--add-opens).', 'InvocationTargetException → getCause().', 'Search once, keep the Method; invoke costs only a few ns.', 'final: instance fields with a warning since 26; static final and records never.'],
}),
'annotations': lesson({
  min: 21,
  learn: ['Say what an annotation is and, above all, what it does not do', 'Choose retention and target correctly', 'Define annotations of your own with elements and defaults', 'Read annotations by reflection, inherited and repeated ones too', 'Explain meta-annotations and composed annotations in Spring', 'Build a small validator driven by annotations'],
  met: ['Annotation', 'Lives until', 'Read by'],
  boxes: [['src', 'Source code', 'doc', '@Override'], ['clsf', 'Class file', 'folder', 'CLASS'], ['rt', 'Run time', 'server', 'RUNTIME'], ['reader', 'Reader', 'eye', 'compiler, framework']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ANNOTATIONS', c: ['@?'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '@Transactional is there, and nothing happens',
      p: ['A developer writes `@Transactional` on a method of a class created with `new`. No transaction, no error message. Another one defines `@Audited` for themselves, puts it on ten methods and wonders why no audit log appears. Both have the same picture in mind: the annotation **does** something.',
        'It does nothing. An annotation is a **label**, a piece of data attached to the code. The effect always comes from somebody who reads it: the compiler, an annotation processor, a framework at run time. If the reader is absent, or does not get hold of the object, the label is without meaning. This one sentence explains half of all “Spring does not work” questions.'],
      c: ['key', 'Annotations have no behaviour. Always ask: who reads this, and when?'], bad: ['reader'], on: ['src'], o: { mem: { c: ['@Transactional', 'reader: Spring proxy', 'new OrderService() → no reader'], hl: [2] } }, note: 'new OrderService().save();   // nobody reads @Transactional here', m: ['@Transactional', 'run time', 'nobody'] },
    { tag: 'CONCEPT', n: 'The built-in ones', h: 'Annotations the compiler itself reads',
      p: ['`@Override`: the compiler checks that something is really overridden; without it a typing error such as `equals(Order o)` would quietly be an overload. `@Deprecated(since = "3", forRemoval = true)`: a warning for callers. `@SuppressWarnings("unchecked")`: suppresses warnings, as locally as possible and with a reason. `@FunctionalInterface`: exactly one abstract method.',
        '`@SafeVarargs` promises that a method with generic varargs does nothing dangerous. These are small, but they show the pattern: **a label plus a reader**, here javac. `@Deprecated` is moreover visible at run time, `@Override` is not: in the class file it no longer exists.'],
      c: ['tip', 'Write @Override everywhere. It turns a silent bug into a compiler error.'], on: ['src', 'reader'], f: [['src', 'reader', 'good', 'javac']], o: { mem: { c: ['@Override', '@Deprecated', '@SuppressWarnings', '@FunctionalInterface'], hl: [0] } }, note: '@Override public boolean equals(Order o) { … }   // compile error: good!', m: ['@Override', 'source code', 'javac'] },
    { tag: 'THEORY', n: 'Retention', h: 'How long does the label stick?',
      p: ['`@Retention` has three levels. `SOURCE`: thrown away by the compiler, for `@Override` and for annotation processors such as Lombok. `CLASS`: in the class file, but not visible for reflection; for tools that read bytecode. `RUNTIME`: visible by reflection, for Spring, JPA, JUnit, Jackson.',
        'The trap: the **default is CLASS**, which hardly anybody wants. If you define an annotation and forget `@Retention(RUNTIME)`, `isAnnotationPresent` returns `false`, without any error. This is the most frequent mistake with annotations of one’s own, and a popular exam question.'],
      c: ['warn', 'Without @Retention(RUNTIME) reflection does not see your annotation. The default is CLASS.'], on: ['src', 'clsf', 'rt'], f: [['src', 'clsf', 'good', 'CLASS'], ['clsf', 'rt', 'good', 'RUNTIME']], o: { mem: { c: ['SOURCE', 'CLASS (default)', 'RUNTIME'], hl: [1] } }, note: '@Retention(RetentionPolicy.RUNTIME) @interface Audited { }', m: ['your own', 'as defined', 'reflection: only RUNTIME'],
      table: [['Retention', 'in the .class?', 'by reflection?', 'Example'], ['SOURCE', 'no', 'no', '@Override, @Getter (Lombok)'], ['CLASS (default)', 'yes', 'no', '@NonNull of some tools'], ['RUNTIME', 'yes', 'yes', '@Entity, @Test, @Service']] },
    { tag: 'CONCEPT', n: 'Defining', h: '@interface, elements, defaults',
      p: ['`@interface Audited { String value() default ""; int level() default 1; Class<?>[] groups() default {}; }`. The elements look like methods. Permitted types: primitive types, `String`, `Class`, enums, other annotations, and arrays of these. No `null`, no objects, no lists. The values must be **constants**, as they are in the class file.',
        'If the only element given is called `value`, the name may be left out: `@Audited("save")`. Single-element arrays need no braces. Since no null is allowed, libraries use special values such as `""` or `void.class` for “not specified”. This is where odd defaults come from, such as `ValueConstants.DEFAULT_NONE` in Spring.'],
      c: ['key', 'Elements are constants: primitive, String, Class, enum, annotation, or arrays of them.'], on: ['src'], o: { mem: { c: ['value()', 'level() default 1', 'groups() default {}'], hl: [0] } }, note: '@Audited("save")   ·   @Audited(value = "save", level = 2)', m: ['@Audited', 'as defined', '-'] },
    { tag: 'CONCEPT', n: 'Target', h: 'Where may it stand?',
      p: ['`@Target({METHOD, TYPE})` restricts the places: `TYPE`, `FIELD`, `METHOD`, `PARAMETER`, `CONSTRUCTOR`, `LOCAL_VARIABLE`, `ANNOTATION_TYPE`, `PACKAGE`, `MODULE`, `RECORD_COMPONENT`. Anywhere else there is a compiler error. Without `@Target` it is permitted nearly everywhere. A narrow target is a kindness to the users: errors show up when typing.',
        '`TYPE_USE` (Java 8) is special: the annotation belongs to the **type**, not to the declaration: `List<@NotBlank String>`, `@Nullable String[]`. Bean Validation can thus check the elements of a list, and tools such as the Checker Framework or NullAway check null. With **records** an annotation on a component travels to the field, accessor and constructor parameter, as far as its target permits.'],
      c: ['tip', 'Choose the target as narrow as possible. The compiler then finds wrong places.'], on: ['src', 'reader'], o: { mem: { c: ['@Min(1) int items', 'List<@NotBlank String>'], hl: [1] } }, note: 'record Order(@Min(1) int items, List<@NotBlank String> names) { }', m: ['placement', '-', 'javac'], v: 'TYPE_USE: 8 · RECORD_COMPONENT: 16' },
    { tag: 'CONCEPT', n: 'Reading', h: 'From the label to the action',
      p: ['`method.isAnnotationPresent(Audited.class)`, `method.getAnnotation(Audited.class)` returns the annotation or `null`, and then `a.value()`. All elements that can carry annotations implement `AnnotatedElement`: class, method, field, parameter, package. An annotation at run time is, by the way, an **interface**, and the object behind it a dynamic proxy.',
        'So a complete annotation-driven framework has three parts: the label (`@interface`), the reader (reflection loop), and the **occasion** at which the reader gets a chance. JUnit has the test run, Spring the creation of the bean. If you build something of your own, the third part is the actual question: who calls my reader?'],
      c: ['key', 'Label + reader + occasion. If one of the three is missing, nothing happens.'], on: ['rt', 'reader'], f: [['rt', 'reader', 'good', 'getAnnotation']], o: { mem: { c: ['label', 'reader', 'occasion'], hl: [2] } }, note: 'Audited a = m.getAnnotation(Audited.class); if (a != null) log(a.value());', m: ['@Audited', 'RUNTIME', 'your code'] },
    { tag: 'CODE', n: 'A validator', h: 'Bean Validation in 30 lines',
      p: ['On the right: `@NotBlank`, `@Range(min, max)`, and a `Validator` that goes over the fields, looks for annotations and collects messages. Using it looks like Jakarta Validation: `@Range(min = 1, max = 99) int items`. Hibernate Validator works on the same principle, only with caching, groups, nested objects and messages in many languages.',
        'Notice how the rule is **at the data** and not scattered over `if` statements in the services. The same rule can be read by others as well: OpenAPI generates from it the description of the interface, Hibernate the column’s `NOT NULL`. This is the actual strength of annotations: one statement, several readers.'],
      c: ['tip', 'One statement, several readers: validation, database schema, API documentation.'], on: ['src', 'rt', 'reader'], o: { mem: { c: ['name: must not be blank', 'items: must be 1..99'], hl: [0, 1] } }, note: '@Range(min = 1, max = 99) int items;', m: ['@Range', 'RUNTIME', 'Validator'] },
    { tag: 'CONCEPT', n: 'Inheritance', h: 'Are annotations inherited?',
      p: ['With classes only if the annotation itself carries `@Inherited`, and then only from superclass to subclass, **not** from interfaces. On methods never: if you override a method, the new one has no annotation. `getDeclaredAnnotations()` ignores the inherited ones altogether.',
        'Frameworks have their own rules. Spring’s `AnnotatedElementUtils.findMergedAnnotation` searches in superclasses and interfaces too; so `@Transactional` on an interface works with Spring, although Java itself would not find it. Never rely on your feeling here: look into the documentation of the reader, as only it determines the meaning.'],
      c: ['warn', 'An overriding method does not inherit any annotation, not even with @Inherited.'], bad: ['rt'], on: ['reader'], o: { mem: { c: ['class: with @Inherited', 'interface: no', 'method: no'], hl: [1, 2] } }, note: '@Inherited @Retention(RUNTIME) @Target(TYPE) @interface Monitored { }', m: ['@Inherited', 'RUNTIME', 'classes only'] },
    { tag: 'CONCEPT', n: 'Repeatable', h: 'The same annotation several times',
      p: ['`@Schedule("08:00") @Schedule("18:00")` requires `@Repeatable(Schedules.class)` and a **container** `@interface Schedules { Schedule[] value(); }`. The compiler packs both into the container. That is why `getAnnotation(Schedule.class)` returns `null` as soon as there are two. The right call is `getAnnotationsByType(Schedule.class)`: it looks into the container as well.',
        'The container needs at least the same retention and no wider target, otherwise the compiler complains. Before Java 8 one had to write the container by hand, as you still see in old JPA code: `@NamedQueries({@NamedQuery(…), @NamedQuery(…)})`.'],
      c: ['warn', 'With repeatable annotations always use getAnnotationsByType, never getAnnotation.'], on: ['rt', 'reader'], o: { mem: { c: ['@Schedule ×1 → Schedule', '@Schedule ×2 → Schedules{…}'], hl: [1] } }, note: 'm.getAnnotationsByType(Schedule.class).length   // 2', m: ['@Schedule', 'RUNTIME', 'ByType'], v: 'Java 8' },
    { tag: 'THEORY', n: 'Meta-annotations', h: 'How @RestController works',
      p: ['Annotations on annotations are called meta-annotations. `@Retention` and `@Target` are such. Java itself does not draw any further conclusions: whether a class with `@Service` also “is” a `@Component`, Java does not know. **Spring** knows, because its reader looks at the annotations of the annotation: `@Service` carries `@Component`.',
        'From this you can build **composed annotations**: `@RestController` = `@Controller` + `@ResponseBody`; `@SpringBootApplication` = three in one. For your own project: `@Service @Transactional(readOnly = true) @interface QueryService {}`. With `@AliasFor` elements are passed through, such as `path` in `@GetMapping` to `@RequestMapping`. This works only with Spring’s reader.'],
      c: ['tip', 'Three annotations that always appear together deserve a composed one of your own.'], on: ['reader', 'rt'], f: [['reader', 'rt', 'good', 'look deeper']], o: { mem: { c: ['@QueryService', '→ @Service → @Component', '→ @Transactional(readOnly)'], hl: [0] } }, note: '@Service @Transactional(readOnly = true) @Retention(RUNTIME) @interface QueryService {}', m: ['@QueryService', 'RUNTIME', 'Spring'] },
    { tag: 'PROBLEM', n: 'Why it does not work', h: 'Five reasons for an annotation without effect',
      p: ['(1) The reader does not know the object: created with `new` rather than by Spring. (2) The call does not go through the reader: `this.save()` within the same class bypasses the proxy. (3) The method is `private` or `final`, so the proxy cannot override it. (4) `@Retention` is missing in your own annotation.',
        '(5) The reader is not switched on at all: `@Scheduled` without `@EnableScheduling`, `@Async` without `@EnableAsync`, `@Valid` forgotten in front of the parameter, `@Cacheable` without a cache starter. In none of these five cases is there an error message. So go through the chain: label there, reader active, does the reader get hold of the object, does the call go through it?'],
      c: ['key', 'No error message is the norm: an unread label is not an error.'], bad: ['reader', 'rt'], o: { mem: { c: ['new instead of bean', 'this.call()', 'private/final', 'Retention', '@Enable… missing'], hl: [1] } }, note: 'public void a() { this.b(); }   @Transactional public void b() { … }   // no transaction', m: ['any', '-', 'reader missing'] },
    { tag: 'TRADE-OFF', n: 'Annotations or code?', h: 'When too much is in the labels',
      p: ['Annotations are good for **declarations**: what something is, which rule applies, cross-cutting concerns such as transactions, security, validation. They are short, close to the code, and can be evaluated by tools. They are bad for **logic**: values must be constants, there is no debugger, no types beyond String, and SpEL expressions such as `@PreAuthorize("@perm.check(#o, \'X\') and …")` are programs in a string.',
        'If you need three lines of string in an annotation, write a method. And mind the coupling: an entity with the annotations of JPA, Jackson, Validation and Lombok has four masters. A separate DTO solves this. Configuration that differs per environment (URLs, limits) belongs in properties and not in an annotation, which would have to be compiled anew.'],
      c: ['tip', 'Declaration: annotation. Decision with conditions: code. Differs per environment: configuration.'], on: ['src'], bad: ['reader'], o: { mem: { c: ['@Transactional ✓', '@Min(1) ✓', '40 characters of SpEL ✗'], hl: [2] } }, note: '@Scheduled(cron = "\\${report.cron}")   // at least the value from configuration', m: ['-', '-', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about annotations',
      p: ['“Write an annotation of your own.” `@Retention(RUNTIME)`, `@Target(METHOD)`, `@interface`, an element with a default, and **the reader as well**: aspect, interceptor or reflection. Those who forget the last one have not understood the subject. “What is the default retention?” CLASS.',
        '“Difference between `@Component` and `@Service`?” For Spring’s scan none, a meta-annotation; a statement about the role. “Marker interface or annotation?” The interface (`Serializable`) is a type, which the compiler can demand as a parameter; the annotation can carry values and stand on methods and fields as well. “Can an annotation extend another one?” No, `@interface` knows no inheritance; only composition.'],
      c: ['key', 'For your own annotation always deliver the reader too, e.g. an aspect.'], on: ['src', 'rt', 'reader'], o: { mem: { c: ['@Retention', '@Target', 'elements', 'reader!'], hl: [3] } }, note: '@Around("@annotation(audited)") Object log(ProceedingJoinPoint p, Audited audited)', m: ['own', 'RUNTIME', 'aspect'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The annotations on annotations',
      p: ['Label, reader, occasion. With this chain you can explain every annotation in the Java world.',
        'One reader we have only mentioned so far works during compilation and writes new source code. The next lesson is about it: annotation processing, Lombok and MapStruct.'],
      c: ['key', 'RUNTIME for frameworks, SOURCE for compiler and processors, the default CLASS for hardly anyone.'], on: ['src', 'clsf', 'rt', 'reader'], note: '@Retention(RUNTIME) @Target(METHOD) @interface Audited { String value() default ""; }', m: ['-', '-', '-'],
      table: [['Meta-annotation', 'Determines', 'Default'], ['@Retention', 'how long it is kept', 'CLASS'], ['@Target', 'where it may stand', 'nearly everywhere'], ['@Inherited', 'subclasses inherit it (classes only)', 'no'], ['@Repeatable', 'several times at one place', 'no'], ['@Documented', 'appears in the Javadoc', 'no']] },
  ],
  code: { title: 'JAVA', name: 'Validator.java', noviz: true, src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.FIELD)
@interface NotBlank { String message() default "must not be blank"; }

@Retention(RetentionPolicy.RUNTIME) @Target(ElementType.FIELD)
@interface Range { int min() default 0; int max(); }

class Order {
    @NotBlank String customer;
    @Range(min = 1, max = 99) int items;
    @NotBlank(message = "currency is missing") String currency;
    Order(String customer, int items, String currency) { this.customer = customer; this.items = items; this.currency = currency; }
}

class Validator {                                        // the reader
    static List<String> validate(Object o) throws IllegalAccessException {
        List<String> errors = new ArrayList<>();
        for (Field f : o.getClass().getDeclaredFields()) {
            f.setAccessible(true);
            Object v = f.get(o);
            NotBlank nb = f.getAnnotation(NotBlank.class);
            if (nb != null && (v == null || v.toString().isBlank())) errors.add(f.getName() + ": " + nb.message());
            Range r = f.getAnnotation(Range.class);
            if (r != null && v instanceof Integer n && (n < r.min() || n > r.max()))
                errors.add(f.getName() + ": " + n + " is not in " + r.min() + ".." + r.max());
        }
        Collections.sort(errors);
        return errors;
    }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Order bad = new Order(" ", 120, null);           // the labels alone prevent nothing
        System.out.println("created without complaint: items=" + bad.items);
        Validator.validate(bad).forEach(System.out::println);   // the occasion: somebody calls the reader
        System.out.println("good order: " + Validator.validate(new Order("Anna", 3, "EUR")));
    }
}`, out: `created without complaint: items=120
currency: currency is missing
customer: must not be blank
items: 120 is not in 1..99
good order: []` },
  codes: [
    { title: 'JAVA', name: 'Rules.java', noviz: true, src: `import java.lang.annotation.*;
import java.util.*;

@interface Forgotten { }                                                  // no @Retention: CLASS
@Retention(RetentionPolicy.RUNTIME) @Inherited @interface Monitored { }
@Retention(RetentionPolicy.RUNTIME) @interface Plain { }
@Retention(RetentionPolicy.RUNTIME) @Repeatable(Schedules.class) @interface Schedule { String value(); }
@Retention(RetentionPolicy.RUNTIME) @interface Schedules { Schedule[] value(); }

@Forgotten @Monitored @Plain class Base { @Plain public void run() { } }
class Sub extends Base { @Override public void run() { } }

public class Main {
    @Schedule("08:00") @Schedule("18:00") public static void twice() { }
    @Schedule("12:00") public static void once() { }

    public static void main(String[] args) throws Exception {
        System.out.println("@Forgotten visible: " + Base.class.isAnnotationPresent(Forgotten.class));
        System.out.println("Sub: @Monitored " + Sub.class.isAnnotationPresent(Monitored.class) + ", @Plain " + Sub.class.isAnnotationPresent(Plain.class));
        System.out.println("overridden method: " + Sub.class.getMethod("run").isAnnotationPresent(Plain.class));
        for (String n : List.of("once", "twice")) {
            var m = Main.class.getMethod(n);
            System.out.println(n + ": getAnnotation " + (m.getAnnotation(Schedule.class) != null)
                + ", byType " + m.getAnnotationsByType(Schedule.class).length);
        }
        Annotation a = Main.class.getMethod("once").getAnnotation(Schedule.class);
        System.out.println("a proxy: " + java.lang.reflect.Proxy.isProxyClass(a.getClass()) + ", type " + a.annotationType().getSimpleName());
    }
}`, out: `@Forgotten visible: false
Sub: @Monitored true, @Plain false
overridden method: false
once: getAnnotation true, byType 1
twice: getAnnotation false, byType 2
a proxy: true, type Schedule` },
    { title: 'JAVA', name: 'Composed.java', noviz: true, src: `import java.lang.annotation.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Component { }
@Component @Retention(RetentionPolicy.RUNTIME) @interface Service { }
@Service   @Retention(RetentionPolicy.RUNTIME) @interface QueryService { }

@QueryService class Reports { }
class Helper { }

public class Main {
    /** Searches annotations of annotations too, as Spring’s reader does. */
    static boolean isMarked(Class<?> type, Class<? extends Annotation> wanted, Set<Class<?>> seen) {
        for (Annotation a : type.getAnnotations()) {
            Class<? extends Annotation> t = a.annotationType();
            if (t == wanted || (seen.add(t) && isMarked(t, wanted, seen))) return true;
        }
        return false;
    }
    public static void main(String[] args) {
        System.out.println("Java:   " + Reports.class.isAnnotationPresent(Component.class));
        System.out.println("Spring: " + isMarked(Reports.class, Component.class, new HashSet<>()));
        System.out.println("Helper: " + isMarked(Helper.class, Component.class, new HashSet<>()));
    }
}`, out: `Java:   false
Spring: true
Helper: false` },
  ],
  quiz: [
    ['You define `@interface Audited {}` and reflection does not find it. Why?', ['The default retention is CLASS', 'It needs a value()', 'Annotations must be public', 'It has no target'], 0, 'Add @Retention(RetentionPolicy.RUNTIME).'],
    ['What does `@Transactional` do on an object created with `new`?', ['It opens a transaction', 'It throws an exception', 'It prints a warning', 'Nothing, as nobody reads it'], 3, 'The effect comes from the Spring proxy, which is missing here.'],
    ['A method carries `@Schedule` twice. Which call finds both?', ['getAnnotation(Schedule.class)', 'isAnnotationPresent(Schedule.class)', 'getAnnotationsByType(Schedule.class)', 'getAnnotations(Schedule.class)'], 2, 'The compiler packs them in a container; only ByType looks inside.'],
  ],
  cheat: ['Annotation = label. Effect = reader + occasion.', 'Retention: SOURCE, CLASS (default!), RUNTIME.', 'Elements: constants only; never null.', '@Inherited: only class → subclass; never methods or interfaces.', 'Repeated: getAnnotationsByType.', 'Composed annotations are understood by Spring, not by Java.', 'No effect? Bean? this-call? private/final? retention? @Enable…?'],
}),
'annotation-processing': lesson({
  min: 22,
  learn: ['Explain what a processor does, and in which phase of javac', 'Write a small processor which generates a class', 'Describe rounds and why existing classes cannot be changed', 'Say how MapStruct and Lombok differ technically', 'Configure processors in Maven, also on Java 23 and later', 'Weigh generation at build time against reflection'],
  met: ['Phase', 'Tool', 'Result'],
  boxes: [['src', 'Your code', 'doc', '@Builder'], ['javac', 'javac', 'gear', 'parse → rounds'], ['proc', 'Processor', 'tool', 'reads elements'], ['gen', 'Generated code', 'code', 'OrderBuilder.java']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'COMPILATION', c: ['round 1'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'order.getId() exists, but nobody has written it',
      p: ['In the class it says `@Getter class Order { private long id; }`, and elsewhere `order.getId()` compiles. With MapStruct you write only an **interface** with `OrderDto toDto(Order o)`, and at run time there is a finished implementation. No reflection is involved: the class file really contains the methods. Who wrote them?',
        'An **annotation processor**: a plug-in for the compiler. While compiling, `javac` hands it the annotated classes, and the processor can report errors and write new source files. It is the reader which works at build time. Lombok, MapStruct, Dagger, Micronaut, Hibernate’s metamodel, JMH and Spring’s configuration hints all start this way.'],
      c: ['key', 'A processor is a program which runs inside javac and writes code.'], on: ['javac', 'proc'], f: [['src', 'javac', 'good', ''], ['proc', 'gen', 'good', 'writes']], o: { mem: { c: ['Order.java', 'OrderBuilder.java (generated)'], hl: [1] } }, note: 'target/generated-sources/annotations/…', m: ['build', 'javac', 'new source files'] },
    { tag: 'THEORY', n: 'Phases and rounds', h: 'When the processor has its turn',
      p: ['`javac` reads the source files and builds trees from them. Then comes annotation processing, only afterwards the type check of the method bodies and the bytecode. If a processor has generated new files, a further **round** begins with these files, since they may contain annotations too. If nothing new is added, there is one last round with `processingOver()`.',
        'That order explains something astonishing: your code may use `OrderBuilder` although it does not exist yet. At the time of processing javac has not yet checked the bodies. If the generation fails, you get dozens of errors “cannot find symbol OrderBuilder”. The **real** error is usually the first one at the top, that of the processor.'],
      c: ['tip', 'Many “cannot find symbol” for generated classes: look for the first error, the one from the processor.'], on: ['javac', 'proc'], f: [['javac', 'proc', 'good', 'round 1'], ['gen', 'javac', 'good', 'round 2']], o: { mem: { c: ['parse', 'round 1', 'round 2', 'last round', 'check types', 'bytecode'], hl: [1, 2] } }, note: 'javac -XprintRounds -processor BuilderProcessor Order.java', m: ['before the type check', 'javac', 'more files'] },
    { tag: 'CONCEPT', n: 'The interface', h: 'AbstractProcessor in four parts',
      p: ['You extend `javax.annotation.processing.AbstractProcessor`, name with `@SupportedAnnotationTypes("demo.Builder")` what you are interested in, and write `process(annotations, roundEnv)`. With `roundEnv.getElementsAnnotatedWith(…)` you get the places found. `processingEnv` provides two tools: the **Filer** for new files and the **Messager** for messages.',
        'The return value says whether the annotation is “consumed”: `true` means that other processors no longer see it. `getSupportedSourceVersion` should return `SourceVersion.latestSupported()`, otherwise there is a warning with every new Java version. javac finds the processor through a file in `META-INF/services` or by option.'],
      c: ['key', 'Filer writes files, Messager reports errors at the right line.'], on: ['proc'], o: { mem: { c: ['@SupportedAnnotationTypes', 'process()', 'Filer', 'Messager'], hl: [1] } }, note: 'processingEnv.getMessager().printMessage(Kind.ERROR, "only on records", element);', m: ['round', 'AbstractProcessor', 'files, messages'] },
    { tag: 'CONCEPT', n: 'Elements, not classes', h: 'No reflection: the classes do not exist yet',
      p: ['At this time there is no `Class` object, as the class is only being compiled. So the processor works with a **model** of the source: `TypeElement` for a class, `ExecutableElement` for a method, `VariableElement` for a field or parameter, `TypeMirror` for a type. `getSimpleName()`, `getModifiers()`, `getEnclosedElements()` look like reflection but come from the source.',
        'This causes one famous surprise: if the annotation contains a class (`@Maps(Order.class)`), then `annotation.value()` throws a `MirroredTypeException`, because the class cannot be loaded. One takes the `TypeMirror` from the exception or reads the values via `getAnnotationMirrors()`. If you understand this, you have understood the difference between source and run time.'],
      c: ['warn', 'In the processor never load classes of the project. Use Element and TypeMirror.'], on: ['proc', 'src'], o: { mem: { c: ['TypeElement Order', 'VariableElement id', 'TypeMirror long'], hl: [0] } }, note: 'for (Element e : type.getEnclosedElements()) if (e.getKind() == ElementKind.FIELD) …', m: ['round', 'javax.lang.model', 'a picture of the source'] },
    { tag: 'CODE', n: 'A builder generator', h: 'The processor on the right, live',
      p: ['The program contains a complete processor and also starts the compiler itself, through `ToolProvider.getSystemJavaCompiler()`, so that you see everything in one place. Input: `@Builder record Order(long id, String customer)`. The processor reads the record components and writes `OrderBuilder` with one method per component and `build()`.',
        'Second case: `@Builder` on an interface. The processor does not throw an exception but reports an error **with the element**; so javac prints the line, and the IDE underlines it in red. That is the quality mark of a good processor: errors of the user appear where they arose, not as a stack trace.'],
      c: ['tip', 'For real projects write the source with JavaPoet instead of with strings.'], on: ['proc', 'gen', 'javac'], f: [['proc', 'gen', 'good', 'Filer']], o: { mem: { c: ['record Order(id, customer)', '→ id(long)', '→ customer(String)', '→ build()'], hl: [3] } }, note: 'new OrderBuilder().id(7).customer("Anna").build()', m: ['round 1', 'BuilderProcessor', 'OrderBuilder.java'] },
    { tag: 'THEORY', n: 'Adding only', h: 'Processors may create but not change',
      p: ['The official interface permits **new** files only. An existing class cannot be given a method. So the generated things stand beside: `OrderBuilder`, `OrderMapperImpl`, `Order_`. Often a trick helps: your class is abstract or an interface, and the generated one extends it. With MapStruct you program against `OrderMapper`, and `OrderMapperImpl` is found.',
        'This is a deliberate limit: what you see in the source file is what is in the class. The language remains Java, every tool can read it, and the generated source can be opened, debugged, and stepped through with breakpoints. When in doubt, open the generated file; it is ordinary and mostly surprisingly simple code.'],
      c: ['key', 'A standard processor adds classes. It never changes yours.'], on: ['gen'], dim: ['src'], o: { mem: { c: ['OrderMapper (yours)', 'OrderMapperImpl (generated)'], hl: [1] } }, note: 'public class OrderMapperImpl implements OrderMapper { … }   // open it and read', m: ['build', 'Filer', 'new classes only'] },
    { tag: 'CASE', n: 'Lombok', h: 'The exception to the rule',
      p: ['Lombok’s `@Getter` **does** add methods to your class. How? It registers as an annotation processor but then uses internal classes of javac, casts the model to its syntax trees, and inserts nodes there. For the rest of the compilation it looks as if you had typed the getter. This is no official interface.',
        'This has consequences. The IDE needs a plug-in, since it has a compiler of its own. With new JDK versions Lombok must often be updated first (`NoSuchFieldError: com.sun.tools.javac…` is the typical error). And you should know which annotations are dangerous: `@Data` on JPA entities generates `equals`/`hashCode` over all fields including lazy relations. Today records cover many cases without Lombok.'],
      c: ['warn', 'Lombok uses internals of javac. With every JDK update check the Lombok version first.'], bad: ['src'], on: ['javac', 'proc'], o: { mem: { c: ['tree: field id', '+ node getId()', '+ node setId()'], hl: [1, 2] } }, note: '@Data on an @Entity: equals over lazy collections → loads everything or loops', m: ['build', 'javac internals', 'your class changed'] },
    { tag: 'CASE', n: 'MapStruct', h: 'A mapper without reflection',
      p: ['`@Mapper interface OrderMapper { @Mapping(source = "customer.name", target = "customerName") OrderDto toDto(Order o); }`. The processor compares the properties of both types and writes `dto.setCustomerName(o.getCustomer().getName())`, null check included. If it does not find a target field, there is a **warning or an error when compiling**, instead of an empty field in production.',
        'Compare this with ModelMapper, which does the same at run time by reflection and guesses names: slower, and errors appear only in operation. With `unmappedTargetPolicy = ERROR` MapStruct forces you to think of every new field. If Lombok is used too, Lombok has to run first; for this there is `lombok-mapstruct-binding`.'],
      c: ['tip', 'Set unmappedTargetPolicy = ReportingPolicy.ERROR; then forgotten fields do not compile.'], on: ['proc', 'gen'], f: [['src', 'gen', 'good', 'mapping']], o: { mem: { c: ['o.getCustomer().getName()', '→ dto.setCustomerName(…)'], hl: [1] } }, note: 'OrderMapperImpl: an ordinary class with getters and setters', m: ['build', 'MapStruct', 'errors at compile time'] },
    { tag: 'PROBLEM', n: 'Configuration', h: 'Java 23 no longer runs processors by itself',
      p: ['Formerly javac searched the whole classpath for processors. Convenient, but any library could run code in your build without your noticing. Since **Java 23** nothing is executed unless you ask for it: by `-processorpath`, `-processor` or `-proc:full`. The symptom after the update: “cannot find symbol” for all Lombok getters.',
        'The clean solution has been available for years: list the processors in the Maven plug-in under `annotationProcessorPaths` (with Gradle: the configuration `annotationProcessor`). Then they are not on the application’s classpath either and do not end up in your jar. Note: as soon as this list exists, **only** what is in it runs, so enter all of them.'],
      c: ['warn', 'Since Java 23: no processor without a processor path, -processor or -proc:full.'], bad: ['javac'], on: ['proc'], o: { mem: { c: ['≤ 22: whole classpath', '23+: only explicit'], hl: [1] } }, note: '<annotationProcessorPaths> … lombok, mapstruct-processor … </annotationProcessorPaths>', m: ['build', 'Maven, Gradle', 'nothing generated'], v: 'off by default: 23' },
    { tag: 'CONCEPT', n: 'Others at work', h: 'Where you use processors without knowing',
      p: ['**Hibernate** generates `Order_` with constants for the Criteria API, so that `Order_.customer` is checked. `spring-boot-configuration-processor` writes a JSON file, thanks to which the IDE completes your `@ConfigurationProperties` in `application.yml`. **Micronaut**, Quarkus (by bytecode) and Dagger do dependency injection at build time. **JMH** builds the measuring loop.',
        'Others only **check**: Error Prone and NullAway (compiler plug-ins), the Checker Framework. A processor of your own can enforce a rule: “every `@Event` class must be a record”. For simple rules a test with ArchUnit is easier, however. Build a processor only if many classes benefit and nothing suitable exists.'],
      c: ['tip', 'Processors can also only check. An error at compile time is the cheapest of all.'], on: ['proc', 'gen'], o: { mem: { c: ['Order_ (JPA)', 'config metadata', 'DI (Micronaut, Dagger)', 'checks'], hl: [0] } }, note: 'cb.equal(root.get(Order_.customer), name)   // instead of root.get("custmer")', m: ['build', 'many', 'classes, JSON, errors'] },
    { tag: 'TRADE-OFF', n: 'Three times', h: 'Source code, bytecode or run time',
      p: ['The same job, for instance wrapping a method, can be done at three times. **While compiling** (processors): readable code, errors early, fastest start, works in native images; but it only sees the source of this module. **At build or load time in bytecode** (Byte Buddy, Hibernate enhancement, JaCoCo, AspectJ): can change existing classes, but is invisible in the source.',
        '**At run time** (reflection, proxies): the most flexible, also for unknown classes, but with costs at the start, errors only in operation, and difficulties with native image. The trend of the last years goes from run time to build time, also in Spring with its AOT step. Not for reasons of beauty but because of the start-up time.'],
      c: ['key', 'The earlier the work is done, the earlier you see errors, and the less flexible it is.'], on: ['src', 'javac', 'gen'], o: { mem: { c: ['compile: processor', 'bytecode: agent, plug-in', 'run time: reflection, proxy'], hl: [0] } }, note: 'build-time DI: Micronaut, Quarkus, Dagger   ·   run-time DI: Spring (classic), Guice', m: ['three times', '-', '-'],
      table: [['', 'Processor', 'Bytecode', 'Reflection / proxy'], ['When', 'javac', 'build or class loading', 'run time'], ['Changes existing classes', 'no (Lombok: trick)', 'yes', 'no, wraps'], ['Errors', 'when compiling', 'when loading', 'when calling'], ['Readable', 'source file', 'only with javap', 'stack trace'], ['Examples', 'MapStruct, Dagger', 'Hibernate enhancer, agents', 'Spring AOP, Jackson']] },
    { tag: 'PROBLEM', n: 'Traps', h: 'What goes wrong in practice',
      p: ['Generated sources do **not** belong in Git; they are in `target/` or `build/` and are created anew with each build. If the IDE does not find them: run a build once, mark the folder as source, or delegate the build to Maven. After deleting a field, old generated files sometimes cause errors; `mvn clean` helps.',
        'If you write a processor yourself: it must be in a **module of its own**, compiled before the application. For incremental builds pass the causing element as the last argument to `createSourceFile`, so that Gradle knows what depends on what. And the code must be deterministic: no date in the generated file, or the build cache never hits.'],
      c: ['tip', 'Generated code: do not commit it, but do read it.'], bad: ['gen'], on: ['javac'], o: { mem: { c: ['not in Git', 'own module', 'deterministic', 'originating element'], hl: [0, 1] } }, note: 'filer.createSourceFile("shop.OrderBuilder", orderElement)', m: ['build', '-', 'stale files'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about it',
      p: ['“How does Lombok work?” As an annotation processor which changes javac’s syntax tree through internal interfaces; no reflection, no cost at run time. “How does it differ from MapStruct?” MapStruct only creates new classes and stays within the official interface. “Is there a drawback to Lombok at run time?” No, only in the build and for tools.',
        '“What would you use instead of `@Data`?” Records for immutable data; for entities `@Getter`/`@Setter` and a handwritten `equals` over the id. “Why is a build-time framework quicker at the start?” It need not scan or use reflection; the result is ordinary code. With this you also have the connection to native image.'],
      c: ['key', 'Lombok changes the tree, MapStruct writes new classes. This sentence is what they want to hear.'], on: ['javac', 'proc', 'gen'], o: { mem: { c: ['Lombok → tree', 'MapStruct → new class', 'both: no reflection'], hl: [0, 1] } }, note: 'javap -p Order.class   // the getters are really there', m: ['build', 'both', '0 at run time'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Processors at a glance',
      p: ['Reading at build time, writing source code, reporting errors at the right line.',
        'What cannot be known at build time is wrapped at run time. The next lesson explains this tool: the dynamic proxy, the heart of Spring AOP.'],
      c: ['key', 'Parse → rounds → type check → bytecode. The processor sits between the first and the third.'], on: ['src', 'javac', 'proc', 'gen'], note: 'annotationProcessorPaths: list every processor explicitly', m: ['-', '-', '-'],
      table: [['Question', 'Answer'], ['Base class', 'AbstractProcessor'], ['New file', 'processingEnv.getFiler()'], ['Error with line', 'getMessager().printMessage(ERROR, text, element)'], ['Model of the source', 'Element, TypeMirror, not Class'], ['Changing existing classes', 'officially impossible, Lombok by internals'], ['Java 23+', 'only with an explicit processor path or -proc:full'], ['Where is the result?', 'target/generated-sources/annotations']] },
  ],
  code: { title: 'JAVA', name: 'BuilderProcessor.java', noviz: true, local: 'needs the compiler interface of a real JDK', src: `import java.io.*;
import java.net.*;
import java.util.*;
import java.util.stream.*;
import javax.annotation.processing.*;
import javax.lang.model.SourceVersion;
import javax.lang.model.element.*;
import javax.tools.*;

@SupportedAnnotationTypes("demo.Builder")
class BuilderProcessor extends AbstractProcessor {
    @Override public SourceVersion getSupportedSourceVersion() { return SourceVersion.latestSupported(); }

    @Override public boolean process(Set<? extends TypeElement> annotations, RoundEnvironment round) {
        for (TypeElement a : annotations)
            for (Element e : round.getElementsAnnotatedWith(a)) {
                if (e.getKind() != ElementKind.RECORD) {
                    processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, "@Builder is only for records", e);
                    continue;
                }
                try { generate((TypeElement) e); }
                catch (IOException x) { processingEnv.getMessager().printMessage(Diagnostic.Kind.ERROR, x.toString(), e); }
            }
        return true;
    }

    private void generate(TypeElement type) throws IOException {
        String name = type.getSimpleName().toString(), builder = name + "Builder";
        List<? extends RecordComponentElement> parts = type.getRecordComponents();      // the model, not reflection
        try (Writer w = processingEnv.getFiler().createSourceFile("demo." + builder, type).openWriter()) {
            w.write("package demo;\\npublic class " + builder + " {\\n");
            for (var p : parts)
                w.write("  private " + p.asType() + " " + p.getSimpleName() + ";\\n  public " + builder + " " + p.getSimpleName() + "(" + p.asType() + " v) { this." + p.getSimpleName() + " = v; return this; }\\n");
            w.write("  public " + name + " build() { return new " + name + "(" + parts.stream().map(p -> p.getSimpleName().toString()).collect(Collectors.joining(", ")) + "); }\\n}\\n");
        }
        processingEnv.getMessager().printMessage(Diagnostic.Kind.NOTE, "generated " + builder);
    }
}

public class Main {
    static final class Source extends SimpleJavaFileObject {
        final String code;
        Source(String path, String code) { super(URI.create("string:///" + path), Kind.SOURCE); this.code = code; }
        @Override public CharSequence getCharContent(boolean ignore) { return code; }
    }

    public static void main(String[] args) throws Exception {
        String annotation = "package demo; public @interface Builder { }";
        compile(new Source("demo/Builder.java", annotation),
                new Source("demo/Order.java", "package demo;\\n@Builder public record Order(long id, String customer) { }"),
                new Source("demo/Use.java", "package demo; public class Use { public static String run() { return new OrderBuilder().id(7).customer(\\"Anna\\").build().toString(); } }"));
        compile(new Source("demo/Builder.java", annotation),
                new Source("demo/Api.java", "package demo;\\n\\n@Builder interface Api { }"));
    }

    static void compile(JavaFileObject... files) throws Exception {
        File out = java.nio.file.Files.createTempDirectory("apt").toFile();
        JavaCompiler javac = ToolProvider.getSystemJavaCompiler();
        var messages = new DiagnosticCollector<JavaFileObject>();
        var task = javac.getTask(null, null, messages, List.of("-d", out.getPath()), null, List.of(files));
        task.setProcessors(List.of(new BuilderProcessor()));
        boolean ok = task.call();
        for (var d : messages.getDiagnostics()) System.out.println(d.getKind() + (d.getLineNumber() > 0 ? " line " + d.getLineNumber() : "") + ": " + d.getMessage(Locale.ENGLISH));
        if (ok) try (URLClassLoader l = new URLClassLoader(new URL[]{out.toURI().toURL()})) {
            System.out.println(l.loadClass("demo.Use").getMethod("run").invoke(null));
        }
        try (var s = java.nio.file.Files.walk(out.toPath())) { s.sorted(Comparator.reverseOrder()).forEach(p -> p.toFile().delete()); }
    }
}`, out: `NOTE: generated OrderBuilder
Order[id=7, customer=Anna]
ERROR line 3: @Builder is only for records` },
  codes: [
    { title: 'XML', name: 'pom.xml', src: `<plugin>
  <groupId>org.apache.maven.plugins</groupId>
  <artifactId>maven-compiler-plugin</artifactId>
  <configuration>
    <annotationProcessorPaths>                 <!-- as soon as this exists: list ALL processors -->
      <path>
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok</artifactId>
        <version>\${lombok.version}</version>
      </path>
      <path>                                   <!-- Lombok first, then MapStruct -->
        <groupId>org.projectlombok</groupId>
        <artifactId>lombok-mapstruct-binding</artifactId>
        <version>0.2.0</version>
      </path>
      <path>
        <groupId>org.mapstruct</groupId>
        <artifactId>mapstruct-processor</artifactId>
        <version>\${mapstruct.version}</version>
      </path>
    </annotationProcessorPaths>
    <compilerArgs>
      <arg>-Amapstruct.unmappedTargetPolicy=ERROR</arg>
    </compilerArgs>
  </configuration>
</plugin>` },
    { title: 'JAVA', name: 'OrderMapper.java', norun: true, src: `@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.ERROR)
public interface OrderMapper {
    @Mapping(source = "customer.name", target = "customerName")
    OrderDto toDto(Order order);
}

// generated by MapStruct: target/generated-sources/annotations/…/OrderMapperImpl.java
@Component
public class OrderMapperImpl implements OrderMapper {
    @Override public OrderDto toDto(Order order) {
        if (order == null) return null;
        OrderDto dto = new OrderDto();
        dto.setCustomerName(orderCustomerName(order));      // with a null check for customer
        dto.setId(order.getId());
        return dto;
    }
    private String orderCustomerName(Order order) {
        Customer customer = order.getCustomer();
        return customer == null ? null : customer.getName();
    }
}` },
  ],
  quiz: [
    ['When does an annotation processor run?', ['When the class is loaded', 'During javac, before the method bodies are checked', 'At the first call', 'When the jar is built'], 1, 'Therefore your code may use classes that are yet to be generated.'],
    ['What does Lombok do differently from MapStruct?', ['It uses reflection at run time', 'It changes the bytecode while loading', 'It changes the syntax tree of your own class through javac internals', 'Nothing'], 2, 'MapStruct only writes new classes.'],
    ['After moving to Java 23 all Lombok getters are missing. Why?', ['Processors are no longer searched for on the classpath by default', 'Lombok has been discontinued', 'Getters are forbidden', 'The heap is too small'], 0, 'Enter them under annotationProcessorPaths.'],
  ],
  cheat: ['Processor = plug-in in javac; parse → rounds → type check → bytecode.', 'AbstractProcessor: process(), Filer, Messager.', 'Model: Element, TypeMirror; no Class objects.', 'Officially only new files; Lombok changes the tree through internals.', 'MapStruct: forgotten fields as compile errors (unmappedTargetPolicy=ERROR).', 'Java 23+: processor path or -proc:full.', 'Generated code: not in Git, but read it.'],
}),
'dynamic-proxies': lesson({
  min: 22,
  learn: ['Build a proxy with java.lang.reflect.Proxy', 'Write an InvocationHandler that unwraps exceptions', 'Explain JDK proxy against subclass proxy (CGLIB, Byte Buddy)', 'Predict when @Transactional has no effect', 'Chain several handlers', 'Name other uses: Mockito, Hibernate, repositories'],
  met: ['Call', 'Goes through', 'Effect'],
  boxes: [['caller', 'Caller', 'user', 'knows the interface'], ['proxy', 'Proxy', 'shield', '$Proxy12'], ['handler', 'Handler', 'gear', 'invoke(…)'], ['target', 'Target', 'db', 'the real object']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CALL CHAIN', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What is OrderService$$SpringCGLIB$$0?',
      p: ['You stop in the debugger and look at the injected service. Its class is not called `OrderService` but `OrderService$$SpringCGLIB$$0`. With a repository it even says `jdk.proxy2.$Proxy119`, and you have never written an implementation of that interface. In stack traces there are twelve lines between your controller and your service that nobody knows.',
        'All of these are **proxies**: stand-ins with the same type as the original, which first do something of their own at every call and then pass it on. Transactions, caching, security, retries, metrics, lazy loading: in the Java world all of it runs through them. If you can build one yourself, you understand Spring, and above all why it sometimes does nothing.'],
      c: ['key', 'A proxy has the type of the original and sits between caller and target.'], on: ['proxy'], f: [['caller', 'proxy', 'good', 'save()'], ['proxy', 'target', 'good', 'save()']], o: { mem: { c: ['controller', '→ $Proxy119', '→ handler', '→ OrderService'], hl: [1] } }, note: 'service.getClass()   // class com.shop.OrderService$$SpringCGLIB$$0', m: ['save()', 'proxy', '+ transaction'] },
    { tag: 'THEORY', n: 'The pattern', h: 'By hand first',
      p: ['The proxy pattern without any magic: `class TimedOrders implements Orders { private final Orders target; public void save(Order o) { long t = nanoTime(); try { target.save(o); } finally { log(…); } } }`. The caller knows only the interface `Orders` and does not notice anything. This is clean, quick and easy to debug.',
        'The trouble comes with numbers: 40 services with 8 methods each would be 320 methods which all do the same. The additional behaviour, such as measuring time, has nothing to do with the individual method (a **cross-cutting concern**). So you would like to write it once and have the classes generated, at run time, for any interface. This is precisely what `java.lang.reflect.Proxy` does.'],
      c: ['tip', 'One or two interfaces: write the decorator by hand. From many on: dynamic.'], on: ['caller', 'proxy', 'target'], o: { mem: { c: ['TimedOrders', 'TimedPayments', 'TimedUsers', '… × 40'], hl: [3] } }, note: 'Orders orders = new TimedOrders(new JdbcOrders());', m: ['each method', 'written by hand', '+ time'], hub: [['py', 'dp-proxy'], ['py', 'decorator-basics']] },
    { tag: 'CONCEPT', n: 'JDK proxy', h: 'One handler for all methods',
      p: ['`Proxy.newProxyInstance(loader, new Class<?>[]{Orders.class}, handler)` generates a class at run time which implements the interfaces stated, and returns an object of it. Each method call ends up in a single place: `InvocationHandler.invoke(Object proxy, Method method, Object[] args)`. There you decide what happens, and usually call `method.invoke(target, args)`.',
        'The generated class is called `$Proxy0`, extends `java.lang.reflect.Proxy` and is final. From this follow two limits: it can only implement **interfaces** (it already has a superclass), and you can only cast it to the interface: `(JdbcOrders) proxy` gives a `ClassCastException`. `args` is `null`, not empty, with methods without parameters.'],
      c: ['key', 'JDK proxies only work for interfaces. The result is never an instance of the target class.'], on: ['proxy', 'handler', 'target'], f: [['caller', 'proxy', 'good', ''], ['proxy', 'handler', 'good', 'invoke'], ['handler', 'target', 'good', '']], o: { mem: { c: ['$Proxy0 implements Orders', 'h = handler', 'save → h.invoke(this, save, [o])'], hl: [2] } }, note: 'Object invoke(Object proxy, Method method, Object[] args) throws Throwable', m: ['any', 'invoke', 'your code'] },
    { tag: 'CODE', n: 'Timer and cache', h: 'Two handlers, and they can be nested',
      p: ['On the right: `logged` writes before and after each call, `cached` remembers results by method and arguments if the method carries `@Cached`. Both know nothing of `Prices`; they work with every interface. Because the result has the interface’s type again, you can put one around the other: `logged(cached(new SlowPrices()))`.',
        'The **order** matters. Logging outside: each call appears in the log, even if the cache answers. Logging inside: only the real calls appear. In Spring it is the same with `@Transactional`, `@Cacheable` and `@Retryable`: retries must be **outside** the transaction, otherwise you repeat within a transaction which has already been marked for rollback.'],
      c: ['tip', 'Retry outside, transaction inside. The order of the proxies is part of the logic.'], on: ['proxy', 'handler', 'target'], o: { mem: { c: ['logged', '→ cached', '→ SlowPrices'], hl: [0, 1] } }, note: 'Prices p = logged(cached(new SlowPrices()));', m: ['price("A")', 'log → cache', 'target only once'] },
    { tag: 'PROBLEM', n: 'Exceptions', h: 'UndeclaredThrowableException',
      p: ['If the target throws an `IllegalStateException`, `method.invoke` gives your handler an `InvocationTargetException`. If you let it through, the caller gets neither of the two: as the interface does not declare this checked exception, the proxy wraps it once more into an `UndeclaredThrowableException`. The `catch (IllegalStateException e)` of the caller no longer works.',
        'So always: `try { return method.invoke(target, args); } catch (InvocationTargetException e) { throw e.getCause(); }`. The second trap are the methods of `Object`: `toString`, `equals` and `hashCode` also go through the handler. If it returns `null` for `hashCode`, there is a `NullPointerException` as soon as the proxy lands in a `HashMap`.'],
      c: ['warn', 'In every handler: catch InvocationTargetException and throw getCause().'], bad: ['handler'], on: ['target'], f: [['target', 'handler', 'bad', 'wrapped'], ['handler', 'caller', 'bad', 'wrapped twice']], o: { mem: { c: ['IllegalStateException', 'InvocationTargetException', 'UndeclaredThrowableException'], hl: [2] } }, note: 'catch (InvocationTargetException e) { throw e.getCause(); }', m: ['save() throws', 'handler', 'wrong exception'] },
    { tag: 'CONCEPT', n: 'Subclass proxies', h: 'When there is no interface',
      p: ['CGLIB (repackaged in Spring) and **Byte Buddy** (Hibernate, Mockito) generate a **subclass** of the class and override its methods. Thus a class without an interface can be intercepted as well, and the proxy can be cast to `OrderService`. Spring Boot uses this way by default, even if there is an interface.',
        'Overriding has the limits of the language: `final` classes cannot be extended, `final`, `private` and `static` methods not overridden; they run **past** the proxy, without a warning. And the proxy inherits the fields, but they are empty: the real values are in the target. So if you call a `final` method on the proxy which reads a field, you get `null`. In Kotlin classes are final by default, hence the plug-in `kotlin-spring`.'],
      c: ['warn', 'A final method on a CGLIB proxy runs on the empty shell: fields are null.'], on: ['proxy', 'target'], bad: [], o: { mem: { c: ['OrderService$$CGLIB extends OrderService', 'repo = null in the shell', 'target.repo = …'], hl: [1] } }, note: 'public final String info() { return repo.toString(); }   // NullPointerException on the proxy', m: ['save()', 'subclass', '+ behaviour'],
      table: [['', 'JDK proxy', 'Subclass (CGLIB, Byte Buddy)'], ['Needs', 'an interface', 'a class that is not final'], ['Can be cast to', 'the interface', 'the class and interfaces'], ['Not intercepted', 'what is not in the interface', 'final, private, static methods'], ['Built into the JDK', 'yes', 'no'], ['Spring', 'proxyTargetClass=false', 'default in Spring Boot']] },
    { tag: 'PROBLEM', n: 'Self-invocation', h: 'this bypasses the proxy',
      p: ['`public void importAll() { for (…) this.importOne(x); }` and `@Transactional public void importOne(…)`. The call from outside arrives at the proxy, the proxy calls `importAll` on the **target**. There `this` is the target itself, not the proxy. So `importOne` is called directly, and no transaction begins. This is the most frequently asked question about Spring proxies.',
        'Solutions, the best one first: move `importOne` into a **separate bean**, as it obviously has a responsibility of its own. Or use a `TransactionTemplate` and write the boundary explicitly. Injecting the bean into itself or `AopContext.currentProxy()` works, but is an admission of defeat. AspectJ weaving changes the class itself and does not have the problem.'],
      c: ['key', 'this is always the target, never the proxy. Calls within a class are not intercepted.'], bad: ['proxy', 'handler'], on: ['target'], f: [['caller', 'proxy', 'good', 'importAll'], ['target', 'target', 'bad', 'this.importOne']], o: { mem: { c: ['proxy.importAll()', '→ target.importAll()', '→ this.importOne()  ✗ proxy'], hl: [2] } }, note: 'this.importOne(x);   // @Transactional is not read', m: ['this.importOne()', 'nothing', 'no transaction'] },
    { tag: 'CONCEPT', n: 'Without a target', h: 'Interfaces that nobody implements',
      p: ['A handler need not have a target. Spring Data gets the method `findByCustomerName(String n)`, takes the name apart and derives from it `where customer_name = ?`. OpenFeign and Spring’s HTTP interfaces read `@GetExchange("/orders/{id}")` and make a request. MyBatis looks up an SQL text. Behind all of them there is a JDK proxy whose handler interprets method and arguments.',
        'So the sentence “Spring implements the repository” means: there is one object with a handler, no generated source code. Annotations at run time work like this as well (previous lesson). For `default` methods in the interface there is `InvocationHandler.invokeDefault(proxy, method, args)` since Java 16, so that they execute their own code.'],
      c: ['tip', 'An interface plus a handler can be a small language: the method name is the program.'], on: ['proxy', 'handler'], dim: ['target'], o: { mem: { c: ['findByCustomerName', '→ where customer_name = ?', '→ List<Order>'], hl: [1] } }, note: 'interface OrderRepo extends JpaRepository<Order, Long> { List<Order> findByCustomerName(String n); }', m: ['findBy…', 'handler', 'SQL'], v: 'invokeDefault: 16' },
    { tag: 'CASE', n: 'Hibernate and Mockito', h: 'Two more inhabitants of the zoo',
      p: ['`order.getCustomer()` with lazy loading returns no customer but a Byte Buddy subclass `Customer$HibernateProxy`. Only the first call of a getter loads the data. That is why `getClass() != o.getClass()` in `equals` fails with entities, why entity classes must not be final, and why a `LazyInitializationException` comes when the session is already closed.',
        '`mock(OrderRepo.class)` is an object whose handler records calls and returns prepared answers: `when(repo.count()).thenReturn(3L)` works since the call `repo.count()` is remembered before `when` is executed. Since Mockito 5 the **inline** variant is the default: it changes the bytecode of the class by means of an agent instead of inheriting, and can therefore handle final classes too.'],
      c: ['warn', 'In equals of entities do not compare getClass(): it may be a Hibernate proxy.'], on: ['proxy', 'handler'], o: { mem: { c: ['Customer$HibernateProxy', 'id = 5, rest not loaded', 'getName() → SELECT'], hl: [2] } }, note: 'Hibernate.getClass(o)   ·   o instanceof Customer c', m: ['getName()', 'proxy', 'loads now'] },
    { tag: 'TRADE-OFF', n: 'Cost', h: 'Nanoseconds, and longer stack traces',
      p: ['A call through a JDK proxy costs some ten nanoseconds more: array for the arguments, boxing, reflective call. With a database access of a millisecond this is nothing. In a loop with a billion iterations it would be noticeable; do not put a proxy around such things. Creating the class costs more, some 100 microseconds; with thousands of beans this shows up in the start-up time.',
        'The real price is in **understanding**: behaviour which is not in the code, long stack traces, breakpoints in generated classes. That is why proxies should do only general things: transactions, security, measuring. Business logic in an aspect (“the discount is calculated in the proxy”) is something nobody finds again.'],
      c: ['tip', 'Cross-cutting concerns in the proxy, business rules in the code.'], on: ['proxy', 'handler'], o: { mem: { c: ['direct 1 ns', 'proxy ≈ 10–20 ns', 'database 1 000 000 ns'], hl: [1] } }, note: '-Djdk.proxy.ProxyGenerator.saveGeneratedFiles=true   // look at the generated class', m: ['each', '≈ 10 ns', 'usually irrelevant'] },
    { tag: 'CONCEPT', n: 'Recognizing proxies', h: 'Is it one, and what is behind it?',
      p: ['`Proxy.isProxyClass(o.getClass())` recognizes JDK proxies, `Proxy.getInvocationHandler(o)` gives the handler. Spring has `AopUtils.isAopProxy(bean)` and `AopProxyUtils.ultimateTargetClass(bean)`. You need this when reading annotations: `bean.getClass().getAnnotation(…)` looks on the generated class and finds nothing if the annotation is not `@Inherited`.',
        'In logs the class name tells you what is at work: `$Proxy` is a JDK proxy, `$$SpringCGLIB$$` Spring, `$HibernateProxy$` Hibernate, `$MockitoMock$` a mock. In tests one sometimes wants to have the target: then better construct the class with `new`, without Spring. That is faster, and proves that the logic works without the magic.'],
      c: ['tip', 'The name tells the origin: $Proxy, $$SpringCGLIB$$, $HibernateProxy$, $MockitoMock$.'], on: ['proxy', 'target'], o: { mem: { c: ['$Proxy42', '$$SpringCGLIB$$0', '$HibernateProxy$', '$MockitoMock$'], hl: [0, 1, 2, 3] } }, note: 'AopProxyUtils.ultimateTargetClass(bean).getAnnotation(Audited.class)', m: ['getClass()', '-', 'the proxy class'] },
    { tag: 'PROBLEM', n: 'Check list', h: '@Transactional does nothing: five questions',
      p: ['(1) Is the object a bean, i.e. does `getClass()` show a proxy at all? (2) Does the call come from outside, or via `this`? (3) Is the method visible and overridable: not private, not final, not static? (4) Does it run in the same thread? A new thread within the method has no transaction. (5) Is the exception one for which there is a rollback: by default only `RuntimeException` and `Error`.',
        'A sixth one is for the start: in the constructor and in `@PostConstruct` the proxy does not exist yet or is not used, since `this` is called. Every one of these points follows from the single picture: caller → proxy → target. Whoever has this picture in mind need not learn the list by heart.'],
      c: ['key', 'Draw the arrow. If it does not pass through the proxy, the annotation has no effect.'], bad: ['proxy'], on: ['caller', 'target'], o: { mem: { c: ['bean?', 'from outside?', 'not private/final?', 'same thread?', 'RuntimeException?'], hl: [1, 2] } }, note: '@Transactional(rollbackFor = Exception.class)', m: ['b()', '5 questions', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about proxies',
      p: ['“JDK proxy or CGLIB?” Interface and implementation through `Proxy` against a generated subclass; Spring Boot takes the second by default. “Why does self-invocation not work?” `this` is the target. “Can a private method be `@Transactional`?” No, it cannot be overridden; Spring ignores it.',
        '“Proxy, decorator, adapter: the difference?” Structurally similar, the purpose differs. **Proxy**: the same interface, controls access (lazy, remote, security). **Decorator**: the same interface, adds behaviour, is put together by the caller. **Adapter**: another interface. A dynamic proxy is the technique; with it you can implement proxies as well as decorators.'],
      c: ['tip', 'If you can write a handler of 15 lines on the whiteboard, the topic is done.'], on: ['caller', 'proxy', 'handler', 'target'], o: { mem: { c: ['JDK: interface', 'CGLIB: subclass', 'this ≠ proxy'], hl: [2] } }, note: 'Proxy.newProxyInstance(loader, interfaces, handler)', m: ['-', '-', '-'], hub: [['py', 'dp-decorator']] },
    { tag: 'RECAP', n: 'Rule table', h: 'Proxies at a glance',
      p: ['The same picture explains transactions, caches, mocks, lazy loading and repositories.',
        'Proxies call their target by reflection or by something faster: method handles. These and their relatives come in the next lesson.'],
      c: ['key', 'Through the proxy or past it: this decides about every annotation in Spring.'], on: ['caller', 'proxy', 'handler', 'target'], note: 'caller → proxy → handler → target', m: ['-', '-', '-'],
      table: [['Situation', 'Is it intercepted?'], ['Call from another bean', 'yes'], ['this.method()', 'no'], ['private / final / static method', 'no'], ['Object created with new', 'no'], ['In @PostConstruct, constructor', 'no'], ['toString, hashCode on a JDK proxy', 'yes, goes to the handler'], ['Cast of a JDK proxy to the class', 'ClassCastException']] },
  ],
  code: { title: 'JAVA', name: 'Handlers.java', noviz: true, src: `import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

@Retention(RetentionPolicy.RUNTIME) @interface Cached { }

interface Prices {
    @Cached int price(String article);
    void check(String article);
}
class SlowPrices implements Prices {
    public int price(String a) { System.out.println("    … calculating " + a); return a.length() * 10; }
    public void check(String a) { throw new IllegalStateException("not for sale: " + a); }
}

public class Main {
    static Object call(Object target, Method m, Object[] args) throws Throwable {
        try { return m.invoke(target, args); }
        catch (InvocationTargetException e) { throw e.getCause(); }          // unwrap!
    }

    @SuppressWarnings("unchecked")
    static <T> T proxy(Class<T> type, InvocationHandler h) {
        return (T) Proxy.newProxyInstance(type.getClassLoader(), new Class<?>[]{type}, h);
    }

    static <T> T logged(Class<T> type, T target) {
        return proxy(type, (p, m, args) -> {
            System.out.println("→ " + m.getName() + Arrays.toString(args));
            try {
                Object r = call(target, m, args);
                System.out.println("← " + r);
                return r;
            } catch (Throwable t) { System.out.println("✗ " + t.getMessage()); throw t; }
        });
    }
    static <T> T cached(Class<T> type, T target) {
        Map<List<Object>, Object> memory = new HashMap<>();
        return proxy(type, (p, m, args) -> {
            if (!m.isAnnotationPresent(Cached.class)) return call(target, m, args);
            List<Object> key = List.of(m, List.of(args));
            if (!memory.containsKey(key)) memory.put(key, call(target, m, args));
            return memory.get(key);
        });
    }

    public static void main(String[] args) {
        Prices p = logged(Prices.class, cached(Prices.class, new SlowPrices()));
        p.price("apple");
        p.price("apple");                                       // logged, but not calculated again
        try { p.check("car"); } catch (IllegalStateException e) { System.out.println("the caller gets the real exception"); }
        System.out.println(Proxy.isProxyClass(p.getClass()) + ", instance of SlowPrices: " + (p instanceof SlowPrices));
    }
}`, out: `→ price[apple]
    … calculating apple
← 50
→ price[apple]
← 50
→ check[car]
✗ not for sale: car
the caller gets the real exception
true, instance of SlowPrices: false` },
  codes: [
    { title: 'JAVA', name: 'SelfInvocation.java', src: `class ImportService {
    void importAll() {                        // not transactional
        for (int i = 1; i <= 2; i++) this.importOne(i);
    }
    void importOne(int i) { System.out.println("  saved " + i); }
    final String info() { return "name=" + name; }
    private String name;
    ImportService(String name) { this.name = name; }
    ImportService() { }                       // for the proxy
}

// this is what CGLIB generates: a subclass that passes on to the target
class ImportServiceProxy extends ImportService {
    private final ImportService target;
    ImportServiceProxy(ImportService target) { this.target = target; }
    @Override void importAll() { target.importAll(); }
    @Override void importOne(int i) {          // the reader of @Transactional
        System.out.println("BEGIN");
        target.importOne(i);
        System.out.println("COMMIT");
    }
}

public class Main {
    public static void main(String[] args) {
        ImportService bean = new ImportServiceProxy(new ImportService("orders"));
        System.out.println("from outside:"); bean.importOne(7);
        System.out.println("via this:");     bean.importAll();      // no BEGIN, no COMMIT
        System.out.println("final method on the proxy: " + bean.info());
    }
}`, out: `from outside:
BEGIN
  saved 7
COMMIT
via this:
  saved 1
  saved 2
final method on the proxy: name=null` },
    { title: 'JAVA', name: 'Repository.java', noviz: true, src: `import java.lang.reflect.*;
import java.util.*;

interface OrderRepo {
    String findByCustomer(String c);
    String findByCustomerAndStatus(String c, String s);
    default String findAnna() { return findByCustomer("Anna"); }
}

public class Main {
    static OrderRepo repository() {
        return (OrderRepo) Proxy.newProxyInstance(OrderRepo.class.getClassLoader(), new Class<?>[]{OrderRepo.class}, (p, m, args) -> {
            if (m.isDefault()) return InvocationHandler.invokeDefault(p, m, args);      // Java 16
            if (m.getDeclaringClass() == Object.class) return m.getName().equals("toString") ? "OrderRepo proxy" : null;
            String[] fields = m.getName().substring("findBy".length()).split("And");    // the name is the program
            StringJoiner where = new StringJoiner(" and ");
            for (int i = 0; i < fields.length; i++) where.add(fields[i].toLowerCase() + " = '" + args[i] + "'");
            return "select * from orders where " + where;
        });
    }
    public static void main(String[] args) {
        OrderRepo repo = repository();                           // nobody has written an implementation
        System.out.println(repo.findByCustomerAndStatus("Ben", "PAID"));
        System.out.println(repo.findAnna());
        System.out.println(repo);
    }
}`, out: `select * from orders where customer = 'Ben' and status = 'PAID'
select * from orders where customer = 'Anna'
OrderRepo proxy` },
  ],
  quiz: [
    ['What does a JDK proxy require?', ['A class that is not final', 'An interface', 'An annotation', 'Spring'], 1, 'The generated class already extends Proxy.'],
    ['Why does `this.importOne()` not start a transaction although the method is `@Transactional`?', ['Because of a wrong exception', 'this is null', 'this is the target, so the call does not go through the proxy', 'Transactions need an interface'], 2, 'Only calls from outside are intercepted.'],
    ['The target throws an IllegalStateException, the caller gets UndeclaredThrowableException. What is missing in the handler?', ['Unwrapping the InvocationTargetException', 'A return value', 'synchronized', 'setAccessible'], 0, 'throw e.getCause().'],
  ],
  cheat: ['Proxy.newProxyInstance(loader, {Interface}, (p, m, args) -> …).', 'Handler: InvocationTargetException → throw getCause().', 'args is null for methods without parameters.', 'JDK: interface only. CGLIB/Byte Buddy: subclass, no final/private/static.', 'this.method() bypasses the proxy → separate bean.', 'Order: retry outside, transaction inside.', '$Proxy · $$SpringCGLIB$$ · $HibernateProxy$ · $MockitoMock$.'],
}),
'method-handles': lesson({
  min: 21,
  learn: ['Look up a MethodHandle and call it with invokeExact or invoke', 'Explain why the Lookup object carries the permissions', 'Combine handles: bind, filter, guard', 'Place VarHandle next to Atomic classes and Unsafe', 'Load implementations with ServiceLoader', 'Choose between reflection, handle and lambda'],
  met: ['Tool', 'Checks access', 'Speed'],
  boxes: [['lookup', 'Lookup', 'key', 'what may I see?'], ['mh', 'MethodHandle', 'bolt', 'typed pointer'], ['vh', 'VarHandle', 'lock', 'field access'], ['sl', 'ServiceLoader', 'search', 'finds implementations']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HANDLE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does a lambda consist of?',
      p: ['If you look at the bytecode of a lambda with `javap -c -v`, you find `invokedynamic` and a line with `LambdaMetafactory.metafactory` and `REF_invokeStatic Main.lambda$main$0`. String concatenation with `+`, `switch` over patterns, the `toString` of a record: everywhere the same machinery. And since Java 18 even `Method.invoke` is built on it.',
        'The building block is called **MethodHandle**: a typed, directly executable reference to a method, constructor or field. Comparable to a function pointer, but safe. You will rarely write one yourself. But three things in this lesson belong to the tools of advanced Java: handles for fast dynamic code, `VarHandle` for lock-free structures, and the `ServiceLoader` for plug-ins.'],
      c: ['key', 'A method handle is a typed pointer to a method which the JIT can see through.'], on: ['mh'], o: { mem: { c: ['lambda', '"a" + b', 'switch pattern', 'record.toString', 'Method.invoke'], hl: [0, 4] } }, note: 'invokedynamic → bootstrap method → MethodHandle', m: ['handle', 'once', 'like a direct call'] },
    { tag: 'CONCEPT', n: 'Finding one', h: 'Lookup and MethodType',
      p: ['`MethodHandles.lookup()` gives an object which represents the rights of **the place where it was created**. With it you search: `lookup.findVirtual(String.class, "concat", MethodType.methodType(String.class, String.class))`. The `MethodType` names first the return type and then the parameters. `findStatic`, `findConstructor`, `findGetter` work in the same way.',
        'The type of the resulting handle contains the receiver as the first parameter: `(String,String)String`. An error in the type gives a `NoSuchMethodException`, a lack of permission an `IllegalAccessException`, both **when searching** and not when calling. With `lookup.unreflect(method)` you turn a `Method` into a handle.'],
      c: ['key', 'MethodType: the return type first, then the parameters.'], on: ['lookup', 'mh'], f: [['lookup', 'mh', 'good', 'findVirtual']], o: { mem: { c: ['String.concat', '(String, String) → String'], hl: [1] } }, note: 'MethodHandle h = lookup().findVirtual(String.class, "concat", methodType(String.class, String.class));', m: ['find', 'here', 'once, slow'], v: 'Java 7' },
    { tag: 'CONCEPT', n: 'invokeExact', h: 'The signature is at the call site',
      p: ['`String s = (String) h.invokeExact("a", "b")`. These two methods are special: the compiler writes the types from the **call site** into the bytecode, including the cast in front of it. `invokeExact` requires exact agreement; without the cast `(String)` the compiler would assume `Object` and you get a `WrongMethodTypeException: handle\'s method type (String,String)String but found (String,String)Object`.',
        '`invoke` is more generous and converts: int to long, boxing, casts. Both declare `throws Throwable`, as the method called can throw anything; but unlike reflection, exceptions arrive **unwrapped**. There is neither an `Object[]` nor boxing, if the types match.'],
      c: ['warn', 'With invokeExact the cast belongs to the signature: (String) h.invokeExact(…).'], on: ['mh'], bad: [], o: { mem: { c: ['(String) h.invokeExact("a","b") ✓', 'Object o = h.invokeExact("a","b") ✗'], hl: [1] } }, note: 'WrongMethodTypeException: … but found (String,String)Object', m: ['call', 'types', 'like a direct call'] },
    { tag: 'THEORY', n: 'Access', h: 'The key is checked once',
      p: ['Reflection checks the permission at every call (unless `setAccessible`). A method handle is checked **when it is looked up**, afterwards never again. So a handle to a private method is a capability: whoever has it may call it. Therefore never give out your own `Lookup` to foreign code lightly: it opens all your private things.',
        'On purpose it is done when a framework should get access: `MethodHandles.privateLookupIn(Order.class, lookup())` (Java 9) gives a lookup with the rights of `Order`, provided that its module opens the package. Spring and others use this instead of `setAccessible`. Hidden classes (`lookup.defineHiddenClass`, Java 15), which lambdas are made of, hang on the lookup too.'],
      c: ['key', 'The Lookup carries the permissions. Passing it on means passing on your private members.'], on: ['lookup'], f: [['lookup', 'mh', 'good', 'checked here']], o: { mem: { c: ['lookup of Main', '→ private of Main ✓', '→ private of Order ✗'], hl: [2] } }, note: 'MethodHandles.privateLookupIn(Order.class, MethodHandles.lookup())', m: ['Lookup', 'on lookup', 'then no more check'], v: 'privateLookupIn: 9' },
    { tag: 'CONCEPT', n: 'Combining', h: 'Handles made from handles',
      p: ['`MethodHandles` contains a construction kit. `insertArguments(h, 1, "!")` fixes an argument. `filterReturnValue(h, upper)` sends the result through a second function. `dropArguments` ignores arguments. `guardWithTest(test, yes, no)` is an `if`, `catchException` a `try`. `asType` adapts the signature.',
        'The result is again a single handle, which the JIT translates as a whole. From such pieces dynamic languages (JRuby, Nashorn formerly) build their calls, and `StringConcatFactory` the code for your `+`. In application code this is hard to read; a lambda with three lines says the same.'],
      c: ['tip', 'In applications: a lambda. The construction kit is for language and framework authors.'], on: ['mh'], o: { mem: { c: ['concat(a, b)', '+ b = "!"', '+ toUpperCase', '= f(a)'], hl: [3] } }, note: 'filterReturnValue(insertArguments(concat, 1, "!"), upper).invoke("hi")   // HI!', m: ['build', '-', 'one piece for the JIT'] },
    { tag: 'THEORY', n: 'Why it is fast', h: 'static final is the magic word',
      p: ['If a handle is in a **`static final`** field, the JIT regards it as a constant, looks through it and inlines the target method: as fast as a direct call. In an ordinary field it is not constant, and the call costs a few nanoseconds, hardly better than `Method.invoke` today. The same rule applies to `VarHandle`.',
        'Since Java 18 (JEP 416) `Method.invoke` uses handles internally. So “method handles are faster than reflection” is only true with `static final` or in generated code. If the target is only known at run time and changes, `LambdaMetafactory` can make a real implementation of an interface from a handle; Jackson’s Blackbird does so for getters.'],
      c: ['key', 'static final MethodHandle: inlined. Otherwise barely faster than reflection.'], on: ['mh'], o: { mem: { c: ['static final → inlined', 'field → ≈ 5 ns', 'Method.invoke → ≈ 5–10 ns'], hl: [0] } }, note: 'private static final MethodHandle CONCAT = …;', m: ['handle', '-', 'depends on static final'], v: 'reflection on handles: 18' },
    { tag: 'CODE', n: 'In action', h: 'Handles, binding, private access',
      p: ['The program looks for `String.concat`, calls it exactly and inexactly, shows the `WrongMethodTypeException`, builds a small pipeline from three handles, and fetches a private method of another class through `privateLookupIn`. Compare the last part with reflection: no `setAccessible`, no `InvocationTargetException`.',
        'The second tab shows the `VarHandle`, the third one the `ServiceLoader` with a real plug-in in a temporary folder. Notice in the first one how the exception of the target arrives directly, without a wrapping.'],
      c: ['tip', 'Exceptions from a method handle arrive unwrapped.'], on: ['lookup', 'mh'], o: { mem: { c: ['exact', 'invoke', 'pipeline', 'private'], hl: [2] } }, note: 'String s = (String) CONCAT.invokeExact("method", "handle");', m: ['4 cases', '-', '-'] },
    { tag: 'CONCEPT', n: 'VarHandle', h: 'A field, with a choice of memory semantics',
      p: ['`VarHandle` (Java 9) does for fields and array elements what atomic classes do for their own value: `compareAndSet`, `getAndAdd`, `getAcquire`, `setRelease`. The advantage over `AtomicInteger`: the value stays an ordinary `int` in your object. With a million nodes this saves a million additional objects of 16 bytes. `ConcurrentHashMap` and `AtomicInteger` itself are based on it or on its internal relative.',
        'It is the official successor of `sun.misc.Unsafe`, whose memory methods have been deprecated and produce warnings since Java 24. The details of acquire and release are in module M22. In applications: take `AtomicLong`, `LongAdder` or a lock. VarHandles are for those who build data structures.'],
      c: ['tip', 'AtomicInteger first. VarHandle only when there are millions of objects or special memory semantics.'], on: ['vh'], o: { mem: { c: ['node.state (int)', 'VarHandle STATE', 'compareAndSet(node, 0, 1)'], hl: [2] } }, note: 'static final VarHandle STATE = lookup().findVarHandle(Node.class, "state", int.class);', m: ['VarHandle', 'when looked up', 'CAS instruction'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'ServiceLoader', h: 'Finding plug-ins without knowing their names',
      p: ['You define an interface `Codec`. Other jars supply implementations and make them known: on the classpath by a file `META-INF/services/com.shop.Codec` with the class names, in modules by `provides Codec with GzipCodec`. `ServiceLoader.load(Codec.class)` finds them all and creates them **when iterating**, i.e. lazily, with the public constructor without parameters.',
        'This is how JDBC drivers (hence no more `Class.forName("org.postgresql.Driver")` since 2006), SLF4J 2 backends, annotation processors, charsets and file systems are found. It is dependency injection in its simplest form: the application knows only the interface; which implementation it gets is decided by what is on the path.'],
      c: ['key', 'Put a jar on the path, and it is found. That is the whole idea of SPI.'], on: ['sl'], o: { mem: { c: ['interface Codec', 'META-INF/services/Codec', '→ Gzip, Zstd'], hl: [1] } }, note: 'for (Codec c : ServiceLoader.load(Codec.class)) …', m: ['ServiceLoader', 'public constructor', 'once at the start'], v: 'Java 6, modules: 9' },
    { tag: 'PROBLEM', n: 'ServiceLoader traps', h: 'Why a plug-in is not found',
      p: ['The file name must be the **complete binary name** of the interface, without an ending; a typing error means “nothing found”, not an error. In a **fat jar** several jars have a file with the same name; if the packing tool overwrites instead of merging them, only one provider survives (Maven Shade: `ServicesResourceTransformer`). This is the classic “No suitable driver”.',
        'Second: `load` uses the thread’s **context class loader**. In pool threads, in application servers or after a change of class loader this may be the wrong one; then pass the loader explicitly. Third: an error in **one** provider throws a `ServiceConfigurationError` in the middle of the iteration. With `stream()` (Java 9) you get `Provider` objects first and can look at `type()` before creating anything.'],
      c: ['warn', 'Fat jar and “No suitable driver”: the files in META-INF/services were overwritten instead of merged.'], bad: ['sl'], o: { mem: { c: ['a.jar: services/Driver', 'b.jar: services/Driver', 'fat.jar: only one ✗'], hl: [2] } }, note: 'ServiceLoader.load(Codec.class).stream().filter(p -> …).map(Provider::get)', m: ['ServiceLoader', '-', 'ServiceConfigurationError'] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Four ways to call something dynamically',
      p: ['**Lambda / method reference**: the target is known when compiling. Checked, readable, fast; nearly always the right choice. **Interface + ServiceLoader or a map**: the target is chosen at run time from several known types. **Reflection**: names and types are only known at run time, plus annotations and structure. **Method handle**: like reflection, but called very often, or with private access through a lookup.',
        'In a project this means: lambda in 95 % of cases, ServiceLoader if third parties are to supply plug-ins, reflection in frameworks and tests. Those who write a method handle in business code should have a measurement with JMH at hand that justifies it.'],
      c: ['key', 'Known at compile time → lambda. Chosen from implementations → interface. Only a name → reflection.'], on: ['mh', 'sl'], o: { mem: { c: ['lambda', 'interface + map', 'reflection', 'method handle'], hl: [0] } }, note: 'Function<Order, String> f = Order::customer;   // enough in 95 % of cases', m: ['4 ways', '-', '-'],
      table: [['', 'Checked by', 'Cost per call', 'For'], ['Lambda', 'compiler', '≈ 0–1 ns', 'nearly everything'], ['Interface + map', 'compiler', '≈ 1 ns', 'choosing by name'], ['Method handle (static final)', 'when looked up', '≈ 0–1 ns', 'libraries'], ['Method.invoke', 'each call', '≈ 5–10 ns', 'frameworks, tests'], ['ServiceLoader', 'when loading', 'only at the start', 'plug-ins from other jars']] },
    { tag: 'CASE', n: 'Payment plug-ins', h: 'A shop with interchangeable providers',
      p: ['The shop supports card and PayPal, and customers want to add their own providers without touching the shop. `interface PaymentProvider { String id(); Receipt pay(Money m); }` in a small jar of its own, `payment-api`. Each provider is a jar with its implementation and the services file. The shop loads them at the start into a `Map<String, PaymentProvider>`.',
        'What must be thought of: two with the same `id()` → abort at the start with both class names; none at all → abort as well, rather than an error at the first payment. Log what was found. Inside a Spring application one would define beans instead and inject a `List<PaymentProvider>`; the idea is the same, but Spring supplies the dependencies too.'],
      c: ['tip', 'Check plug-ins at the start: duplicates, none found, log the result.'], on: ['sl'], o: { mem: { c: ['card → CardProvider', 'paypal → PayPalProvider', 'duplicate → abort'], hl: [2] } }, note: 'ServiceLoader.load(PaymentProvider.class).stream().map(Provider::get).collect(toMap(PaymentProvider::id, p -> p))', m: ['ServiceLoader', 'at the start', '-'], hub: [['sys', 'solid-principles']] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about this',
      p: ['“How are lambdas implemented?” `invokedynamic`; at the first call `LambdaMetafactory` generates a hidden class from a method handle to `lambda$main$0`; afterwards the call site is fixed. Not an anonymous class in a file of its own. “Method handle against reflection?” Typed, checked when looked up, no boxing, exceptions unwrapped, inlinable if static final.',
        '“How does Java find the JDBC driver?” `ServiceLoader` reads `META-INF/services/java.sql.Driver`. “What replaced `Unsafe`?” VarHandles for fields, the FFM API for native memory (last lesson of this module). Who can say these four sentences is far above the average here.'],
      c: ['key', 'invokedynamic + method handle = lambdas, string concatenation, pattern switch.'], on: ['lookup', 'mh', 'vh', 'sl'], o: { mem: { c: ['lambda → indy', 'driver → ServiceLoader', 'Unsafe → VarHandle, FFM'], hl: [0, 1, 2] } }, note: 'javap -c -v Main | grep -A3 BootstrapMethods', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Four tools, one table',
      p: ['Handles are the foundation; you use them every day without seeing them. The ServiceLoader you can use yourself tomorrow.',
        '`provides … with` was already a glimpse of modules. The next lesson explains the whole system: what a module exports, opens and hides.'],
      c: ['key', 'Lookup finds and checks, the handle calls, VarHandle accesses fields, ServiceLoader finds implementations.'], on: ['lookup', 'mh', 'vh', 'sl'], note: 'lookup() → find… → static final → invokeExact', m: ['-', '-', '-'],
      table: [['Task', 'Tool'], ['Reference to a method', 'lookup.findVirtual / findStatic'], ['Private members of another class', 'MethodHandles.privateLookupIn'], ['Call with exact types', '(R) h.invokeExact(…)'], ['Call with conversion', 'h.invoke(…), invokeWithArguments(list)'], ['CAS on a field', 'VarHandle.compareAndSet'], ['Plug-ins from jars', 'ServiceLoader + META-INF/services'], ['Method → handle', 'lookup.unreflect(m)']] },
  ],
  code: { title: 'JAVA', name: 'Handles.java', noviz: true, local: 'exception messages differ in the browser JVM', src: `import java.lang.invoke.*;
import static java.lang.invoke.MethodHandles.*;
import static java.lang.invoke.MethodType.methodType;

class Safe {
    private final int code = 1234;
    private String open(int c) { if (c != code) throw new IllegalArgumentException("wrong code " + c); return "gold"; }
}

public class Main {
    static final MethodHandle CONCAT, SHOUT, OPEN;
    static {
        try {
            Lookup me = lookup();
            CONCAT = me.findVirtual(String.class, "concat", methodType(String.class, String.class));
            MethodHandle upper = me.findVirtual(String.class, "toUpperCase", methodType(String.class));
            SHOUT = filterReturnValue(insertArguments(CONCAT, 1, "!"), upper);      // f(a) = (a + "!").toUpperCase()
            OPEN = privateLookupIn(Safe.class, me).findVirtual(Safe.class, "open", methodType(String.class, int.class));
        } catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }
    }

    public static void main(String[] args) throws Throwable {
        System.out.println(CONCAT.type());
        String s = (String) CONCAT.invokeExact("method", "handle");                 // the cast is part of the signature
        System.out.println(s);

        Object o = "method";
        System.out.println(CONCAT.invoke(o, (Object) " converted"));                // invoke converts types
        try { Object x = CONCAT.invokeExact("a", "b"); }                            // wanted: String, found: Object
        catch (WrongMethodTypeException e) { System.out.println("invokeExact: " + e.getClass().getSimpleName()); }

        System.out.println((String) SHOUT.invokeExact("hi") + " " + SHOUT.type());

        System.out.println((String) OPEN.invokeExact(new Safe(), 1234));            // private, without setAccessible
        try { String g = (String) OPEN.invokeExact(new Safe(), 1); }
        catch (IllegalArgumentException e) { System.out.println("unwrapped: " + e.getMessage()); }
        try { lookup().findVirtual(Safe.class, "open", methodType(String.class, int.class)); }
        catch (IllegalAccessException e) { System.out.println("ordinary lookup: " + e.getClass().getSimpleName()); }
    }
}`, out: `(String,String)String
methodhandle
method converted
invokeExact: WrongMethodTypeException
HI! (String)String
gold
unwrapped: wrong code 1
ordinary lookup: IllegalAccessException` },
  codes: [
    { title: 'JAVA', name: 'Plugins.java', noviz: true, local: 'writes files and uses a class loader', src: `import java.net.*;
import java.nio.file.*;
import java.util.*;

public class Main {
    public interface Codec { String id(); }
    public static class Gzip implements Codec { public Gzip() { System.out.println("  (Gzip created)"); } public String id() { return "gzip"; } }
    public static class Zstd implements Codec { public Zstd() { System.out.println("  (Zstd created)"); } public String id() { return "zstd"; } }

    public static void main(String[] args) throws Exception {
        // a “jar” as a folder: META-INF/services/<binary name of the interface>
        Path dir = Files.createTempDirectory("plugin"), file = dir.resolve("META-INF/services/" + Codec.class.getName());
        Files.createDirectories(file.getParent());
        Files.writeString(file, "# providers\\n" + Gzip.class.getName() + "\\n" + Zstd.class.getName() + "\\n");

        System.out.println("without the jar: " + ServiceLoader.load(Codec.class).findFirst().isPresent());
        try (URLClassLoader loader = new URLClassLoader(new URL[]{dir.toUri().toURL()}, Main.class.getClassLoader())) {
            ServiceLoader<Codec> services = ServiceLoader.load(Codec.class, loader);
            System.out.println("loaded, nothing created yet");
            for (Codec c : services) System.out.println("found " + c.id());

            // look first, create afterwards (Java 9)
            List<String> types = ServiceLoader.load(Codec.class, loader).stream().map(p -> p.type().getSimpleName()).toList();
            System.out.println("only the types: " + types);
        }
        for (Path p = file; !p.equals(dir.getParent()); p = p.getParent()) Files.delete(p);
    }
}`, out: `without the jar: false
loaded, nothing created yet
  (Gzip created)
found gzip
  (Zstd created)
found zstd
only the types: [Gzip, Zstd]` },
    { title: 'JAVA', name: 'FieldState.java', noviz: true, src: `import java.lang.invoke.*;

public class Main {
    static class Job {
        volatile int state;                                  // 0 new, 1 taken: an ordinary int, no AtomicInteger
        static final VarHandle STATE;
        static {
            try { STATE = MethodHandles.lookup().findVarHandle(Job.class, "state", int.class); }
            catch (ReflectiveOperationException e) { throw new ExceptionInInitializerError(e); }
        }
        boolean take() { return STATE.compareAndSet(this, 0, 1); }
    }

    public static void main(String[] args) throws Exception {
        Job job = new Job();
        int[] winners = new int[8];
        Thread[] ts = new Thread[8];
        for (int i = 0; i < 8; i++) {
            int me = i;
            ts[i] = new Thread(() -> { if (job.take()) winners[me] = 1; });
            ts[i].start();
        }
        for (Thread t : ts) t.join();
        System.out.println("winners: " + java.util.Arrays.stream(winners).sum() + ", state " + job.state);

        VarHandle cells = MethodHandles.arrayElementVarHandle(long[].class);
        long[] a = {10, 20};
        long old = (long) cells.getAndAdd(a, 1, 5L);
        System.out.println(old + " → " + a[1]);
    }
}`, out: `winners: 1, state 1
20 → 25` },
  ],
  quiz: [
    ['When does a method handle check the access rights?', ['At every call', 'When it is looked up', 'Never', 'At the start of the JVM'], 1, 'After that it is a capability which may be passed on.'],
    ['`Object x = CONCAT.invokeExact("a", "b")` throws a WrongMethodTypeException. Why?', ['The return type at the call site is Object instead of String', 'Too many arguments', 'concat is private', 'The handle is static'], 0, 'The cast (String) belongs to the signature.'],
    ['How does Java find the JDBC driver today?', ['By Class.forName in the code', 'By the name of the jar', 'ServiceLoader reads META-INF/services/java.sql.Driver', 'Through an annotation'], 2, 'So the jar on the path is enough.'],
  ],
  cheat: ['lookup().findVirtual(Type, name, methodType(return, params…)).', '(String) h.invokeExact(…): the types must match exactly; invoke converts.', 'Access is checked at lookup; exceptions arrive unwrapped.', 'static final → the JIT inlines; otherwise about as fast as reflection.', 'VarHandle: CAS on ordinary fields, successor of Unsafe.', 'ServiceLoader: META-INF/services/<interface>, lazy, public empty constructor.', 'Fat jar: merge the services files.'],
}),
'jpms-modules': lesson({
  min: 22,
  learn: ['Explain what a module adds to packages and jars', 'Read and write a module-info.java', 'Distinguish exports from opens', 'Use --add-exports, --add-opens and --add-modules correctly', 'Classify named, automatic and unnamed modules', 'Build a small runtime with jdeps and jlink'],
  met: ['Directive', 'Effect', 'Checked'],
  boxes: [['app', 'shop.app', 'user', 'requires shop.core'], ['api', 'exported', 'globe', 'shop.core.api'], ['hidden', 'hidden', 'lock', 'shop.core.internal'], ['jdk', 'java.base', 'layers', 'always there']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MODULE GRAPH', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'public means public for the whole world',
      p: ['You maintain a library. In the package `com.lib.internal` there is a class `Parser`; it must be `public` because other packages of the library need it. Two years later you change it, and fifty projects break: they had used `Parser` directly. The package name “internal” was a request, and nobody is bound by requests.',
        'The JDK had the same problem with `sun.misc.Unsafe` and `com.sun.*`. In addition there is the classpath: a list of jars in which nobody knows who needs whom, where a missing jar is only noticed at run time, and where two versions of a class silently cover each other. **Modules** (Java 9, JPMS) bring both under control: real hiding and declared dependencies.'],
      c: ['key', 'A module is a named group of packages which says what it needs and what it gives out.'], bad: ['hidden'], on: ['api'], o: { mem: { c: ['public class Parser', 'in “internal”', 'used by 50 projects'], hl: [2] } }, note: 'public + not exported = visible only within the module', m: ['-', 'hide, depend', 'compile + run time'], v: 'Java 9' },
    { tag: 'CONCEPT', n: 'module-info', h: 'One file in the root of the sources',
      p: ['`module shop.core { requires java.sql; exports shop.core.api; }`. The file is called `module-info.java` and is compiled to `module-info.class`. `requires` names other **modules**, `exports` own **packages**. Everything not exported is invisible from outside, even if it is public, and even for reflection.',
        '`java.base` (with `java.lang`, `java.util` …) is always there. `requires transitive java.sql` passes the dependency on: whoever needs `shop.core` sees `java.sql` too; this is right if types from it occur in your interface. `requires static` means: needed when compiling, optional at run time, as with annotation libraries. `exports … to other.module` opens for friends only.'],
      c: ['key', 'requires: modules. exports: packages. Neither inherits sub-packages.'], on: ['app', 'api', 'jdk'], f: [['app', 'api', 'good', 'requires'], ['api', 'jdk', 'good', 'requires']], o: { mem: { c: ['requires java.sql', 'exports shop.core.api', '(internal: not mentioned)'], hl: [2] } }, note: 'module shop.core { requires transitive java.sql; exports shop.core.api; }', m: ['requires, exports', 'graph + visibility', 'javac and JVM'] },
    { tag: 'THEORY', n: 'Visibility', h: 'Four conditions instead of one',
      p: ['Until now `public` was sufficient. Now code in module A may use a type in module B if: (1) A **reads** B, i.e. `requires`, (2) B **exports** the package, (3) the type is `public`, (4) the member is accessible as well. javac checks it when compiling, and the JVM once again at run time.',
        'The error messages tell you which condition is missing. “package shop.core.internal is not visible … does not export it”: condition 2. “… but module shop.app does not read it”: condition 1, `requires` is missing. A missing module is reported **at the start** (`FindException: Module shop.core not found, required by shop.app`) and not at the first access after three days.'],
      c: ['tip', 'Missing modules are noticed at the start, not at the first use.'], on: ['app', 'api'], bad: ['hidden'], f: [['app', 'hidden', 'bad', 'not exported']], o: { mem: { c: ['reads?', 'exported?', 'public?', 'member accessible?'], hl: [0, 1] } }, note: 'error: package shop.core.internal is not visible', m: ['-', '4 conditions', 'twice'] },
    { tag: 'CONCEPT', n: 'opens', h: 'Permission for reflection',
      p: ['`exports` gives access to public types, when compiling and at run time. `opens shop.core.entity` permits **deep reflection** at run time, private members included, but no access when compiling. Hibernate, Jackson and Spring need `opens` for entities, DTOs and configuration classes; `opens … to org.hibernate.orm.core` limits it.',
        '`open module shop.core { … }` opens all packages at once: the usual compromise for applications with Spring. Rule of thumb: the API → `exports`; entities and DTOs which a framework fills → `opens`; the rest → nothing. If it is missing, the `InaccessibleObjectException` from the reflection lesson appears.'],
      c: ['key', 'exports: compile and call. opens: reflection into private members at run time.'], on: ['api'], bad: ['hidden'], o: { mem: { c: ['exports api', 'opens entity to hibernate', 'internal: closed'], hl: [1] } }, note: 'module "java.base" does not "opens java.lang" to unnamed module', m: ['opens', 'deep reflection', 'run time'],
      table: [['', 'compile against', 'public by reflection', 'private by reflection'], ['exports p', 'yes', 'yes', 'no'], ['opens p', 'no', 'yes', 'yes'], ['exports + opens', 'yes', 'yes', 'yes'], ['nothing', 'no', 'no', 'no']] },
    { tag: 'THEORY', n: 'Three kinds', h: 'Named, automatic, unnamed',
      p: ['**Named** modules have a `module-info` and are on the **module path** (`-p`). An ordinary jar on the module path becomes an **automatic** module: its name comes from the manifest (`Automatic-Module-Name`) or the file name, it exports everything and reads everything. Everything on the **classpath** forms the **unnamed** module together: it reads all modules, exports and opens everything within itself.',
        'From this follows why most applications run unchanged: they are entirely in the unnamed module, for which the old rules apply. Only the boundary to the JDK is strict. And the one-way street: a named module **cannot** require the unnamed one. So you modularize from the bottom up, or use automatic modules as a bridge.'],
      c: ['key', 'Classpath = one unnamed module. That is why nearly everything still works.'], on: ['app', 'jdk'], o: { mem: { c: ['-p: shop.core (named)', '-p: guava.jar (automatic)', '-cp: the rest (unnamed)'], hl: [2] } }, note: 'java -p mods -m shop.app/shop.app.Main   ·   java -cp "libs/*" shop.app.Main', m: ['path decides', '-', '-'] },
    { tag: 'CODE', n: 'Live', h: 'Two modules, compiled and started by the program itself',
      p: ['The program on the right writes two modules into a temporary folder, calls `javac` via `ToolProvider`, and starts the result in a **module layer** of its own. Three attempts: a correct one; one which uses `shop.core.internal`, for which javac refuses; and one which tries private fields by reflection, once without and once with `opens`.',
        'Look at the messages: they name module, package and the missing directive. The module layer, by the way, is the way to load plug-ins with their own versions of libraries at run time; application servers and IDEs use layers or their own class loaders for it.'],
      c: ['tip', 'The messages say exactly what is missing: requires, exports or opens.'], on: ['app', 'api'], bad: ['hidden'], o: { mem: { c: ['1 correct ✓', '2 internal ✗ (javac)', '3 reflection ✗ → opens ✓'], hl: [1, 2] } }, note: 'ModuleLayer.boot().defineModulesWithOneLoader(configuration, parent)', m: ['3 attempts', '-', 'javac, JVM'] },
    { tag: 'CONCEPT', n: 'The JDK as modules', h: '70 parts instead of one rt.jar',
      p: ['The JDK itself consists of about 70 modules: `java.base`, `java.sql`, `java.net.http`, `java.desktop` … The `java.*` ones are standard, the `jdk.*` ones belong to this JDK. `java --list-modules` lists them, `java -d java.sql` describes one. Java EE parts such as `java.xml.bind` (JAXB) were removed in Java 11; hence the `ClassNotFoundException: javax/xml/bind/JAXBException` when upgrading from 8.',
        'Thanks to the division the JDK could be cleaned up: internals such as `sun.*` have been closed since Java 16, hence the stability guarantee for the rest. `import module java.base;` (final in Java 25) uses modules in yet another way: it imports all exported packages of a module, in your code without a `module-info` as well.'],
      c: ['tip', 'JAXB, JAX-WS and others are no longer in the JDK since 11: add them as dependencies.'], on: ['jdk'], o: { mem: { c: ['java.base', 'java.sql', 'java.net.http', 'jdk.jfr', '…'], hl: [0] } }, note: 'java --list-modules | wc -l', m: ['-', '-', '-'], v: 'import module: 25' },
    { tag: 'PROBLEM', n: 'The command line', h: 'The four --add options',
      p: ['`--add-opens java.base/java.lang=ALL-UNNAMED`: deep reflection into a closed package, for old libraries. `--add-exports java.base/sun.security.x509=ALL-UNNAMED`: use public types of a package that is not exported, for compiling too. `--add-modules jdk.incubator.vector`: include a module that nobody requires. `--add-reads`: rarely.',
        'For tests these options have to be in the Surefire plug-in (`argLine`), for a runnable jar `Add-Opens: java.base/java.lang` may be in the manifest, for everything else `JAVA_TOOL_OPTIONS`. Write next to each option **which** library needs it and since when, or they will remain for ten years. Each `--add-opens` is a debt with a name.'],
      c: ['warn', '--add-opens is a workaround. Note the library and delete it after its update.'], bad: ['hidden'], on: ['jdk'], o: { mem: { c: ['--add-opens', '--add-exports', '--add-modules', '--add-reads'], hl: [0] } }, note: '--add-opens java.base/java.util=ALL-UNNAMED   # kryo 4, remove with kryo 5', m: ['--add-…', 'exception to the rule', 'at the start'] },
    { tag: 'SOLUTION', n: 'jdeps and jlink', h: 'A runtime with only what you need',
      p: ['`jdeps --print-module-deps --ignore-missing-deps -R -cp "libs/*" app.jar` says which JDK modules your application uses: `java.base,java.sql,java.net.http`. `jlink --add-modules … --output runtime` builds from it a complete small Java: some 40 to 60 MB instead of 300. The target computer or container needs no installed JDK.',
        'This also works for an application **on the classpath**; it need not itself be modular. What jdeps does not see are modules loaded by reflection or ServiceLoader: typically `jdk.crypto.ec` (up to 21; in 22 it was merged into java.base), `java.naming`, `jdk.unsupported`, `jdk.localedata`, and for diagnosis `jdk.jcmd` and `jdk.jfr`. So test the image with all functions. `jpackage` makes an installer out of it.'],
      c: ['tip', 'Add jdk.jcmd and jdk.jfr to the image, otherwise you are blind in an incident.'], on: ['jdk', 'app'], o: { mem: { c: ['JDK 300 MB', '→ jdeps', '→ jlink', '45 MB'], hl: [3] } }, note: 'jlink --add-modules $(jdeps …) --strip-debug --no-header-files --no-man-pages --compress zip-6 --output runtime', m: ['jlink', 'small runtime', 'test it'], hub: [['docker', 'image-size']] },
    { tag: 'TRADE-OFF', n: 'Worth it?', h: 'Who really uses modules',
      p: ['Honestly: most Spring applications have no `module-info` and will not get one. Reasons: not all dependencies are clean modules, **split packages** (the same package in two jars) are forbidden on the module path, frameworks want everything open, and tests need extra rules. The benefit for a single deployed application is small.',
        'Worthwhile are modules for **libraries** with an internal part, for larger programs on the desktop, for tools distributed with jlink, and for security-relevant things. Hiding within an application can also be had more cheaply: package-private classes, Maven modules, ArchUnit tests, or Spring Modulith. But everybody must know the rules, because the JDK has them.'],
      c: ['key', 'Library: module-info is worthwhile. Spring application: classpath, plus ArchUnit or Modulith.'], on: ['api'], dim: ['app'], o: { mem: { c: ['library ✓', 'jlink tool ✓', 'Spring app: rarely'], hl: [2] } }, note: 'at least: Automatic-Module-Name: com.lib.core in the manifest', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'Services', h: 'provides and uses',
      p: ['The ServiceLoader of the last lesson has a place in the module descriptor: `uses shop.core.api.Codec;` with the user, `provides shop.core.api.Codec with shop.gzip.GzipCodec;` with the provider. The implementing class need **not** be exported: it stays completely hidden, and only its interface is known. javac checks that the class exists and fits.',
        'In this way modules are coupled loosely without knowing each other: `shop.app` requires only `shop.core`; whether `shop.gzip` is on the module path is decided when starting. jlink can include providers with `--bind-services`. On the classpath the file in `META-INF/services` still applies; a jar for both worlds has both.'],
      c: ['tip', 'A provider class need not be exported. This is the best form of hiding.'], on: ['api', 'app'], dim: ['hidden'], o: { mem: { c: ['uses Codec', 'provides Codec with GzipCodec', 'GzipCodec: hidden'], hl: [2] } }, note: 'module shop.gzip { requires shop.core; provides shop.core.api.Codec with shop.gzip.GzipCodec; }', m: ['uses, provides', 'loose coupling', 'javac, start'] },
    { tag: 'CASE', n: 'Moving from 8 to 21', h: 'What really hits you',
      p: ['An application moves from Java 8 to 21. Three kinds of errors are caused by the module system. (1) `NoClassDefFoundError: javax/xml/bind/…`: add the dependency `jakarta.xml.bind-api` with an implementation. (2) `InaccessibleObjectException`: update Lombok, ByteBuddy, Mockito, Spring, Jackson. (3) `package sun.misc does not exist` or the like when compiling: use the official replacement, such as `java.util.Base64`.',
        'Procedure: first `jdeps --jdk-internals app.jar`, which lists each use of internals along with a suggested replacement. `jdeprscan --release 21` shows calls that have been removed. Then update the libraries, then the JDK. Nobody needs to write a `module-info` for the upgrade. The rest of the migration is in the lesson on it in module M17.'],
      c: ['key', 'For the upgrade: libraries first, then the JDK. A module-info is not needed.'], bad: ['hidden'], on: ['jdk'], o: { mem: { c: ['jdeps --jdk-internals', 'jdeprscan', 'update libraries', 'update the JDK'], hl: [0] } }, note: 'jdeps --jdk-internals -R -cp "libs/*" app.jar', m: ['-', '3 kinds of errors', '-'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about modules',
      p: ['“What problem do modules solve?” Strong encapsulation beyond public, and reliable dependencies checked at the start. “exports or opens?” Compile-time access to public types against deep reflection at run time. “What is the unnamed module?” Everything on the classpath; it reads everything, and named modules cannot require it.',
        '“Does a module have a version?” Not in the descriptor’s rules: JPMS does **not** solve version conflicts, that remains the task of Maven. This distinguishes it from OSGi, which can load several versions side by side and exchange them at run time. “Are modules and Maven modules the same?” No: one is a unit of the language and JVM, the other one of the build.'],
      c: ['tip', 'JPMS knows no version selection. Maven or Gradle remain responsible for that.'], on: ['app', 'api', 'hidden', 'jdk'], o: { mem: { c: ['encapsulation', 'reliable configuration', 'no versions'], hl: [2] } }, note: 'Maven module ≠ Java module', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'The directives in one table',
      p: ['Even if you never write a `module-info`, you will read these words in error messages. Now you know what they mean.',
        'Modules limit what programs may do to one another. The last lesson of this part shows the official doors through which one may go further nevertheless: agents and native functions.'],
      c: ['key', 'requires modules, exports packages, opens for reflection. Nothing stated: hidden.'], on: ['app', 'api', 'hidden', 'jdk'], note: 'java -p mods -m module/Class', m: ['-', '-', '-'],
      table: [['Directive', 'Meaning'], ['requires m', 'reads module m'], ['requires transitive m', 'users of me read m too'], ['requires static m', 'when compiling; optional at run time'], ['exports p [to m]', 'public types usable'], ['opens p [to m]', 'deep reflection at run time'], ['uses S', 'I look for providers of S'], ['provides S with C', 'I supply C'], ['open module', 'everything open for reflection']] },
  ],
  code: { title: 'JAVA', name: 'ModulesLive.java', noviz: true, local: 'calls javac and writes files', src: `import java.io.*;
import java.lang.module.*;
import java.lang.reflect.*;
import java.nio.file.*;
import java.util.*;
import java.util.spi.ToolProvider;

public class Main {
    static Path dir;

    static void write(String file, String code) throws IOException {
        Path p = dir.resolve("src/" + file);
        Files.createDirectories(p.getParent());
        Files.writeString(p, code);
    }

    static void delete(Path p) throws IOException {
        if (!Files.exists(p)) return;
        try (var s = Files.walk(p)) { s.sorted(Comparator.reverseOrder()).forEach(f -> f.toFile().delete()); }
    }

    /** Compiles both modules; returns the first error message or null. */
    static String compile() throws IOException {
        delete(dir.resolve("mods"));          // always a clean build
        StringWriter out = new StringWriter();
        int code = ToolProvider.findFirst("javac").orElseThrow().run(new PrintWriter(out), new PrintWriter(out),
            "--module-source-path", dir.resolve("src").toString(), "-d", dir.resolve("mods").toString(), "--module", "shop.core,shop.app");
        if (code == 0) return null;
        return out.toString().lines().filter(l -> l.contains("error: ")).findFirst().map(l -> l.split("error: ")[1]).orElse("?");
    }

    /** Like: java -p mods -m shop.app/shop.app.Start */
    static void start() throws Exception {
        ModuleLayer boot = ModuleLayer.boot();
        Configuration cf = boot.configuration().resolve(ModuleFinder.of(dir.resolve("mods")), ModuleFinder.of(), Set.of("shop.app"));
        ModuleLayer layer = boot.defineModulesWithOneLoader(cf, ClassLoader.getSystemClassLoader());
        Class<?> c = layer.findLoader("shop.app").loadClass("shop.app.Start");
        c.getMethod("run").invoke(null);
    }

    public static void main(String[] args) throws Exception {
        dir = Files.createTempDirectory("jpms");
        write("shop.core/module-info.java", "module shop.core { exports shop.core.api; }");
        write("shop.core/shop/core/api/Shop.java", "package shop.core.api; public class Shop { private int secret = 42; public String hello() { return new shop.core.internal.Text().get(); } }");
        write("shop.core/shop/core/internal/Text.java", "package shop.core.internal; public class Text { public String get() { return \\"hello from \\" + getClass().getModule(); } }");
        write("shop.app/module-info.java", "module shop.app { requires shop.core; exports shop.app; }");

        write("shop.app/shop/app/Start.java", "package shop.app; public class Start { public static void run() { System.out.println(new shop.core.api.Shop().hello()); } }");
        System.out.println("1. compile: " + compile());
        start();

        write("shop.app/shop/app/Start.java", "package shop.app; import shop.core.internal.Text; public class Start { public static void run() { new Text(); } }");
        System.out.println("2. compile: " + compile());

        write("shop.app/shop/app/Start.java", "package shop.app; public class Start { public static void run() throws Exception { var f = shop.core.api.Shop.class.getDeclaredField(\\"secret\\"); f.setAccessible(true); System.out.println(\\"secret = \\" + f.get(new shop.core.api.Shop())); } }");
        System.out.println("3. compile: " + compile());
        try { start(); } catch (InvocationTargetException e) { System.out.println(e.getCause().getMessage().replace("private int ", "")); }

        write("shop.core/module-info.java", "module shop.core { exports shop.core.api; opens shop.core.api to shop.app; }");
        System.out.println("4. with opens: " + compile());
        start();

        delete(dir);
    }
}`, out: `1. compile: null
hello from module shop.core
2. compile: package shop.core.internal is not visible
3. compile: null
Unable to make field shop.core.api.Shop.secret accessible: module shop.core does not "opens shop.core.api" to module shop.app
4. with opens: null
secret = 42` },
  codes: [
    { title: 'JAVA', name: 'WhichModule.java', noviz: true, local: 'the browser JVM reports other modules', src: `import java.util.*;

public class Main {
    static String kind(Module m) { return m.isNamed() ? m.getName() : "unnamed (classpath)"; }

    public static void main(String[] args) {
        System.out.println("Main:      " + kind(Main.class.getModule()));
        System.out.println("String:    " + kind(String.class.getModule()));
        System.out.println("HttpClient: " + kind(java.net.http.HttpClient.class.getModule()));

        Module base = String.class.getModule(), me = Main.class.getModule();
        System.out.println("java.util exported to me:   " + base.isExported("java.util", me));
        System.out.println("java.util open to me:       " + base.isOpen("java.util", me));
        System.out.println("sun.util exported to me:    " + base.isExported("sun.util", me));
        System.out.println("I read java.sql:            " + me.canRead(ModuleLayer.boot().findModule("java.sql").orElseThrow()));

        var sql = ModuleLayer.boot().findModule("java.sql").orElseThrow().getDescriptor();
        sql.requires().stream().map(Object::toString).sorted().forEach(r -> System.out.println("java.sql requires " + r));
    }
}`, out: `Main:      unnamed (classpath)
String:    java.base
HttpClient: java.net.http
java.util exported to me:   true
java.util open to me:       false
sun.util exported to me:    false
I read java.sql:            true
java.sql requires mandated java.base
java.sql requires transitive java.logging
java.sql requires transitive java.transaction.xa
java.sql requires transitive java.xml` },
    { title: 'SHELL', name: 'jlink.sh', src: `# which JDK modules does the application need?
jdeps --print-module-deps --ignore-missing-deps --multi-release 21 -R -cp "libs/*" app.jar
# java.base,java.logging,java.naming,java.net.http,java.sql

# a small Java made of these, plus the tools for an incident
jlink --add-modules java.base,java.logging,java.naming,java.net.http,java.sql,jdk.jcmd,jdk.jfr,jdk.unsupported \\
      --strip-debug --no-header-files --no-man-pages --compress zip-6 --output runtime
du -sh runtime                      # about 50 MB instead of 300
runtime/bin/java -cp "app.jar:libs/*" com.shop.Main

# before a migration
jdeps --jdk-internals -R -cp "libs/*" app.jar
java --list-modules
java -d java.sql                    # describe a module` },
  ],
  quiz: [
    ['What does `opens p` permit that `exports p` does not?', ['Compiling against p', 'Deep reflection into private members at run time', 'Access from other JVMs', 'Nothing'], 1, 'Needed by Hibernate, Jackson and Spring.'],
    ['In which module is a class on the classpath?', ['In java.base', 'In none', 'In the unnamed module', 'In an automatic module'], 2, 'It reads all other modules.'],
    ['What does JPMS not do?', ['Hide packages', 'Check dependencies at the start', 'Find providers of services', 'Choose between two versions of a library'], 3, 'This remains the job of Maven or Gradle.'],
  ],
  cheat: ['module-info.java: requires (modules), exports/opens (packages).', 'Public alone is not enough: read + exported + public.', 'exports → compile; opens → private reflection.', 'Classpath = unnamed module; jar on the module path = automatic.', '--add-opens m/p=ALL-UNNAMED: workaround with an expiry date.', 'jdeps → jlink: ≈ 50 MB; remember jdk.jcmd and jdk.jfr.', 'No version resolution: Maven/Gradle.'],
}),
'agents-ffm': lesson({
  min: 22,
  learn: ['Explain how a Java agent gets into a JVM', 'Write a premain with a ClassFileTransformer', 'Name the limits of retransformation', 'Use Arena and MemorySegment for memory outside the heap', 'Call a C function with the FFM API', 'Compare FFM, JNI and Unsafe'],
  met: ['Feature', 'Since', 'Flag'],
  boxes: [['app', 'your app', 'code', 'ordinary classes'], ['agent', 'agent', 'search', 'changes bytecode'], ['heap', 'Java heap', 'db', 'managed by GC'], ['native', 'native memory', 'chip', 'C functions, segments']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHAT HAPPENS', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How can a tool measure code it has never seen?',
      p: ['You start your application with `-javaagent:opentelemetry-javaagent.jar`, change not a single line, and suddenly every HTTP request and every SQL statement appears in the tracing tool. How does foreign code get into your classes? And at the other end of the JVM: how does Java call a function in a C library, such as SQLite or a driver, without you writing C?',
        'These are the two official doors out of the ordinary world of Java. **Agents** may change bytecode while loading. The **FFM API** (Foreign Function & Memory, final since Java 22) may call native functions and manage memory outside the heap. Both are powerful, and both are now marked step by step so that the operator must permit them.'],
      c: ['key', 'Agent: change classes. FFM: leave the JVM. Both need the operator’s consent.'], on: ['agent', 'native'], o: { mem: { c: ['-javaagent:otel.jar', 'app unchanged', 'traces appear'], hl: [0] } }, note: 'java -javaagent:opentelemetry-javaagent.jar -jar shop.jar', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'The agent', h: 'A jar with premain',
      p: ['An agent is a jar with a class which has `public static void premain(String args, Instrumentation inst)`. In the manifest: `Premain-Class: com.x.Agent`. With `-javaagent:agent.jar=options` the JVM calls `premain` **before** `main`. The `Instrumentation` object is the actual tool: register transformers, list loaded classes, measure the size of objects.',
        'A `ClassFileTransformer` is called for each class loaded from then on, receives its bytecode as `byte[]`, and returns changed bytecode or `null` for “unchanged”. Since it works with bytes, one uses a library: ASM, ByteBuddy, or since Java 24 the Class-File API of the JDK (`java.lang.classfile`).'],
      c: ['key', 'premain runs before main; from then on the transformer sees every class.'], on: ['agent', 'app'], f: [['agent', 'app', 'good', 'new bytes']], o: { mem: { c: ['premain', 'addTransformer', 'main', 'class loaded → transform'], hl: [0, 3] } }, note: 'Premain-Class: com.x.Agent   ·   Can-Retransform-Classes: true', m: ['premain', 'before main', '-javaagent'], v: 'since Java 5' },
    { tag: 'CODE', n: 'Live', h: 'An agent which times a method',
      p: ['The program on the right builds an agent jar, starts a child JVM with `-javaagent`, and shows its output. The transformer looks only at the class `Shop` and adds a line at the start of each method. In the source code of `Shop` there is nothing to see; `javap` on the file shows nothing either. Only the JVM has other bytes.',
        'This is why stack traces of instrumented applications contain strange frames, and why two machines with the same jar may behave differently. If an error occurs only in production, ask whether an agent is running there: `jcmd <pid> VM.command_line` shows it.'],
      c: ['tip', 'Same jar, different behaviour? Look for -javaagent in the command line.'], on: ['agent', 'app'], o: { mem: { c: ['Shop.class on disk: unchanged', 'Shop in the JVM: + 1 call per method'], hl: [1] } }, note: 'jcmd <pid> VM.command_line | grep javaagent', m: ['transform', 'per class', '-javaagent'] },
    { tag: 'THEORY', n: 'Later', h: 'Attach, retransform and their limits',
      p: ['An agent can also be loaded into a **running** JVM: `VirtualMachine.attach(pid).loadAgent("agent.jar")` then calls `agentmain`. Profilers and tools such as Arthas do this. Since Java 21 the JVM prints a warning about it, because in future it will be forbidden by default; `-XX:+EnableDynamicAgentLoading` permits it explicitly. Mockito’s inline mocks triggered this warning; the cure is to set Mockito as `-javaagent` in the tests.',
        'Classes already loaded can be changed with `retransformClasses`, but only the **bodies of methods**. New fields, new methods, another superclass: `UnsupportedOperationException`. So the hot swap in the IDE is limited in the same way. Agents that need more put their state into classes of their own.'],
      c: ['warn', 'For loaded classes only method bodies may be changed, no fields and no signatures.'], on: ['agent'], bad: ['app'], o: { mem: { c: ['body ✓', 'new field ✗', 'new method ✗'], hl: [1, 2] } }, note: 'WARNING: A Java agent has been loaded dynamically', m: ['agentmain', 'running JVM', 'warning since 21'] },
    { tag: 'CASE', n: 'Who uses it', h: 'Agents in everyday life',
      p: ['**Observability**: OpenTelemetry, Datadog, New Relic, Dynatrace. **Tests**: JaCoCo counts covered branches by inserting counters; Mockito’s inline mock maker changes final classes. **Security**: agents that check access. **Debugging**: hot swap in the IDE, Arthas. JFR, by contrast, needs no agent for its events; it sits in the JVM.',
        'The price: the start takes longer, often by seconds, since every class goes through the transformer; Metaspace grows; two agents can disturb one another; and a defect in the agent is a defect in your application. An AOT cache or GraalVM image does not fit every agent either. So: one agent, pinned version, tested like a dependency.'],
      c: ['tip', 'Treat an agent as a dependency: fixed version, tested, with the start time measured.'], on: ['agent', 'app'], o: { mem: { c: ['OpenTelemetry', 'JaCoCo', 'Mockito', 'Arthas'], hl: [0] } }, note: '<argLine>@{argLine} -javaagent:${org.mockito:mockito-core:jar}</argLine>', m: ['-', 'start slower', '-'] },
    { tag: 'CONCEPT', n: 'Native memory', h: 'Arena and MemorySegment',
      p: ['Now the other door. A `MemorySegment` is a region of memory with a **size** and a **lifetime**, inside or outside the heap. An `Arena` creates segments and frees them all together: `try (Arena a = Arena.ofConfined()) { MemorySegment s = a.allocate(1024); … }`. After the block the memory is free, at once and without the garbage collector.',
        'Every access is checked: outside the bounds → `IndexOutOfBoundsException`, after closing → `IllegalStateException: Already closed`, from a foreign thread with a confined arena → `WrongThreadException`. That is the difference from `Unsafe`, where the same mistakes crashed the JVM or silently destroyed data. Compared with `ByteBuffer.allocateDirect`: freed deterministically, and not limited to 2 GB.'],
      c: ['key', 'A segment knows its size, its lifetime and its thread. Mistakes become exceptions.'], on: ['native'], dim: ['agent'], f: [['app', 'native', 'good', 'segment']], o: { mem: { c: ['Arena open', 'allocate(1024)', 'set / get (checked)', 'close → free'], hl: [3] } }, note: 'try (Arena a = Arena.ofConfined()) { var s = a.allocate(ValueLayout.JAVA_INT, 4); }', m: ['Arena', 'memory outside the heap', 'none'], v: 'final in 22',
      table: [['Arena', 'Threads', 'Freed'], ['ofConfined()', 'one', 'on close()'], ['ofShared()', 'many', 'on close()'], ['ofAuto()', 'many', 'by the GC'], ['global()', 'many', 'never']] },
    { tag: 'CONCEPT', n: 'Layouts', h: 'Describe a C struct',
      p: ['C functions exchange structs: `struct point { int x; int y; }`. A `MemoryLayout` describes the arrangement: `MemoryLayout.structLayout(JAVA_INT.withName("x"), JAVA_INT.withName("y"))`. From this you get `VarHandle`s for the fields, offsets and the size, instead of calculating bytes yourself.',
        'Note alignment: C puts a `long` on a multiple of 8, and between an `int` and a `long` there are 4 bytes of padding which you must state with `MemoryLayout.paddingLayout(4)`. If it is missing, `structLayout` refuses. Also note that strings in C end with a zero byte: `arena.allocateFrom("text")` adds it and encodes as UTF-8.'],
      c: ['tip', 'The layout calculates offsets. Do not count bytes by hand.'], on: ['native'], o: { mem: { c: ['int id', 'padding 4', 'long price', '= 16 bytes'], hl: [1] } }, note: 'structLayout(JAVA_INT.withName("id"), paddingLayout(4), JAVA_LONG.withName("price"))', m: ['MemoryLayout', 'C struct', 'none'] },
    { tag: 'CODE', n: 'Call C', h: 'strlen without a line of C',
      p: ['Three parts: the `Linker` knows the calling convention of the platform; a `SymbolLookup` finds the address of the function; a `FunctionDescriptor` describes result and parameters. `linker.downcallHandle(address, descriptor)` returns a **MethodHandle**, as in the lesson before last. Then: `long n = (long) strlen.invokeExact(segment)`.',
        'The other way round, `upcallStub` gives a C function a pointer to a Java method, e.g. the comparison for `qsort`. For a large library nobody writes descriptors by hand: the tool **jextract** (a separate download) generates Java classes from the C header.'],
      c: ['key', 'Linker + address + descriptor = MethodHandle. No C compiler needed.'], on: ['app', 'native'], f: [['app', 'native', 'good', 'downcall'], ['native', 'app', 'good', 'upcall']], o: { mem: { c: ['Linker.nativeLinker()', 'find("strlen")', '(ADDRESS) → JAVA_LONG', 'MethodHandle'], hl: [3] } }, note: 'strlen("Grüße") = 7: C counts bytes, not characters', m: ['downcall', 'C function', '--enable-native-access'] },
    { tag: 'PROBLEM', n: 'Danger', h: 'Why native access must be permitted',
      p: ['The memory is checked, the function called is not. If you describe `strlen` with the wrong signature, or pass a pointer that is not a string, C reads foreign memory: the JVM crashes with `SIGSEGV` and an `hs_err_pid.log`, without any exception and without `finally`. Therefore methods such as `downcallHandle` are **restricted**.',
        'Whoever calls them without permission gets a warning: “Restricted methods will be blocked in a future release unless native access is enabled”. Permission: `--enable-native-access=ALL-UNNAMED` (or the module name), in a runnable jar the manifest entry `Enable-Native-Access: ALL-UNNAMED`. Since Java 24 the same warning applies to JNI (`System.loadLibrary`), hence messages of Netty, SQLite or JNA after an upgrade.'],
      c: ['warn', 'A wrong descriptor is no exception but a crash of the JVM.'], bad: ['native'], on: ['app'], o: { mem: { c: ['wrong signature', '→ SIGSEGV', '→ hs_err_pid.log', 'no catch'], hl: [1] } }, note: '--enable-native-access=ALL-UNNAMED', m: ['restricted', 'warning, later an error', '--enable-native-access'], v: 'JNI too: 24' },
    { tag: 'THEORY', n: 'FFM or JNI', h: 'What has become better',
      p: ['With **JNI** (since 1.1) you write `native long strlen(String s)`, generate a header, write a C file with `Java_com_x_Main_strlen`, compile it for each platform and load it with `System.loadLibrary`. Two languages, a build per operating system, and in the C code no protection at all. Memory is passed by copying or by pinning arrays.',
        'With FFM everything remains Java: no glue code in C, memory with bounds and lifetime, speed about as good as JNI or better, since the JIT compiles the transition. JNI is not disappearing; old libraries stay with it, and C code that wants to work with Java objects still needs it. For **new** bindings use FFM.'],
      c: ['key', 'New binding: FFM (from 22). JNI only for what exists.'], on: ['native'], dim: ['agent'], o: { mem: { c: ['JNI: Java + C + build per OS', 'FFM: only Java'], hl: [1] } }, note: 'JNA: simpler than JNI, but noticeably slower per call', m: ['-', '-', '-'],
      table: [['', 'JNI', 'FFM', 'Unsafe'], ['C code of your own', 'yes', 'no', 'no'], ['bounds checked', 'no', 'yes', 'no'], ['free memory', 'by hand', 'Arena', 'by hand'], ['future', 'remains', 'recommended', 'being removed']] },
    { tag: 'TRADE-OFF', n: 'When?', h: 'Do you need this in a business application?',
      p: ['Directly: hardly ever. Indirectly every day: Netty, RocksDB, Lucene (search index with memory-mapped segments), compression, TLS with OpenSSL, machine learning. So you should know what the memory is which appears **neither in the heap nor in the heap dump**: if RSS grows but the heap does not, look at direct buffers and native allocations (Native Memory Tracking, `jcmd VM.native_memory`).',
        'If you do want to take data out of the heap: first measure whether the garbage collector is really the problem. Today’s ZGC manages large heaps with pauses under a millisecond; off-heap caches pay with serialization at every access and with your own responsibility for the lifetime.'],
      c: ['tip', 'RSS grows, heap does not: think of native memory.'], on: ['native', 'heap'], o: { mem: { c: ['RSS = heap + metaspace', '+ threads + code cache', '+ direct + native'], hl: [2] } }, note: 'Lucene: MMapDirectory on MemorySegment', m: ['-', '-', '-'] },
    { tag: 'CASE', n: 'In the interview project', h: 'A warning after the upgrade',
      p: ['After moving to a current JDK the log of a service contains: “WARNING: java.lang.System::loadLibrary has been called by … in an unnamed module”. The service still runs. A colleague suggests ignoring it. What do you say?',
        'It is an announcement: in a later version the call will fail. Find out **which** library it is, whether you want it, and whether a newer version uses FFM or pure Java. Then permit it deliberately: `--enable-native-access=ALL-UNNAMED` in the start script or manifest. To find everything in a test run, use `--illegal-native-access=deny`: then each forbidden call fails at once.'],
      c: ['tip', '--illegal-native-access=deny in tests shows today what will break tomorrow.'], on: ['app'], bad: ['native'], o: { mem: { c: ['warn (today)', 'deny (in tests)', 'allow deliberately'], hl: [1] } }, note: '--illegal-native-access=deny', m: ['restricted', '-', 'allow, warn, deny'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked about this',
      p: ['“How does an APM tool work without changing the code?” `-javaagent`, premain, ClassFileTransformer, bytecode inserted when loading. “premain or agentmain?” At the start or attached to a running JVM. “What can retransformation not do?” New fields and methods, other signatures, another hierarchy.',
        '“What is the FFM API?” The replacement for JNI and for the memory part of Unsafe, final in Java 22: Arena, MemorySegment, Linker. “Heap or direct buffer?” Direct memory saves a copy during I/O, but creating it is expensive, and it counts against `MaxDirectMemorySize`, not the heap. With FFM segments, mention who closes the arena.'],
      c: ['key', 'Agent = bytecode at loading. FFM = C and memory with checks.'], on: ['app', 'agent', 'heap', 'native'], o: { mem: { c: ['premain / agentmain', 'Arena, Segment, Linker', 'restricted methods'], hl: [0, 1] } }, note: 'JEP 454: FFM API, final in 22', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'End of the part', h: 'The whole chain of the JVM',
      p: ['This concludes the part on the JVM. You can follow a class from the file through loading, linking, interpretation and compilation to the garbage collector, and you know the tools with which one looks in or intervenes: JFR, dumps, reflection, proxies, method handles, modules, agents and FFM.',
        'Next comes the other half of everyday work: servers and Spring. There you will meet everything again: annotations read by reflection, proxies for transactions, class loaders in the application server, and agents for tracing.'],
      c: ['key', 'What Spring does is built from the tools of this module.'], on: ['app', 'agent', 'heap', 'native'], note: 'M29 complete', m: ['-', '-', '-'],
      table: [['You want …', 'Use'], ['to call private members of your own classes', 'reflection, method handles'], ['to add behaviour behind an interface', 'dynamic proxy'], ['to generate code when compiling', 'annotation processor'], ['to change classes you do not own', 'agent'], ['to hide internals', 'modules'], ['to call C', 'FFM API'], ['memory outside the heap', 'Arena + MemorySegment']] },
  ],
  code: { title: 'JAVA', name: 'AgentLive.java', noviz: true, local: 'builds a jar and starts a second JVM', jdk: 24, note: 'Compile first, the second JVM needs the class files: `javac Main.java`, then `java Main`.', src: `import java.io.*;
import java.lang.classfile.*;
import java.lang.constant.*;
import java.lang.instrument.*;
import java.nio.file.*;
import java.security.ProtectionDomain;
import java.util.*;
import java.util.jar.Attributes;
import java.util.jar.JarOutputStream;
import java.util.jar.Manifest;

public class Main {
    static void run(String... options) throws Exception {
        List<String> cmd = new ArrayList<>(List.of(Path.of(System.getProperty("java.home"), "bin", "java").toString()));
        cmd.addAll(List.of(options));
        cmd.addAll(List.of("-cp", System.getProperty("java.class.path"), "App"));
        Process p = new ProcessBuilder(cmd).redirectErrorStream(true).start();
        p.inputReader().lines().forEach(System.out::println);
        p.waitFor();
    }

    public static void main(String[] args) throws Exception {
        Manifest mf = new Manifest();
        mf.getMainAttributes().put(Attributes.Name.MANIFEST_VERSION, "1.0");
        mf.getMainAttributes().putValue("Premain-Class", "Agent");
        Path jar = Files.createTempFile("agent", ".jar");
        new JarOutputStream(Files.newOutputStream(jar), mf).close();   // the class itself is on the classpath

        System.out.println("--- without agent");
        run();
        System.out.println("--- with agent");
        run("-javaagent:" + jar + "=demo");
        Files.delete(jar);
    }
}

class Shop {
    static int total(int a, int b) { return a + b; }
    static String greet(String n) { return "hello " + n; }
}

/** Runs in the child JVM; knows nothing about the agent. */
class App {
    public static void main(String[] args) {
        System.out.println("main starts");
        System.out.println(Shop.total(2, 3));
        System.out.println(Shop.greet("Mira"));
    }
}

class Agent {
    public static void premain(String options, Instrumentation inst) {
        System.out.println("premain, options = " + options);
        inst.addTransformer(new ClassFileTransformer() {
            @Override public byte[] transform(ClassLoader l, String name, Class<?> c, ProtectionDomain d, byte[] bytes) {
                return "Shop".equals(name) ? addLog(bytes) : null;      // null = unchanged
            }
        });
    }

    public static void enter(String method) { System.out.println("  -> " + method); }

    /** Puts Agent.enter("<method>") at the start of every method. */
    static byte[] addLog(byte[] bytes) {
        ClassFile cf = ClassFile.of();
        ClassModel model = cf.parse(bytes);
        return cf.transformClass(model, (classBuilder, element) -> {
            if (!(element instanceof MethodModel m) || m.methodName().equalsString("<init>")) { classBuilder.with(element); return; }
            classBuilder.transformMethod(m, MethodTransform.transformingCode(new CodeTransform() {
                @Override public void atStart(CodeBuilder b) {
                    b.ldc(m.methodName().stringValue());
                    b.invokestatic(ClassDesc.of("Agent"), "enter", MethodTypeDesc.of(ConstantDescs.CD_void, ConstantDescs.CD_String));
                }
                @Override public void accept(CodeBuilder b, CodeElement e) { b.with(e); }
            }));
        });
    }
}`, out: `--- without agent
main starts
5
hello Mira
--- with agent
premain, options = demo
main starts
  -> total
5
  -> greet
hello Mira` },
  codes: [
    { title: 'JAVA', name: 'Segments.java', noviz: true, jdk: 22, src: `import java.lang.foreign.*;
import java.lang.invoke.VarHandle;
import static java.lang.foreign.ValueLayout.*;

public class Main {
    public static void main(String[] args) throws Exception {
        // struct item { int id; long price; }  with padding as in C
        StructLayout item = MemoryLayout.structLayout(
            JAVA_INT.withName("id"), MemoryLayout.paddingLayout(4), JAVA_LONG.withName("price"));
        VarHandle id = item.varHandle(MemoryLayout.PathElement.groupElement("id"));
        VarHandle price = item.varHandle(MemoryLayout.PathElement.groupElement("price"));
        System.out.println("size " + item.byteSize() + ", price at offset "
            + item.byteOffset(MemoryLayout.PathElement.groupElement("price")));

        MemorySegment leaked;
        try (Arena arena = Arena.ofConfined()) {
            MemorySegment items = arena.allocate(item, 3);             // an array of 3 structs
            for (int i = 0; i < 3; i++) {
                MemorySegment one = items.asSlice(i * item.byteSize(), item);
                id.set(one, 0L, 100 + i);
                price.set(one, 0L, 1999L * (i + 1));
            }
            long sum = items.elements(item).mapToLong(s -> (long) price.get(s, 0L)).sum();
            System.out.println("sum " + sum + ", bytes " + items.byteSize());

            try { items.get(JAVA_INT, 48); }
            catch (IndexOutOfBoundsException e) { System.out.println("outside: " + e.getClass().getSimpleName()); }

            Thread t = new Thread(() -> {
                try { items.get(JAVA_INT, 0); } catch (WrongThreadException e) { System.out.println("other thread: " + e.getClass().getSimpleName()); }
            });
            t.start(); t.join();

            MemorySegment text = arena.allocateFrom("Grüße");            // UTF-8 + zero byte
            System.out.println("text: " + text.byteSize() + " bytes, " + text.getString(0));
            leaked = items;
        }
        try { leaked.get(JAVA_INT, 0); }
        catch (IllegalStateException e) { System.out.println("after close: " + e.getMessage()); }
    }
}`, out: `size 16, price at offset 8
sum 11994, bytes 48
outside: IndexOutOfBoundsException
other thread: WrongThreadException
text: 8 bytes, Grüße
after close: Already closed` },
    { title: 'JAVA', name: 'CallC.java', noviz: true, jdk: 22, local: 'calls the C library', vm: ['--enable-native-access=ALL-UNNAMED'], note: 'Start with `java --enable-native-access=ALL-UNNAMED CallC.java`; without the flag it works as well, but with a warning.', src: `import java.lang.foreign.*;
import java.lang.invoke.*;
import java.util.Arrays;
import static java.lang.foreign.ValueLayout.*;

public class Main {
    /** Called by C: gets two pointers to int. */
    static int compare(MemorySegment a, MemorySegment b) {
        return Integer.compare(a.get(JAVA_INT, 0), b.get(JAVA_INT, 0));
    }

    public static void main(String[] args) throws Throwable {
        Linker linker = Linker.nativeLinker();
        SymbolLookup c = linker.defaultLookup();

        // size_t strlen(const char *s)
        MethodHandle strlen = linker.downcallHandle(c.find("strlen").orElseThrow(), FunctionDescriptor.of(JAVA_LONG, ADDRESS));
        // void qsort(void *base, size_t n, size_t size, int (*cmp)(const void *, const void *))
        MethodHandle qsort = linker.downcallHandle(c.find("qsort").orElseThrow(), FunctionDescriptor.ofVoid(ADDRESS, JAVA_LONG, JAVA_LONG, ADDRESS));

        try (Arena arena = Arena.ofConfined()) {
            System.out.println("strlen = " + (long) strlen.invokeExact(arena.allocateFrom("Grüße")) + ", length() = " + "Grüße".length());

            AddressLayout intPointer = ADDRESS.withTargetLayout(JAVA_INT);
            MethodHandle compare = MethodHandles.lookup().findStatic(Main.class, "compare",
                MethodType.methodType(int.class, MemorySegment.class, MemorySegment.class));
            MemorySegment callback = linker.upcallStub(compare, FunctionDescriptor.of(JAVA_INT, intPointer, intPointer), arena);

            MemorySegment numbers = arena.allocateFrom(JAVA_INT, 5, 3, 9, 1);
            qsort.invokeExact(numbers, 4L, 4L, callback);
            System.out.println("qsort  = " + Arrays.toString(numbers.toArray(JAVA_INT)));
        }
    }
}`, out: `strlen = 7, length() = 5
qsort  = [1, 3, 5, 9]` },
  ],
  quiz: [
    ['When does `premain` run?', ['When the first class is loaded by the app', 'Before main', 'On each garbage collection', 'After main'], 1, 'The JVM calls it because of -javaagent.'],
    ['What happens on access to a segment whose arena is closed?', ['The JVM crashes', 'Random values', 'IllegalStateException', 'The arena is opened again'], 2, 'The lifetime is checked on each access.'],
    ['What does retransforming a loaded class allow?', ['Adding fields', 'Changing the superclass', 'Adding methods', 'Changing method bodies'], 3, 'The structure of the class must stay the same.'],
  ],
  cheat: ['-javaagent:x.jar=opts → premain(String, Instrumentation) before main.', 'ClassFileTransformer: byte[] in, byte[] out, null = unchanged.', 'Attach → agentmain; warning since 21.', 'Retransform: only method bodies.', 'Arena + MemorySegment: size, lifetime and thread are checked.', 'Linker + SymbolLookup + FunctionDescriptor → MethodHandle.', '--enable-native-access=ALL-UNNAMED; a wrong descriptor crashes the JVM.'],
}),
};
