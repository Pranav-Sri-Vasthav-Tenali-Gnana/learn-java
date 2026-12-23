export default {
'grpc-java': [
  ['m', 'What is the starting point of a gRPC interface?', ['A Java interface with annotations', 'A `.proto` file from which code is generated', 'An OpenAPI document', 'A running server'], 1, 'Contract first: messages and services are described, then protoc generates both sides.'],
  ['m', 'What do the numbers in `string id = 1;` mean?', ['Default values', 'The maximum length', 'The identity of the field on the wire', 'The order in the constructor'], 2, 'Names are not transmitted, only numbers.'],
  ['m', 'Which transport does gRPC use?', ['HTTP/2', 'HTTP/1.1', 'Plain UDP', 'WebSocket'], 0, 'Several calls share one connection, and trailers carry the status.'],
  ['m', 'What does `getNote()` return if a string field has not been set?', ['null', 'An exception', 'Optional.empty()', 'An empty string'], 3, 'Protobuf getters return the default value, never null.'],
  ['m', 'What happens on `builder.setId(null)`?', ['The field is deleted', 'NullPointerException', 'The text "null" is set', 'Nothing'], 1, 'Use clearId() to remove a value.'],
  ['m', 'A field is deleted from the contract. What has to be written for its number?', ['`deprecated 4`', '`delete 4`', '`reserved 4`', 'Nothing'], 2, 'Then the compiler refuses to use the number again.'],
  ['m', 'What does an old client do with a field number it does not know?', ['It skips the field', 'It throws an exception', 'It closes the connection', 'It asks for the new contract'], 0, 'That is why adding fields is a compatible change.'],
  ['m', 'Why does −1 as `int64` need ten bytes?', ['A sign takes nine bytes', 'It is sent as text', 'It is encrypted', 'The varint of a negative number uses all 64 bits'], 3, 'sint64 with zigzag encoding maps −1 to 1, which is one byte.'],
  ['m', 'Which call ends a server answer successfully?', ['`reply.close()`', '`reply.onCompleted()`', '`return`', '`reply.flush()`'], 1, 'Without it, the client waits until its deadline.'],
  ['m', 'How many `ManagedChannel`s does an application need for one target?', ['One per request', 'One per thread', 'One for the whole program', 'One per message type'], 2, 'A channel holds connections, TLS and name resolution; it is expensive and thread-safe.'],
  ['m', 'What is the default deadline of a call?', ['None', '10 seconds', '60 seconds', 'The one of the HTTP client'], 0, 'So a hanging server would keep the caller for ever.'],
  ['m', 'What does `stub.withDeadlineAfter(500, MILLISECONDS)` do?', ['It changes the stub for all callers', 'It sets the limit on the server', 'It restarts the channel', 'It returns a new stub with this deadline'], 3, 'Stubs are immutable, so the result must be used.'],
  ['m', 'Your service method throws an `IllegalStateException`. What does the client see?', ['INTERNAL with the message', 'UNKNOWN without the original message', 'OK with an empty answer', 'The stack trace'], 1, 'Internals do not leak, but you should translate exceptions into proper codes.'],
  ['m', 'Which status fits a call that may be repeated soon because the server is not reachable?', ['INVALID_ARGUMENT', 'NOT_FOUND', 'UNAVAILABLE', 'UNAUTHENTICATED'], 2, 'It is the standard code for passing failures and is what retry policies react to.'],
  ['m', 'Where does a bearer token travel in gRPC?', ['In the metadata', 'In the field 1 of each message', 'In the URL', 'In the deadline'], 0, 'Metadata are the headers of a call; an interceptor reads them.'],
  ['m', 'Why should the user be passed on in a `Context.Key` and not in a `ThreadLocal`?', ['ThreadLocal is deprecated', 'Context is encrypted', 'ThreadLocal cannot hold objects', 'The callbacks of one call may run on different threads'], 3, 'gRPC attaches the Context before each callback.'],
  ['m', 'Ten pods, one gRPC client, a normal Kubernetes Service: how are the calls distributed?', ['Evenly', 'All go through one connection to one pod', 'At random per call', 'They are refused'], 1, 'The Service balances connections, and HTTP/2 needs only one.'],
  ['m', 'What does `optional` add to a scalar field in proto3?', ['It may be null in Java', 'It is not generated', 'A method `hasX()` that says whether it was set', 'A smaller encoding'], 2, 'Without it, 0 and “not set” look the same.'],
  ['m', 'Can a browser call a gRPC service directly?', ['No, it needs gRPC-Web and a proxy', 'Yes, with fetch', 'Yes, but only over HTTP/1.1', 'Only in Firefox'], 0, 'JavaScript has no access to the HTTP/2 trailers.'],
  ['m', 'How do you test a service with interceptors and deadlines without opening a port?', ['Not at all', 'With curl', 'With a browser', 'With InProcessServerBuilder and InProcessChannelBuilder'], 3, 'Real gRPC in the same process, fast and without the network.'],
  ['o', `int field = 2, wireType = 0;
System.out.println(Integer.toHexString(field << 3 | wireType));`, ['2', '20', '10', '16'], 2, 'Tag = number × 8 + type = 16, in hex 10.'],
  ['o', `int field = 1, wireType = 2;
System.out.println(field << 3 | wireType);`, ['10', '3', '12', '18'], 0, '8 + 2; the byte 0a begins a string in field 1.'],
  ['o', `long v = 300;
int bytes = 1;
while ((v >>>= 7) != 0) bytes++;
System.out.println(bytes);`, ['1', '2', '3', '4'], 1, '300 needs nine bits, so two groups of seven.'],
  ['o', `long v = -1;
int bytes = 1;
while ((v >>>= 7) != 0) bytes++;
System.out.println(bytes);`, ['1', '2', '8', '10'], 3, '64 bits divided into groups of seven: ten bytes.'],
  ['o', `for (long v : new long[]{0, -1, 1, -2})
    System.out.print(((v << 1) ^ (v >> 63)) + " ");`, ['0 1 2 3 ', '0 -1 1 -2 ', '0 2 1 4 ', '0 -2 2 -4 '], 0, 'Zigzag: small absolute values stay small.'],
  ['o', `Map<Integer, String> wire = new TreeMap<>(Map.of(1, "A-1", 4, "gift"));   // from an old client
Map<Integer, String> newNames = Map.of(1, "id", 4, "coupon");
wire.forEach((n, v) -> System.out.print(newNames.get(n) + "=" + v + " "));`, ['id=A-1 ', 'id=A-1 note=gift ', 'id=A-1 coupon=gift ', 'null=gift '], 2, 'A reused number silently gives old data a new meaning.'],
  ['o', `Map<Integer, String> wire = new TreeMap<>(Map.of(1, "A-1", 9, "new"));
Map<Integer, String> oldNames = Map.of(1, "id");
wire.forEach((n, v) -> { if (oldNames.containsKey(n)) System.out.print(oldNames.get(n) + "=" + v + " "); });`, ['id=A-1 null=new ', 'id=A-1 ', 'an exception', 'id=new '], 1, 'Unknown numbers are skipped, so old clients survive new fields.'],
  ['o', `import java.util.*;
public class Main {
    record Stub(String target, Integer deadline) {
        Stub withDeadline(int ms) { return new Stub(target, ms); }
    }
    public static void main(String[] args) {
        Stub s = new Stub("prices", null);
        s.withDeadline(500);
        System.out.println(s.deadline());
    }
}`, ['500', '0', 'an exception', 'null'], 3, 'The result was thrown away; stubs are immutable.'],
  ['o', `int client = 500;                       // ms
int[] spent = {120, 70};
int left = client;
for (int s : spent) { left -= s; System.out.print(left + " "); }`, ['380 310 ', '500 500 ', '120 190 ', '380 430 '], 0, 'The remaining time is handed on from service to service.'],
  ['o', `import io.grpc.*;
public class Main {
    public static void main(String[] args) {
        Status s = Status.NOT_FOUND.withDescription("no order");
        System.out.println(s.getCode() + " " + Status.fromThrowable(new IllegalStateException("x")).getCode() + " " + s.isOk());
    }
}`, ['NOT_FOUND INTERNAL false', 'NOT_FOUND UNKNOWN false', 'no order UNKNOWN true', 'NOT_FOUND CANCELLED false'], 1, 'An ordinary exception has no status, so it becomes UNKNOWN.', { lib: 'gRPC 1.86' }],
  ['o', `import com.google.protobuf.*;
public class Main {
    public static void main(String[] args) {
        System.out.println(Int64Value.of(0).toByteArray().length + " " + Int64Value.of(1).toByteArray().length + " " + Int64Value.of(-1).toByteArray().length);
    }
}`, ['1 2 2', '8 8 8', '0 2 11', '0 1 10'], 2, 'Default: nothing. 1: tag + one byte. −1: tag + ten bytes.', { lib: 'gRPC 1.86', vm: ['--sun-misc-unsafe-memory-access=allow'] }],
  ['o', `import com.google.protobuf.StringValue;
public class Main {
    public static void main(String[] args) {
        System.out.print("[" + StringValue.getDefaultInstance().getValue() + "] ");
        try { StringValue.newBuilder().setValue(null); System.out.println("ok"); }
        catch (NullPointerException e) { System.out.println("NPE"); }
    }
}`, ['[null] ok', '[null] NPE', '[] ok', '[] NPE'], 3, 'Getter: empty string, setter: no null allowed.', { lib: 'gRPC 1.86', vm: ['--sun-misc-unsafe-memory-access=allow'] }],
  ['t', 'When would you choose gRPC over REST with JSON, and when not?', 'I choose gRPC between services that I control: there is a strict contract, generated clients in several languages, small binary messages, streaming in both directions and deadlines that are handed on from service to service.\nI do not take it for browsers and partners. A browser needs gRPC-Web and a proxy, calls cannot be cached by HTTP infrastructure or simply tried with curl. If a call spends most of its time in the database, the smaller messages do not change the response time either. A frequent combination is REST or GraphQL outside and gRPC inside.'],
  ['t', 'How do you change a Protobuf contract without breaking old clients?', 'Fields are identified on the wire by their number. Adding a field with a new number is safe: old programs skip it, and new programs see the default value if it is missing. Renaming does not change the wire format, but it breaks source code and the JSON mapping.\nI never change a number or reuse one. A deleted field gets `reserved` with number and name, otherwise data of old clients would be read with a new meaning, without any error. Types are not changed either; I add a new field and fill both for a while. A tool such as Buf checks this in the pipeline.'],
  ['t', 'Explain deadlines in gRPC. What is special compared with a timeout in an HTTP client?', 'A deadline is a point in time for the complete call, including connecting, waiting and retries. Java has no default, so it has to be set on every call with `withDeadlineAfter`. When it passes, the client gets DEADLINE_EXCEEDED, while the outcome on the server is unknown.\nThe special thing is that it is sent along. If the server calls another service, the remaining time is taken over from the Context, and the cancellation reaches all levels. The server can stop work nobody waits for by checking `Context.current().isCancelled()`. One trap: a deadline set once on a stub kept in a field passes and makes all later calls fail.'],
  ['t', 'Which status codes do you use for which errors, and why does it matter?', 'INVALID_ARGUMENT for a wrong request, NOT_FOUND, ALREADY_EXISTS, FAILED_PRECONDITION if the state does not fit, UNAUTHENTICATED and PERMISSION_DENIED for identity and rights, RESOURCE_EXHAUSTED for limits, UNAVAILABLE for a passing failure and INTERNAL for bugs.\nIt matters because clients and infrastructure decide by the code: UNAVAILABLE may be repeated, INVALID_ARGUMENT must not, and alarms count INTERNAL and UNKNOWN. An exception that is simply thrown becomes UNKNOWN, so I translate exceptions in one interceptor. Structured details go into the trailers, for example as ErrorInfo.'],
  ['t', 'Why does scaling a gRPC service in Kubernetes often have no effect at first, and what helps?', 'gRPC uses HTTP/2 and sends all calls through one long-lived connection. A normal Kubernetes Service works on layer 4 and distributes connections. So the client remains with the pod it reached first, and new pods get nothing.\nRemedies: balancing in the client, with a headless service, the dns resolver and the round_robin policy; or a proxy that distributes individual calls, such as Envoy, a mesh or an HTTP/2 capable gateway. In addition I set maxConnectionAge on the server so that clients reconnect from time to time and discover new pods.'],
  ['t', 'Compare the blocking, future and async stubs.', 'The blocking stub returns the answer directly or an iterator for a server stream. It is the easiest to read, and with virtual threads a blocked thread costs little. The future stub returns a ListenableFuture and only supports unary calls; it is useful for several calls in parallel.\nThe async stub works with StreamObserver and supports all kinds, so in the classic API it is needed for client and bidirectional streaming. All stubs share the same channel, are immutable and cheap, so one derives a new one with a deadline for each call.'],
  ['t', 'What is a `StreamObserver`, and which rules apply to it?', 'It is the callback interface for a sequence of messages: `onNext` for each message and at the end exactly one `onCompleted` or `onError`. After that nothing more may be sent. If the end is forgotten, the client waits until its deadline. It is not thread-safe, so several threads must synchronise.\n`onNext` does not block. If the receiver is slower, messages are kept in memory. With `ServerCallStreamObserver` one checks `isReady()` and continues in `setOnReadyHandler`; this is the flow control of HTTP/2 at the level of the application.'],
  ['t', 'How do you do authentication in gRPC with Java?', 'The client attaches a token to the metadata, with a ClientInterceptor or CallCredentials. On the server a ServerInterceptor reads the header `authorization`, checks the token, and on failure closes the call with UNAUTHENTICATED without calling the method.\nThe user is put into a Context.Key with `Contexts.interceptCall`, since callbacks can run on different threads and a ThreadLocal would be unreliable. The permission for the particular object is checked in the service. The line is protected with TLS, between services often mTLS. With Spring gRPC, Spring Security can take over these steps.'],
  ['t', 'What does Protobuf do with default values, and which problem follows from it?', 'In proto3 a plain scalar field with its default value (0, false, empty string) is not sent at all. The receiver sees the default and cannot tell whether the sender set 0 or did not know the field. For a partial update this is bad: does cents = 0 mean “free” or “not changed”?\nSolutions are `optional`, which generates `hasCents()`, or a FieldMask that lists the fields to be changed. For enums the value 0 should be called UNSPECIFIED, so that a missing value is not taken for a real state.'],
  ['t', 'How would you introduce gRPC into an existing Spring Boot landscape?', 'I would start with one internal call that is frequent and has few users. The contract gets its own module with a version in the package name, and the build generates code for both sides. The service class extends the generated base class and is a Spring bean, for instance with Spring gRPC; it only converts between messages and domain objects.\nThen come the things around it: deadlines on all calls, interceptors for tokens, metrics and traces, health checks, load balancing per call. The REST endpoint remains until all callers have changed. I would measure before and after, since the benefit may be small if the time is spent elsewhere.'],
  ['c', 'Varint', 'Write class `Varint` with `static byte[] encode(long v)` and `static long decode(byte[] b)`. Seven bits per byte, lowest group first, top bit set if more bytes follow. Negative numbers need ten bytes.', `class Varint {
    static byte[] encode(long v) { return new byte[]{(byte) v}; }
    static long decode(byte[] b) { return b[0]; }
}`, `checkEq("ac02", HexFormat.of().formatHex(Varint.encode(300)), "300");
checkEq("00", HexFormat.of().formatHex(Varint.encode(0)), "0");
checkEq("7f", HexFormat.of().formatHex(Varint.encode(127)), "127");
checkEq(10, Varint.encode(-1).length, "-1 has ten bytes");
boolean ok = true;
for (long v : new long[]{0, 1, 127, 128, 1999, Integer.MAX_VALUE, Long.MAX_VALUE, -1, Long.MIN_VALUE}) ok &= Varint.decode(Varint.encode(v)) == v;
check(ok, "round trip");`, `class Varint {
    static byte[] encode(long v) {
        var out = new java.io.ByteArrayOutputStream();
        while ((v & ~0x7FL) != 0) { out.write((int) (v & 0x7F) | 0x80); v >>>= 7; }
        out.write((int) v);
        return out.toByteArray();
    }
    static long decode(byte[] b) {
        long v = 0;
        for (int i = 0; i < b.length; i++) v |= (long) (b[i] & 0x7F) << (7 * i);
        return v;
    }
}`],
  ['c', 'Compatibility check', 'A contract is a `Map<Integer, String>` from field number to `"type name"`, e.g. `1 → "string id"`. Write `class Compat { static List<String> problems(Map<Integer, String> oldC, Set<Integer> reserved, Map<Integer, String> newC) }`. In ascending order of numbers report: `"4: type changed"` if number is in both with different types (a new name alone is fine), `"4: deleted but not reserved"` if it is missing in the new one and not reserved, `"4: reserved number used"` if the new one uses a reserved number.', `import java.util.*;
class Compat {
    static List<String> problems(Map<Integer, String> oldC, Set<Integer> reserved, Map<Integer, String> newC) { return List.of(); }
}`, `Map<Integer, String> v1 = Map.of(1, "string id", 2, "int64 cents", 4, "string note");
checkEq(List.of(), Compat.problems(v1, Set.of(), Map.of(1, "string orderId", 2, "int64 cents", 4, "string note", 5, "bool gift")), "rename and add are fine");
checkEq(List.of("4: deleted but not reserved"), Compat.problems(v1, Set.of(), Map.of(1, "string id", 2, "int64 cents")), "deleted");
checkEq(List.of(), Compat.problems(v1, Set.of(4), Map.of(1, "string id", 2, "int64 cents")), "reserved");
checkEq(List.of("2: type changed", "4: reserved number used"), Compat.problems(v1, Set.of(4), Map.of(1, "string id", 2, "string cents", 4, "string coupon")), "two problems");`, `import java.util.*;
class Compat {
    static List<String> problems(Map<Integer, String> oldC, Set<Integer> reserved, Map<Integer, String> newC) {
        List<String> out = new ArrayList<>();
        Set<Integer> all = new TreeSet<>(oldC.keySet());
        all.addAll(newC.keySet());
        for (int n : all) {
            String a = oldC.get(n), b = newC.get(n);
            if (b != null && reserved.contains(n)) out.add(n + ": reserved number used");
            else if (a != null && b == null && !reserved.contains(n)) out.add(n + ": deleted but not reserved");
            else if (a != null && b != null && !a.split(" ")[0].equals(b.split(" ")[0])) out.add(n + ": type changed");
        }
        return out;
    }
}`],
  ['c', 'A strict observer', 'Write `class Once<T>` that wraps two callbacks: constructor `Once(Consumer<T> next, Runnable done)`, methods `onNext(T)`, `onCompleted()`, `onError(Throwable)`. After `onCompleted` or `onError` every further call throws `IllegalStateException`. `done` runs exactly once, for both endings.', `import java.util.function.*;
class Once<T> {
    final Consumer<T> next; final Runnable done;
    Once(Consumer<T> next, Runnable done) { this.next = next; this.done = done; }
    void onNext(T v) { next.accept(v); }
    void onCompleted() { done.run(); }
    void onError(Throwable t) { }
}`, `List<String> got = new ArrayList<>(); int[] done = {0};
Once<String> o = new Once<>(got::add, () -> done[0]++);
o.onNext("a"); o.onNext("b"); o.onCompleted();
checkEq(List.of("a", "b"), got, "messages");
int refused = 0;
try { o.onNext("c"); } catch (IllegalStateException e) { refused++; }
try { o.onCompleted(); } catch (IllegalStateException e) { refused++; }
try { o.onError(new RuntimeException()); } catch (IllegalStateException e) { refused++; }
checkEq(3, refused, "nothing after the end");
checkEq(1, done[0], "done once"); checkEq(2, got.size(), "c was not passed on");
Once<String> f = new Once<>(got::add, () -> done[0]++);
f.onError(new RuntimeException("x"));
checkEq(2, done[0], "done after an error too");`, `import java.util.function.*;
class Once<T> {
    final Consumer<T> next; final Runnable done; private boolean ended;
    Once(Consumer<T> next, Runnable done) { this.next = next; this.done = done; }
    private void open() { if (ended) throw new IllegalStateException("already ended"); }
    void onNext(T v) { open(); next.accept(v); }
    void onCompleted() { open(); ended = true; done.run(); }
    void onError(Throwable t) { open(); ended = true; done.run(); }
}`],
],
'graphql-spring': [
  ['m', 'Who decides which fields an answer contains?', ['The server', 'The client, within the schema', 'The database', 'The gateway'], 1, 'The query lists the fields; nothing else is returned.'],
  ['m', 'What does `[Order!]!` mean?', ['A list with at least one element', 'An optional list', 'The list is never null and has no null elements', 'Exactly two orders'], 2, 'The list may still be empty.'],
  ['m', 'A field of type `String!` fails. What happens?', ['Null moves up to the next field that may be null', 'An empty string is returned', 'The query is repeated', 'Only the error is shown, the field is left out'], 0, 'In the worst case the whole of data becomes null.'],
  ['m', 'Where does Spring for GraphQL look for the schema by default?', ['`static/graphql`', 'In the database', '`META-INF`', '`classpath:graphql/**` with `.graphqls` files'], 3, 'It is schema first: the files are the truth.'],
  ['m', 'What connects a `@QueryMapping` method with a field?', ['The return type', 'The name of the method', 'The order in the class', 'The HTTP path'], 1, 'Or an explicit name in the annotation.'],
  ['m', 'What does `@SchemaMapping Customer customer(Order order)` answer?', ['The field `order` of `Customer`', 'The field `customer` of `Query`', 'The field `customer` of `Order`', 'All fields of `Customer`'], 2, 'The type comes from the parameter, the field from the method name.'],
  ['m', 'When is a field resolver executed?', ['Only if the client asks for the field', 'For every request', 'At start-up', 'Once an hour'], 0, 'So expensive fields cost nothing as long as nobody requests them.'],
  ['m', 'What is the N+1 problem in GraphQL?', ['A query has one field too many', 'A list is one too long', 'A page is missing', 'One query for the list and one more per element for a relation'], 3, 'The client triggers it simply by asking for a nested field.'],
  ['m', 'What is the parameter of a `@BatchMapping` method for `Order.customer`?', ['One `Order`', '`List<Order>`', '`List<Customer>`', 'The SQL statement'], 1, 'All orders of the level, so that one query is enough.'],
  ['m', 'How long does the cache of a DataLoader live by default?', ['One hour', 'Until restart', 'One request', 'Until the next deployment'], 2, 'Otherwise users would see old data or data of others.'],
  ['m', 'Why are cursors better than offsets for changing lists?', ['Rows inserted or deleted in between do not shift the pages', 'They are shorter', 'They sort automatically', 'They need no index'], 0, 'The cursor says after which row it goes on.'],
  ['m', 'Two mutations in one request. What is guaranteed?', ['One common transaction', 'They run in parallel', 'Nothing at all', 'They run one after another'], 3, 'But the first stays saved if the second fails.'],
  ['m', 'The HTTP status is 200. Was the query successful?', ['Yes, always', 'Not necessarily: `errors` may be filled', 'No', 'Only with an empty body'], 1, 'Data and errors can occur together.'],
  ['m', 'What does the client see of an unexpected exception?', ['The complete message', 'The stack trace', 'INTERNAL_ERROR and an id', 'Status 500 without a body'], 2, 'The real message is only in the log of the server.'],
  ['m', 'Which annotation turns an own exception into a GraphQL error with a code?', ['`@GraphQlExceptionHandler`', '`@ResponseStatus`', '`@ErrorMapping`', '`@Retryable`'], 0, 'In a controller or in a @ControllerAdvice.'],
  ['m', 'Which protection stops `{ a { b { a { b … } } } }`?', ['A rate limit per minute', 'HTTPS', 'A larger heap', 'A limit on the query depth'], 3, 'MaxQueryDepthInstrumentation refuses it before execution.'],
  ['m', 'What are persisted queries?', ['Queries saved in the history of the browser', 'Only queries registered beforehand are allowed, addressed by hash', 'Queries that run every night', 'Cached answers'], 1, 'The strictest protection when all clients are your own.'],
  ['m', 'Where should permissions be checked?', ['By URL in the security filter chain', 'In the client', 'In the service or resolver method', 'In the schema comment'], 2, 'There is only one URL, and several paths lead to the same data.'],
  ['m', 'How is a field removed from a GraphQL API?', ['Mark it `@deprecated`, measure its use, then delete it', 'Publish `/graphql/v2`', 'Delete it at once', 'Rename it'], 0, 'Clients name all fields, so the use can be measured.'],
  ['m', 'What is federation for?', ['Encrypting queries', 'Faster SQL', 'Replacing the schema', 'Combining the partial graphs of several services into one'], 3, 'A router plans which service provides which fields.'],
  ['o', `List<String> customers = List.of("c1", "c2", "c1", "c3", "c1");
int queries = 1;                               // the list of orders
for (String c : customers) queries++;
System.out.println(queries);`, ['5', '6', '4', '2'], 1, 'One for the list, one per order: N+1.'],
  ['o', `List<String> customers = List.of("c1", "c2", "c1", "c3", "c1");
Set<String> keys = new LinkedHashSet<>(customers);
System.out.println("IN " + keys + ", queries: " + (1 + 1));`, ['IN [c1, c2, c1, c3, c1], queries: 2', 'IN [c1], queries: 2', 'IN [c1, c2, c3], queries: 2', 'IN [c3, c2, c1], queries: 2'], 2, 'The loader removes duplicates and asks once.'],
  ['o', `List<Integer> rows = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
System.out.print(rows.stream().limit(2).toList());
rows.add(0, 0);                                // a new row at the top
System.out.println(rows.stream().skip(2).limit(2).toList());`, ['[1, 2][2, 3]', '[1, 2][3, 4]', '[1, 2][4, 5]', '[0, 1][2, 3]'], 0, 'With an offset, row 2 appears twice.'],
  ['o', `List<Integer> rows = new ArrayList<>(List.of(1, 2, 3, 4, 5));
int after = 2;
rows.remove(Integer.valueOf(1));
System.out.println(rows.stream().filter(r -> r > after).limit(2).toList());`, ['[4, 5]', '[2, 3]', '[3, 5]', '[3, 4]'], 3, 'The cursor points to a value and does not shift.'],
  ['o', `int first = 2;
List<Integer> found = List.of(7, 8, 9);        // LIMIT first + 1
System.out.println(found.subList(0, first) + " " + (found.size() > first));`, ['[7, 8, 9] true', '[7, 8] true', '[7, 8] false', '[8, 9] true'], 1, 'The additional row only tells that there is another page.'],
  ['o', `long rows = 1;
for (int depth = 0; depth < 4; depth++) rows *= 20;
System.out.println(rows);`, ['80', '8000', '160000', '3200000'], 2, 'Each nested list multiplies: 20⁴.'],
  ['o', `Map<String, Object> data = new LinkedHashMap<>();
data.put("order", Map.of("id", "A-1"));
String secret = null;                          // secret: String!  failed
Object answer = secret == null ? null : data;
System.out.println("data: " + answer);`, ['data: null', 'data: {order={id=A-1}}', 'data: {}', 'data: {order={id=A-1}, secret=null}'], 0, 'A failed non-null field of Query deletes everything.'],
  ['o', `import java.util.*;
import java.util.concurrent.CompletableFuture;
public class Main {
    public static void main(String[] args) {
        Map<String, CompletableFuture<String>> cache = new LinkedHashMap<>();
        var a = cache.computeIfAbsent("c1", k -> new CompletableFuture<>());
        var b = cache.computeIfAbsent("c1", k -> new CompletableFuture<>());
        System.out.println((a == b) + " " + a.isDone() + " " + cache.size());
    }
}`, ['false false 2', 'true true 1', 'false true 1', 'true false 1'], 3, 'Same key, same future; it is completed only at dispatch.'],
  ['o', `String cursor = Base64.getEncoder().encodeToString("id:42".getBytes());
String back = new String(Base64.getDecoder().decode(cursor));
System.out.println(cursor.contains("42") + " " + back.substring(3));`, ['true 42', 'false 42', 'false id:42', 'true id:42'], 1, 'Base64 only hides the content from hasty eyes; it is not secret.'],
  ['o', `import graphql.*;
import graphql.schema.idl.*;
public class Main {
    public static void main(String[] args) {
        var types = new SchemaParser().parse("type Query { a: String  b: String }");
        var wiring = RuntimeWiring.newRuntimeWiring().type("Query", t -> t.dataFetcher("a", e -> "x")).build();
        var graph = GraphQL.newGraphQL(new SchemaGenerator().makeExecutableSchema(types, wiring)).build();
        ExecutionResult r = graph.execute("{ a b }");
        System.out.println(r.getData() + " " + r.getErrors().size());
    }
}`, ['{a=x} 1', '{a=x, b=} 0', '{a=x, b=null} 0', 'null 1'], 2, 'A field without a resolver and without a property is silently null.', { lib: 'GraphQL (graphql-java 26)' }],
  ['o', `import graphql.*;
import graphql.schema.idl.*;
public class Main {
    public static void main(String[] args) {
        var types = new SchemaParser().parse("type Query { a: String  b: String }");
        var wiring = RuntimeWiring.newRuntimeWiring().type("Query", t -> t.dataFetcher("a", e -> "x")
                .dataFetcher("b", e -> { throw new IllegalStateException("down"); })).build();
        var graph = GraphQL.newGraphQL(new SchemaGenerator().makeExecutableSchema(types, wiring)).build();
        ExecutionResult r = graph.execute("{ a b }");
        System.out.println(r.getData() + " " + r.getErrors().size());
    }
}`, ['{a=x, b=null} 1', 'null 1', '{a=x} 0', 'an exception'], 0, 'b may be null, so the rest of the answer survives.', { lib: 'GraphQL (graphql-java 26)' }],
  ['o', `import graphql.*;
import graphql.schema.idl.*;
public class Main {
    static int calls;
    public static void main(String[] args) {
        var types = new SchemaParser().parse("type Query { a: String }");
        var wiring = RuntimeWiring.newRuntimeWiring().type("Query", t -> t.dataFetcher("a", e -> { calls++; return "x"; })).build();
        var graph = GraphQL.newGraphQL(new SchemaGenerator().makeExecutableSchema(types, wiring)).build();
        ExecutionResult r = graph.execute("{ a wrong }");
        System.out.println(calls + " " + r.isDataPresent() + " " + r.getErrors().size());
    }
}`, ['1 true 1', '1 false 1', '0 true 0', '0 false 1'], 3, 'Validation refuses the whole query before any resolver runs.', { lib: 'GraphQL (graphql-java 26)' }],
  ['t', 'Explain the N+1 problem in GraphQL and how you solve it in Spring.', 'A query asks for 50 orders and the name of the customer of each. One SQL query loads the orders, then the resolver for `customer` is called for each order and sends its own query: 51 in total. It is triggered by the client, so it is not visible in the code of one endpoint.\nThe solution is batching: `@BatchMapping Map<Order, Customer> customer(List<Order> orders)` receives all orders of the level and loads the customers with one IN query. Behind it is a DataLoader, which collects keys and completes the futures together. A join in the root query would load customers even if nobody asks for them.'],
  ['t', 'When is GraphQL a good choice, and when is REST better?', 'GraphQL is good for several different front ends which need nested data in different forms and change often: one request, exactly the required fields, no special endpoints per screen. The schema is at the same time documentation and contract.\nREST is better for public interfaces with simple resources, for caching with HTTP and CDN, for files, and when rate limits and permissions by URL suffice. With GraphQL the server has to deal with costs per query, batching and rights per field. For one front end with few screens this effort is not worth it.'],
  ['t', 'How do you protect a GraphQL endpoint against expensive queries?', 'A limit on requests is not enough, since one single nested query can require millions of rows. I limit the depth and the complexity with the instrumentations of GraphQL Java, set an upper limit for `first` on every list, a time limit and a maximum size for the request, including the number of aliases.\nIf all clients are my own, I allow only persisted queries: the server knows a list of hashes and refuses everything else. Introspection is switched off for outsiders, but this is only a small obstacle. Metrics per operation name show which queries are expensive.'],
  ['t', 'How are errors represented in GraphQL, and what does this mean for monitoring?', 'The answer has `data` and `errors`. Each error has a message, a path to the field and extensions with a classification such as NOT_FOUND. Partial success is normal: one field is null with an error, the others are filled. The HTTP status is usually 200.\nSo monitoring must not only count 5xx, but errors by classification and operation, for example with the metrics of Spring for GraphQL. Unexpected exceptions become INTERNAL_ERROR with an id, the text stays in the log. Expected ones are translated in an @GraphQlExceptionHandler. For business refusals many prefer fields in the payload.'],
  ['t', 'What does `!` in the schema do, and how do you decide where to put it?', '`!` promises that the field is never null. If the resolver returns null or fails, GraphQL must not deliver null, so the error moves to the parent, and on up to the next nullable level. If all fields are non-null, one failure removes the complete answer.\nSo I use `!` for values that come from the same row, such as id and amount, and for lists, which can be empty. Relations and everything that comes from another service stay nullable, so that a failure there only costs this part. Later, removing a `!` from an output field breaks clients, adding one does not.'],
  ['t', 'How do you implement pagination in GraphQL with Spring?', 'With cursors after the connection pattern: `orders(first: 20, after: "…")` returns edges with node and cursor and a pageInfo with hasNextPage and endCursor. Spring for GraphQL generates the connection types if the schema refers to `OrderConnection`, and converts a `Window` or `Slice` from Spring Data. The method receives a `ScrollSubrange`.\nInternally a keyset query is used: `where id > ? order by id limit n + 1`, with an index. It stays fast for late pages and does not shift if rows are inserted or deleted. The total number is a separate, optional field, since counting is expensive.'],
  ['t', 'How do you handle authentication and authorization with GraphQL?', 'Authentication is done as usual by Spring Security for the HTTP request, with a session or a token, and `/graphql` requires a login. Rules by path do not help further, since all operations have the same URL.\nAuthorization belongs to the methods: `@PreAuthorize` on the services or on resolvers of sensitive fields. It is important that each path through the graph is covered: an order can be reached by `order(id)` and by `customer.orders`. If the check is in the service, both use it. Spring passes the security context on to asynchronous resolvers. With cookies CSRF protection is needed.'],
  ['t', 'How do you evolve a GraphQL schema?', 'There are normally no versions like v2. New types and optional arguments can be added at any time, since clients only get what they ask for. Old fields are marked with `@deprecated` and a reason.\nBecause each query names its fields, metrics per field and client show who still uses the old one. When nobody does, it is deleted. Breaking changes are: deleting or renaming a field, changing its type, making an output nullable that was not, or a new mandatory argument. A schema comparison in the pipeline finds these before the merge.'],
  ['t', 'What is federation, and when would you introduce it?', 'With federation each service provides a subgraph with its types, and a router combines them to one graph. An entity such as Order has a key; other subgraphs can add fields to it and load it by this key. The router makes a plan of which services are asked in which order.\nIt is worthwhile when several teams work on one graph and a common server becomes a bottleneck. The price is an additional component, more network calls, N+1 between services, and rules for common types. For one team or a modular monolith one GraphQL server is enough. Spring for GraphQL supports the subgraph side.'],
  ['t', 'How do you test a GraphQL API in Spring Boot?', 'With `@GraphQlTest` I start only the GraphQL part with chosen controllers; services are replaced by mocks. `GraphQlTester` executes documents without HTTP and checks values by path and errors by classification. This covers mappings, arguments, validation and exception handlers.\nFor the number of SQL statements I write an integration test with a real database, for instance with Testcontainers and the Hibernate statistics, since batching is easily broken unnoticed. HttpGraphQlTester tests the endpoint including security. In addition the schema inspection report shows fields without a resolver at start-up; I let the test fail if it is not empty.'],
  ['c', 'A small DataLoader', 'Write `class Loader<K, V>` with constructor `Loader(Function<List<K>, Map<K, V>> batch)`, `CompletableFuture<V> load(K key)` and `void dispatch()`. Same key → same future (also after dispatch). `dispatch` calls the batch function once with the new keys in order of request, and not at all if there are none. A missing key gives `null`.', `import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.function.Function;
class Loader<K, V> {
    final Function<List<K>, Map<K, V>> batch;
    Loader(Function<List<K>, Map<K, V>> batch) { this.batch = batch; }
    CompletableFuture<V> load(K key) { return CompletableFuture.completedFuture(batch.apply(List.of(key)).get(key)); }
    void dispatch() { }
}`, `List<List<String>> calls = new ArrayList<>();
Loader<String, Integer> l = new Loader<>(keys -> { calls.add(List.copyOf(keys)); Map<String, Integer> m = new HashMap<>(); for (String k : keys) if (!k.equals("?")) m.put(k, k.length()); return m; });
var a = l.load("aa"); var b = l.load("b"); var a2 = l.load("aa"); var q = l.load("?");
check(!a.isDone(), "nothing before dispatch");
check(a == a2, "same key, same future");
l.dispatch();
checkEq(List.of(List.of("aa", "b", "?")), calls, "one call without duplicates");
checkEq(2, a.join(), "aa"); checkEq(1, b.join(), "b"); check(q.isDone() && q.join() == null, "missing key");
l.load("aa"); l.dispatch();
checkEq(1, calls.size(), "cached");
l.load("ccc"); l.dispatch();
checkEq(List.of("ccc"), calls.get(1), "only new keys");`, `import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.function.Function;
class Loader<K, V> {
    final Function<List<K>, Map<K, V>> batch;
    final Map<K, CompletableFuture<V>> cache = new HashMap<>();
    final List<K> queue = new ArrayList<>();
    Loader(Function<List<K>, Map<K, V>> batch) { this.batch = batch; }
    CompletableFuture<V> load(K key) {
        return cache.computeIfAbsent(key, k -> { queue.add(k); return new CompletableFuture<>(); });
    }
    void dispatch() {
        if (queue.isEmpty()) return;
        List<K> keys = List.copyOf(queue);
        queue.clear();
        Map<K, V> found = batch.apply(keys);
        for (K k : keys) cache.get(k).complete(found.get(k));
    }
}`],
  ['c', 'Cursor page', 'Write `class Pages { record Page(List<Integer> ids, Integer endCursor, boolean hasNextPage) { }  static Page page(List<Integer> sortedIds, int first, Integer after) }`. Only ids greater than `after` (null = from the start), at most `first`. `endCursor` is the last id of the page or null if it is empty. `first` outside 1…100 → `IllegalArgumentException`.', `import java.util.*;
class Pages {
    record Page(List<Integer> ids, Integer endCursor, boolean hasNextPage) { }
    static Page page(List<Integer> sortedIds, int first, Integer after) { return new Page(sortedIds, null, false); }
}`, `List<Integer> ids = List.of(1, 3, 5, 7, 9);
checkEq(new Pages.Page(List.of(1, 3), 3, true), Pages.page(ids, 2, null), "first page");
checkEq(new Pages.Page(List.of(5, 7), 7, true), Pages.page(ids, 2, 3), "second page");
checkEq(new Pages.Page(List.of(9), 9, false), Pages.page(ids, 2, 7), "last page");
checkEq(new Pages.Page(List.of(5, 7), 7, true), Pages.page(ids, 2, 4), "cursor row was deleted");
checkEq(new Pages.Page(List.of(), null, false), Pages.page(ids, 2, 9), "empty");
int refused = 0;
for (int bad : new int[]{0, -1, 101}) try { Pages.page(ids, bad, null); } catch (IllegalArgumentException e) { refused++; }
checkEq(3, refused, "limits of first");`, `import java.util.*;
class Pages {
    record Page(List<Integer> ids, Integer endCursor, boolean hasNextPage) { }
    static Page page(List<Integer> sortedIds, int first, Integer after) {
        if (first < 1 || first > 100) throw new IllegalArgumentException("first must be 1…100");
        List<Integer> rows = sortedIds.stream().filter(i -> after == null || i > after).limit(first + 1L).toList();
        List<Integer> page = rows.subList(0, Math.min(first, rows.size()));
        return new Page(page, page.isEmpty() ? null : page.get(page.size() - 1), rows.size() > first);
    }
}`],
  ['c', 'Query depth', 'Write `class Depth { static int of(String query) }`: the greatest nesting of braces, minus 0 for the outer one: `{ a }` is 1, `{ a { b } }` is 2. Braces inside strings (`"…"`) and in comments (`#` to the end of the line) do not count. Throw `IllegalArgumentException` for unbalanced braces.', `class Depth {
    static int of(String query) { return (int) query.chars().filter(c -> c == '{').count(); }
}`, `checkEq(1, Depth.of("{ a }"), "flat");
checkEq(2, Depth.of("{ a { b } c { d } }"), "neighbours do not add up");
checkEq(3, Depth.of("query X { a { b { c } } }"), "three");
checkEq(1, Depth.of("{ a(text: \\"{{{\\") }"), "string");
checkEq(1, Depth.of("{ a # {{{\\n }"), "comment");
int bad = 0;
for (String q : new String[]{"{ a", "a }"}) try { Depth.of(q); } catch (IllegalArgumentException e) { bad++; }
checkEq(2, bad, "unbalanced");`, `class Depth {
    static int of(String query) {
        int depth = 0, max = 0;
        boolean text = false, comment = false;
        for (char c : query.toCharArray()) {
            if (comment) { if (c == '\\n') comment = false; continue; }
            if (c == '"') { text = !text; continue; }
            if (text) continue;
            if (c == '#') comment = true;
            else if (c == '{') max = Math.max(max, ++depth);
            else if (c == '}' && --depth < 0) throw new IllegalArgumentException("unbalanced");
        }
        if (depth != 0) throw new IllegalArgumentException("unbalanced");
        return max;
    }
}`],
],
'websockets-stomp': [
  ['m', 'A page only displays the progress of a job. What fits best?', ['Server-sent events', 'WebSocket with STOMP', 'SOAP', 'Polling every 100 ms'], 0, 'Only the server talks; SSE is plain HTTP and reconnects by itself.'],
  ['m', 'What does the server answer to a successful WebSocket handshake?', ['200 OK', '302 Found', '204 No Content', '101 Switching Protocols'], 3, 'After that, the connection no longer speaks HTTP.'],
  ['m', 'What is `Sec-WebSocket-Accept` for?', ['Logging in the user', 'Proving that the server understands the protocol', 'Encrypting the data', 'Choosing the topic'], 1, 'It is a hash of the key and a fixed constant, not a secret.'],
  ['m', 'Which header does a browser send when an SSE stream is reconnected?', ['`If-None-Match`', '`Retry-After`', '`Last-Event-ID`', '`Upgrade`'], 2, 'With it the server can send the missed events, if they had ids.'],
  ['m', 'Which frames are masked?', ['Those from the client', 'Those from the server', 'None', 'Only binary ones'], 0, 'It protects old proxies against deliberately built content.'],
  ['m', 'What does STOMP add to a WebSocket?', ['Encryption', 'Faster frames', 'Automatic scaling', 'Commands, headers and destinations with subscriptions'], 3, 'So you do not have to invent a message format of your own.'],
  ['m', 'A client sends to `/app/order`. Who receives it (prefix `/app`)?', ['All subscribers of /app/order', 'A method with `@MessageMapping("/order")`', 'The broker', 'The database'], 1, 'The application prefix leads to your code.'],
  ['m', 'Where does the return value of a `@MessageMapping` method go without `@SendTo`?', ['Nowhere', 'Only to the sender', 'To `/topic` plus the same path', 'To the log'], 2, 'For example from /app/order to /topic/order.'],
  ['m', 'What is `SimpMessagingTemplate` for?', ['Sending messages from any bean', 'Rendering HTML', 'Testing', 'Opening the handshake'], 0, 'For instance from a REST controller or a Kafka listener.'],
  ['m', 'Ana has two open tabs subscribed to `/user/queue/status`. Who gets a message sent to user ana?', ['The first tab', 'The last tab', 'All users', 'Both tabs'], 3, 'User destinations are resolved for all sessions of this user.'],
  ['m', 'What is needed so that user destinations work?', ['A cookie named user', 'A `Principal` for the session', 'A topic per user', 'Redis'], 1, 'It is normally taken from the login of the handshake.'],
  ['m', 'What happens to an exception in a `@MessageMapping` method without any handler?', ['The client gets status 400', 'The connection is upgraded again', 'It is logged, the client learns nothing', 'The server stops'], 2, 'So write a @MessageExceptionHandler with @SendToUser.'],
  ['m', 'Does CORS protect a WebSocket endpoint?', ['No, the server has to check the Origin header', 'Yes, completely', 'Only with HTTP/2', 'Only for binary frames'], 0, 'Browsers connect across origins and send cookies.'],
  ['m', 'Where should a bearer token be sent with a browser and STOMP?', ['In the URL', 'In the topic name', 'In every message body', 'In a header of the CONNECT frame'], 3, 'URLs end up in logs; the JavaScript API cannot set handshake headers.'],
  ['m', 'Two instances with `enableSimpleBroker`. What is the effect?', ['All is well', 'Messages reach only subscribers of the same instance', 'Every message arrives twice', 'The second instance does not start'], 1, 'The simple broker lives in the memory of one JVM.'],
  ['m', 'What does `enableStompBrokerRelay` do?', ['It replaces STOMP by SOAP', 'It saves messages in H2', 'It connects all instances to an external broker such as RabbitMQ', 'It switches on long polling'], 2, 'Then all instances share topics and subscriptions.'],
  ['m', 'Is the order of messages guaranteed by default in Spring?', ['No, both channels use thread pools', 'Yes, always', 'Only on Sundays', 'Yes, for topics'], 0, 'There are settings to preserve it; a number in the message is safer.'],
  ['m', 'Two threads call `session.sendMessage` on the same raw session. What happens?', ['The messages are merged', 'Nothing special', 'One waits automatically', 'An IllegalStateException is possible'], 3, 'Use ConcurrentWebSocketSessionDecorator.'],
  ['m', 'What does a client have to do after reconnecting?', ['Nothing', 'Subscribe again and load the current state', 'Clear all cookies', 'Wait for 24 hours'], 1, 'What was sent in the meantime is not kept by a simple broker.'],
  ['m', 'Why do clients wait a random time before reconnecting?', ['Because of the time zone', 'The protocol demands it', 'Otherwise thousands come back in the same moment after a deployment', 'To save battery'], 2, 'Random, growing delays spread the load.'],
  ['o', `int pages = 6000, everySeconds = 3;
System.out.println(pages / everySeconds);`, ['18000', '2000', '6000', '200'], 1, 'Requests per second for polling, nearly all of them without news.'],
  ['o', `byte first = (byte) 0x81;
System.out.println(((first & 0x80) != 0) + " " + (first & 0x0F));`, ['false 1', 'true 81', 'false 129', 'true 1'], 3, 'FIN bit set, opcode 1 = text.'],
  ['o', `byte[] mask = {1, 2, 3, 4}, text = "Hi".getBytes();
for (int i = 0; i < text.length; i++) text[i] ^= mask[i % 4];
for (int i = 0; i < text.length; i++) text[i] ^= mask[i % 4];
System.out.println(new String(text));`, ['Hi', 'Ik', 'iH', 'an exception'], 0, 'XOR twice gives the original: that is how the server removes the mask.'],
  ['o', `List<String> events = List.of("PAID", "PACKED", "SENT");
int last = 1;
for (int id = last + 1; id <= events.size(); id++) System.out.print(id + ":" + events.get(id - 1) + " ");`, ['1:PAID 2:PACKED 3:SENT ', '3:SENT ', '2:PACKED 3:SENT ', '2:SENT '], 2, 'Everything after the last id seen is sent again.'],
  ['o', `Map<String, List<String>> one = new TreeMap<>(), two = new TreeMap<>();
one.put("/topic/7", List.of("ana"));
two.put("/topic/7", List.of("ben"));
System.out.println(one.getOrDefault("/topic/7", List.of()));   // published on instance 1`, ['[ana, ben]', '[ana]', '[ben]', '[]'], 1, 'The other instance has its own map.'],
  ['o', `String frame = "SEND\\ndestination:/app/room/7\\n\\nhello\\u0000";
String[] parts = frame.split("\\n\\n", 2);
System.out.println(parts[0].split("\\n").length + " " + parts[1].replace("\\u0000", ""));`, ['1 hello', '3 hello', '2 SEND', '2 hello'], 3, 'Command and one header, then an empty line and the body.'],
  ['o', `for (int attempt = 0; attempt < 7; attempt++)
    System.out.print(Math.min(30, 1 << attempt) + " ");`, ['1 2 4 8 16 30 30 ', '0 1 2 3 4 5 6 ', '1 2 4 8 16 32 64 ', '30 30 30 30 30 30 30 '], 0, 'Exponential, limited to 30 seconds; chance is added on top.'],
  ['o', `List<String> allowed = List.of("https://shop.example");
for (String origin : List.of("https://shop.example", "https://shop.example.evil.com", "http://shop.example"))
    System.out.print(allowed.contains(origin) + " ");`, ['true true false ', 'true true true ', 'true false false ', 'false false false '], 2, 'Compare exactly, never with startsWith; scheme and host both count.'],
  ['o', `Map<String, Set<String>> sessions = new TreeMap<>(Map.of("ana", new TreeSet<>(Set.of("s1", "s2")), "ben", Set.of("s3")));
String user = "ana";
for (String s : sessions.get(user)) System.out.print("/queue/status-user" + s + " ");`, ['/queue/status-users1 ', '/queue/status-users1 /queue/status-users2 ', '/user/queue/status ', '/queue/status-users3 '], 1, 'One internal address per session of the user.'],
  ['o', `import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
public class Main {
    public static void main(String[] args) {
        StringBuilder sb = new StringBuilder();
        SseEmitter.event().id("3").name("status").data("SENT").build().forEach(d -> sb.append(d.getData()));
        System.out.println(sb.toString().strip().replace("\\n", "|"));
    }
}`, ['data:SENT', '3 status SENT', 'id=3|event=status|data=SENT', 'id:3|event:status|data: SENT'], 3, 'SSE is simply lines of text with a name and a colon.', { lib: 'Spring MVC 7.1' }],
  ['o', `import org.springframework.util.AntPathMatcher;
public class Main {
    public static void main(String[] args) {
        var m = new AntPathMatcher();
        System.out.println(m.match("/topic/admin/**", "/topic/admin/sales") + " " + m.match("/topic/admin/**", "/topic/room/7") + " " + m.match("/topic/*", "/topic/room/7"));
    }
}`, ['true false false', 'true true false', 'true false true', 'false false true'], 0, '`*` stands for one part of the path, `**` for any number.', { lib: 'Spring Framework 7.1' }],
  ['o', `import org.springframework.messaging.simp.stomp.*;
public class Main {
    public static void main(String[] args) {
        var h = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        h.setDestination("/topic/room/7");
        h.setSubscriptionId("1");
        System.out.println(h.getCommand() + " " + h.getDestination() + " " + h.getSubscriptionId() + " " + h.getUser());
    }
}`, ['SUBSCRIBE /room/7 1 null', 'SEND /topic/room/7 1 null', 'SUBSCRIBE /topic/room/7 1 null', 'SUBSCRIBE /topic/room/7 1 anonymous'], 2, 'Without a login there is no user, which an interceptor has to take into account.', { lib: 'Spring Framework 7.1 (WebSocket)' }],
  ['t', 'Compare polling, server-sent events and WebSocket.', 'With polling the client asks at intervals. This is simple and works everywhere, but causes many useless requests and delays. With SSE one HTTP response stays open, and the server writes events. It only goes in one direction, is text, and the browser reconnects by itself with Last-Event-ID.\nA WebSocket is a two-way channel after an HTTP upgrade, for text and binary data. In return you have to organise reconnection, permissions and a message format yourself. My order: polling if a delay of a minute is fine, SSE for notifications and progress, WebSocket for chat, games and common editing.'],
  ['t', 'Trace a STOMP message through Spring from the browser and back.', 'The frame SEND with destination /app/room/7 arrives at the endpoint and goes into the clientInboundChannel. There interceptors check the user and rules, then a thread of the pool calls the method with @MessageMapping("/room/{id}"). Payload and path variables are converted as in MVC.\nThe return value goes with @SendTo to /topic/room/7 into the broker channel. The broker looks for all subscriptions of this destination and puts one MESSAGE frame per session into the clientOutboundChannel, from where it is written to the sockets. A SEND itself has no answer; errors must be sent to /user/queue/errors.'],
  ['t', 'Your chat works with one instance and loses messages with two. Why, and what do you do?', 'The simple broker holds subscriptions in the memory of one JVM. A message published on instance 1 only reaches users connected to instance 1. Sticky sessions do not solve this, since the partners are connected to different instances.\nEither I use enableStompBrokerRelay with RabbitMQ or Artemis, so that all instances share one broker, or I distribute messages myself through Redis pub/sub or Kafka, where each instance must receive everything (a consumer group per instance) and passes it on locally. For user destinations with the relay the user registry has to be shared too. I would write a test with two application contexts.'],
  ['t', 'How do you secure WebSocket endpoints in Spring?', 'First the handshake: it is a normal HTTP request, so Spring Security authenticates it with a session or, if a token is used, the token comes in the CONNECT frame and is checked in a ChannelInterceptor. Second the origin: browsers allow foreign pages to open sockets with cookies, so only my own origins are allowed, never a star, plus a CSRF token.\nThird, authorization per message: rules for SUBSCRIBE and SEND by destination, for example that only members may subscribe to a room, and that nobody may send directly to /topic. Finally limits: message size, number of connections per user, and closing connections after logout.'],
  ['t', 'What has to be considered when deploying an application with many open WebSocket connections?', 'A restart closes all connections of the instance. All clients reconnect, and if they do that at once, they overload the others. So clients use exponential backoff with randomness, and instances are replaced one after another with a time for draining.\nAfter reconnection the client subscribes again and loads the state, since messages are not kept. The load balancer needs a long idle time, and heartbeats keep the connection alive. New instances get few connections at first, since existing ones stay where they are. I measure open connections, memory per connection and the outbound queue, not only requests per second.'],
  ['t', 'How do you make sure that a client neither misses nor doubles events?', 'Every event gets an increasing number per topic, and the last ones are kept, for instance in a table or a Redis stream. The client remembers the last number. After a reconnection it sends it (with SSE automatically as Last-Event-ID) and gets everything after it.\nThe order at the start is important: first subscribe, then load the state, then ignore events whose number is already contained. The other way round there is a gap between loading and subscribing. Duplicates are recognised by the number. If the gap is bigger than what is stored, the client loads the complete state again.'],
  ['t', 'What is a slow client, and how can it harm the server?', 'If a client reads more slowly than the server sends, data accumulate in the send buffer. The threads of the outbound channel block while writing, and then other clients get nothing either. With thousands of such clients memory grows.\nSpring limits this with setSendTimeLimit and setSendBufferSizeLimit: if one of them is exceeded, the session is closed. For raw handlers ConcurrentWebSocketSessionDecorator does the same. In addition I reduce the amount: send only the latest state, combine changes, for example at most five updates per second, and send ids instead of complete objects.'],
  ['t', 'What are user destinations, and how are errors reported to the sender?', 'A client subscribes to /user/queue/status, and the server sends with convertAndSendToUser("ana", "/queue/status", payload). Spring translates this into an address per session of this user, so that all devices of Ana get it and nobody else. The name comes from the Principal of the session.\nErrors use the same way: @MessageExceptionHandler together with @SendToUser("/queue/errors") sends an explanation to the user who caused it, with broadcast = false only to that session. That is needed because a SEND frame has no response like in HTTP; without it the user waits for nothing.'],
  ['t', 'How do you test WebSocket code?', 'Business logic belongs in services which are tested without a socket, and the controller methods can be called directly. For the wiring I start the application on a random port and connect with WebSocketStompClient. Received messages are collected in a BlockingQueue, and the test waits with poll and a timeout, never with a fixed sleep.\nOne has to watch out for the race after SUBSCRIBE: the simple broker does not confirm it, so an immediate message can be lost. I test forbidden subscriptions, foreign origins and the errors as well, and if there are several instances, two contexts with a common broker, for example by Testcontainers.'],
  ['t', 'When is a WebSocket the wrong choice?', 'When only the server sends: then SSE is simpler, since it uses normal HTTP with login, compression and automatic reconnection. When the data change rarely: a request on opening the page or polling once a minute is enough. And for commands that need a clear result: a POST has a status, can be repeated with an idempotency key and is easily seen in logs.\nA good mixture is often: commands by REST, notifications by SSE or a socket. Then the channel only says “order 17 has changed”, and the client loads the data by the normal way with all permission checks.'],
  ['c', 'Topic broker', 'Write `class Broker` with `void subscribe(String user, String pattern)`, `void unsubscribe(String user)` (all of them) and `List<String> receivers(String topic)`: users in alphabetical order without duplicates. A pattern may end in `/**`: `/topic/a/**` matches `/topic/a/b` and `/topic/a/b/c` as well as `/topic/a`, but not `/topic/ab`.', `import java.util.*;
class Broker {
    void subscribe(String user, String pattern) { }
    void unsubscribe(String user) { }
    List<String> receivers(String topic) { return List.of(); }
}`, `Broker b = new Broker();
b.subscribe("ben", "/topic/a"); b.subscribe("ana", "/topic/a/**"); b.subscribe("ana", "/topic/a");
checkEq(List.of("ana", "ben"), b.receivers("/topic/a"), "sorted, once each");
checkEq(List.of("ana"), b.receivers("/topic/a/b/c"), "wildcard");
checkEq(List.of(), b.receivers("/topic/ab"), "ab is not below a");
b.unsubscribe("ana");
checkEq(List.of("ben"), b.receivers("/topic/a"), "all subscriptions removed");`, `import java.util.*;
class Broker {
    private final Map<String, Set<String>> byUser = new TreeMap<>();
    void subscribe(String user, String pattern) { byUser.computeIfAbsent(user, u -> new HashSet<>()).add(pattern); }
    void unsubscribe(String user) { byUser.remove(user); }
    private static boolean matches(String pattern, String topic) {
        if (!pattern.endsWith("/**")) return pattern.equals(topic);
        String base = pattern.substring(0, pattern.length() - 3);
        return topic.equals(base) || topic.startsWith(base + "/");
    }
    List<String> receivers(String topic) {
        List<String> out = new ArrayList<>();
        byUser.forEach((u, ps) -> { if (ps.stream().anyMatch(p -> matches(p, topic))) out.add(u); });
        return out;
    }
}`],
  ['c', 'Event log for resuming', 'Write `class EventLog` with constructor `EventLog(int keep)`, `long add(String data)` (ids 1, 2, 3 …) and `Optional<List<String>> after(long lastId)`: all later events as `"id:data"`, or `Optional.empty()` if events in between have already been discarded (the client must then load everything again). Only the last `keep` events are stored.', `import java.util.*;
class EventLog {
    EventLog(int keep) { }
    long add(String data) { return 0; }
    Optional<List<String>> after(long lastId) { return Optional.of(List.of()); }
}`, `EventLog log = new EventLog(3);
checkEq(Optional.of(List.of()), log.after(0), "empty log");
checkEq(1L, log.add("a"), "first id"); log.add("b"); log.add("c");
checkEq(Optional.of(List.of("1:a", "2:b", "3:c")), log.after(0), "all");
log.add("d");
checkEq(Optional.of(List.of("2:b", "3:c", "4:d")), log.after(1), "a is no longer needed");
checkEq(Optional.empty(), log.after(0), "a is missing");
checkEq(Optional.of(List.of()), log.after(4), "nothing new");`, `import java.util.*;
class EventLog {
    private final int keep; private long last; private final Deque<String> events = new ArrayDeque<>();
    EventLog(int keep) { this.keep = keep; }
    long add(String data) {
        events.addLast(data);
        if (events.size() > keep) events.removeFirst();
        return ++last;
    }
    Optional<List<String>> after(long lastId) {
        long id = last - events.size() + 1;                 // id of the oldest stored event
        if (lastId < id - 1) return Optional.empty();
        List<String> out = new ArrayList<>();
        for (String e : events) { if (id > lastId) out.add(id + ":" + e); id++; }
        return Optional.of(out);
    }
}`],
  ['c', 'STOMP frame', 'Write `class Stomp { record Frame(String command, Map<String, String> headers, String body) { }  static Frame parse(String text) }`. Lines end with `\\n`; after the headers comes an empty line; the body ends at the zero character. If a header occurs twice, the **first** one counts. Only the first colon separates name and value. Without a zero character: `IllegalArgumentException`.', `import java.util.*;
class Stomp {
    record Frame(String command, Map<String, String> headers, String body) { }
    static Frame parse(String text) { return new Frame(text, Map.of(), ""); }
}`, `var f = Stomp.parse("SEND\\ndestination:/app/a\\ntime:10:30\\n\\nhello\\nworld\\0");
checkEq("SEND", f.command(), "command");
checkEq("/app/a", f.headers().get("destination"), "header");
checkEq("10:30", f.headers().get("time"), "colon in the value");
checkEq("hello\\nworld", f.body(), "body with a line break");
checkEq("1", Stomp.parse("MESSAGE\\nx:1\\nx:2\\n\\n\\0").headers().get("x"), "first one counts");
checkEq("", Stomp.parse("DISCONNECT\\n\\n\\0").body(), "empty body");
try { Stomp.parse("SEND\\n\\nx"); check(false, "missing end"); } catch (IllegalArgumentException e) { check(true, "missing end"); }`, `import java.util.*;
class Stomp {
    record Frame(String command, Map<String, String> headers, String body) { }
    static Frame parse(String text) {
        int end = text.indexOf('\\0'), gap = text.indexOf("\\n\\n");
        if (end < 0 || gap < 0 || gap > end) throw new IllegalArgumentException("incomplete frame");
        String[] lines = text.substring(0, gap).split("\\n");
        Map<String, String> headers = new LinkedHashMap<>();
        for (int i = 1; i < lines.length; i++) {
            int c = lines[i].indexOf(':');
            headers.putIfAbsent(lines[i].substring(0, c), lines[i].substring(c + 1));
        }
        return new Frame(lines[0], headers, text.substring(gap + 2, end));
    }
}`],
],
'soap-legacy': [
  ['m', 'Which two parts does a SOAP envelope have?', ['Head and tail', 'An optional header and a body', 'Query and mutation', 'Cookie and payload'], 1, 'Infrastructure goes into the header, the call or answer into the body.'],
  ['m', 'What describes a SOAP service formally?', ['README', 'OpenAPI', 'WSDL with XSD', 'A .proto file'], 2, 'Operations, types, binding and address are all in it.'],
  ['m', 'Which HTTP method is used for nearly all SOAP calls?', ['POST', 'GET', 'PUT', 'PATCH'], 0, 'Always to one address, whether the operation reads or writes.'],
  ['m', 'Two documents use the prefixes `a:` and `b:` for the same namespace. Are the elements equal?', ['No', 'Only in SOAP 1.2', 'Only without attributes', 'Yes, the prefix is only an abbreviation'], 3, 'What counts is the namespace name and the local name.'],
  ['m', 'A parameter is in the XML but arrives as `null`. What do you check first?', ['The garbage collector', 'Namespace and spelling of the element', 'The HTTP version', 'The number of threads'], 1, 'JAXB silently ignores elements it does not expect.'],
  ['m', 'Which part of a WSDL corresponds to a Java interface?', ['service', 'types', 'portType', 'binding'], 2, 'Its operations become methods.'],
  ['m', 'What is in `soap:address`?', ['The URL of the service', 'The sender’s postal address', 'The namespace', 'The class name'], 0, 'Often it is an internal address and must be overwritten in the client.'],
  ['m', 'Since which Java version has JAX-WS been missing in the JDK?', ['8', '17', '21', '11'], 3, 'Add jaxws-rt or CXF as a dependency.'],
  ['m', 'What is the package of the current JAX-WS API?', ['javax.xml.ws', 'jakarta.xml.ws', 'org.soap', 'java.net.soap'], 1, 'Renamed with Jakarta EE 9.'],
  ['m', 'What happens without `@WebParam(name = "sku")`?', ['Compile error', 'The parameter is ignored', 'The parameter is called `arg0` in the contract', 'It becomes a header'], 2, 'And this is then public and hard to change.'],
  ['m', 'What becomes of a fault that is declared in the WSDL?', ['A checked exception', 'An `Error`', 'An empty result', 'A `NullPointerException`'], 0, 'With the detail in getFaultInfo().'],
  ['m', 'Which HTTP status does a SOAP 1.1 fault have?', ['200', '404', '400 in all cases', '500'], 3, 'Even if the caller made the mistake; look into the fault code.'],
  ['m', 'What does `mustUnderstand="1"` on a header mean?', ['The header is encrypted', 'The receiver must refuse if it does not know the header', 'The header is optional', 'The header is sent back'], 1, 'Then a MustUnderstand fault is returned.'],
  ['m', 'Why should the WSDL lie in your own project?', ['It is faster to read', 'The provider demands it', 'Otherwise your start depends on the provider being reachable', 'Because of the licence'], 2, 'And the build stays repeatable.'],
  ['m', 'What is a `SOAPHandler`?', ['An interceptor that sees the messages in both directions', 'A generated data class', 'An XML schema', 'A database driver'], 0, 'For logging, additional headers or measurement.'],
  ['m', 'What does WS-Security protect that TLS does not?', ['Nothing', 'The DNS name', 'The speed', 'The message itself, also beyond intermediate stations'], 3, 'TLS ends at each hop; a signature stays in the message.'],
  ['m', 'What is MTOM for?', ['Compressing text', 'Sending large binary data without Base64', 'Transactions', 'Generating a WSDL'], 1, 'Base64 would be one third larger.'],
  ['m', 'What is XXE?', ['An XML editor', 'A SOAP extension', 'An attack in which the parser loads external entities, such as local files', 'A certificate format'], 2, 'Forbid DOCTYPE for foreign documents.'],
  ['m', 'Which approach does Spring-WS take?', ['Contract first, with `@Endpoint` and `@PayloadRoot`', 'Code first with `@WebService`', 'It generates REST', 'It only offers clients in Kotlin'], 0, 'It feels like MVC for XML messages.'],
  ['m', 'Where should generated SOAP classes be used?', ['Everywhere', 'In entities', 'In the user interface', 'Only in one adapter'], 3, 'Then a new version of the contract changes only this place.'],
  ['o', `String a = "http://shop.example/stock/v1", b = "http://shop.example/stock/v1/";
System.out.println(a.equals(b));`, ['true', 'false', 'an exception', 'null'], 1, 'Namespaces are compared as text; a slash at the end is another namespace.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.InputSource;
public class Main {
    public static void main(String[] args) throws Exception {
        var f = DocumentBuilderFactory.newInstance();
        var d = f.newDocumentBuilder().parse(new InputSource(new StringReader("<a:x xmlns:a='urn:1'/>")));
        System.out.println(d.getDocumentElement().getLocalName() + " " + d.getDocumentElement().getNodeName());
    }
}`, ['x a:x', 'x x', 'null a:x', 'a:x x'], 2, 'Without setNamespaceAware(true) there is no local name.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.InputSource;
public class Main {
    public static void main(String[] args) throws Exception {
        var f = DocumentBuilderFactory.newInstance();
        f.setNamespaceAware(true);
        var e = f.newDocumentBuilder().parse(new InputSource(new StringReader("<a:x xmlns:a='urn:1'/>"))).getDocumentElement();
        System.out.println(e.getLocalName() + " " + e.getNamespaceURI());
    }
}`, ['x urn:1', 'a:x urn:1', 'x a', 'null null'], 0, 'Now prefix, local name and namespace are separated.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.*;
public class Main {
    public static void main(String[] args) throws Exception {
        var f = DocumentBuilderFactory.newInstance();
        f.setNamespaceAware(true);
        var root = f.newDocumentBuilder().parse(new InputSource(new StringReader("<v:call xmlns:v='urn:1'><sku>a</sku><v:sku>b</v:sku></v:call>"))).getDocumentElement();
        System.out.println(root.getElementsByTagNameNS("urn:1", "sku").getLength() + " " + root.getElementsByTagNameNS("*", "sku").getLength());
    }
}`, ['2 2', '1 1', '0 2', '1 2'], 3, 'Only one of the two is in the namespace; the other has none.'],
  ['o', `import java.io.*;
import javax.xml.parsers.*;
import org.xml.sax.*;
public class Main {
    public static void main(String[] args) throws Exception {
        String xml = "<!DOCTYPE x [<!ENTITY e 'boom'>]><x>&e;</x>";
        System.out.print(DocumentBuilderFactory.newInstance().newDocumentBuilder().parse(new InputSource(new StringReader(xml))).getDocumentElement().getTextContent() + " ");
        var f = DocumentBuilderFactory.newInstance();
        f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        var b = f.newDocumentBuilder(); b.setErrorHandler(null);
        try { b.parse(new InputSource(new StringReader(xml))); System.out.println("read"); }
        catch (SAXParseException e) { System.out.println("refused"); }
    }
}`, ['boom read', 'boom refused', '&e; refused', 'refused refused'], 1, 'The default parser replaces entities; without DOCTYPE there are none.'],
  ['o', `import java.util.*;
public class Main {
    static class UnknownSku extends Exception { }
    static class SoapFault extends RuntimeException { }
    static String call(int k) {
        try {
            if (k == 0) throw new UnknownSku();
            if (k == 1) throw new SoapFault();
            return "ok";
        } catch (UnknownSku e) { return "business"; }
        catch (SoapFault e) { return "technical"; }
    }
    public static void main(String[] args) { System.out.println(call(0) + " " + call(1) + " " + call(2)); }
}`, ['technical business ok', 'business business ok', 'business technical ok', 'ok ok ok'], 2, 'Declared faults are checked, all others unchecked.'],
  ['o', `byte[] file = new byte[3000];
System.out.println(Base64.getEncoder().encode(file).length);`, ['4000', '3000', '6000', '3333'], 0, 'Three bytes become four characters: one third more. MTOM avoids this.'],
  ['o', `String xml = "<name>" + "Miller & Sons" + "</name>";
System.out.println(xml.contains("&amp;") + " " + xml.length());`, ['true 26', 'true 30', 'false 30', 'false 26'], 3, 'Putting XML together with + forgets escaping; this document is invalid.'],
  ['o', `String s = "A & B < C";
System.out.println(s.replace("<", "&lt;").replace("&", "&amp;"));`, ['A &amp; B &lt; C', 'A &amp; B &amp;lt; C', 'A & B &lt; C', 'A &amp; B < C'], 1, 'The & must be replaced first, otherwise it is escaped twice.'],
  ['o', `import jakarta.jws.*;
import java.util.*;
public class Main {
    @WebService(targetNamespace = "urn:stock") interface Stock { @WebMethod int available(@WebParam(name = "sku") String sku); }
    public static void main(String[] args) throws Exception {
        var m = Stock.class.getMethod("available", String.class);
        System.out.println(Stock.class.getAnnotation(WebService.class).targetNamespace() + " " + ((WebParam) m.getParameterAnnotations()[0][0]).name());
    }
}`, ['urn:stock arg0', 'Stock sku', 'urn:stock sku', 'null sku'], 2, 'Metro and CXF read exactly these annotations at run time.', { lib: 'JAX-WS 4.0 (Metro)' }],
  ['o', `import jakarta.xml.soap.*;
public class Main {
    public static void main(String[] args) throws Exception {
        SOAPMessage m = MessageFactory.newInstance().createMessage();
        m.getSOAPBody().addChildElement("available", "v", "urn:stock").addChildElement("sku").addTextNode("lamp & co");
        System.out.println(m.getSOAPBody().getTextContent() + " " + m.getSOAPBody().hasFault() + " " + m.getSOAPPart().getEnvelope().getNamespaceURI().contains("2003"));
    }
}`, ['lamp & co false false', 'lamp &amp; co false false', 'lamp & co true false', 'lamp & co false true'], 0, 'SAAJ escapes by itself; the default is SOAP 1.1, without 2003 in the namespace.', { lib: 'JAX-WS 4.0 (Metro)' }],
  ['o', `import jakarta.xml.soap.*;
import javax.xml.namespace.QName;
public class Main {
    public static void main(String[] args) throws Exception {
        SOAPMessage m = MessageFactory.newInstance(SOAPConstants.SOAP_1_2_PROTOCOL).createMessage();
        SOAPFault f = m.getSOAPBody().addFault(SOAPConstants.SOAP_SENDER_FAULT, "sku missing");
        System.out.println(f.getFaultCodeAsQName().getLocalPart() + ": " + f.getFaultString() + " " + m.getSOAPBody().hasFault());
    }
}`, ['Client: sku missing true', 'Server: sku missing true', 'Sender: sku missing false', 'Sender: sku missing true'], 3, 'In SOAP 1.2 the codes are called Sender and Receiver.', { lib: 'JAX-WS 4.0 (Metro)' }],
  ['t', 'SOAP or REST: explain the differences.', 'SOAP is a protocol: XML envelope with header and body, a formal contract as WSDL, faults, and standards for security and more on the level of the message. HTTP is only the transport; all calls are POST to one address, so caching and status codes are not used.\nREST is a style that uses HTTP itself: resources with URLs, methods with meaning, status codes, caching, mostly JSON. The contract is optional, with OpenAPI. Today new interfaces are built with REST, gRPC or GraphQL. SOAP is still found with banks, insurers and authorities, and is connected with a generated client behind an adapter.'],
  ['t', 'You receive a WSDL. How do you proceed until the first successful call?', 'I read it from the end: address, binding with the SOAP version, operations, types. Then I load it into SoapUI, generate an example and call the test system with it. This clarifies access, certificates and required headers without any Java.\nAfter that I put WSDL and XSD into the project, generate the classes in the build with wsimport or the CXF plugin, and write an adapter with my own interface. It sets the address, time limits and login. If the call fails, I log the envelope and compare it with the one from SoapUI. Tests run against recorded answers with WireMock.'],
  ['t', 'A SOAP call returns no error, but a parameter arrives as null. How do you find the cause?', 'JAXB ignores elements it does not expect. So I log the real message and compare it with the schema: is the element name exactly the same, including upper and lower case? Is it in the right namespace? With elementFormDefault = unqualified child elements have no namespace, with qualified they have one, and this is the usual mistake.\nPrefixes are irrelevant, only the bound name counts. If the generated client is used, the cause is often an old version of the WSDL. Schema validation on the server turns the silent null into a clear fault, so I switch it on at least in test.'],
  ['t', 'What kinds of errors does a JAX-WS client know, and how do you react to them?', 'First, faults declared in the WSDL: they are checked exceptions with a typed detail, for example an unknown article. They are an answer of the business and are translated into my own exception or result. Second, SOAPFaultException for all other faults: my request is wrong, or the provider has a bug; I log and do not repeat.\nThird, WebServiceException without a fault: connection refused, timeout, certificate. This can be repeated if the operation is idempotent, combined with a circuit breaker. The HTTP status does not help much, since all faults are 500.'],
  ['t', 'What does WS-Security offer, and when is TLS sufficient?', 'WS-Security works on the message: UsernameToken, signature of parts of the envelope, encryption of elements, time stamp. It remains valid through queues and intermediate stations, and the signature can be stored as a proof. TLS protects only the connection between two points and ends at each proxy.\nIf client and server talk directly, TLS with client certificates is sufficient and much simpler. WS-Security is needed if the partner requires it, or if the proof per message counts. The configuration must match exactly: algorithms, signed parts, order. With CXF, WSS4J does it, often by a policy in the WSDL.'],
  ['t', 'What is XXE, and how do you prevent it in Java?', 'XML allows entities that refer to external resources. If a parser resolves them, an attacker can have files of the server or internal addresses read by a document he sends, or slow the server down with nested entities. The standard parsers of the JDK process DTDs by default.\nThe best protection is to forbid DOCTYPE with the feature disallow-doctype-decl. If DTDs are needed, external entities and the loading of external DTDs are switched off with ACCESS_EXTERNAL_DTD and ACCESS_EXTERNAL_SCHEMA empty. This applies to DocumentBuilder, SAX, StAX, Transformer and SchemaFactory. I put it into one factory method that everybody uses.'],
  ['t', 'After an upgrade from Java 8 to 21, a SOAP client fails with `NoClassDefFoundError: javax/xml/ws/Service`. Explain and solve it.', 'JAX-WS and JAXB were part of Java SE until 10 and were removed in 11. The code compiles on 8 and fails later. Adding the dependencies helps: API and implementation, for example jaxws-rt or CXF.\nThen one has to decide about the package names. The last versions with javax.xml.ws (2.3) work with unchanged code. The current ones use jakarta.xml.ws; then the classes must be generated again and imports adapted, for example by OpenRewrite. With Spring Boot 3 or later only the jakarta variant fits. The tools wsimport and wsgen now come from a Maven plugin.'],
  ['t', 'How do you integrate a SOAP service into a modern Spring Boot application?', 'I define an interface in the language of my domain, for instance StockInfo, and one class that implements it with the generated client. Generated types do not leave this class; it converts data and translates faults into my exceptions.\nThe client is a bean created once, with address from the configuration, time limits and a handler for logging with masked data. Resilience is added at the adapter: circuit breaker, bulkhead and a cache for data that rarely change. If several applications need the service, I offer the adapter as a small REST service. So the rest of the system does not notice when the old service is replaced.'],
  ['t', 'Contract first or code first for a web service: what do you prefer?', 'Code first starts with an annotated class, and the WSDL is generated. That is fast, but each renaming in Java changes the public contract, and details such as arg0 or required fields are easily overlooked. It is acceptable if both sides are in one team.\nContract first starts with XSD and WSDL. The agreement is made first, both sides can begin at the same time, versions are managed deliberately, and the code is generated. For partners outside the company I choose this. The same consideration applies to OpenAPI and is normal for gRPC.'],
  ['t', 'How do you test and monitor a SOAP integration?', 'Unit tests check the mapping in the adapter with example objects. Integration tests use WireMock with recorded answers: success, declared fault, technical fault, slow answer, broken XML. With this, time limits and error handling are tested without the partner. A few tests run regularly against the test system of the partner in order to notice contract changes.\nIn operation I measure duration and result per operation, and separately the business faults and technical errors, since the HTTP status does not distinguish them. The correlation id goes into the header and the log. Messages are only logged with masked personal data. I also monitor the expiry date of certificates.'],
  ['c', 'Escape XML', 'Write `class Xml { static String escape(String s) }` for text and attributes: `&`, `<`, `>`, `"`, `\'` become `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;`. Control characters below U+0020 except tab, line feed and carriage return are not allowed in XML 1.0 and are removed. `null` gives an empty string.', `class Xml {
    static String escape(String s) { return s.replace("<", "&lt;"); }
}`, `checkEq("a &amp; b", Xml.escape("a & b"), "and");
checkEq("&lt;x y=&quot;1&quot;&gt;", Xml.escape("<x y=\\"1\\">"), "tag");
checkEq("&amp;lt;", Xml.escape("&lt;"), "already escaped text is text");
checkEq("&apos;", Xml.escape("'"), "apostrophe");
checkEq("ab\\t\\n", Xml.escape("a\\u0000b\\t\\u0007\\n"), "control characters");
checkEq("", Xml.escape(null), "null");`, `class Xml {
    static String escape(String s) {
        if (s == null) return "";
        StringBuilder out = new StringBuilder();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '&' -> out.append("&amp;");
                case '<' -> out.append("&lt;");
                case '>' -> out.append("&gt;");
                case '"' -> out.append("&quot;");
                case '\\'' -> out.append("&apos;");
                default -> { if (c >= 0x20 || c == '\\t' || c == '\\n' || c == '\\r') out.append(c); }
            }
        }
        return out.toString();
    }
}`],
  ['c', 'Classify the answer', 'Write `class Answers { static String kind(int status, String faultCode, Set<String> declared, String detail) }`. No fault code: `"ok"` for 200, otherwise `"transport"`. With a fault code: `"business"` if `detail` is in `declared`; else `"our mistake"` for the local names `Client` and `Sender` and `VersionMismatch`/`MustUnderstand`; else `"their mistake"`. The code may have a prefix (`S:Client`), `detail` may be null.', `import java.util.*;
