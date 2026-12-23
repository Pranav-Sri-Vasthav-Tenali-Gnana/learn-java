import { lesson } from '../mk.js';
export default {
'grpc-java': lesson({
  min: 26,
  learn: ['Read a `.proto` file and say what the Java build makes of it', 'Explain the wire format, and why field numbers are forever', 'Use the stubs for all four kinds of call', 'Set deadlines, and stop work that nobody is waiting for', 'Choose status codes and attach details to errors', 'Run gRPC in Spring, behind a load balancer, and test it without a network'],
  met: ['Question', 'gRPC answer', 'Trap'],
  boxes: [['proto', '.proto', 'doc', 'the contract'], ['stub', 'Stub', 'user', 'generated client'], ['chan', 'Channel', 'route', 'HTTP/2 connection'], ['inter', 'Interceptor', 'filter', 'token, trace, log'], ['svc', 'Service', 'server', 'your code'], ['stat', 'Status', 'flag', 'code + trailers']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CALL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Two Java services talk 5,000 times a second. Why send text?',
      p: ['The order service asks the price service for prices, thousands of times a second. With REST and JSON, each side writes and reads field names as text, a client class is maintained by hand, and whether `price` is a number or a string is only noticed at run time. None of this is needed when both sides are your own programs.',
          '**gRPC** turns it round: first there is a contract in a `.proto` file, and client and server code are generated from it, for Java, Go, Python and others. Messages are compact binary data (**Protocol Buffers**), and transport is always HTTP/2. The general side is in the REST course. Here it is about the Java library: stubs, observers, deadlines, and what surprises people coming from Spring MVC.'],
      c: ['key', 'gRPC = contract first, binary messages, HTTP/2, generated clients.'], on: ['proto', 'stub', 'svc'], f: [['stub', 'chan', 'good', ''], ['chan', 'svc', 'good', '']],
      note: 'long cents = prices.getPrice(PriceRequest.newBuilder().setSku("lamp").build()).getCents();', m: ['how do services talk?', 'generated client', 'JSON by habit'], hub: [['rest', 'grpc']] },
    { tag: 'CONCEPT', n: 'The contract', h: 'The .proto file: messages, numbers, services',
      p: ['`message Order { string id = 1; int64 cents = 2; }` describes data. The numbers are **not** default values: they are the names of the fields on the wire. A `service` lists the methods, each with exactly one request message and one response message. So even for a single id one writes a message `GetOrderRequest`; then a second field can be added later without breaking anybody.',
          'Two options matter in Java: `option java_multiple_files = true` gives each message its own file, and `java_package` sets the package, independently of the `package` of the contract, which should have a version, such as `shop.v1`. The file belongs in a repository that both sides can use, and a tool like Buf checks in the pipeline whether a change is compatible.'],
      c: ['tip', 'One request and one response message per method, never shared between methods.'], on: ['proto'], o: { mem: { l: 'ORDERS.PROTO', c: ['syntax = "proto3"', 'package shop.v1', 'message', 'service', 'rpc'], hl: [2] } }, note: 'rpc GetOrder (GetOrderRequest) returns (GetOrderResponse);', m: ['what is agreed?', '.proto', 'number = default?'] },
    { tag: 'CONCEPT', n: 'Generated code', h: 'What the build makes of it',
      p: ['The Maven or Gradle plugin for Protobuf calls the compiler `protoc` with a second plugin for gRPC. The result lies under `target/generated-sources` and is not committed. For each message there is an immutable class with a **builder**; for each service a class `OrdersGrpc` with a base class for the server (`OrdersImplBase`) and several **stubs** for the client.',
          'Messages are never `null` inside: a missing string is `""`, a missing number is 0, a missing sub-message is its default instance. `setId(null)` throws a `NullPointerException`. Whether something was set can only be asked for sub-messages and for fields declared `optional`, with `hasNote()`. Do not use the generated classes as your domain model. Convert them at the border, exactly as with DTOs, by hand or with MapStruct.'],
      c: ['warn', 'Protobuf getters never return null, and setters do not accept it.'], on: ['proto', 'stub', 'svc'], f: [['proto', 'stub', 'good', 'protoc']], note: 'Order.newBuilder().setId("A-1").setCents(1999).build()', m: ['where is the code?', 'generated-sources', 'setId(null)'] },
    { tag: 'THEORY', n: 'Wire format', h: 'Bytes: number, type, value',
      p: ['Each field begins with a **tag**: field number times eight plus a wire type. Type 0 is a **varint**, a number in groups of seven bits, so that small numbers need one byte. Type 2 is a length followed by bytes: strings, sub-messages, lists. Names do not occur. The order `A-1, 1999, gift` takes 14 bytes, and 50 characters as JSON, as the second code tab shows.',
          'Two consequences. In proto3, a plain field with its default value is **not sent**, so that the receiver cannot tell “status 0” from “status missing”. That is why the first value of an `enum` should be `…_UNSPECIFIED = 0`. And a negative `int32` or `int64` takes ten bytes, because it is filled up to 64 bits. If negative numbers are frequent, take `sint64`, which maps −1 to 1.'],
      c: ['key', 'On the wire there are numbers and values, no names and no defaults.'], on: ['chan'], o: { mem: { l: 'ORDER (14 BYTES)', c: ['0a 03 A-1', '10 cf 0f', '(status 0: nothing)', '22 04 gift'], hl: [2] } }, note: 'tag = fieldNumber << 3 | wireType', m: ['why small?', 'varints, no names', '−1 = 10 bytes'] },
    { tag: 'PROBLEM', n: 'Evolution', h: 'Field numbers are forever',
      p: ['Old clients meet new servers for months. A **new** field with a new number is harmless: the old program skips numbers it does not know, and even keeps them when it passes the message on. **Renaming** changes nothing on the wire, though it does change your Java code and the JSON form. Changing the number is the same as deleting the field and creating another.',
          'It becomes dangerous when a number is **reused**. Field 4 was `note`; it is deleted, and a year later somebody adds `coupon = 4`. An old client still sends a note, and the server reads “gift” as a coupon. No error, no log. So a deleted field leaves a line behind: `reserved 4; reserved "note";`, and then the compiler refuses to use it again. Do not change types either, apart from the few compatible pairs.'],
      c: ['warn', 'Never reuse a field number: reserve it.'], bad: ['proto'], o: { mem: { l: 'FIELD 4', c: ['v1: note = 4', 'v2: deleted', 'v3: coupon = 4', 'old client → coupon "gift"'], hl: [3] } }, note: 'reserved 4; reserved "note";', m: ['may I change it?', 'add yes, reuse no', 'coupon=gift'] },
    { tag: 'CONCEPT', n: 'Four kinds', h: 'Unary, server, client and bidirectional streaming',
      p: ['**Unary** is question and answer. With `returns (stream Status)` the **server** sends many messages for one question, for example each change of an order. With `stream` before the request the **client** sends many and gets one answer, for example an upload in pieces. With both, the two directions are independent, as in a chat.',
          'On the server, every method gets a `StreamObserver` for the answers: `onNext` for each message, then exactly one `onCompleted` or `onError`. Typical mistake: `onCompleted` is forgotten and the client waits until its deadline. For streams, `onNext` does not block. If you send faster than the client reads, messages pile up in memory; check `isReady()` of `ServerCallStreamObserver` and go on in `setOnReadyHandler`.'],
      table: [['Kind', 'Example'], ['unary', 'get an order'], ['server streaming', 'follow status changes'], ['client streaming', 'send measurements, get a sum'], ['bidirectional', 'chat, live position']],
      c: ['key', 'onNext…, then exactly one onCompleted or onError.'], on: ['stub', 'chan', 'svc'], f: [['chan', 'svc', 'good', '1…n'], ['svc', 'stat', 'good', '1…n']], note: 'reply.onNext(x); reply.onCompleted();', m: ['how many messages?', '4 kinds', 'onCompleted forgotten'] },
    { tag: 'CONCEPT', n: 'Stubs, channel', h: 'Three stubs, one channel',
      p: ['The **blocking** stub waits in the thread and returns the response, or an iterator for a stream. With virtual threads this is usually the best choice. The **future** stub gives a `ListenableFuture` and can only do unary calls. The **async** stub works with `StreamObserver` and can do everything; for client and bidirectional streaming the classic API needs it.',
          'All stubs share a **channel**. It is expensive: connections, TLS, name resolution. So create one per target and keep it as long as the program lives; a channel per request is the most frequent performance mistake. Stubs, on the other hand, are cheap and immutable: `stub.withDeadlineAfter(…)` returns a **new** stub. On shutdown call `channel.shutdown()` and `awaitTermination`.'],
      c: ['key', 'One channel per target for the life of the program; stubs are cheap.'], on: ['stub', 'chan'], o: { mem: { l: 'STUBS', c: ['blocking: value', 'future: ListenableFuture', 'async: StreamObserver', 'one ManagedChannel'], hl: [3] } }, note: 'OrdersGrpc.newBlockingStub(channel).withDeadlineAfter(300, MILLISECONDS)', m: ['which stub?', 'blocking + virtual threads', 'channel per call'] },
    { tag: 'SOLUTION', n: 'Deadlines', h: 'Without a deadline a call waits for ever',
      p: ['gRPC has **no** default limit. A server that hangs keeps every calling thread. So each call gets a deadline: `withDeadlineAfter(500, MILLISECONDS)`. It is a point in time, not a waiting time per step, and it covers everything: connection, queue, retries, answer. When it passes, the client gets `DEADLINE_EXCEEDED`, even if the server has finished its work in the meantime.',
          'The special thing: the deadline travels with the call. If the order service calls the stock service while it is processing a request, gRPC Java takes over the remaining time from the current `Context`, and the call is cancelled when the client gives up. The server notices through `Context.current().isCancelled()` or a listener, as in the first code tab, and should then stop. A plain executor loses this context; wrap it with `Context.currentContextExecutor(…)`.'],
      c: ['warn', 'Set the deadline on each call. A deadline fixed once on a stub stored in a field expires for ever after.'], on: ['stub', 'svc'], bad: ['stat'], o: { mem: { l: 'REMAINING TIME', c: ['client 500 ms', 'orders 380 ms', 'stock 310 ms', 'cancelled together'], hl: [0] } }, note: 'stub.withDeadlineAfter(500, TimeUnit.MILLISECONDS).getOrder(request)', m: ['how long at most?', 'deadline, handed on', 'none by default'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Errors', h: 'Status codes and details',
      p: ['An error is a **status**: one of 16 error codes, a text, and trailers with additional data. The server calls `reply.onError(Status.NOT_FOUND.withDescription("no order X-9").asRuntimeException())`, the client catches a `StatusRuntimeException` and decides on the basis of `getStatus().getCode()`. The text is for people, never for an `if`.',
          'If your method **throws** an ordinary exception, the client sees `UNKNOWN` with a neutral text, and nothing of the message. This is good, since passwords and SQL do not leak, but it helps nobody. So translate your exceptions in one place, an interceptor or an exception handler. For structured details there is `google.rpc.Status` with `ErrorInfo` or `BadRequest`, which `StatusProto` packs into the trailers.'],
      table: [['Code', 'Meaning', 'Retry?'], ['INVALID_ARGUMENT', 'request is wrong', 'no'], ['NOT_FOUND', 'does not exist', 'no'], ['FAILED_PRECONDITION', 'state does not fit', 'no'], ['UNAUTHENTICATED / PERMISSION_DENIED', 'who? / not allowed', 'no'], ['RESOURCE_EXHAUSTED', 'limit reached', 'later'], ['UNAVAILABLE', 'not reachable at the moment', 'yes'], ['DEADLINE_EXCEEDED', 'too slow, outcome unknown', 'only if idempotent']],
      c: ['key', 'Clients decide by the code, never by the text.'], on: ['stat'], note: 'Status.NOT_FOUND.withDescription("no order X-9").asRuntimeException(trailers)', m: ['what went wrong?', 'code + trailers', 'throw → UNKNOWN'] },
    { tag: 'SOLUTION', n: 'Interceptors', h: 'Metadata and interceptors: the filter chain of gRPC',
      p: ['**Metadata** is what headers are in HTTP: key and value as text, or as bytes with keys that end in `-bin`. A `ServerInterceptor` sees each call before your method: it checks the token, and on failure closes the call with `UNAUTHENTICATED` without calling `next`. A `ClientInterceptor` adds the token. Tracing, metrics and logging work the same way.',
          'If a value is to be passed to the method, such as the user, one uses a `Context.Key`, which gRPC transports instead of a `ThreadLocal`, since the callbacks of one call may run on different threads. `Contexts.interceptCall(ctx, call, headers, next)` takes care of it. With several interceptors the order is a trap: with `ServerInterceptors.intercept(service, a, b)` the **last** one, b, runs first.'],
      c: ['tip', 'Check the token in an interceptor; pass the user on in a Context.Key.'], on: ['inter'], f: [['chan', 'inter', 'good', 'metadata'], ['inter', 'svc', 'good', '']], note: 'call.close(Status.UNAUTHENTICATED.withDescription("token missing"), new Metadata())', m: ['who is calling?', 'interceptor', 'ThreadLocal'] },
    { tag: 'VERSION', n: 'In Spring', h: 'Spring gRPC: a service is a bean',
      p: ['For a long time one took starters of the community. By now there is the official project **Spring gRPC**. A class that extends `OrdersGrpc.OrdersImplBase` and carries `@Service` is registered automatically; the server listens on port 9090 by default. On the client side you create stubs from a `GrpcChannelFactory`, with addresses in the configuration under named channels.',
          'Health checks and reflection come along. **Reflection** allows tools like `grpcurl` to query the methods without having the `.proto` file; helpful in test, and to be switched off or protected in production. Spring Security can protect the methods with bearer tokens as for MVC. The first code tab uses the library directly and shows what the generated class and the starter do for you.'],
      v: 'Spring gRPC 1.x', c: ['key', 'With Spring gRPC a service implementation is just a @Service bean.'], on: ['svc', 'inter'], note: '@Service class OrderGrpc extends OrdersGrpc.OrdersImplBase { … }', m: ['how in Spring?', 'official starter', 'reflection in production'] },
    { tag: 'CASE', n: 'Load balancing', h: 'Case: ten instances, one of them does everything',
      p: ['A team scales the price service in Kubernetes from one to ten pods. Nothing gets faster: one pod is at 100 % CPU, nine are idle. The reason is HTTP/2. gRPC keeps **one** connection and sends all calls through it, in parallel. An ordinary Kubernetes `Service` distributes **connections**, not calls, and there is only one.',
          'There are three ways out. The client balances by itself: a *headless* service whose DNS name returns all addresses, and `defaultLoadBalancingPolicy("round_robin")` on the channel. Or a proxy that understands HTTP/2 distributes the calls, such as Envoy, a service mesh or a gateway. In addition, the server limits the age of a connection with `maxConnectionAge`, so that clients reconnect and find new pods.'],
      c: ['warn', 'A layer 4 balancer distributes connections; gRPC has only one.'], bad: ['chan'], on: ['svc'], o: { mem: { l: 'PODS', c: ['1: 100 %', '2: 0 %', '3: 0 %', '…', '10: 0 %'], hl: [0] } }, note: 'forTarget("dns:///prices-headless:9090").defaultLoadBalancingPolicy("round_robin")', m: ['why only one pod?', 'balance per call', 'L4 service'], hub: [['rest', 'load-balancers']] },
    { tag: 'TRADE-OFF', n: 'When?', h: 'gRPC or REST?',
      p: ['gRPC is strong **inside**: many calls between your own services, several languages, streaming, strict contracts, deadlines that are handed on. It is weak at the border: a browser cannot speak it directly, because JavaScript has no access to HTTP/2 trailers, so you need gRPC-Web with a proxy. You cannot simply test with `curl`, HTTP caches do not help, and partners expect REST.',
          'Many systems therefore have REST or GraphQL outside and gRPC within. Do not expect miracles: if a call spends 20 ms in the database, saving a fraction of a millisecond on JSON changes nothing. For tests there is `InProcessServerBuilder`: real calls with interceptors, status and deadlines, but without a port. This is what the first code tab does.'],
      table: [['', 'gRPC', 'REST + JSON'], ['contract', '.proto, required', 'OpenAPI, optional'], ['browser', 'only with a proxy', 'yes'], ['streaming', 'both directions', 'SSE, WebSocket'], ['readable on the wire', 'no', 'yes'], ['HTTP cache', 'no', 'yes']],
      c: ['tip', 'gRPC between your services, REST for the outside world.'], on: ['stub', 'svc'], note: 'browser → REST → orders → gRPC → prices', m: ['which one?', 'inside / outside', 'JSON was not the bottleneck'], hub: [['rest', 'choosing-style']] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The library is small, and the mistakes are always the same: no deadline, a channel per call, a forgotten `onCompleted`, a reused field number, and a load balancer that only sees one connection. If you can explain these five, you have understood gRPC in practice.',
          'gRPC fixes for each method what comes back. The next lesson turns this round: with GraphQL, the client decides on the fields, and the server has to make sure that this does not become a hundred SQL queries.'],
      table: [['Topic', 'Rule'], ['fields', 'add new numbers, reserve old ones'], ['channel', 'one per target'], ['deadline', 'on every call, no default'], ['stream', 'one onCompleted or onError at the end'], ['errors', 'status code; exceptions become UNKNOWN'], ['identity', 'interceptor + Context'], ['balancing', 'per call: client or L7 proxy'], ['test', 'in-process server']],
      c: ['key', 'Contract, channel, deadline, status: these four carry everything.'], on: ['proto', 'chan', 'stat'], note: 'proto → stub → channel → interceptor → service → status', m: ['what remains?', '8 rules', 'no deadline'] },
  ],
  code: { title: 'JAVA', name: 'GrpcOrders.java', lib: 'gRPC 1.86', src: `import com.google.protobuf.*;
import io.grpc.*;
import io.grpc.inprocess.*;
import io.grpc.protobuf.ProtoUtils;
import io.grpc.stub.*;
import java.util.*;
import java.util.concurrent.*;
import static io.grpc.MethodDescriptor.MethodType.*;

public class GrpcOrders {
    // What the generated class OrdersGrpc would contain. The messages are ready-made types of Protobuf.
    static <A extends Message, B extends Message> MethodDescriptor<A, B> rpc(MethodDescriptor.MethodType type, String name, A in, B out) {
        return MethodDescriptor.<A, B>newBuilder().setType(type).setFullMethodName(MethodDescriptor.generateFullMethodName("shop.v1.Orders", name))
                .setRequestMarshaller(ProtoUtils.marshaller(in)).setResponseMarshaller(ProtoUtils.marshaller(out)).build();
    }
    static final MethodDescriptor<StringValue, Int64Value> TOTAL = rpc(UNARY, "GetTotal", StringValue.getDefaultInstance(), Int64Value.getDefaultInstance());
    static final MethodDescriptor<StringValue, StringValue> WATCH = rpc(SERVER_STREAMING, "Watch", StringValue.getDefaultInstance(), StringValue.getDefaultInstance());
    static final MethodDescriptor<Int64Value, Int64Value> SUM = rpc(CLIENT_STREAMING, "Sum", Int64Value.getDefaultInstance(), Int64Value.getDefaultInstance());
    static final Metadata.Key<String> TOKEN = Metadata.Key.of("authorization", Metadata.ASCII_STRING_MARSHALLER);
    static final Metadata.Key<String> REASON = Metadata.Key.of("reason", Metadata.ASCII_STRING_MARSHALLER);

    static ServerServiceDefinition service(CountDownLatch cancelled) {
        Map<String, Long> cents = Map.of("A-1", 1999L);
        return ServerServiceDefinition.builder("shop.v1.Orders")
                .addMethod(TOTAL, ServerCalls.asyncUnaryCall((request, reply) -> {
                    String id = request.getValue();
                    if (id.isEmpty()) { reply.onError(Status.INVALID_ARGUMENT.withDescription("id is empty").asRuntimeException()); return; }
                    if (id.equals("bug")) throw new IllegalStateException("password=secret");
                    if (id.equals("slow")) {                                     // never answers, but notices the cancellation
                        Context.current().addListener(c -> cancelled.countDown(), Runnable::run);
                        return;
                    }
                    Long total = cents.get(id);
                    if (total == null) {
                        Metadata extra = new Metadata(); extra.put(REASON, "ORDER_UNKNOWN");
                        reply.onError(Status.NOT_FOUND.withDescription("no order " + id).asRuntimeException(extra)); return;
                    }
                    reply.onNext(Int64Value.of(total));
                    reply.onCompleted();
                }))
                .addMethod(WATCH, ServerCalls.asyncServerStreamingCall((request, reply) -> {
                    for (String s : List.of("PAID", "PACKED", "SENT")) reply.onNext(StringValue.of(request.getValue() + " " + s));
                    reply.onCompleted();
                }))
                .addMethod(SUM, ServerCalls.asyncClientStreamingCall(reply -> new StreamObserver<>() {
                    long sum;
                    public void onNext(Int64Value v) { sum += v.getValue(); }
                    public void onError(Throwable t) { }
                    public void onCompleted() { reply.onNext(Int64Value.of(sum)); reply.onCompleted(); }
                })).build();
    }
    static final ServerInterceptor AUTH = new ServerInterceptor() {
        public <A, B> ServerCall.Listener<A> interceptCall(ServerCall<A, B> call, Metadata headers, ServerCallHandler<A, B> next) {
            if ("Bearer t1".equals(headers.get(TOKEN))) return next.startCall(call, headers);
            call.close(Status.UNAUTHENTICATED.withDescription("token missing"), new Metadata());
            return new ServerCall.Listener<>() { };
        }
    };
    static void show(String name, Callable<?> call) throws Exception {
        try { System.out.println(name + ": " + call.call()); }
        catch (StatusRuntimeException e) {
            Metadata t = e.getTrailers();
            String d = e.getStatus().getCode() == Status.Code.DEADLINE_EXCEEDED ? "(text with times)" : e.getStatus().getDescription();
            System.out.println(name + ": " + e.getStatus().getCode() + ", " + d + (t != null && t.containsKey(REASON) ? ", reason " + t.get(REASON) : ""));
        }
    }

    public static void main(String[] args) throws Exception {
        CountDownLatch cancelled = new CountDownLatch(1);
        Server server = InProcessServerBuilder.forName("orders").addService(ServerInterceptors.intercept(service(cancelled), AUTH)).build().start();
        ManagedChannel channel = InProcessChannelBuilder.forName("orders").build();      // one per target, for the whole program
        Metadata token = new Metadata(); token.put(TOKEN, "Bearer t1");
        Channel shop = ClientInterceptors.intercept(channel, MetadataUtils.newAttachHeadersInterceptor(token));
        CallOptions plain = CallOptions.DEFAULT;

        show("unary", () -> ClientCalls.blockingUnaryCall(shop, TOTAL, plain, StringValue.of("A-1")).getValue());
        show("no token", () -> ClientCalls.blockingUnaryCall(channel, TOTAL, plain, StringValue.of("A-1")));
        show("empty id", () -> ClientCalls.blockingUnaryCall(shop, TOTAL, plain, StringValue.of("")));
        show("unknown", () -> ClientCalls.blockingUnaryCall(shop, TOTAL, plain, StringValue.of("X-9")));
        show("exception", () -> ClientCalls.blockingUnaryCall(shop, TOTAL, plain, StringValue.of("bug")));
        show("deadline", () -> ClientCalls.blockingUnaryCall(shop, TOTAL, plain.withDeadlineAfter(500, TimeUnit.MILLISECONDS), StringValue.of("slow")));
        System.out.println("server saw the cancellation: " + cancelled.await(5, TimeUnit.SECONDS));

        ClientCalls.blockingServerStreamingCall(shop, WATCH, plain, StringValue.of("A-1")).forEachRemaining(s -> System.out.println("stream: " + s.getValue()));

        CompletableFuture<Long> sum = new CompletableFuture<>();
        StreamObserver<Int64Value> up = ClientCalls.asyncClientStreamingCall(shop.newCall(SUM, plain), new StreamObserver<>() {
            public void onNext(Int64Value v) { sum.complete(v.getValue()); }
            public void onError(Throwable t) { sum.completeExceptionally(t); }
            public void onCompleted() { }
        });
        for (long v : new long[]{100, 250, 50}) up.onNext(Int64Value.of(v));
        up.onCompleted();                                                                // half-close: “I have finished sending”
        System.out.println("client streaming: " + sum.get(5, TimeUnit.SECONDS));
        channel.shutdown().awaitTermination(5, TimeUnit.SECONDS);
        server.shutdown().awaitTermination(5, TimeUnit.SECONDS);
    }
}`, out: `unary: 1999
no token: UNAUTHENTICATED, token missing
empty id: INVALID_ARGUMENT, id is empty
unknown: NOT_FOUND, no order X-9, reason ORDER_UNKNOWN
exception: UNKNOWN, Application error processing RPC
deadline: DEADLINE_EXCEEDED, (text with times)
server saw the cancellation: true
stream: A-1 PAID
stream: A-1 PACKED
stream: A-1 SENT
client streaming: 400`, note: 'Real gRPC calls through an in-process server, without protoc: the method descriptors at the top are what would be generated from the .proto file. Unary, server and client streaming, a token interceptor, status codes with trailers, an exception, and a deadline that also cancels the work on the server.' },
  codes: [
    { title: 'JAVA', name: 'WireFormat.java', src: `import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class WireFormat {
    /** 7 bits per byte, lowest group first; the top bit says “more follows”. */
    static void varint(ByteArrayOutputStream out, long v) {
        while ((v & ~0x7FL) != 0) { out.write((int) (v & 0x7F) | 0x80); v >>>= 7; }
        out.write((int) v);
    }
    static void number(ByteArrayOutputStream out, int field, long v) {
        if (v == 0) return;                                                      // proto3: the default is not sent
        varint(out, field << 3); varint(out, v);                                 // wire type 0
    }
    static void text(ByteArrayOutputStream out, int field, String s) {
        if (s.isEmpty()) return;
        byte[] b = s.getBytes(StandardCharsets.UTF_8);
        varint(out, field << 3 | 2); varint(out, b.length); out.writeBytes(b);   // wire type 2: length + bytes
    }
    static long zigzag(long v) { return (v << 1) ^ (v >> 63); }
    static String hex(ByteArrayOutputStream out) { return HexFormat.ofDelimiter(" ").formatHex(out.toByteArray()); }

    static long readVarint(byte[] b, int[] pos) {
        long v = 0; int shift = 0;
        while (true) { byte x = b[pos[0]++]; v |= (long) (x & 0x7F) << shift; if (x >= 0) return v; shift += 7; }
    }
    /** Reads by field number; a number it does not know is skipped. */
    static Map<String, Object> read(byte[] b, Map<Integer, String> names) {
        Map<String, Object> result = new LinkedHashMap<>();
        int[] pos = {0};
        while (pos[0] < b.length) {
            int tag = (int) readVarint(b, pos), field = tag >>> 3, type = tag & 7;
            Object value;
            if (type == 0) value = readVarint(b, pos);
            else { int len = (int) readVarint(b, pos); value = new String(b, pos[0], len, StandardCharsets.UTF_8); pos[0] += len; }
            if (names.containsKey(field)) result.put(names.get(field), value);
        }
        return result;
    }

    public static void main(String[] args) {
        var order = new ByteArrayOutputStream();
        text(order, 1, "A-1"); number(order, 2, 1999); number(order, 3, 0); text(order, 4, "gift");
        System.out.println("bytes:      " + hex(order) + " (" + order.size() + ")");
        System.out.println("as JSON:    " + "{\\"id\\":\\"A-1\\",\\"cents\\":1999,\\"status\\":0,\\"note\\":\\"gift\\"}".length() + " characters");

        byte[] sent = order.toByteArray();
        System.out.println("new client: " + read(sent, Map.of(1, "id", 2, "cents", 3, "status", 4, "note")));
        System.out.println("old client: " + read(sent, Map.of(1, "id", 2, "cents")));
        System.out.println("renamed:    " + read(sent, Map.of(1, "orderId", 2, "amountCents")));
        System.out.println("4 reused:   " + read(sent, Map.of(1, "id", 4, "coupon")));

        for (long v : new long[]{1, 127, 128, 300, -1}) {
            var plain = new ByteArrayOutputStream(); varint(plain, v);
            var zz = new ByteArrayOutputStream(); varint(zz, zigzag(v));
            System.out.println("int64 " + v + ": " + plain.size() + " byte(s), sint64: " + zz.size());
        }
    }
}`, out: `bytes:      0a 03 41 2d 31 10 cf 0f 22 04 67 69 66 74 (14)
as JSON:    50 characters
new client: {id=A-1, cents=1999, note=gift}
old client: {id=A-1, cents=1999}
renamed:    {orderId=A-1, amountCents=1999}
4 reused:   {id=A-1, coupon=gift}
int64 1: 1 byte(s), sint64: 1
int64 127: 1 byte(s), sint64: 2
int64 128: 2 byte(s), sint64: 2
int64 300: 2 byte(s), sint64: 2
int64 -1: 10 byte(s), sint64: 1`, note: 'Protobuf by hand in plain Java: varints, tags, defaults that are not sent, an old client, a renamed field, a reused number, and why −1 needs ten bytes.' },
    { title: 'PROTO', name: 'orders.proto + OrderGrpc.java', note: 'The contract as you would really write it, and the service class with Spring gRPC (not run here, because it needs the code generator).', src: `syntax = "proto3";
package shop.v1;
option java_package = "example.shop.v1";
option java_multiple_files = true;

service Orders {
  rpc GetOrder (GetOrderRequest) returns (GetOrderResponse);
  rpc WatchOrder (WatchOrderRequest) returns (stream OrderEvent);
}
message GetOrderRequest  { string id = 1; }
message GetOrderResponse {
  reserved 4; reserved "note";            // deleted: never use again
  string id = 1;
  int64 cents = 2;
  Status status = 3;
  optional string coupon = 5;             // optional: hasCoupon() exists
}
enum Status { STATUS_UNSPECIFIED = 0; STATUS_PAID = 1; STATUS_SENT = 2; }
message WatchOrderRequest { string id = 1; }
message OrderEvent { string id = 1; Status status = 2; }

// ---- Java, with Spring gRPC ----
// @Service
// class OrderGrpc extends OrdersGrpc.OrdersImplBase {
//     private final OrderService orders;
//     OrderGrpc(OrderService orders) { this.orders = orders; }
//
//     @Override public void getOrder(GetOrderRequest q, StreamObserver<GetOrderResponse> reply) {
//         Order o = orders.find(q.getId())
//                 .orElseThrow(() -> Status.NOT_FOUND.withDescription("no order").asRuntimeException());
//         reply.onNext(GetOrderResponse.newBuilder().setId(o.id()).setCents(o.cents()).build());
//         reply.onCompleted();
//     }
// }` },
  ],
  quiz: [
    ['A field is no longer needed. What do you do with its number?', ['Use it for the next field', 'Reserve it', 'Set it to 0', 'Move the other numbers up'], 1, 'Old clients still send it; a new meaning would silently misread their data.'],
    ['What is the default deadline of a gRPC call in Java?', ['1 second', '30 seconds', '1 minute', 'None'], 3, 'The call waits without limit, so each one needs withDeadlineAfter.'],
    ['Ten pods behind an ordinary Kubernetes Service, one busy. Why?', ['HTTP/2 uses one connection, and the Service balances connections', 'The pods are too small', 'Protobuf is too fast', 'The deadline is missing'], 0, 'Balance per call, in the client or in a proxy that understands HTTP/2.'],
  ],
  cheat: ['`.proto` → protoc → messages with builders, `OrdersGrpc` with base class and stubs.', 'Wire = tag (number, type) + value; names and defaults are not sent.', 'New number for a new field; `reserved` for deleted ones.', 'One `ManagedChannel` per target; `withDeadlineAfter` on every call.', '`onNext…` then one `onCompleted` or `onError`.', 'Thrown exception → `UNKNOWN`; use `Status.X.withDescription(…)`.', 'Token: `ServerInterceptor` + `Metadata`, pass the user on in `Context`.', 'Balance per call (`round_robin` or L7 proxy); test with `InProcessServerBuilder`.'],
}),