class Answers {
    static String kind(int status, String faultCode, Set<String> declared, String detail) { return status == 200 ? "ok" : "their mistake"; }
}`, `Set<String> d = Set.of("unknownSku");
checkEq("ok", Answers.kind(200, null, d, null), "ok");
checkEq("transport", Answers.kind(503, null, d, null), "503 of a proxy");
checkEq("business", Answers.kind(500, "S:Server", d, "unknownSku"), "declared");
checkEq("our mistake", Answers.kind(500, "S:Client", d, null), "client");
checkEq("our mistake", Answers.kind(500, "env:Sender", d, "other"), "sender");
checkEq("our mistake", Answers.kind(500, "MustUnderstand", d, null), "must understand");
checkEq("their mistake", Answers.kind(500, "S:Server", d, "stack"), "server");
checkEq("their mistake", Answers.kind(200, "Receiver", d, null), "fault with 200");`, `import java.util.*;
class Answers {
    static String kind(int status, String faultCode, Set<String> declared, String detail) {
        if (faultCode == null) return status == 200 ? "ok" : "transport";
        if (detail != null && declared.contains(detail)) return "business";
        String local = faultCode.substring(faultCode.indexOf(':') + 1);
        return Set.of("Client", "Sender", "VersionMismatch", "MustUnderstand").contains(local) ? "our mistake" : "their mistake";
    }
}`],
  ['c', 'Read with namespaces', 'Write `class Reader1 { static String text(String xml, String ns, String name) throws Exception }`: the text of the first element with this local name **and** namespace (`""` = no namespace), or `null`. A document with a `DOCTYPE` must be refused with an exception.', `class Reader1 {
    static String text(String xml, String ns, String name) throws Exception {
        int a = xml.indexOf("<" + name + ">");
        return a < 0 ? null : xml.substring(a + name.length() + 2, xml.indexOf("</" + name + ">"));
    }
}`, `String x = "<v:c xmlns:v='urn:1'><sku>a</sku><v:sku>b</v:sku></v:c>";
checkEq("a", Reader1.text(x, "", "sku"), "without a namespace");
checkEq("b", Reader1.text(x, "urn:1", "sku"), "in the namespace");
checkEq(null, Reader1.text(x, "urn:2", "sku"), "other namespace");
checkEq("b", Reader1.text(x.replace("v:", "w:").replace("xmlns:v", "xmlns:w"), "urn:1", "sku"), "other prefix");
boolean refused = false;
try { Reader1.text("<!DOCTYPE c [<!ENTITY e 'x'>]><c><sku>&e;</sku></c>", "", "sku"); } catch (Exception e) { refused = true; }
check(refused, "DOCTYPE refused");`, `import java.io.StringReader;
import javax.xml.parsers.DocumentBuilderFactory;
import org.w3c.dom.*;
import org.xml.sax.InputSource;
class Reader1 {
    static String text(String xml, String ns, String name) throws Exception {
        var f = DocumentBuilderFactory.newInstance();
        f.setNamespaceAware(true);
        f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        var b = f.newDocumentBuilder();
        b.setErrorHandler(null);
        NodeList all = b.parse(new InputSource(new StringReader(xml))).getElementsByTagNameNS("*", name);
        for (int i = 0; i < all.getLength(); i++) {
            String n = all.item(i).getNamespaceURI();
            if (ns.equals(n == null ? "" : n)) return all.item(i).getTextContent();
        }
        return null;
    }
}`],
],
};