'graphql-spring': lesson({
  min: 26,
  learn: ['Write a schema with sensible rules about null', 'Map fields to Java methods with `@QueryMapping`, `@SchemaMapping` and `@MutationMapping`', 'Find the N+1 problem and solve it with `@BatchMapping` or a DataLoader', 'Page with cursors and explain why offsets lose rows', 'Read errors correctly: status 200, `errors`, partial data', 'Protect the endpoint: depth, cost, permissions per field'],
  met: ['Question', 'GraphQL part', 'Trap'],
  boxes: [['cli', 'Client', 'user', 'chooses the fields'], ['ep', '/graphql', 'server', 'one endpoint, POST'], ['schema', 'Schema', 'doc', 'types and fields'], ['res', 'Resolver', 'gear', 'one method per field'], ['load', 'DataLoader', 'layers', 'collects keys'], ['db', 'Database', 'db', 'few queries']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'QUERY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The app needs three fields and gets forty',
      p: ['The start page of a mobile app shows order number, customer name and delivery status. With REST these are three calls, one after another, and each returns the complete object. The web front end needs quite different fields. After a year there are endpoints such as `/orders?view=mobile2`, and the backend team is permanently building new variants.',
          'With **GraphQL** the client writes down which fields it wants, across several objects, and gets exactly these in **one** answer. The server only describes which types and fields exist and how to get each one. That is convenient for front ends. The price is paid by the server: it does not know in advance which question will come. The general side is in the REST course, here we look at Spring for GraphQL.'],
      c: ['key', 'REST: the server fixes the answer. GraphQL: the client chooses from a schema.'], on: ['cli', 'ep'], f: [['cli', 'ep', 'good', '{ orders { id } }']], note: '{ orders(first: 3) { id customer { name } } }', m: ['who chooses?', 'the client', '/orders?view=mobile2'], hub: [['rest', 'graphql']] },
    { tag: 'CONCEPT', n: 'Schema', h: 'The schema comes first, and `!` is a promise',
      p: ['Spring for GraphQL is **schema first**: files `*.graphqls` under `src/main/resources/graphql`. `type Query` holds the entry points for reading, `type Mutation` the ones for writing, `type Subscription` streams. `[Order!]!` reads: the list is never null, and none of its elements either.',
          'The `!` has a consequence that many underestimate. If a field with `!` fails or returns null, null moves **up** to the next level that may be null. In the first code tab, `secret: String!` fails, and because `Query` has nothing above, the complete `data` becomes `null`, although the order had been found. So use `!` for what is in the same row of your database, and leave out the `!` for what comes from another service.'],
      c: ['warn', 'A failed `!` field deletes its parent, possibly the whole answer.'], on: ['schema'], bad: ['res'], o: { mem: { l: 'NULL MOVES UP', c: ['secret: String! fails', 'Query → null', 'data: null', 'the order is gone too'], hl: [2] } }, note: 'type Order { id: ID!  customer: Customer  }   # no ! : comes from another service', m: ['may it be null?', '! = promise', '! everywhere'] },
    { tag: 'CONCEPT', n: 'Resolvers', h: 'One method per field, if you want one',
      p: ['`@QueryMapping List<Order> orders(@Argument int first)` belongs to the field `orders` of `Query`; the name of the method decides. `@MutationMapping` works the same way. For fields of other types there is `@SchemaMapping`: `Customer customer(Order order)` answers `Order.customer`, the type is derived from the parameter. Fields without a method of their own are read as properties, `order.id()` for `id`.',
          'GraphQL Java goes through the query like a tree: first `orders`, then the fields of each order, and so on. A method is called **only if** the client asks for its field. This makes it possible to have expensive fields in the schema. If a field has neither a method nor a property, it is silently null; Spring reports that at start-up in the **schema inspection report**. The first line of the output shows one, `Order.slowField`.'],
      c: ['key', 'Field name = method name; no method = property.'], on: ['schema', 'res'], f: [['schema', 'res', 'good', 'by name']], note: '@SchemaMapping Customer customer(Order order) { … }', m: ['who answers a field?', '@SchemaMapping', 'unmapped field'] },
    { tag: 'PROBLEM', n: 'N+1', h: '50 orders, 51 queries',
      p: ['`{ orders(first: 50) { id customer { name } } }` looks harmless. One query loads 50 orders. Then `customer(Order)` is called 50 times, each time with a `SELECT`. This is the N+1 problem known from Hibernate, only that here the **client** triggers it, by a query that nobody in the backend has ever seen. With one level more, 50 becomes 2,500.',
          'A `JOIN FETCH` in `orders()` is not the solution, since then the customers would be loaded even when nobody asks for them, and with the next relation you have a Cartesian product. The knowledge which fields are wanted is distributed over the tree. What is needed is somebody who **collects** the keys of one level and then asks once.'],
      c: ['warn', 'A resolver that queries the database for one parent is an N+1 waiting to happen.'], bad: ['res', 'db'], o: { mem: { l: 'SQL', c: ['orders', 'customer c1', 'customer c2', 'customer c1', '… × 50'], hl: [1, 2, 3, 4] } }, note: '@SchemaMapping List<Order> orders(Customer c)   // called once per customer', m: ['how many queries?', '1 + N', 'customer loads itself'], hub: [['rest', 'n-plus-one']] },
    { tag: 'SOLUTION', n: '@BatchMapping', h: 'Collect first, then ask once',
      p: ['`@BatchMapping Map<Order, Customer> customer(List<Order> orders)` gets **all** orders of a level at once and returns a map (or a list in the same order). In the first code tab three orders lead to one query with two ids. It is the shortest solution, and should be the normal case for relations.',
          'Behind it is a **DataLoader**: `load(key)` only makes a note of the key and returns a `CompletableFuture`; once the level is complete, the loader is called with all keys. The second code tab builds this in 15 lines. If you need the loader yourself, for example for several fields with the same key, register it in the `BatchLoaderRegistry` and take `DataLoader<String, Customer>` as a parameter. Its cache lives for **one request**, so no user sees data of another.'],
      c: ['key', '@BatchMapping: all parents of a level, one query.'], on: ['load', 'db'], f: [['res', 'load', 'good', 'load(key) × 50'], ['load', 'db', 'good', 'IN (…)']], note: '@BatchMapping Map<Order, Customer> customer(List<Order> orders)', m: ['how once?', 'DataLoader', 'join in the root'] },
    { tag: 'SOLUTION', n: 'Pages', h: 'Cursors instead of page numbers',
      p: ['A list without a limit is an invitation to load a table. For big lists the **connection** pattern has become usual: `orders(first: 20, after: "…")` returns `edges { node cursor }` and `pageInfo { hasNextPage endCursor }`. Spring creates these types itself if the schema has a field of type `OrderConnection`, and the Java method returns a `Window<Order>` or `Slice<Order>` from Spring Data and accepts a `ScrollSubrange`.',
          'Why not `offset`? Between page 1 and page 2, somebody deletes a row. With an offset everything slides forward by one, and an order appears on no page. The second code tab shows it: order 3 is lost. A cursor says “after id 2” and is not affected, and an index makes page 5,000 as fast as page 1. For the client the cursor is an opaque string; it must not calculate with it.'],
      c: ['tip', 'Fetch one row more than asked: then you know hasNextPage without count.'], on: ['db', 'schema'], o: { mem: { l: 'AFTER ORDER 1 IS DELETED', c: ['offset 2: 4, 5', '3 is missing', 'after id 2: 3, 4'], hl: [1] } }, note: '@QueryMapping Window<Order> orders(ScrollSubrange page)', m: ['next page?', 'cursor', 'offset shifts'], hub: [['rest', 'pagination']] },
    { tag: 'CONCEPT', n: 'Mutations', h: 'Writing: one input, one result, in order',
      p: ['Query fields may be executed in any order or in parallel. The top-level fields of a **mutation** run one after another, in the order written. But they are **not** a common transaction: if the second fails, the first has been saved. If two things belong together, offer one mutation that does both, with `@Transactional` in the service.',
          'Usual form: an `input` type and a result type of its own: `cancelOrder(input: CancelOrderInput!): CancelOrderPayload!`. Then both can grow without breaking clients. The payload may contain expected refusals as data, such as `userErrors`, for “already sent” is not a technical error. Bean Validation works on `@Argument @Valid`, as in MVC. GraphQL has no built-in protection against double execution; for payments, put an idempotency key into the input.'],
      c: ['warn', 'Several mutations in one request are executed in order, but not in one transaction.'], on: ['ep', 'res'], note: 'mutation { cancelOrder(input: {id: "A-1", reason: LATE}) { order { status } userErrors { message } } }', m: ['how to write?', 'input + payload', 'two mutations = one transaction?'] },
    { tag: 'CONCEPT', n: 'Errors', h: 'Status 200, and yet an error',
      p: ['An answer has `data` and `errors`, and both can be filled: the order is there, the recommendations failed. So the HTTP status is mostly 200, and monitoring that only counts 5xx sees nothing. Count the errors with metrics (`graphql.request` has an outcome tag), and look at the path of the failed field.',
          'An unexpected exception becomes `INTERNAL_ERROR` with an id, the real text goes only into the log. That is right: in the example the message contained a database address. For expected cases, translate: `@GraphQlExceptionHandler` in the controller or in a `@ControllerAdvice` returns a `GraphQLError` with `NOT_FOUND`, `BAD_REQUEST`, `FORBIDDEN` or `UNAUTHORIZED`. A query for a field that does not exist is refused by validation before any method runs.'],
      c: ['key', 'Look at errors, not at the status; unexpected messages stay in the log.'], on: ['res'], bad: ['ep'], o: { mem: { l: 'ANSWER 200', c: ['data: {order: null}', 'errors: [NOT_FOUND at order]'], hl: [1] } }, note: '@GraphQlExceptionHandler GraphQLError notFound(OrderNotFound e, DataFetchingEnvironment env)', m: ['did it work?', 'errors[]', '200 = good'] },
    { tag: 'PROBLEM', n: 'Costly queries', h: 'A small query that brings the server down',
      p: ['`{ orders { customer { orders { customer { orders { id } } } } } }`: types refer to each other, so a query can be nested as deeply as one likes. Each level multiplies the rows. The text has 80 characters, the answer millions of rows. Limits on the number of requests do not help, since it is **one** request.',
          'So several barriers. `MaxQueryDepthInstrumentation(10)` refuses deep queries before they are executed; `MaxQueryComplexityInstrumentation` calculates points per field, with lists multiplied by `first`. Then: an upper limit for `first`, a time limit, a size limit for the request. If all clients are your own, the strictest and best solution is **persisted queries**: only queries that were registered at build time are allowed, by their hash. And switch off introspection for outsiders, though this is no real protection.'],
      c: ['warn', 'Count cost, not requests: one GraphQL request can be a million rows.'], bad: ['cli', 'db'], o: { mem: { l: 'ROWS', c: ['20', '400', '8,000', '160,000', 'depth 5: stop'], hl: [4] } }, note: 'new MaxQueryDepthInstrumentation(10)', m: ['how expensive?', 'depth, cost, list', 'rate limit only'], hub: [['rest', 'rate-limit-abuse']] },
    { tag: 'SOLUTION', n: 'Permissions', h: 'Security belongs to the field, not to the URL',
      p: ['There is only one URL, so rules by path such as `/admin/**` are useless. `/graphql` requires a login, and everything else is decided further in. Put `@PreAuthorize("hasRole(…)")` on the **service** methods or on the resolvers. Then it does not matter by which path in the graph somebody gets there: `order.customer.salary` is as protected as `customer.salary`.',
          'That is the most frequent hole: `order(id)` checks the owner, while `customer(id) { orders { … } }` returns the same orders without a check. The security context reaches the resolvers, also asynchronous ones, since Spring passes it on with the Micrometer library for context propagation. Because the browser sends cookies with it, the endpoint needs CSRF protection if you work with sessions, exactly like any other POST.'],
      c: ['key', 'Check in the service: every path to the data then goes through it.'], on: ['res'], bad: ['ep'], note: '@PreAuthorize("hasRole(\'HR\')") @SchemaMapping BigDecimal salary(Employee e)', m: ['who may see it?', 'method security', 'rule by URL'] },
    { tag: 'CASE', n: 'Subscriptions, caching', h: 'What GraphQL makes harder',
      p: ['**HTTP caching** hardly works: everything is a POST to one address. Clients like Apollo cache by type and id instead, and on the server one caches in the service layer. **Subscriptions** are streams: the method returns a `Flux`, the transport is WebSocket or SSE, with everything that this means for scaling (next lesson). Often polling or a separate SSE endpoint is enough.',
          'File uploads are not in the specification; use a pre-signed URL. And **monitoring** needs names: demand that clients name their operations (`query StartPage { … }`), or in the metrics every request looks the same. On versions: you do not make a `v2`, you add fields and mark old ones `@deprecated(reason: "…")`. Because clients name all fields, you can measure who still uses them.'],
      c: ['tip', 'Demand operation names: without them logs and metrics show only /graphql.'], on: ['cli', 'ep'], note: 'type Order { total: Int @deprecated(reason: "use cents") }', m: ['what is missing?', 'cache, upload, URL', 'anonymous queries'], hub: [['rest', 'choosing-style']] },
    { tag: 'TRADE-OFF', n: 'Federation, choice', h: 'One graph for many teams, or no graph at all',
      p: ['If ten teams have one graph, a single server is a bottleneck. With **federation**, each service provides its part (a subgraph), a router combines the plan. `type Order @key(fields: "id")` says how others can refer to it, and an `@EntityMapping` method loads an order by its key. Spring supports subgraphs; the router is a separate product. That is worth it from several teams on, not for one.',
          'GraphQL suits several different front ends, nested data and quick change on the client side. It does not suit public interfaces with simple resources (REST is understood by everybody and can be cached), nor calls between services (gRPC). As a middle way there is the **BFF**: one REST endpoint per screen, written by the front-end team. Test with `GraphQlTester`: without HTTP, against the real resolvers.'],
      table: [['Situation', 'Choice'], ['web, iOS, Android, much nesting', 'GraphQL'], ['partners, simple resources, CDN', 'REST'], ['service to service', 'gRPC'], ['one front end, few screens', 'REST or BFF'], ['ten teams, one graph', 'federation']],
      c: ['tip', 'GraphQL pays off with many different clients, not with one.'], on: ['cli', 'schema'], note: 'graphQlTester.document("{ order(id: 1) { id } }").execute().path("order.id")…', m: ['is it worth it?', 'many clients', 'federation for 1 team'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['The Java part is quickly learned: methods with the name of the field. What makes the difference is behind it: batching for each relation, limits on depth and page size, permissions in the service, and a schema in which `!` was set with thought.',
          'In interviews the question about N+1 is almost certain. Explain it with a concrete query, count the SQL statements, and name `@BatchMapping` and DataLoader as well as the reason why the cache lives only for one request.'],
      table: [['Topic', 'Rule'], ['schema', 'first; `!` only for your own sure data'], ['relation', '`@BatchMapping`'], ['list', 'limit, cursor'], ['mutation', 'input and payload types'], ['errors', 'read `errors`, translate exceptions'], ['cost', 'depth, complexity, persisted queries'], ['permissions', 'in the service'], ['operation', 'needs a name']],
      c: ['key', 'The client chooses the fields; you choose the limits.'], on: ['schema', 'res', 'load'], note: 'schema → resolver → DataLoader → database', m: ['what remains?', '8 rules', 'N+1'] },
  ],
  code: { title: 'JAVA', name: 'ShopGraphQl.java', lib: 'Spring Boot 4.2 + Spring for GraphQL 2.1', src: `package shop;

import graphql.*;
import graphql.analysis.MaxQueryDepthInstrumentation;
import graphql.schema.DataFetchingEnvironment;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.stream.*;
import org.springframework.context.annotation.*;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.graphql.*;
import org.springframework.graphql.data.method.annotation.*;
import org.springframework.graphql.data.method.annotation.support.AnnotatedControllerConfigurer;
import org.springframework.graphql.execution.*;
import org.springframework.graphql.support.DefaultExecutionGraphQlRequest;
import org.springframework.stereotype.Controller;

public class ShopGraphQl {
    static final String SCHEMA = """
        type Query  { orders(first: Int = 2): [Order!]!  order(id: ID!): Order  secret: String! }
        type Mutation { cancel(id: ID!): Order! }
        type Order  { id: ID!  cents: Int!  customer: Customer!  slowField: String }
        type Customer { id: ID!  name: String!  orders: [Order!]! }
        """;
    record Order(String id, int cents, String customerId) { }
    record Customer(String id, String name) { }
    static class OrderNotFound extends RuntimeException { OrderNotFound(String id) { super("no order " + id); } }

    @Controller
    static class ShopController {
        static final List<Order> ORDERS = List.of(new Order("A-1", 1999, "c1"), new Order("A-2", 500, "c2"), new Order("A-3", 750, "c1"));

        @QueryMapping List<Order> orders(@Argument int first) { System.out.println("  SQL: select … from orders limit " + first); return ORDERS.stream().limit(first).toList(); }
        @QueryMapping Order order(@Argument String id) { return ORDERS.stream().filter(o -> o.id().equals(id)).findFirst().orElse(null); }
        @QueryMapping String secret() { throw new IllegalStateException("jdbc:postgresql://10.0.0.7 refused"); }
        @MutationMapping Order cancel(@Argument String id) { throw new OrderNotFound(id); }

        @BatchMapping Map<Order, Customer> customer(List<Order> orders) {        // called once for all orders of this level
            Set<String> ids = orders.stream().map(Order::customerId).collect(Collectors.toCollection(TreeSet::new));
            System.out.println("  SQL: select … from customer where id in " + ids);
            return orders.stream().collect(Collectors.toMap(o -> o, o -> new Customer(o.customerId(), o.customerId().equals("c1") ? "Ana" : "Ben")));
        }
        @SchemaMapping List<Order> orders(Customer c) {                          // called once per customer: the N+1 problem
            System.out.println("  SQL: select … from orders where customer = " + c.id());
            return ORDERS.stream().filter(o -> o.customerId().equals(c.id())).toList();
        }
        @GraphQlExceptionHandler GraphQLError notFound(OrderNotFound e, DataFetchingEnvironment env) {
            return GraphqlErrorBuilder.newError(env).errorType(org.springframework.graphql.execution.ErrorType.NOT_FOUND).message(e.getMessage()).build();
        }
    }

    @Configuration
    static class Config {                                                        // Spring Boot does this for you
        @Bean ShopController controller() { return new ShopController(); }
        @Bean AnnotatedControllerConfigurer wiring() { return new AnnotatedControllerConfigurer(); }
        @Bean BatchLoaderRegistry batchLoaders() { return new DefaultBatchLoaderRegistry(); }
        @Bean ExecutionGraphQlService service(AnnotatedControllerConfigurer wiring, BatchLoaderRegistry loaders) {
            GraphQlSource source = GraphQlSource.schemaResourceBuilder().schemaResources(new ByteArrayResource(SCHEMA.getBytes(StandardCharsets.UTF_8)))
                    .configureRuntimeWiring(wiring).exceptionResolvers(List.of(wiring.getExceptionResolver()))
                    .instrumentation(List.of(new MaxQueryDepthInstrumentation(5)))
                    .inspectSchemaMappings(report -> System.out.println("schema report: " + report.unmappedFields())).build();
            var service = new DefaultExecutionGraphQlService(source);
            service.addDataLoaderRegistrar(loaders);
            return service;
        }
    }

    static void ask(ExecutionGraphQlService service, String query) {
        System.out.println("> " + query);
        ExecutionGraphQlResponse r = service.execute(new DefaultExecutionGraphQlRequest(query, null, null, null, "1", null)).block();
        System.out.println("  data: " + r.getData());
        r.getErrors().forEach(e -> System.out.println("  error: " + e.getErrorType() + " at " + e.getPath() + ": " + e.getMessage().replaceAll("[0-9a-f-]{36}|for 1$", "<id>")));
    }

    public static void main(String[] args) {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            var service = ctx.getBean(ExecutionGraphQlService.class);
            ask(service, "{ orders(first: 3) { id customer { name } } }");
            ask(service, "{ orders { id } }");
            ask(service, "{ orders { customer { name orders { id } } } }");
            ask(service, "{ order(id: \\"X-9\\") { id } }");
            ask(service, "mutation { cancel(id: \\"X-9\\") { id } }");
            ask(service, "{ order(id: \\"A-1\\") { id } secret }");
            ask(service, "{ order(id: \\"A-1\\") { total } }");
            ask(service, "{ orders { customer { orders { customer { orders { id } } } } } }");
        }
    }
}`, out: `schema report: [Order.slowField]
> { orders(first: 3) { id customer { name } } }
  SQL: select … from orders limit 3
  SQL: select … from customer where id in [c1, c2]
  data: {orders=[{id=A-1, customer={name=Ana}}, {id=A-2, customer={name=Ben}}, {id=A-3, customer={name=Ana}}]}
> { orders { id } }
  SQL: select … from orders limit 2
  data: {orders=[{id=A-1}, {id=A-2}]}
> { orders { customer { name orders { id } } } }
  SQL: select … from orders limit 2
  SQL: select … from customer where id in [c1, c2]
  SQL: select … from orders where customer = c1
  SQL: select … from orders where customer = c2
  data: {orders=[{customer={name=Ana, orders=[{id=A-1}, {id=A-3}]}}, {customer={name=Ben, orders=[{id=A-2}]}}]}
> { order(id: "X-9") { id } }
  data: {order=null}
> mutation { cancel(id: "X-9") { id } }
  data: null
  error: NOT_FOUND at cancel: no order X-9
> { order(id: "A-1") { id } secret }
  data: null
  error: INTERNAL_ERROR at secret: INTERNAL_ERROR <id>
> { order(id: "A-1") { total } }
  data: null
  error: ValidationError at : Validation error (FieldUndefined@[order/total]) : Field 'total' in type 'Order' is undefined
> { orders { customer { orders { customer { orders { id } } } } } }
  data: null
  error: ExecutionAborted at : maximum query depth exceeded 6 > 5`, note: 'A complete GraphQL server without HTTP: schema, controller, batch mapping against N+1, error handler, depth limit. The SQL lines are printed by the resolvers, so that you can count the queries.' },
  codes: [
    { title: 'JAVA', name: 'MiniLoader.java', src: `import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.function.Function;
import java.util.stream.*;

public class MiniLoader {
    /** The idea of DataLoader: load() only makes a note, dispatch() fetches everything at once. One object per request. */
    static class Loader<K, V> {
        final Function<List<K>, Map<K, V>> batch;
        final Map<K, CompletableFuture<V>> cache = new LinkedHashMap<>(); final List<K> queue = new ArrayList<>();
        Loader(Function<List<K>, Map<K, V>> batch) { this.batch = batch; }
        CompletableFuture<V> load(K key) { return cache.computeIfAbsent(key, k -> { queue.add(k); return new CompletableFuture<>(); }); }
        void dispatch() {
            if (queue.isEmpty()) return;
            List<K> keys = List.copyOf(queue); queue.clear();
            Map<K, V> found = batch.apply(keys);
            keys.forEach(k -> cache.get(k).complete(found.get(k)));               // null for a missing one, never a shifted list
        }
    }
    record Order(int id, String customer) { }

    /** Page after a cursor: the position is in the data, not a count of rows. */
    static String page(List<Order> orders, int first, String after) {
        int last = after == null ? 0 : Integer.parseInt(new String(Base64.getDecoder().decode(after), StandardCharsets.UTF_8).substring(3));
        List<Order> rows = orders.stream().filter(o -> o.id() > last).limit(first + 1).toList();       // one more: is there a next page?
        List<Order> page = rows.subList(0, Math.min(first, rows.size()));
        String end = page.isEmpty() ? null : Base64.getEncoder().encodeToString(("id:" + page.getLast().id()).getBytes(StandardCharsets.UTF_8));
        return page.stream().map(o -> "" + o.id()).collect(Collectors.joining(",")) + " endCursor=" + end + " hasNextPage=" + (rows.size() > first);
    }

    public static void main(String[] args) {
        List<Order> orders = new ArrayList<>();
        for (int i = 1; i <= 5; i++) orders.add(new Order(i, i % 2 == 0 ? "ben" : "ana"));

        int[] queries = {0};
        for (Order o : orders) queries[0]++;                                     // one SELECT per order
        System.out.println("naive:      " + queries[0] + " queries for customers");

        var loader = new Loader<String, String>(keys -> {
            System.out.println("DataLoader: WHERE id IN " + keys);
            return keys.stream().collect(Collectors.toMap(k -> k, String::toUpperCase));
        });
        List<CompletableFuture<String>> names = orders.stream().map(o -> loader.load(o.customer())).toList();
        System.out.println("before dispatch, done: " + names.get(0).isDone());
        loader.dispatch();
        System.out.println("after:      " + names.stream().map(CompletableFuture::join).toList());
        loader.load("ana"); loader.dispatch();                                   // from the cache of this request

        System.out.println("page 1: " + page(orders, 2, null));
        orders.remove(0);                                                        // somebody deletes order 1
        System.out.println("page 2: " + page(orders, 2, "aWQ6Mg=="));
        System.out.println("offset: " + orders.stream().skip(2).limit(2).map(o -> "" + o.id()).toList() + " (order 3 is lost)");
        System.out.println("page 3: " + page(orders, 2, "aWQ6NA=="));
    }
}`, out: `naive:      5 queries for customers
before dispatch, done: false
DataLoader: WHERE id IN [ana, ben]
after:      [ANA, BEN, ANA, BEN, ANA]
page 1: 1,2 endCursor=aWQ6Mg== hasNextPage=true
page 2: 3,4 endCursor=aWQ6NA== hasNextPage=true
offset: [4, 5] (order 3 is lost)
page 3: 5 endCursor=aWQ6NQ== hasNextPage=false`, note: 'The two central ideas in plain Java: a small DataLoader that collects keys, and cursor pages compared with offsets when a row is deleted in between.' },
    { title: 'JAVA', name: 'OrderGraphQlTest.java', norun: true, note: 'How the same thing is tested in a Spring Boot project: a slice test with GraphQlTester (needs the project around it, so it is not run here).', src: `@GraphQlTest(OrderController.class)
class OrderGraphQlTest {
    @Autowired GraphQlTester tester;
    @MockitoBean OrderService orders;

    @Test void returnsOnlyTheRequestedFields() {
        given(orders.find("A-1")).willReturn(Optional.of(new Order("A-1", 1999, "c1")));
        tester.document("query One($id: ID!) { order(id: $id) { id cents } }")
              .variable("id", "A-1")
              .execute()
              .path("order.cents").entity(Integer.class).isEqualTo(1999);
    }

    @Test void unknownOrderIsAnErrorWithACode() {
        given(orders.cancel("X-9")).willThrow(new OrderNotFound("X-9"));
        tester.document("mutation { cancel(id: \\"X-9\\") { id } }")
              .execute()
              .errors().satisfy(e -> assertThat(e).singleElement()
                      .extracting(ResponseError::getErrorType).isEqualTo(ErrorType.NOT_FOUND));
    }
}` },
  ],
  quiz: [
    ['`secret: String!` is a field of `Query` and its resolver throws. What does the client get besides the error?', ['All other fields as usual', 'data: null for everything', 'Status 500 and no body', 'An empty string'], 1, 'Null moves up to the next nullable level, and above Query there is only data.'],
    ['What does `@BatchMapping` receive?', ['One parent object', 'All parents of a level', 'The SQL text', 'The whole query'], 1, 'So that one query with IN can serve them all.'],
    ['Which limit does not help against a deeply nested query?', ['Maximum depth', 'Complexity points', 'Requests per second', 'Persisted queries'], 2, 'The attack is a single request.'],
  ],
  cheat: ['Schema in `resources/graphql/*.graphqls`; `!` = never null, otherwise the parent disappears.', '`@QueryMapping`, `@MutationMapping`, `@SchemaMapping`: method name = field name.', '`@BatchMapping Map<Order, Customer> customer(List<Order>)` against N+1.', 'DataLoader: note keys, fetch once, cache per request.', 'Cursor pages: `first` / `after`, `Window` + `ScrollSubrange`.', 'Status 200 with `errors[]`; `@GraphQlExceptionHandler` for codes.', 'Limit depth, complexity, `first`; persisted queries for own clients.', '`@PreAuthorize` in the service, not rules by URL.'],
}),

'websockets-stomp': lesson({
  min: 26,
  learn: ['Choose between polling, server-sent events and WebSocket', 'Explain the handshake and the frames of a WebSocket', 'Say what STOMP adds, and trace a message through Spring’s channels', 'Send to a topic, to one user, and errors back to the sender', 'Secure handshake, subscriptions and origins', 'Run several instances behind a load balancer'],
  met: ['Question', 'Building block', 'Trap'],
  boxes: [['br', 'Browser', 'user', 'WebSocket / EventSource'], ['hs', 'Handshake', 'lock', 'HTTP 101, origin, login'], ['inb', 'Inbound channel', 'filter', 'interceptors'], ['ctl', '@MessageMapping', 'gear', '/app/…'], ['brk', 'Broker', 'layers', '/topic, /queue'], ['oth', 'Instance 2', 'server', 'other connections']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MESSAGES', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The server knows something, and the browser does not ask',
      p: ['The parcel has been packed, a colleague writes in the chat, the price changes. The server learns this first, but in HTTP only the client can start a conversation. The simple way is **polling**: ask every five seconds. With 10,000 open pages, this makes 2,000 requests per second, nearly all of which are answered with “nothing new”, and the news still comes up to five seconds late.',
          'There are two better ways. With **server-sent events** (SSE), one HTTP response simply stays open and the server writes lines into it. With a **WebSocket**, an HTTP connection becomes a two-way channel. Spring MVC can do both; for the second it also has a complete message model with STOMP. The protocols are covered in the REST course, here you learn how to use them from Java.'],
      c: ['key', 'Polling asks, SSE lets the server talk, WebSocket lets both talk.'], on: ['br', 'brk'], f: [['brk', 'br', 'good', 'PACKED']], note: '10,000 pages ÷ 5 s = 2,000 requests/s for “nothing new”', m: ['who starts?', 'SSE | WebSocket', 'polling every second'], hub: [['rest', 'websockets-sse']] },
    { tag: 'TRADE-OFF', n: 'SSE first', h: 'Server-sent events: often enough, and much simpler',
      p: ['If only the server has something to say, take SSE. It is ordinary HTTP: cookies, login, gzip and proxies work as usual. In MVC, return an `SseEmitter` and call `send` later; in WebFlux a `Flux<ServerSentEvent<…>>`. In the browser three lines with `EventSource` are enough, and it **reconnects by itself**.',
          'When it does, it sends the header `Last-Event-ID` with the last id it has seen. Give your events an `id`, and the server can send what was missed, as the second code tab shows. Without ids, gaps remain. Mind three things: give the `SseEmitter` a suitable timeout, remove it in `onCompletion`, `onTimeout` and `onError`, and send a comment line as a heartbeat every 15 to 30 seconds so that proxies do not close the silent connection. Over HTTP/1.1 a browser allows only six connections per domain; use HTTP/2.'],
      table: [['', 'Polling', 'SSE', 'WebSocket'], ['direction', 'client asks', 'server → client', 'both'], ['protocol', 'HTTP', 'HTTP', 'own, after upgrade'], ['reconnect', 'not needed', 'automatic, with id', 'build it yourself'], ['data', 'any', 'text', 'text and binary']],
      c: ['tip', 'Status display, progress, notifications: SSE is enough.'], on: ['br', 'brk'], o: { mem: { l: 'LAST-EVENT-ID: 2', c: ['id 3 SENT', 'id 4 DELIVERED'], hl: [0, 1] } }, note: 'emitter.send(SseEmitter.event().id("3").name("status").data(event))', m: ['one direction?', 'SseEmitter', 'events without id'] },
    { tag: 'THEORY', n: 'Handshake, frames', h: 'WebSocket: an HTTP request that changes its mind',
      p: ['It begins as `GET /ws` with `Upgrade: websocket` and a random `Sec-WebSocket-Key`. The server answers **101 Switching Protocols** with `Sec-WebSocket-Accept`, a SHA-1 of the key and a fixed constant. That is no security, only proof that the server has understood the protocol. From then on there is no HTTP on this connection: no headers per message, no status codes, no cookies.',
          'What flows are **frames**: a short text needs two bytes of header. Frames from the client are always masked with four random bytes, so that badly written proxies cannot be deceived. `ping` and `pong` keep the connection alive, and `close` carries a code: 1000 normal, 1001 going away, 1008 violation of rules. The second code tab builds two frames byte by byte.'],
      c: ['key', 'After the 101 there is no HTTP any more: login and origin are checked in the handshake.'], on: ['br', 'hs'], f: [['br', 'hs', 'good', 'Upgrade']], o: { mem: { l: 'FRAME “Hi”', c: ['81: FIN + text', '02: length', '48 69'], hl: [2] } }, note: 'accept = base64(sha1(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"))', m: ['how does it start?', 'GET + 101', 'headers per message'] },
    { tag: 'PROBLEM', n: 'Raw is raw', h: 'A bare socket: who gets which message?',
      p: ['With a `TextWebSocketHandler` you get `handleTextMessage(session, message)`, and that is all. What does the text mean? Is it a chat message or a subscription? Who is in room 7? How do you report an error? You would invent a protocol for this: a `type` field, lists of sessions per room, removal of dead sessions, answers to requests.',
          'There is another trap: a session must not be written to by two threads at the same time. Tomcat then throws an `IllegalStateException` (“the remote endpoint was in state TEXT_PARTIAL_WRITING”). `ConcurrentWebSocketSessionDecorator` queues the messages and closes the connection if a slow client lets the buffer overflow. A raw handler is fine for binary data and games. For applications with topics, use a protocol that already exists.'],
      c: ['warn', 'Never let two threads send on the same WebSocketSession.'], bad: ['ctl'], on: ['br'], note: 'new ConcurrentWebSocketSessionDecorator(session, 5_000, 64 * 1024)', m: ['what does it mean?', 'invent a protocol?', 'two threads, one session'] },
    { tag: 'CONCEPT', n: 'STOMP', h: 'STOMP: commands, headers and destinations',
      p: ['**STOMP** is a simple text protocol on top of it: a command, headers, an empty line, a body, a zero byte. The client sends `CONNECT`, `SUBSCRIBE` with a `destination` and an id, and `SEND`; the server sends `MESSAGE`, `RECEIPT` and `ERROR`. So there are topics and subscriptions without inventing anything.',
          'In Spring, prefixes decide where a message goes. `/app/…` goes to **your code**, to methods with `@MessageMapping`. `/topic/…` and `/queue/…` go to the **broker**, which passes them on to all subscribers. The names topic and queue are only a convention with the simple broker: there, a “queue” distributes to all subscribers, too. An important consequence: if clients can send **directly** to `/topic/…`, they go past your code. Forbid it.'],
      c: ['key', '/app → your method. /topic and /queue → broker. /user → one user.'], on: ['inb', 'ctl', 'brk'], f: [['inb', 'ctl', 'good', '/app'], ['ctl', 'brk', 'good', '/topic']], o: { mem: { l: 'FRAME', c: ['SEND', 'destination:/app/room/7', '', 'good morning', '\\0'], hl: [1] } }, note: '@MessageMapping("/room/{id}") @SendTo("/topic/room/{id}") String say(@DestinationVariable String id, …)', m: ['where to?', 'prefixes', 'client writes to /topic'] },
    { tag: 'SOLUTION', n: 'Set-up', h: 'The configuration in twenty lines',
      p: ['`@EnableWebSocketMessageBroker` and a `WebSocketMessageBrokerConfigurer`: `registerStompEndpoints` sets the address of the handshake and the allowed origins, `configureMessageBroker` the prefixes. The method in the controller looks like MVC: `@Payload` for the body, `@DestinationVariable` for parts of the path, `Principal` for the user, `@Valid` for checks. The return value goes to `@SendTo`, without it to `/topic` plus the same path.',
          'From everywhere else, for instance a REST controller or a Kafka listener, you send with `SimpMessagingTemplate.convertAndSend("/topic/room/7", news)`. A special case is `@SubscribeMapping`: its answer goes **directly** to the subscriber, once, without the broker. This is good for the initial state: subscribe to `/app/room/7` for the last 50 messages and to `/topic/room/7` for the new ones.'],
      c: ['tip', 'Send after the commit: a message about an order that is rolled back is a lie.'], on: ['ctl', 'brk'], note: 'template.convertAndSend("/topic/orders/" + id, new StatusChanged(id, "SENT"))', m: ['how in Spring?', 'template + @MessageMapping', 'sent before commit'] },
    { tag: 'CONCEPT', n: 'To one user', h: 'User destinations: only for Ana, on all her devices',
      p: ['Ana subscribes to `/user/queue/status`. The server sends with `convertAndSendToUser("ana", "/queue/status", …)`. Spring turns both into the same internal address per session, such as `/queue/status-user3f…`. If Ana has two tabs open, both get the message; Ben gets nothing, although he subscribed to the same text. The basis is the `Principal` from the handshake; without a login nobody can be found.',
          'Errors go the same way: `@MessageExceptionHandler` with `@SendToUser("/queue/errors")` answers the sender. With `broadcast = false` only the one session that caused the error gets it. Without such a handler, the exception is only logged, and the browser waits. Nothing like a status 400 exists here: a `SEND` has no answer unless you build one.'],
      c: ['key', 'A message has no response: send errors to /user/queue/errors yourself.'], on: ['brk', 'br'], o: { mem: { l: 'USER ana', c: ['session 1 ✓', 'session 2 ✓', 'ben ✗'], hl: [0, 1] } }, note: '@MessageExceptionHandler @SendToUser("/queue/errors") String failed(IllegalArgumentException e)', m: ['only for one?', '/user/queue/…', 'exception vanishes'] },
    { tag: 'PROBLEM', n: 'Security', h: 'Three doors: handshake, origin, subscription',
      p: ['The browser sends cookies with the handshake **even from other pages**, and CORS does not apply to WebSockets. So `evil.example` could open a socket in the name of the logged-in user and read along. The protection is the check of the `Origin` header: by default Spring allows only the same origin, and `setAllowedOrigins("*")` tears this wall down. In addition Spring Security demands a CSRF token in the `CONNECT` frame.',
          'JavaScript cannot set an `Authorization` header in the handshake. So a token goes into a header of the `CONNECT` frame and is checked in a `ChannelInterceptor`, not into the URL, where it would land in logs. The third door is most often forgotten: who may **subscribe** to what? `/topic/admin/sales` needs a rule, by an interceptor as in the first code tab, or with `@EnableWebSocketSecurity` and an `AuthorizationManager`. And end the connection when the session ends.'],
      c: ['warn', 'Being connected is not permission: check every SUBSCRIBE and SEND.'], on: ['hs', 'inb'], bad: ['br'], o: { mem: { l: 'CHECKS', c: ['origin', 'who are you?', 'may you subscribe?', 'may you send?'], hl: [2] } }, note: 'messages.simpSubscribeDestMatchers("/topic/admin/**").hasRole("ADMIN").anyMessage().authenticated()', m: ['may he do it?', 'origin + rules', 'allowedOrigins("*")'] },
    { tag: 'THEORY', n: 'Channels, order', h: 'What happens inside: channels with thread pools',
      p: ['An incoming frame goes through the `clientInboundChannel` with a thread pool; there your methods run. The answer goes to the broker and from there through the `clientOutboundChannel`, with a pool of its own, to the sockets. If your method waits for a database, inbound threads are used up. If clients have slow connections, the outbound ones are. Both can be configured, and Spring Boot can use virtual threads.',
          'Because pools work in parallel, the **order** is not guaranteed: two messages of one client may be processed or delivered in the wrong order. If it matters, set `setPreserveReceiveOrder(true)` on the endpoints and `setPreservePublishOrder(true)` on the broker, which costs some throughput. Safer is a sequence number in the message, so that the client can sort and notice gaps. Limits such as `setMessageSizeLimit` (64 KB by default), `setSendTimeLimit` and `setSendBufferSizeLimit` protect against slow clients.'],
      c: ['warn', 'By default the order of messages is not guaranteed.'], on: ['inb', 'brk'], note: 'registry.setPreservePublishOrder(true); endpoints.setPreserveReceiveOrder(true);', m: ['in which order?', 'preserve… or sequence number', 'two pools'] },
    { tag: 'CASE', n: 'Two instances', h: 'Case: half of the chat is missing after scaling',
      p: ['With one instance the chat works. With two, half of the messages disappear. Ana is connected to instance 1, Ben to instance 2. The **simple broker** is a map in memory: Ana’s message reaches only subscribers of the same instance. The second code tab shows it in one line: Ben’s list is empty. HTTP sessions in Redis do not help here, since it is the **message** that has to get to the other instance.',
          'So something in common is needed. Either a real broker: `enableStompBrokerRelay("/topic", "/queue")` passes subscriptions on to RabbitMQ with its STOMP plugin (or Artemis), and all instances see everything. Or your own distribution: each instance listens to a Redis channel or a Kafka topic, with a **group of its own** per instance, and passes the messages on to its local simple broker. User destinations need `setUserDestinationBroadcast` in addition with the relay, so that a user connected elsewhere is found.'],
      c: ['key', 'enableSimpleBroker = one instance. More instances need a common channel.'], on: ['brk', 'oth'], bad: ['ctl'], f: [['brk', 'oth', 'good', 'relay']], o: { mem: { l: 'BROKER IN MEMORY', c: ['1: ana ← hi', '2: ben ← nothing'], hl: [1] } }, note: 'registry.enableStompBrokerRelay("/topic", "/queue").setRelayHost("rabbit").setRelayPort(61613)', m: ['who is where?', 'relay | Redis | Kafka', 'simple broker × 2'] },
    { tag: 'SOLUTION', n: 'Operation', h: 'Long connections: proxies, deployments, reconnecting',
      p: ['A load balancer must pass on the upgrade headers and must not close a quiet connection after 60 seconds: raise its idle time and switch on **heartbeats** in STOMP (for the simple broker this needs `setHeartbeatValue` and a `TaskScheduler`). A pure WebSocket needs no sticky sessions, since the connection stays where it is. They are needed for the SockJS fallback, which spreads one session over several requests.',
          'At a deployment, an instance closes all its connections at once. If 20,000 browsers reconnect in the same second, they knock over the next one. So clients wait a random time that grows with each attempt. After the reconnection they have to **subscribe again and load the state again**, for nothing sent in the meantime is kept: a simple broker has no memory. Count the connections as a metric, and calculate memory per connection instead of requests per second.'],
      c: ['warn', 'After a reconnect the client must load what it has missed.'], on: ['br', 'hs'], bad: ['oth'], note: 'delay = random(0, min(30 s, 1 s × 2^attempt))', m: ['and at a restart?', 'backoff + reload state', '20,000 at once'] },
    { tag: 'VERSION', n: 'SockJS, tests', h: 'SockJS today, and how to test',
      p: ['**SockJS** imitated a WebSocket for old browsers and strict proxies, with streaming and long polling. `withSockJS()` is still in Spring. Every browser of today knows WebSocket, and TLS lets it pass through nearly all proxies, so new projects do without it. If you find it in old code, note that its endpoint speaks another protocol: a pure WebSocket client has to use `/ws/websocket`.',
          'For tests start the application on a random port and use `WebSocketStompClient`, like the first code tab, with a `BlockingQueue` for what arrives, and with `poll(5, SECONDS)` instead of `sleep`. The simple broker does not confirm a `SUBSCRIBE`, so a message sent immediately afterwards may be lost; that is a real race in applications, too. Controllers can be tested without a server like normal classes.'],
      v: 'all current browsers', c: ['tip', 'Subscribe first, then load the state: otherwise there is a gap between the two.'], on: ['hs', 'ctl'], note: 'BlockingQueue<String> received; received.poll(5, TimeUnit.SECONDS)', m: ['still SockJS?', 'no, plain WebSocket', 'SUBSCRIBE without receipt'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['Ask first whether the browser has to say anything at all. If not, SSE is the calmer choice. If so, STOMP with Spring gives you topics, users and errors without your own protocol. The difficult things are not in the code but in operation: several instances, reconnecting, and permissions per subscription.',
          'After three modern styles, the next lesson is about an old one that you will still meet at banks, insurers and authorities: SOAP.'],
      table: [['Topic', 'Rule'], ['only server → browser', 'SSE with ids'], ['both directions, topics', 'WebSocket + STOMP'], ['login', 'in the handshake or in CONNECT'], ['origin', 'never `*`'], ['SUBSCRIBE', 'check each one'], ['several instances', 'relay, Redis or Kafka'], ['order', 'not guaranteed: number them'], ['reconnect', 'random waiting time, load state again']],
      c: ['key', 'A socket is easy; knowing who gets what, and after a restart, is the work.'], on: ['hs', 'inb', 'brk'], note: '/app → method → broker → /topic, /user/queue', m: ['what remains?', '8 rules', 'broker in memory'] },
  ],
  code: { title: 'JAVA', name: 'StompShop.java', lib: 'Spring Boot 4.2 + WebSocket', src: `package shop;

import java.lang.reflect.Type;
import java.security.Principal;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.web.server.servlet.context.ServletWebServerApplicationContext;
import org.springframework.context.annotation.*;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.messaging.*;
import org.springframework.messaging.converter.StringMessageConverter;
import org.springframework.messaging.handler.annotation.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.annotation.*;
import org.springframework.messaging.simp.config.*;
import org.springframework.messaging.simp.stomp.*;
import org.springframework.messaging.support.*;
import org.springframework.stereotype.Controller;
import org.springframework.web.socket.*;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.config.annotation.*;
import org.springframework.web.socket.messaging.*;
import org.springframework.web.socket.server.support.DefaultHandshakeHandler;

@SpringBootApplication
public class StompShop {
    record User(String getName) implements Principal { public String getName() { return getName; } }

    @Configuration @EnableWebSocketMessageBroker
    static class Config implements WebSocketMessageBrokerConfigurer {
        public void registerStompEndpoints(StompEndpointRegistry r) {
            r.addEndpoint("/ws").setAllowedOrigins("https://shop.example").setHandshakeHandler(new DefaultHandshakeHandler() {
                protected Principal determineUser(ServerHttpRequest q, WebSocketHandler h, Map<String, Object> a) {
                    return new User(q.getHeaders().getFirst("X-Test-User"));     // in reality: the logged-in user of the HTTP session
                }
            });
        }
        public void configureMessageBroker(MessageBrokerRegistry r) {
            r.enableSimpleBroker("/topic", "/queue");                            // in memory of this instance only
            r.setApplicationDestinationPrefixes("/app");
        }
        public void configureClientInboundChannel(ChannelRegistration c) {
            c.interceptors(new ChannelInterceptor() {                            // authorization per subscription
                public Message<?> preSend(Message<?> m, MessageChannel ch) {
                    var h = StompHeaderAccessor.wrap(m);
                    if (h.getCommand() == StompCommand.SUBSCRIBE && h.getDestination().startsWith("/topic/admin") && !"root".equals(h.getUser().getName()))
                        throw new MessagingException("not allowed: " + h.getDestination());
                    return m;
                }
            });
        }
    }

    @Controller
    static class Chat {
        final SimpMessagingTemplate template;
        Chat(SimpMessagingTemplate template) { this.template = template; }

        @MessageMapping("/room/{id}") @SendTo("/topic/room/{id}")
        String say(@DestinationVariable String id, @Payload String text, Principal user) { return user.getName() + " in " + id + ": " + text; }

        @MessageMapping("/order") void order(@Payload String text, Principal user) {
            if (text.isBlank()) throw new IllegalArgumentException("empty order");
            template.convertAndSendToUser(user.getName(), "/queue/status", text + " accepted");
        }
        @MessageExceptionHandler @SendToUser("/queue/errors") String failed(IllegalArgumentException e) { return "error: " + e.getMessage(); }

        @SubscribeMapping("/greeting") String greeting() { return "hello, answered once"; }
    }

    static StompSession connect(WebSocketStompClient client, String url, String user, String origin, BlockingQueue<String> errors) throws Exception {
        var headers = new WebSocketHttpHeaders(); headers.add("X-Test-User", user); headers.add("Origin", origin);
        return client.connectAsync(url, headers, new StompSessionHandlerAdapter() {
            public void handleFrame(StompHeaders h, Object body) { errors.add("ERROR frame: " + h.getFirst("message")); }
        }).get(5, TimeUnit.SECONDS);
    }
    static BlockingQueue<String> subscribe(StompSession s, String destination) {
        var queue = new LinkedBlockingQueue<String>();
        s.subscribe(destination, new StompFrameHandler() {
            public Type getPayloadType(StompHeaders h) { return String.class; }
            public void handleFrame(StompHeaders h, Object body) { queue.add((String) body); }
        });
        return queue;
    }

    public static void main(String[] args) throws Exception {
        var app = new SpringApplication(StompShop.class);
        app.setDefaultProperties(Map.of("server.port", "0"));
        var ctx = app.run();
        String url = "ws://localhost:" + ((ServletWebServerApplicationContext) ctx).getWebServer().getPort() + "/ws";
        var client = new WebSocketStompClient(new StandardWebSocketClient());
        client.setMessageConverter(new StringMessageConverter());
        var errors = new LinkedBlockingQueue<String>();

        StompSession ana = connect(client, url, "ana", "https://shop.example", errors), ben = connect(client, url, "ben", "https://shop.example", errors);
        var once = subscribe(ana, "/app/greeting");
        System.out.println(once.poll(5, TimeUnit.SECONDS));

        var room = subscribe(ben, "/topic/room/7");
        var mine = subscribe(ana, "/user/queue/status"); var bens = subscribe(ben, "/user/queue/status"); var problems = subscribe(ana, "/user/queue/errors");
        Thread.sleep(500);                                                       // the simple broker sends no receipt for SUBSCRIBE
        ana.send("/app/room/7", "good morning");
        System.out.println("ben, topic:  " + room.poll(5, TimeUnit.SECONDS));
        ana.send("/app/order", "A-1");
        System.out.println("ana, queue:  " + mine.poll(5, TimeUnit.SECONDS));
        ana.send("/app/order", " ");
        System.out.println("ana, errors: " + problems.poll(5, TimeUnit.SECONDS));
        ctx.getBean(SimpMessagingTemplate.class).convertAndSend("/topic/room/7", "news from a REST call");
        System.out.println("ben, topic:  " + room.poll(5, TimeUnit.SECONDS));
        System.out.println("ben, queue:  " + bens.poll());

        subscribe(ben, "/topic/admin/sales");
        System.out.println("ben, admin:  " + errors.poll(5, TimeUnit.SECONDS));
        try { connect(client, url, "eve", "https://evil.example", errors); System.out.println("connected"); }
        catch (ExecutionException e) { System.out.println("other origin: handshake refused"); }
        System.exit(0);
    }
}`, out: `hello, answered once
ben, topic:  ana in 7: good morning
ana, queue:  A-1 accepted
ana, errors: error: empty order
ben, topic:  news from a REST call
ben, queue:  null
ben, admin:  ERROR frame: not allowed: /topic/admin/sales
other origin: handshake refused`, note: 'A real Spring Boot server with STOMP clients in the same program: a room, a message for one user, an error sent back, a send from “outside” by template, a forbidden subscription and a foreign origin.' },
  codes: [
    { title: 'JAVA', name: 'RealtimeCore.java', src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

public class RealtimeCore {
    /** The answer to the header Sec-WebSocket-Key; the constant is fixed in RFC 6455. */
    static String accept(String key) throws Exception {
        byte[] sha = MessageDigest.getInstance("SHA-1").digest((key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11").getBytes(StandardCharsets.US_ASCII));
        return Base64.getEncoder().encodeToString(sha);
    }
    /** A short text frame: FIN + opcode 1, length, and from the client a mask of 4 bytes. */
    static byte[] frame(String text, byte[] mask) {
        byte[] b = text.getBytes(StandardCharsets.UTF_8);
        if (b.length > 125) throw new IllegalArgumentException("needs the extended length");
        byte[] f = new byte[2 + (mask == null ? 0 : 4) + b.length];
        f[0] = (byte) 0x81; f[1] = (byte) (b.length | (mask == null ? 0 : 0x80));
        int at = 2;
        if (mask != null) for (byte m : mask) f[at++] = m;
        for (int i = 0; i < b.length; i++) f[at++] = (byte) (mask == null ? b[i] : b[i] ^ mask[i % 4]);
        return f;
    }

    /** One application instance with a broker in memory; optionally connected to a common channel (Redis, Kafka, a STOMP relay). */
    static class Instance {
        final Map<String, List<String>> subscribers = new TreeMap<>(); final List<String> delivered = new ArrayList<>(); final List<Instance> common;
        Instance(List<Instance> common) { this.common = common; if (common != null) common.add(this); }
        void subscribe(String user, String topic) { subscribers.computeIfAbsent(topic, t -> new ArrayList<>()).add(user); }
        void publish(String topic, String text) { if (common == null) deliver(topic, text); else common.forEach(i -> i.deliver(topic, text)); }
        void deliver(String topic, String text) { for (String u : subscribers.getOrDefault(topic, List.of())) delivered.add(u + "←" + text); }
    }
    static String twoInstances(List<Instance> common) {
        Instance one = new Instance(common), two = new Instance(common);
        one.subscribe("ana", "/topic/room/7"); two.subscribe("ben", "/topic/room/7");
        one.publish("/topic/room/7", "hi");
        return one.delivered + " " + two.delivered;
    }

    /** Server-sent events: the browser repeats the last id after an interruption, the server sends what is missing. */
    static String sse(List<String> events, int lastEventId) {
        StringBuilder sb = new StringBuilder("retry: 3000\\n\\n");
        for (int id = lastEventId + 1; id <= events.size(); id++) sb.append("id: ").append(id).append("\\ndata: ").append(events.get(id - 1)).append("\\n\\n");
        return sb.toString();
    }

    public static void main(String[] args) throws Exception {
        System.out.println("accept:      " + accept("dGhlIHNhbXBsZSBub25jZQ=="));
        System.out.println("from server: " + HexFormat.ofDelimiter(" ").formatHex(frame("Hi", null)));
        System.out.println("from client: " + HexFormat.ofDelimiter(" ").formatHex(frame("Hi", new byte[]{1, 2, 3, 4})));
        System.out.println("broker in memory: " + twoInstances(null));
        System.out.println("common channel:   " + twoInstances(new ArrayList<>()));
        System.out.print("Last-Event-ID: 2\\n" + sse(List.of("PAID", "PACKED", "SENT", "DELIVERED"), 2));
    }
}`, out: `accept:      s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
from server: 81 02 48 69
from client: 81 82 01 02 03 04 49 6b
broker in memory: [ana←hi] []
common channel:   [ana←hi] [ben←hi]
Last-Event-ID: 2
retry: 3000

id: 3
data: SENT

id: 4
data: DELIVERED`, note: 'The basics in plain Java: the handshake answer, frames with and without mask, two instances with and without a common channel, and resuming an SSE stream after Last-Event-ID.' },
    { title: 'JAVA', name: 'OrderEvents.java', norun: true, note: 'SSE in Spring MVC: one emitter per open page, removal in every case, ids for resuming and a heartbeat.', src: `@RestController
class OrderEvents {
    private final Map<String, Set<SseEmitter>> open = new ConcurrentHashMap<>();
    private final EventLog log;                                  // keeps the last events with their ids
    OrderEvents(EventLog log) { this.log = log; }

    @GetMapping(path = "/orders/{id}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @PreAuthorize("@orderAccess.mayRead(#id, authentication)")
    SseEmitter events(@PathVariable String id, @RequestHeader(name = "Last-Event-ID", defaultValue = "0") long last) throws IOException {
        var emitter = new SseEmitter(Duration.ofMinutes(30).toMillis());
        var set = open.computeIfAbsent(id, k -> ConcurrentHashMap.newKeySet());
        Runnable remove = () -> set.remove(emitter);
        emitter.onCompletion(remove); emitter.onTimeout(remove); emitter.onError(e -> remove.run());
        set.add(emitter);                                        // first subscribe, then send what was missed
        for (var e : log.after(id, last)) send(emitter, e);      // the client ignores ids it already knows
        return emitter;
    }

    @TransactionalEventListener                                  // only after the commit
    void on(StatusChanged e) { open.getOrDefault(e.orderId(), Set.of()).forEach(s -> send(s, e)); }

    @Scheduled(fixedRate = 20, timeUnit = TimeUnit.SECONDS)
    void heartbeat() { open.values().forEach(set -> set.forEach(s -> {
        try { s.send(SseEmitter.event().comment("hi")); } catch (IOException gone) { s.completeWithError(gone); } })); }

    private void send(SseEmitter s, StatusChanged e) {
        try { s.send(SseEmitter.event().id("" + e.number()).name("status").data(e)); }
        catch (IOException gone) { s.completeWithError(gone); }
    }
}` },
  ],
  quiz: [
    ['A page only shows the progress of an import. What do you take?', ['WebSocket with STOMP', 'Server-sent events', 'Polling every 100 ms', 'SOAP'], 1, 'Only the server talks; SSE is plain HTTP and reconnects by itself.'],
    ['Two instances with `enableSimpleBroker`. Ana is on 1, Ben on 2, same topic. Who gets Ana’s message?', ['Both', 'Only subscribers on instance 1', 'Only Ben', 'Nobody'], 1, 'The simple broker is a map in the memory of one instance.'],
    ['What protects against a foreign page opening a socket with the cookies of the user?', ['CORS', 'The check of the Origin header', 'The mask of the frames', 'Sec-WebSocket-Accept'], 1, 'CORS does not apply to WebSockets; allowed origins and a CSRF token in CONNECT do.'],
  ],
  cheat: ['Server → browser only: `SseEmitter` with `id`; `Last-Event-ID` on reconnect.', 'WebSocket = GET + 101, then frames without HTTP.', 'STOMP: `/app` → `@MessageMapping`, `/topic` → broker, `/user/queue` → one user.', '`SimpMessagingTemplate.convertAndSend…` from anywhere, after the commit.', 'Errors: `@MessageExceptionHandler` + `@SendToUser`.', 'Allowed origins, login in handshake or CONNECT, rules per SUBSCRIBE.', 'Several instances: broker relay, Redis or Kafka.', 'Heartbeats, reconnect with random delay, load the state again.'],
}),

'soap-legacy': lesson({
  min: 24,
  learn: ['Read an envelope: header, body, fault, namespaces', 'Find your way in a WSDL and generate a client from it', 'Offer and call a service with JAX-WS', 'Tell checked faults from technical ones, and set time limits', 'Explain WS-Security, MTOM and the difference between CXF, Metro and Spring-WS', 'Hide an old SOAP service behind a modern adapter'],
  met: ['Question', 'SOAP part', 'Trap'],
  boxes: [['wsdl', 'WSDL', 'doc', 'contract in XML'], ['cli', 'Port (proxy)', 'user', 'generated client'], ['han', 'Handler', 'filter', 'sees the envelope'], ['env', 'Envelope', 'layers', 'header + body'], ['svc', '@WebService', 'server', 'your class'], ['flt', 'Fault', 'flag', 'code, text, detail']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'MESSAGE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The bank sends you a WSDL. What now?',
      p: ['You are to connect a payment provider, an insurer or a tax office. Instead of an OpenAPI page you get a file with the extension `.wsdl`, a certificate and a PDF from 2009. That is **SOAP**, the usual way of coupling systems in companies between 2000 and 2010. Nobody builds new interfaces with it by choice, but a very large number are still running, and somebody has to be able to connect them.',
          'The good news: from Java, this is less work than its reputation suggests. The contract is complete and strictly typed, a tool generates the client from it, and you call a method. The difficult parts are certificates, namespaces, and time limits. This lesson gives you enough to connect such a service, to find errors, and to hold your own in an interview.'],
      c: ['key', 'You rarely build SOAP, but you will connect it.'], on: ['wsdl', 'cli'], note: 'int pieces = stock.available("lamp");   // behind it: XML over HTTP POST', m: ['what is it?', 'XML + contract', 'write XML by hand'] },
    { tag: 'CONCEPT', n: 'Envelope', h: 'An envelope with a header and a body',
      p: ['A SOAP message is an XML document: `Envelope`, in it an optional `Header` and exactly one `Body`. In the header are things for the infrastructure: signature, transaction, addressing. In the body is the call or the answer. It is nearly always sent by `POST` to **one** address, whatever the operation, and the HTTP status says little: a fault comes with 500, even if the client made the mistake.',
          'There are two versions. **1.1** has the content type `text/xml` and a header `SOAPAction`; **1.2** has `application/soap+xml` and another namespace for the envelope. If you mix them, you get `VersionMismatch` or 415. A header with `mustUnderstand="1"` has to be understood by the receiver, otherwise it must refuse. The second code tab does by hand what every SOAP library does before your method is called.'],
      c: ['key', 'Header for the infrastructure, body for the call, POST to one address.'], on: ['env'], o: { mem: { l: 'ENVELOPE', c: ['Header: security, trace', 'Body: available(sku)', 'or Body: Fault'], hl: [1] } }, note: '<s:Envelope><s:Header/><s:Body><v:available><sku>lamp</sku></v:available></s:Body></s:Envelope>', m: ['what is sent?', 'header + body', '1.1 ≠ 1.2'] },
    { tag: 'THEORY', n: 'Namespaces', h: 'The prefix does not matter, the namespace does',
      p: ['`xmlns:v="http://shop.example/stock/v1"` binds the prefix `v` to a name. The name is only an identifier; nothing is loaded from this address. `v:available` and `banana:available` are **the same** element if both prefixes are bound to the same name. On the other hand, `/v1` and `/v2` are completely different, although only one character changes.',
          'Here lies the most frequent error, and it is a silent one. If a client sends `sku` **in** the namespace, while the contract expects it without one, the server does not find the element. No fault: your method simply gets `null`. The line “child in ns” of the second code tab shows it. Whether child elements need a namespace is decided in the schema by `elementFormDefault`. So with a mysterious `null`, compare namespaces first. And note: `DocumentBuilderFactory` in Java ignores namespaces unless you call `setNamespaceAware(true)`.'],
      c: ['warn', 'Wrong namespace on a child element = null in your method, without any error.'], on: ['env'], bad: ['svc'], o: { mem: { l: 'SKU', c: ['<sku> → lamp', '<v:sku> → null'], hl: [1] } }, note: 'elementFormDefault="qualified" | "unqualified"', m: ['why null?', 'compare namespaces', 'search for the prefix'] },
    { tag: 'CONCEPT', n: 'WSDL', h: 'Read a WSDL from the bottom up',
      p: ['A WSDL has five parts. `types` contains or imports XML schemas (XSD) with the data types. `message` names input and output. `portType` is the **interface**: operations with input, output and faults. `binding` says how: SOAP 1.1 over HTTP, style *document/literal*. `service` with `port` gives the **address**. Start at the end: address, then binding, then the operations, then the types.',
          'The style that matters is **document/literal wrapped**: the body contains one element with the name of the operation, and in it the parameters. The older *RPC/encoded* is not supported by the current tools; for such a service you need an old Axis client or build the XML yourself. The address in the WSDL is often wrong, for example an internal host name. Then set it in the client.'],
      table: [['Part', 'In Java'], ['types (XSD)', 'classes with JAXB'], ['portType', 'interface'], ['operation', 'method'], ['fault', 'checked exception'], ['service / port', 'factory and proxy']],
      c: ['tip', 'Read it from the end: address, binding, operations, types.'], on: ['wsdl'], note: 'service → port → binding → portType → message → types', m: ['what is offered?', 'portType', 'address inside is wrong'] },
    { tag: 'VERSION', n: 'JAX-WS today', h: 'No longer in the JDK, and called jakarta',
      p: ['JAX-WS was part of the JDK from Java 6 to 10, together with the tools `wsimport` and `wsgen`. In **Java 11** it was removed, along with JAXB. So after an upgrade from Java 8, `NoClassDefFoundError: javax/xml/ws/Service` appears: you need the API and an implementation as dependencies. Since Jakarta EE 9 the packages are called `jakarta.xml.ws` and `jakarta.jws`.',
          'There are two implementations: **Metro** (`com.sun.xml.ws:jaxws-rt`), the reference, small; and **Apache CXF**, which has much more: Spring Boot starter, WS-Security, WS-Policy, logging. Then there is **Spring-WS**, which goes its own way: contract first, without JAX-WS annotations, with `@Endpoint` and `@PayloadRoot`, comparable to MVC for XML. For new clients in a Spring Boot application, CXF or Spring-WS are the usual choice.'],
      v: 'Java 11: removed from the JDK', c: ['warn', 'Java 11 removed JAX-WS and JAXB: add them as dependencies.'], on: ['cli', 'svc'], note: 'com.sun.xml.ws:jaxws-rt:4.x   |   org.apache.cxf:cxf-spring-boot-starter-jaxws:4.x', m: ['which library?', 'CXF, Metro, Spring-WS', 'javax.xml.ws missing'] },
    { tag: 'SOLUTION', n: 'Service', h: 'A class with @WebService',
      p: ['`@WebService` with a `targetNamespace` turns public methods into operations, `@WebParam(name = "sku")` gives the parameter its name in the XML. Without it, the parameters are called `arg0`, `arg1`, and that is then your public contract. Metro publishes with `Endpoint.publish(address, bean)`, CXF as a servlet under `/services/*`; both produce the WSDL under `?wsdl` themselves.',
          'This is **code first**. It is quick, but any renaming in Java changes the contract. For partners **contract first** is better: write or receive the XSD and WSDL, generate the interface, and implement it. JAXB translates between XML and classes and has its own rules, such as that a missing element becomes `null` and that unknown elements are ignored without a word. So validate with `@SchemaValidation` (or `schema-validation-enabled` in CXF) if you want to be sure.'],
      c: ['tip', 'Always write @WebParam(name = …), otherwise the contract says arg0.'], on: ['svc', 'wsdl'], f: [['svc', 'wsdl', 'good', '?wsdl']], note: '@WebMethod @WebResult(name = "pieces") int available(@WebParam(name = "sku") String sku) throws UnknownSku', m: ['how to offer?', '@WebService', 'arg0 in the contract'] },
    { tag: 'SOLUTION', n: 'Client', h: 'From the WSDL to a method call',
      p: ['`wsimport` (Metro) or `wsdl2java` (CXF) generate the interface, data classes and a service class, in the build by a Maven plugin. Keep the WSDL **in the project** and do not load it from the provider at each start: otherwise your application does not start when theirs is down. `service.getPort(Stock.class)` then returns a proxy, on which you call methods.',
          'You set address, user and time limits through the `BindingProvider`: `getRequestContext().put(BindingProvider.ENDPOINT_ADDRESS_PROPERTY, url)`. There are **no time limits** by default with Metro; the names of the properties differ depending on the implementation, as the first code tab shows for Metro. With CXF the defaults are 30 and 60 seconds. Creating the service is expensive, so do it once. Whether a proxy may be used by several threads is not guaranteed by the specification; with CXF it is, as long as you do not change its request context.'],
      c: ['warn', 'Keep the WSDL locally and set connect and read timeouts.'], on: ['cli', 'env'], f: [['wsdl', 'cli', 'good', 'generate']], note: 'bp.getRequestContext().put("com.sun.xml.ws.request.timeout", 5000)', m: ['how to call?', 'generated port', 'no time limit'] },
    { tag: 'CONCEPT', n: 'Faults', h: 'Fault: expected or technical?',
      p: ['Instead of the answer, the body can contain a `Fault` with a code (`Client` or `Server`; in 1.2 `Sender` or `Receiver`), a text and a `detail`. Faults that are **declared in the WSDL** become checked exceptions, such as `UnknownSku`, with the detail as an object from `getFaultInfo()`. All others arrive as `SOAPFaultException`, unchecked. If the connection fails, it is a `WebServiceException`.',
          'So there are three cases with three reactions: a declared fault is an answer of the business and is handled; a `SOAPFaultException` is a mistake in the request or a bug at the provider; a `WebServiceException` with a cause such as a timeout can be repeated, if the operation tolerates it. On your own server the text of an ordinary exception goes to the client, as in the output `sku missing`; Metro can even include the stack trace. Switch this off in production.'],
      c: ['key', 'Declared fault = checked exception; the rest = SOAPFaultException or WebServiceException.'], on: ['flt'], bad: ['svc'], o: { mem: { l: 'STATUS 500', c: ['faultcode S:Server', 'faultstring not in the catalogue', 'detail unknownSku: sofa'], hl: [2] } }, note: 'catch (UnknownSku e) … catch (SOAPFaultException e) … catch (WebServiceException e)', m: ['who is to blame?', '3 kinds', 'catch (Exception e)'] },
    { tag: 'CONCEPT', n: 'Handlers', h: 'Handlers: see what is really sent',
      p: ['A `SOAPHandler` stands between proxy and network and sees each message as a `SOAPMessage`, in both directions; `MESSAGE_OUTBOUND_PROPERTY` says which. With it you add headers, such as a correlation id, or write the message to the log. In CXF interceptors play this role, and `LoggingFeature` prints everything with one line of configuration.',
          'When looking for errors, this is the most important tool: compare **your** envelope with an example of the provider, character by character. The free program **SoapUI** generates an example for each operation from the WSDL and sends it. If SoapUI gets an answer and your client does not, the difference lies in namespace, header or certificate. But beware of logging in production: names, account numbers and passwords are in these messages in plain text, so mask them.'],
      c: ['tip', 'SoapUI first; when it works there, make your message equal.'], on: ['han', 'env'], f: [['cli', 'han', 'good', ''], ['han', 'env', 'good', '']], note: 'bp.getBinding().setHandlerChain(List.of(new Logging()))', m: ['what was sent?', 'handler, SoapUI', 'passwords in the log'] },
    { tag: 'THEORY', n: 'WS-*', h: 'WS-Security, MTOM and the rest of the alphabet',
      p: ['TLS protects the connection. **WS-Security** protects the **message**: user and password as a `UsernameToken`, a signature over parts of the envelope with a certificate, encryption of single elements, a time stamp against replay. The advantage is that it holds through intermediate stations. The price is configuration that has to match exactly: algorithms, which parts are signed, and in what order. In CXF this is done by WSS4J, controlled by a **WS-Policy** in the WSDL.',
          '**MTOM** sends large binary data next to the XML instead of as Base64 in it, which would make it a third larger. **WS-Addressing** puts address and message id in the header, for answers that come later. **WS-AtomicTransaction** promised transactions across companies and is hardly ever used. Many “SOAP” interfaces today simply use TLS with client certificates (mTLS) and otherwise nothing of all this.'],
      table: [['Need', 'Standard', 'REST counterpart'], ['identity, signature', 'WS-Security', 'OAuth 2, signed JWT'], ['large files', 'MTOM', 'multipart, link'], ['later answer', 'WS-Addressing', '202 + callback'], ['contract', 'WSDL + XSD', 'OpenAPI']],
      c: ['key', 'TLS protects the line, WS-Security protects the message itself.'], on: ['env', 'han'], note: '<wsse:Security s:mustUnderstand="1"> … UsernameToken, Timestamp, Signature', m: ['how secure?', 'TLS + perhaps WSS', 'order of signing'] },
    { tag: 'PROBLEM', n: 'XXE', h: 'The parser reads /etc/passwd for you',
      p: ['XML can define entities: `<!ENTITY e SYSTEM "file:///etc/passwd">`, and `&e;` then stands for the content of the file. The standard parser of the JDK resolves this. Whoever sends you XML can thus read files of the server or have it call internal addresses. That is **XXE** (XML external entity), and it affects all places that process XML from outside, also SVG, Office files and SAML.',
          'SOAP forbids a DTD in messages, and CXF and Metro refuse it. The danger lies in **your own** parsers, for example in a handler or an import. The safest setting is to forbid `DOCTYPE` completely: `disallow-doctype-decl`. The last two lines of the second code tab show the same document with both settings. Entities nested in each other (“billion laughs”) can also fill the memory; the JDK limits that, and forbidding the DTD prevents it.'],
      c: ['warn', 'Every DocumentBuilderFactory for foreign XML needs disallow-doctype-decl.'], bad: ['env'], on: ['han'], o: { mem: { l: 'SAME DOCUMENT', c: ['default: content of the file', 'safe: refused'], hl: [0] } }, note: 'f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true)', m: ['is XML harmless?', 'forbid DOCTYPE', 'default parser'], hub: [['rest', 'injection']] },
    { tag: 'CASE', n: 'Adapter', h: 'Case: the old service stays, the code stays clean',
      p: ['An application uses the generated classes of a SOAP service everywhere: `JAXBElement<XMLGregorianCalendar>` in the entity, `getItemListType().getItem()` in the front end. Then the provider publishes version 2 with a new namespace, all generated classes have a new package, and 140 files have to be changed.',
          'The better way is an **adapter**: one interface in your own language, `StockInfo.available(Sku)`, and behind it one class which knows the generated types, translates, sets time limits, and turns faults into your exceptions. Resilience belongs here as well: circuit breaker, a small pool, a cache. If several teams need the service, make a small service with REST or gRPC out of the adapter. Then SOAP is in one place, and can disappear there one day. In tests, use WireMock with recorded XML answers.'],
      c: ['key', 'Generated classes never leave the adapter.'], on: ['cli', 'svc'], note: 'interface StockInfo { int available(Sku sku); }   class SoapStockInfo implements StockInfo { … }', m: ['where does it live?', 'one adapter', 'JAXBElement in entities'] },
    { tag: 'RECAP', n: 'Rules', h: 'Rules to take along',
      p: ['SOAP is not difficult, it is strict. The contract says exactly what is expected, and nearly all errors are deviations from it: a wrong namespace, a wrong version, a missing header. If you look at the real message at an early stage, you save days.',
          'In interviews the question is usually “SOAP or REST?”. A good answer: SOAP is a protocol with a formal contract, faults and message security; REST is a style that uses HTTP itself, with caching, status codes and simple tools. New interfaces are built with REST, gRPC or GraphQL; SOAP is connected through an adapter.'],
      table: [['Topic', 'Rule'], ['null instead of a value', 'compare namespaces'], ['WSDL', 'in the project, generate in the build'], ['time limits', 'set them, names depend on the library'], ['faults', 'declared, SOAPFault, connection'], ['errors', 'log the envelope, compare with SoapUI'], ['XML from outside', 'forbid DOCTYPE'], ['generated types', 'only in the adapter'], ['Java 11+', 'JAX-WS as a dependency']],
      c: ['key', 'Look at the envelope first; the contract is nearly always right.'], on: ['wsdl', 'env', 'flt'], note: 'WSDL → generated port → handler → envelope → service | fault', m: ['what remains?', '8 rules', 'arg0, null, no timeout'] },
  ],
  code: { title: 'JAVA', name: 'SoapStock.java', lib: 'JAX-WS 4.0 (Metro)', vm: ['--sun-misc-unsafe-memory-access=allow'], src: `import com.sun.net.httpserver.HttpServer;
import jakarta.jws.*;
import jakarta.xml.ws.*;
import jakarta.xml.ws.handler.MessageContext;
import jakarta.xml.ws.handler.soap.*;
import jakarta.xml.ws.soap.SOAPFaultException;
import java.net.*;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.Executors;
import java.util.regex.Pattern;
import javax.xml.namespace.QName;

public class SoapStock {
    static final String NS = "http://shop.example/stock/v1";

    @WebService(name = "Stock", targetNamespace = NS)
    public interface Stock {
        @WebMethod @WebResult(name = "pieces") int available(@WebParam(name = "sku") String sku) throws UnknownSku;
    }
    @WebFault(name = "unknownSku", targetNamespace = NS)
    public static class UnknownSku extends Exception {
        private final String detail;
        public UnknownSku(String message, String detail) { super(message); this.detail = detail; }
        public String getFaultInfo() { return detail; }
    }
    @WebService(serviceName = "StockService", portName = "StockPort", name = "Stock", targetNamespace = NS)
    public static class StockImpl {
        @WebMethod @WebResult(name = "pieces") public int available(@WebParam(name = "sku") String sku) throws UnknownSku {
            if (sku == null) throw new IllegalArgumentException("sku missing");
            if (!sku.equals("lamp")) throw new UnknownSku("not in the catalogue", sku);
            return 12;
        }
    }
    /** Like a servlet filter, but it sees the SOAP message, in both directions. */
    static class Direction implements SOAPHandler<SOAPMessageContext> {
        public boolean handleMessage(SOAPMessageContext c) { System.out.println("  handler: " + ((boolean) c.get(MessageContext.MESSAGE_OUTBOUND_PROPERTY) ? "request out" : "response in")); return true; }
        public boolean handleFault(SOAPMessageContext c) { System.out.println("  handler: fault in"); return true; }
        public void close(MessageContext c) { }
        public Set<QName> getHeaders() { return Set.of(); }
    }
    static String raw(HttpClient http, String url, String body) throws Exception {
        var r = http.send(HttpRequest.newBuilder(URI.create(url)).header("Content-Type", "text/xml; charset=utf-8").header("SOAPAction", "\\"\\"")
                .POST(HttpRequest.BodyPublishers.ofString(body)).build(), HttpResponse.BodyHandlers.ofString());
        return r.statusCode() + " " + r.body().replaceFirst("<\\\\?xml.*?\\\\?>", "");
    }
    static String envelope(String content) {
        return "<s:Envelope xmlns:s=\\"http://schemas.xmlsoap.org/soap/envelope/\\" xmlns:v=\\"" + NS + "\\"><s:Body>" + content + "</s:Body></s:Envelope>";
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 50);
        server.setExecutor(Executors.newCachedThreadPool());
        server.start();
        Endpoint endpoint = Endpoint.create(new StockImpl());
        endpoint.publish(server.createContext("/stock"));
        String url = "http://127.0.0.1:" + server.getAddress().getPort() + "/stock";

        HttpClient http = HttpClient.newHttpClient();
        String wsdl = http.send(HttpRequest.newBuilder(URI.create(url + "?wsdl")).build(), HttpResponse.BodyHandlers.ofString()).body();
        var m = Pattern.compile("<(?:\\\\w+:)?(portType|operation|fault|soap:binding|service|port) [^>]*?(?:name|style)=\\"(\\\\w+)\\"").matcher(wsdl);
        Set<String> parts = new LinkedHashSet<>();
        while (m.find()) parts.add(m.group(1) + " " + m.group(2));
        System.out.println("WSDL: " + parts);

        System.out.println(raw(http, url, envelope("<v:available><sku>lamp</sku></v:available>")));
        String fault = raw(http, url, envelope("<v:available><sku>sofa</sku></v:available>"));
        System.out.println(fault.replaceAll("<ns\\\\d:exception.*</ns\\\\d:exception>", ""));
        System.out.println(raw(http, url, envelope("<v:available><SKU>lamp</SKU></v:available>")).replaceAll("(?s)^(\\\\d+).*<faultstring>(.*?)</faultstring>.*", "$1 faultstring: $2"));

        Service service = Service.create(new URI(url + "?wsdl").toURL(), new QName(NS, "StockService"));
        Stock stock = service.getPort(Stock.class);                              // a proxy, made from interface and WSDL
        BindingProvider bp = (BindingProvider) stock;
        bp.getRequestContext().put("com.sun.xml.ws.connect.timeout", 2000);      // without these two: wait for ever
        bp.getRequestContext().put("com.sun.xml.ws.request.timeout", 5000);
        bp.getBinding().setHandlerChain(List.of(new Direction()));
        System.out.println("proxy: " + stock.available("lamp"));
        try { stock.available("sofa"); } catch (UnknownSku e) { System.out.println("checked: " + e.getMessage() + ", detail " + e.getFaultInfo()); }
        try { stock.available(null); } catch (SOAPFaultException e) { System.out.println("unchecked: " + e.getFault().getFaultString()); }
        endpoint.stop();
        System.exit(0);
    }
}`, out: `WSDL: [portType Stock, operation available, fault UnknownSku, soap:binding document, service StockService, port StockPort]
200 <S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/"><S:Body><ns2:availableResponse xmlns:ns2="http://shop.example/stock/v1"><pieces>12</pieces></ns2:availableResponse></S:Body></S:Envelope>
500 <S:Envelope xmlns:S="http://schemas.xmlsoap.org/soap/envelope/"><S:Body><S:Fault xmlns:ns4="http://www.w3.org/2003/05/soap-envelope"><faultcode>S:Server</faultcode><faultstring>not in the catalogue</faultstring><detail><ns2:unknownSku xmlns:ns2="http://shop.example/stock/v1">sofa</ns2:unknownSku></detail></S:Fault></S:Body></S:Envelope>
500 faultstring: sku missing
  handler: request out
  handler: response in
proxy: 12
  handler: request out
  handler: fault in
checked: not in the catalogue, detail sofa
  handler: request out
  handler: fault in
unchecked: sku missing`, note: 'A real SOAP service with Metro on the HTTP server of the JDK: the parts of the generated WSDL, three requests written by hand (success, declared fault, wrong element name), then the same through a proxy with a handler and time limits.' },
  codes: [
    { title: 'JAVA', name: 'Envelope.java', noviz: true, src: `import java.io.*;
import java.util.*;
import javax.xml.XMLConstants;
import javax.xml.parsers.*;
import org.w3c.dom.*;
import org.xml.sax.*;

public class Envelope {
    static final String SOAP11 = "http://schemas.xmlsoap.org/soap/envelope/", SOAP12 = "http://www.w3.org/2003/05/soap-envelope", NS = "http://shop.example/stock/v1";
    static class Fault extends RuntimeException { final String code; Fault(String code, String text) { super(text); this.code = code; } }

    static Document parse(String xml, boolean safe) throws Exception {
        var f = DocumentBuilderFactory.newInstance();
        f.setNamespaceAware(true);                                               // the default is false!
        if (safe) f.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
        DocumentBuilder b = f.newDocumentBuilder();
        b.setErrorHandler(null);
        b.setEntityResolver((pub, sys) -> new InputSource(new StringReader("[content of " + sys + "]")));   // a stand-in for the real file
        return b.parse(new InputSource(new StringReader(xml)));
    }
    static Element child(Element e, String ns, String name) {
        for (Node n = e.getFirstChild(); n != null; n = n.getNextSibling())
            if (n instanceof Element c && name.equals(c.getLocalName()) && Objects.equals(ns, c.getNamespaceURI())) return c;
        return null;
    }
    /** Version, mustUnderstand headers, body, fault: what every SOAP stack does before your method is called. */
    static String handle(String xml) throws Exception {
        Element env = parse(xml, true).getDocumentElement();
        String soap = env.getNamespaceURI();
        if (!SOAP11.equals(soap) && !SOAP12.equals(soap)) throw new Fault("VersionMismatch", "unknown envelope " + soap);
        Element header = child(env, soap, "Header");
        if (header != null)
            for (Node n = header.getFirstChild(); n != null; n = n.getNextSibling())
                if (n instanceof Element h && List.of("1", "true").contains(h.getAttributeNS(soap, "mustUnderstand")))
                    throw new Fault("MustUnderstand", "header not understood: " + h.getLocalName());
        Element call = child(child(env, soap, "Body"), NS, "available");
        if (call == null) throw new Fault("Client", "no operation of this namespace");
        Element sku = child(call, null, "sku");
        return (soap.equals(SOAP11) ? "SOAP 1.1" : "SOAP 1.2") + ", sku=" + (sku == null ? null : sku.getTextContent());
    }
    static void show(String title, String xml) throws Exception {
        try { System.out.println(title + ": " + handle(xml)); }
        catch (Fault f) { System.out.println(title + ": Fault " + f.code + ", " + f.getMessage()); }
        catch (SAXException e) { System.out.println(title + ": refused by the parser"); }
    }
    static String message(String soap, String header, String body) {
        return "<s:Envelope xmlns:s=\\"" + soap + "\\"><s:Header>" + header + "</s:Header><s:Body>" + body + "</s:Body></s:Envelope>";
    }

    public static void main(String[] args) throws Exception {
        String ok = "<v:available xmlns:v=\\"" + NS + "\\"><sku>lamp</sku></v:available>";
        show("1.1        ", message(SOAP11, "", ok));
        show("1.2        ", message(SOAP12, "", ok));
        show("prefix     ", message(SOAP11, "", ok.replace("v:", "banana:").replace("xmlns:v", "xmlns:banana")));
        show("namespace  ", message(SOAP11, "", ok.replace("/v1", "/v2")));
        show("child in ns", message(SOAP11, "", "<available xmlns=\\"" + NS + "\\"><sku>lamp</sku></available>"));
        show("optional   ", message(SOAP11, "<t:Trace xmlns:t=\\"urn:t\\">7</t:Trace>", ok));
        show("mandatory  ", message(SOAP11, "<t:Tx xmlns:t=\\"urn:t\\" s:mustUnderstand=\\"1\\">7</t:Tx>", ok));

        String attack = "<!DOCTYPE x [<!ENTITY e SYSTEM \\"file:///etc/passwd\\">]><x>&e;</x>";
        System.out.println("XXE, default parser: " + parse(attack, false).getDocumentElement().getTextContent());
        show("XXE, safe  ", attack);
    }
}`, out: `1.1        : SOAP 1.1, sku=lamp
1.2        : SOAP 1.2, sku=lamp
prefix     : SOAP 1.1, sku=lamp
namespace  : Fault Client, no operation of this namespace
child in ns: SOAP 1.1, sku=null
optional   : SOAP 1.1, sku=lamp
mandatory  : Fault MustUnderstand, header not understood: Tx
XXE, default parser: [content of file:///etc/passwd]
XXE, safe  : refused by the parser`, note: 'What a SOAP stack does with a message, in plain Java: version, mandatory headers, namespaces, and the XXE attack with the default parser and with a safe one. The entity resolver is a stand-in, so no file is read.' },
    { title: 'XML', name: 'stock.wsdl (shortened)', note: 'Read it from the bottom: address, binding, operations, types.', src: `<definitions xmlns="http://schemas.xmlsoap.org/wsdl/" xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
             xmlns:tns="http://shop.example/stock/v1" targetNamespace="http://shop.example/stock/v1" name="StockService">
  <types>                                          <!-- 5. data types -->
    <xsd:schema xmlns:xsd="http://www.w3.org/2001/XMLSchema">
      <xsd:import namespace="http://shop.example/stock/v1" schemaLocation="stock.xsd"/>
    </xsd:schema>
  </types>
  <message name="available"><part name="parameters" element="tns:available"/></message>
  <message name="availableResponse"><part name="parameters" element="tns:availableResponse"/></message>
  <message name="UnknownSku"><part name="fault" element="tns:unknownSku"/></message>
  <portType name="Stock">                          <!-- 4. the interface -->
    <operation name="available">
      <input message="tns:available"/>
      <output message="tns:availableResponse"/>
      <fault name="UnknownSku" message="tns:UnknownSku"/>
    </operation>
  </portType>
  <binding name="StockPortBinding" type="tns:Stock"> <!-- 3. how: SOAP 1.1, document/literal -->
    <soap:binding transport="http://schemas.xmlsoap.org/soap/http" style="document"/>
    <operation name="available">
      <soap:operation soapAction=""/>
      <input><soap:body use="literal"/></input>
      <output><soap:body use="literal"/></output>
      <fault name="UnknownSku"><soap:fault name="UnknownSku" use="literal"/></fault>
    </operation>
  </binding>
  <service name="StockService">                    <!-- 1. start here -->
    <port name="StockPort" binding="tns:StockPortBinding">
      <soap:address location="https://partner.example/stock"/>   <!-- 2. address, often wrong -->
    </port>
  </service>
</definitions>` },
  ],
  quiz: [
    ['A parameter arrives as `null`, though it is in the XML, and there is no fault. What is most likely?', ['The server is overloaded', 'The element has the wrong namespace or name', 'HTTP/2 is missing', 'The certificate has expired'], 1, 'JAXB ignores elements it does not expect.'],
    ['What does a fault declared in the WSDL become in Java?', ['A return value of null', 'A checked exception', 'An Error', 'A log line'], 1, 'With its detail in getFaultInfo().'],
    ['Since when has JAX-WS no longer been part of the JDK?', ['Java 8', 'Java 9', 'Java 11', 'Java 21'], 2, 'It was deprecated in 9 and removed in 11, like JAXB.'],
  ],
  cheat: ['Envelope = Header (infrastructure) + Body (call or Fault); POST to one URL.', '1.1: `text/xml` + `SOAPAction`; 1.2: `application/soap+xml`.', 'Prefix irrelevant, namespace decisive; wrong one → `null`.', 'WSDL from the end: service → binding → portType → types.', 'Java 11+: add `jaxws-rt` or CXF; packages `jakarta.xml.ws`.', 'Local WSDL, generated port, timeouts via `BindingProvider`.', 'Declared fault = checked; else `SOAPFaultException`, `WebServiceException`.', 'Forbid `DOCTYPE` when parsing foreign XML; hide SOAP behind an adapter.'],
}),
};
