import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const grpc = [
  sc(`o order service /v || p price service /g
      j {"id":"A-1" "cents":999}~300 /b || b 0A 03 41 2D 31 10 E7 07~110 /g
      n $per second=5000`, [
    ['Two services of your own talk 5,000 times a second.', '-j,b, o>p, p>o'],
    ['As text: names of the fields, every time.', '+j, j:b'],
    ['Write, send, read, throw away.', 'o>p, p:h'],
    ['And who guarantees that both mean the same field?', '^j'],
    ['Binary, by a common contract: a third as long.', '+b, j:d, b:g'],
    ['And both sides get finished code.', 'o,p:g'],
  ]),
  sc(`f orders.proto /h || m %message Order;id=1 (string);cents=2 (int64) /v || s service Orders /g
      r rpc Get(OrderId) returns (Order) /g`, [
    ['One file, for all languages.', '-m,s,r, ^f'],
    ['The data.', 'f>>m, L0'],
    ['= 1 is not a value. It is the NAME on the line.', 'm.id=1 (string):h, m.cents=2 (int64):h'],
    ['And the methods.', 'f>>s, s>>r, L1'],
    ['That is all. The rest gets generated.', '^f'],
  ], 'message Order { string id = 1; int64 cents = 2; }\nservice Orders { rpc Get(OrderId) returns (Order); }'),
  sc(`p orders.proto /h || c protoc in the build /v
      o Order + Builder /g || i OrdersImplBase /g || s stubs /g || t target/generated-sources /d
      u your class /v || k your call /v`, [
    ['The build runs a compiler over it.', '-o,i,s,t,u,k, p>c'],
    ['For each message a class. Immutable, with a builder.', 'c>>o, L0'],
    ['For the server: something to extend.', 'c>>i, i>>u'],
    ['For the caller: a stub.', 'c>>s, s>>k'],
    ['Never into Git. Never change by hand.', '+t'],
  ], 'Order.newBuilder().setId("A-1").setCents(999).build()'),
  sc(`t1 0A~60 /h || l1 03~60 /v || v1 41 2D 31~140 /g || t2 10~60 /h || v2 E7 07~100 /g
      m field 1; type 2 /h || n length 3 /v || a A-1 /g || o field 2; type 0 /h || b 999 /g`, [
    ['Byte by byte.', '-m,n,a,o,b, ^t1,l1,v1,t2,v2'],
    ['1 × 8 + 2: field 1, something with a length.', 't1>>m'],
    ['Three bytes.', 'l1>>n'],
    ['A-1.', 'v1>>a'],
    ['2 × 8 + 0: field 2, a number.', 't2>>o'],
    ['Seven bits per byte: small numbers are short.', 'v2>>b'],
    ['No name anywhere. Without the file: only noise.', '^t1,t2'],
  ]),
  sc(`o old client: 1 2 /v || n new server: 1 2 3 /g
      m %Order;1=A-1;2=999;3=EUR /h || x 2 gets a new meaning /b || r reserved 2 /g`, [
    ['A new field with a new number.', '-x,r, n>m'],
    ['The old one does not know 3. Skips it.', 'm>o, o:g'],
    ['Rename? No problem at all: only the number counts.', '^m'],
    ['Delete field 2 and use its number for something else?', '+x, x>m!, m.2=“blue”:b'],
    ['The old one reads it as cents.', 'm>o!, o:b'],
    ['Lock the number. For ever.', '-x, +r, m.2=–, r>m, o:g, L0'],
  ], 'reserved 2; reserved "cents";'),
  sc(`u unary /g || u1 → ← /g
      s server streaming /h || s1 → ← ← ← /h
      c client streaming /v || c1 → → → ← /v
      b bidirectional /b || b1 → ← → → ← /b`, [
    ['Four kinds of call.', '-u1,s1,c1,b1'],
    ['Question, answer.', 'u>>u1, L0'],
    ['One question, many answers: each change of the order.', 's>>s1, L1'],
    ['Many in, one out: uploading.', 'c>>c1, L2'],
    ['Both at once: a conversation.', 'b>>b1, L3'],
    ['Nearly always you need the first.', '^u,u1'],
  ], 'rpc Get(OrderId) returns (Order);\nrpc Watch(OrderId) returns (stream Status);\nrpc Upload(stream Row) returns (Summary);\nrpc Chat(stream Msg) returns (stream Msg);'),
  sc(`b blocking stub /g || f future stub /v || a async stub /v
      c ManagedChannel: one per target /h || s server /g || x new channel for each call /b`, [
    ['Three stubs. Waits and returns: with virtual threads the best.', '-x, b>c, c>s'],
    ['A future.', 'f>c'],
    ['Callbacks: necessary for streams from the client.', 'a>c'],
    ['Below them ONE channel. Expensive to build.', '^c'],
    ['For each call a new one?', '+x, x:b, c:b'],
    ['One per target, as long as the program lives.', '-x, c:g, L0'],
  ], 'ManagedChannel channel = ManagedChannelBuilder.forAddress("prices", 9090).build();'),
  sc(`a A: 500 ms /v || b B: 380 left /v || c C: 200 left /b
      x hangs /b || t $without a limit=∞ || e DEADLINE_EXCEEDED /h`, [
    ['The server hangs. Default limit: none.', '-e, a>b, b>c, c>x!, t=∞:b'],
    ['Every caller hangs with it.', 'a,b:b'],
    ['A point in time: in 500 ms.', 'a,b:v, L0'],
    ['It travels along. B knows: 380 left.', 'a>b, ^b'],
    ['C: 200.', 'b>c'],
    ['Over: everybody stops at the same time. Nobody works for nothing.', '+e, c>e!, a,b,c:d, t=500 ms:g'],
  ], 'stub.withDeadlineAfter(500, MILLISECONDS).get(id)'),
  sc(`s server /g || n NOT_FOUND /h || u UNAVAILABLE /h || i INVALID_ARGUMENT /h || x UNKNOWN /b
      c client: catches StatusRuntimeException /v || r again? /g`, [
    ['An error is a status, with a text.', '-u,i,x,r, s>n, n>c, L0'],
    ['Not there right now: try again.', '+u, u>c, +r, c>r'],
    ['Wrong input: never again.', '+i, i>c, r:d'],
    ['Your exception simply thrown?', '+x, s>x!, x>c!'],
    ['Arrives as UNKNOWN. Without your text.', 'x:b'],
    ['So translate, in one place.', 'x:d, ^n,u,i'],
  ], 'reply.onError(Status.NOT_FOUND.withDescription("no order X-9").asRuntimeException());'),
  sc(`c client /v || m %metadata;authorization=Bearer …;trace=8f3a /h || a auth /h || l log /h || s your method /g
      x Context /g`, [
    ['Like headers.', '-a,l,s,x, c>m'],
    ['Before your method somebody stands.', '+a, m>a, L0'],
    ['Another one.', '+l, a>l'],
    ['Then you.', '+s, l>s'],
    ['Who is logged in? Hand it over in the Context, not in a ThreadLocal.', '+x, a>x, x>s'],
    ['The client has some too: for the token.', '^c'],
  ], 'ServerInterceptor · ClientInterceptor'),
  sc(`c OrdersService extends OrdersImplBase /v || s @Service /g || g Spring gRPC /h || p port 9090 /g
      k stub as a bean /g || t test: in-process /v`, [
    ['The service: an ordinary bean.', '-g,p,k,t, s~c, L0'],
    ['Is found and registered.', '+g, c>g'],
    ['Listens.', 'g>>p'],
    ['Stubs too can be injected.', '+k, g>k, L1'],
    ['Test without a port.', '+t, t>c'],
  ], '@Service class OrdersService extends OrdersGrpc.OrdersImplBase\nspring.grpc.client.channels.prices.address=static://prices:9090'),
  sc(`c client /v || k Kubernetes Service /h
      a pod 1: 100 % /b || b pod 2: 0 % /d || d … pod 10: 0 % /d
      h headless + round_robin /g`, [
    ['One pod became ten. Nothing gets faster.', '-h, c>k, k>a'],
    ['HTTP/2: one connection, all calls in it.', 'c~k, k~a'],
    ['Kubernetes distributes CONNECTIONS. There is only one.', '^k'],
    ['Nine are bored.', 'b,d:b'],
    ['The client learns all addresses and distributes itself.', '-k, +h, c>h, h>a, h>b, h>d, a=pod 1: 10 %:g, b=pod 2: 10 %:g, d=… pod 10: 10 %:g, L0'],
  ], 'dns:///prices-headless:9090     defaultLoadBalancingPolicy("round_robin")'),
  sc(`i inside: own services /g || g gRPC /g || b browser /v || r REST /h || p partners /v || d debugging with curl /h`, [
    ['Which when?', '-g,r,d, ^i'],
    ['Many calls, several languages, streams, limits.', 'i>>g'],
    ['The browser cannot speak it.', 'b>g!'],
    ['So REST at the border.', 'b>>r'],
    ['Partners do not want your compiler.', 'p>r'],
    ['And at night you want to be able to read what goes over the line.', '+d, r~d'],
  ]),
  qa('What to remember.', [['numbers', 'never give out twice', 'reserved.'], ['channel', 'one per target', 'Keep it.'], ['limit', 'every call', 'None is set.'], ['error', 'status', 'Otherwise UNKNOWN.'], ['ten pods', 'choose in the client', 'One connection.']], 'Proto → stub → channel → interceptor → service → status.'),
];

const graphql = [
  sc(`a app /v || o /orders: 40 fields /b || c /customers: 25 fields /b || s /shipments: 18 fields /b
      g one question: 3 fields /g`, [
    ['Start page: number, name, status.', '-o,c,s,g, ^a'],
    ['First the orders.', '+o, a>o, o>a'],
    ['Then the customer. Then the shipment.', '+c, a>c, c>a, +s, a>s, s>a'],
    ['Three trips. 83 fields for three.', 'a:b'],
    ['One question that says exactly what you want.', '-o,c,s, +g, a>g, g>a, a:g, L0'],
  ], '{ orders(first: 10) { id customer { name } shipment { status } } }'),
  sc(`q %type Query;orders=[Order!]! /v || o %type Order;id=ID!;customer=Customer!;note=String /g
      n customer is null /b || u the whole order becomes null /b`, [
    ['First the schema. Then the code.', '-n,u, ^q,o'],
    ['Entry points.', '^q'],
    ['Types refer to one another.', 'q>o'],
    ['! is a promise: never null.', 'o.customer=Customer!:h'],
    ['And if it is null after all?', '+n, n>o!'],
    ['Then the parent becomes null too. And possibly its parent …', '+u, n>u!, L0'],
    ['So ! only for what really is certain.', 'o.customer=Customer:g, -n,u'],
  ], "The field at path '/orders[3]/customer' was declared as a non null type"),
  sc(`q { orders { id customer { name } } } /h
      a @QueryMapping orders() /g || b @SchemaMapping customer(Order) /g || c id: simply the getter /v`, [
    ['Each field can have a method.', '-a,b,c, ^q'],
    ['orders: the name of the method decides.', '+a, q>a, L0'],
    ['id: no method. So order.id().', '+c, a>c'],
    ['customer: gets its order handed in.', '+b, a>b, L1'],
    ['Nobody asks for customer? Then it is not called.', 'q={ orders { id } }:h, b:d'],
  ], '@QueryMapping List<Order> orders(@Argument int first)\n@SchemaMapping Customer customer(Order order)'),
  sc(`q orders(first: 50) { customer { name } } /h || a SELECT 50 orders /g
      b SELECT customer 1 /b || c SELECT customer 2 /b || d … customer 50 /b || n $queries=0`, [
    ['Harmless to look at.', '-b,c,d, q>a, n=1'],
    ['customer(Order) for the first.', '+b, a>b, n=2'],
    ['For the second.', '+c, a>c, n=3'],
    ['Fifty times.', '+d, a>d, n=51:b'],
    ['Each method sees only ITS order. It cannot know better.', '^b,c,d'],
  ]),
  sc(`o1 order 1 (ana) /v || o2 order 2 (ben) /v || o3 order 3 (ana) /v
      b @BatchMapping /g || s SELECT … IN (ana ben) /g || n $queries=1`, [
    ['Three orders. Who are the customers?', '-b,s, ^o1,o2,o3'],
    ['Do not ask yet: collect.', '+b, o1>b, o2>b, o3>b'],
    ['All together, ONE question. Ana only once.', 'b>>s, n=2:g, L0'],
    ['Hand it back out.', 's>b, b>o1, b>o2, b>o3'],
    ['51 becomes 2.', '^n'],
    ['Missing in the map? Then null.', '^b'],
  ], '@BatchMapping Map<Order, Customer> customer(List<Order> orders)'),
  sc(`a 1 2 3 /g || b 4 5 6 /v || c 7 8 9 /v || n new one in front /b
      k cursor: after 3 /h || p hasNextPage /v`, [
    ['Page one.', '-n,p, ^a'],
    ['Page 2 with OFFSET: skip three.', 'b:h'],
    ['But meanwhile a new one came in front: 3 comes again!', '+n, n>a, b:b'],
    ['Better: “continue after 3”.', '-n, k>b, b:g, L0'],
    ['Is there more?', '+p, c>p'],
    ['And a limit. Without first: at most 100.', '^p, L1'],
  ], 'orders(first: 20, after: "…") { edges { node { id } cursor } pageInfo { hasNextPage endCursor } }\nScrollSubrange'),
  sc(`m mutation /h || a 1 addToCart /g || b 2 placeOrder /b || i AddToCartInput /v || p payload: cart; errors /g`, [
    ['Writing. One input …', '-a,b,p, +i, ^m,i'],
    ['… and one result, with the errors of the business.', '+p, i>m, m>p'],
    ['Two in one request: strictly one after another.', '+a, m>a, +b, a>b'],
    ['The second fails.', 'b:b'],
    ['The first STAYS. There is no common transaction.', 'a:h, L0'],
    ['So one mutation per use case.', '^a'],
  ], 'mutation { addToCart(…) { … } placeOrder(…) { … } }'),
  sc(`h HTTP 200 /g || d %data;orders=3 ✓;recommendations=null /v || e %errors;path=recommendations;type=INTERNAL_ERROR /b || m monitoring: all green /b`, [
    ['Half an answer.', '-m, ^h'],
    ['The orders are there.', '^d'],
    ['The recommendations are not.', 'd.recommendations=null:b, ^e'],
    ['Your monitoring counts 5xx. Sees nothing!', '+m, h>m'],
    ['Count the errors in the body.', 'm=monitoring: errors > 0:g, e>m'],
    ['The text of your exception does not go out. INTERNAL_ERROR: deliberately.', '^e, L0'],
  ], '@GraphQlExceptionHandler GraphQLError on(OrderNotFound e)'),
  sc(`q orders { customer { orders { customer … /b
      a 50 /v || b 50 × 20 /h || c 50 × 20 × 50 /b || s server /b
      d depth: at most 10 /g || k complexity: at most 200 /g || t time limit /g`, [
    ['A small question.', '-a,b,c,d,k,t, s:g'],
    ['Each level multiplies.', '+a, +b, a>b'],
    ['50,000 objects, from one line.', '+c, b>c, c>s!, s:b'],
    ['Limit the depth.', '+d, L0'],
    ['Count the cost beforehand. And a time limit.', '+k,t, s:g, c:d'],
    ['Only your own clients? Allow only stored queries.', 'L1'],
  ], 'new MaxQueryDepthInstrumentation(10)   new MaxQueryComplexityInstrumentation(200)\npersisted queries'),
  sc(`u one address: /graphql /b || r rule by URL /d
      a orders → customer → creditLimit /h || b customer → creditLimit /h || s service: @PreAuthorize /g`, [
    ['Rules by path? There is only ONE path.', '-a,b,s, u>r!'],
    ['The credit limit can be reached by many ways.', '+a, u>a'],
    ['Another way.', '+b, u>b'],
    ['So check where the data are fetched.', '+s, a>s, b>s, L0'],
    ['No permission: null and an error at this field. The rest comes.', 's:g'],
  ], '@PreAuthorize("hasRole(\'SALES\')") CreditLimit creditLimit(long customerId)'),
  sc(`p POST /graphql /h || c HTTP cache /b || i cache by type and id /g
      s subscription /v || w WebSocket or SSE /v || k one connection per user /b`, [
    ['Everything is a POST to one address.', '-i,s,w,k, p>c!'],
    ['The usual HTTP caching falls away.', 'c:b'],
    ['The client remembers by type and id.', '+i, p>i'],
    ['Live data: a subscription.', '+s, s>>w, L0'],
    ['A line per user. Everything from the WebSocket lesson applies.', '+k, w>k'],
  ], '@SubscriptionMapping Flux<Price> prices(@Argument String sku)'),
  sc(`r router /h || a orders /g || b customers /g || c shipping /g
      o one app; one team /v || e REST is enough /g`, [
    ['Ten teams, one graph? One server becomes a bottleneck.', '-o,e, r:b'],
    ['Each team its part.', 'a>r, b>r, c>r, r:h'],
    ['The router puts the plan together.', 'r>a, r>b, r>c, L0'],
    ['Many different clients: worth it.', '^r'],
    ['One app, one team?', '+o'],
    ['A good REST interface is less work.', 'o>>e'],
  ], 'type Order @key(fields: "id")'),
  qa('What to remember.', [['!', 'only when certain', 'Otherwise it swallows the parent.'], ['relationship', '@BatchMapping', '51 becomes 2.'], ['list', 'limit + cursor', 'Always.'], ['error', 'in the body', 'Despite 200.'], ['permission', 'in the service', 'Not by URL.']], 'Schema → resolver → DataLoader → database.'),
];

const ws = [
  sc(`s server: knows it /g || b browser: does not /v
      p polling: anything new? /b || e SSE /g || w WebSocket /h`, [
    ['The parcel is packed. The server knows.', '-p,e,w, ^s'],
    ['But only the browser may begin to talk.', 's>b!'],
    ['Ask every second? Nearly always “no”.', '+p, b>s, s>b no, p:b'],
    ['Leave a line open, the server talks.', 'p:d, +e, s>b'],
    ['Or a line for both directions.', '+w, s>b, b>s'],
    ['Which one? Look who has something to say.', '^e,w'],
  ]),
  sc(`b EventSource /v || s SseEmitter /g
      a id: 41 /h || c id: 42 /h || x line broken /b || d id: 43 /h || n 6 per host with HTTP/1.1 /b`, [
    ['Ordinary HTTP. The answer just never ends.', '-a,c,x,d,n, b>s, L0'],
    ['One line, one message.', '+a, s>b'],
    ['The next one.', '+c, s>b'],
    ['The line breaks.', '+x, x>b!, b:b'],
    ['The browser calls again BY ITSELF: “I had 42”.', '-x, b>s 42, b:v, +d, s>b 43, L1'],
    ['Only one direction. Often that is enough.', '^b'],
    ['Use HTTP/2, otherwise: six tabs and finished.', '+n'],
  ], 'data: {"status":"PACKED"}\\n\\n\nLast-Event-ID: 42'),
  sc(`b browser /v || s server /g || g GET /ws · Upgrade: websocket /h || a 101 Switching Protocols /g
      f1 frame /v || f2 frame /g || p ping pong /d`, [
    ['Begins as HTTP.', '-a,f1,f2,p, b>g, g>s'],
    ['“Agreed, we change over.”', '+a, s>a, a>b, L0'],
    ['From now on: no HTTP any more. Small frames.', '+f1, b>s, L1'],
    ['In both directions, at any time.', '+f2, s>b'],
    ['Quiet? Now and then a ping.', '+p, s>b ping, b>s pong'],
    ['A frame has 2 to 14 bytes of header, not 800.', '^f1,f2'],
  ], 'Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=\nFIN opcode MASK length payload'),
  sc(`c "hello" /h || h handleTextMessage(session message) /v
      q1 chat or subscription? /b || q2 who is in room 7? /b || q3 as JSON? how? /b || q4 did it arrive? /b
      s STOMP /g`, [
    ['A bare line: text arrives.', '-q1,q2,q3,q4,s, c>h'],
    ['And what does it mean?', '+q1, h>q1!'],
    ['To whom does it go on?', '+q2, h>q2!'],
    ['You invent your own protocol. With every mistake others have already made.', '+q3,q4, h:b'],
    ['Take a ready-made one.', '+s, q1,q2,q3,q4:d, h:g'],
  ]),
  sc(`c CONNECT /v || u SUBSCRIBE /topic/room.7 /h || s SEND /app/room.7 /v || m MESSAGE /g
      a Ana /v || b broker /h || n Ben /v`, [
    ['Text with commands, like small letters.', '-c,u,s,m, ^b'],
    ['Good day.', '+c, a>b, L0'],
    ['I want to hear what happens in room 7.', '+u, a>b, n>b, L1'],
    ['I have something to say.', '+s, a>b, L2'],
    ['Everybody who has subscribed gets it.', '+m, b>a, b>n, L3'],
  ], 'CONNECT  accept-version:1.2\nSUBSCRIBE  id:0  destination:/topic/room.7\nSEND  destination:/app/room.7   {"text":"hi"}\nMESSAGE  subscription:0  destination:/topic/room.7'),
  sc(`e endpoint /ws /v || p /app → your methods /h || t /topic · /queue → broker /g
      m @MessageMapping("/room.{id}") /g || r @SendTo("/topic/room.{id}") /g`, [
    ['The address for the handshake. And who may.', '-p,t,m,r, ^e, L0'],
    ['Two kinds of destination. This one goes to you.', '+p, e>p, L1'],
    ['This one straight to the distributor.', '+t, e>t, L2'],
    ['Your method: like a controller.', '+m, p>m'],
    ['What it returns goes to all.', '+r, m>r, r>t'],
  ], 'registry.addEndpoint("/ws").setAllowedOrigins("https://shop.example")\nregistry.setApplicationDestinationPrefixes("/app");\nregistry.enableSimpleBroker("/topic", "/queue");'),
  sc(`s convertAndSendToUser(ana …) /v || u user registry /h
      p Ana: phone /g || l Ana: laptop /g || b Ben /d`, [
    ['Only for Ana.', 's>u, L0'],
    ['Where is she everywhere? On two devices.', 'u>p, u>l'],
    ['Both get it. Ben does not.', 'u>b!'],
    ['Everybody subscribes to the SAME address.', '^p,l,b, L1'],
    ['Spring makes a separate one of it for each session.', '^u'],
    ['For that it must know who it is: Principal.', '^s'],
  ], 'template.convertAndSendToUser("ana", "/queue/status", status);\nSUBSCRIBE /user/queue/status'),
  sc(`e evil.example /b || b Ana’s browser + cookie /v || h handshake /h || s server /g
      o allowed origins /g || c CSRF token in CONNECT /g || d SUBSCRIBE /topic/admin /b`, [
    ['A foreign page opens a line. CORS does not apply here!', '-o,c,d, e>b, b>h, h>s!'],
    ['The cookie comes along. The server believes it is Ana.', 's:b'],
    ['Door 1: only your own origins.', '+o, o>h, e:d, s:g, L0'],
    ['Door 2: a token when connecting.', '+c, c>s'],
    ['Door 3: may she listen THERE?', '+d, d>s!, L1'],
    ['Check subscriptions too, not only sending.', '^d'],
  ], 'setAllowedOrigins("https://shop.example")   // never "*"\nmessages.simpSubscribeDestMatchers("/topic/admin").hasRole("ADMIN")'),
  sc(`f frame 1 · frame 2 /h || i clientInboundChannel: pool /v || m your method /g || b broker /h || o clientOutboundChannel: pool /v || c client /v
      x 2 before 1 /b || s slow client: buffer /b`, [
    ['Inside: channels with threads.', '-x,s, f>i, i>m'],
    ['Out again the same way.', 'm>b, b>o, o>c'],
    ['Several threads: 2 can overtake 1.', '+x, o:b'],
    ['Preserve the order: one switch.', '-x, o:g, L0'],
    ['A client on a bad line?', '+s, o>s!'],
    ['Limit time and buffer, otherwise it eats up the memory.', '^s, L1'],
  ], 'registry.setPreservePublishOrder(true)\nsetSendTimeLimit(10_000)  setSendBufferSizeLimit(512 * 1024)'),
  sc(`a Ana /v || i1 <server> instance 1 /g || i2 <server> instance 2 /h || b Ben /v || r RabbitMQ or Redis /g`, [
    ['One instance: works.', '-i2,r, a>i1, b>i1, i1>b'],
    ['Two. Ana here, Ben there.', '+i2, a~i1, b~i2'],
    ['Ana writes.', 'a>i1'],
    ['Instance 1 knows nothing of Ben.', 'i1>b!, b:b'],
    ['The simple distributor is a map in ONE memory.', '^i1'],
    ['A common one behind both.', '+r, i1>r, r>i2, i2>b, b:g, L0'],
  ], 'registry.enableStompBrokerRelay("/topic", "/queue").setRelayHost("rabbit")'),
  sc(`c 20 000 clients /v || p proxy: cuts after 60 s /b || s <server> server /g || h heartbeat 10 s /g
      d deployment /b || r all call back AT ONCE /b || j chance: 0–30 s /g`, [
    ['The proxy cuts quiet lines.', '-h,d,r,j, c>p, p>s!'],
    ['A sign of life every ten seconds.', '+h, h>p, p=proxy: 300 s:g, p>s'],
    ['A new version is deployed.', '+d, s:b'],
    ['Everybody calls back in the same second.', '+r, c>s!'],
    ['Wait a random time.', '+j, r:d, s:g, L0'],
    ['And after connecting: fetch what was missed.', '^c, L1'],
  ], 'reconnectDelay = random(1000, 30000)\nGET /messages?after=42'),
  sc(`k SockJS /d || w every browser knows WebSocket /g
      t test: real port /g || c WebSocketStompClient /v || q BlockingQueue: poll(5 s) /g || m MockMvc /b`, [
    ['SockJS: for old browsers.', '-w,t,c,q,m, ^k'],
    ['Not needed any more.', '+w, k:d'],
    ['Test? There is no line in MockMvc.', '+m, m:b'],
    ['Start with a port, connect for real.', 'm:d, +t,c, c>t'],
    ['Messages come at some time: a queue to wait at.', '+q, t>q, L0'],
    ['Never sleep.', '^q'],
  ], 'assertThat(received.poll(5, SECONDS)).isEqualTo("hi");'),
  qa('What to remember.', [['only server → browser', 'SSE', 'Repeats by itself.'], ['both directions', 'WebSocket + STOMP', 'Not bare.'], ['origin', 'never *', 'CORS does not help.'], ['two instances', 'common broker', 'Otherwise half is missing.'], ['reconnect', 'with chance', 'And catch up.']], '/app → method → broker → /topic, /user/queue.'),
];

const soap = [
  sc(`b bank /v || w payment.wsdl /h || c certificate /h || p PDF from 2009 /d
      y your service /g || g generated code /g`, [
    ['You are to connect a bank. This comes by mail.', '-y,g, b>w, b>c, b>p'],
    ['No OpenAPI. No curl example.', '^w'],
    ['But: the file describes everything. Exactly.', 'w:g'],
    ['Generate from it.', 'w>>g'],
    ['Then it is a method call.', 'g>>y'],
    ['Old, but not difficult.', '^g'],
  ]),
  sc(`box e soap:Envelope /v : h b
      h Header: signature; addressing /h
      b Body: getStock(lamp) /g`, [
    ['An envelope.', '-h,b, ^h,b'],
    ['In the head: things for the transport.', '+h'],
    ['In the body: exactly one thing.', '+b'],
    ['Off by POST. Always POST, always the same address.', 'b:v, L0'],
    ['An answer looks the same.', 'b=Body: getStockResponse(7):g'],
  ], 'POST /ws/stock    Content-Type: text/xml    SOAPAction: "getStock"'),
  sc(`a v:available /v || b banana:available /h || n http://shop.example/stock/v1 /g
      c available (without) /b || r reader: null /b`, [
    ['A prefix is only an abbreviation …', '-b,c,r, a>n, L0'],
    ['… for this name. Nothing is loaded from there.', '^n'],
    ['Another prefix, the same name: the SAME element.', '+b, b>n, b:g, L1'],
    ['Without a namespace: another element.', '+c, c>n!'],
    ['The reader finds nothing: null. Without an error!', '+r, c>r!'],
    ['Null where a value should be? Compare namespaces first.', '^r'],
  ], 'xmlns:v="http://shop.example/stock/v1"\nxmlns:banana="http://shop.example/stock/v1"'),
  sc(`s service: address /g || b binding: SOAP over HTTP /v || p portType: getStock /h || m message: input · output /v || t types: XSD /g`, [
    ['Read from the bottom up. Where?', '-b,p,m,t, ^s'],
    ['How?', 's>>b'],
    ['Which methods?', 'b>>p'],
    ['With what?', 'p>>m'],
    ['How exactly are the data built?', 'm>>t'],
    ['document/literal wrapped: that is the usual form.', '^b'],
  ]),
  sc(`j8 JDK 6–10: inside /g || j11 JDK 11: gone /b || e NoClassDefFoundError: javax/xml/ws /b
      d jakarta.xml.ws + Metro or CXF /g`, [
    ['It used to be simply there.', '-j11,e,d, ^j8'],
    ['Then no longer.', '+j11'],
    ['Upgrade from 8 to 21: bang.', 'j11>>e!, L0!'],
    ['Fetch it as a dependency.', '+d, e:d, d>j11, j11:g'],
    ['And the package is now called jakarta.', '^d, L1'],
  ], 'java.lang.NoClassDefFoundError: javax/xml/ws/Service\nimport jakarta.jws.WebService;'),
  sc(`c class StockService /v || w @WebService /g || m getStock(String sku) /v || x <arg0>lamp</arg0> /b || p @WebParam(name = "sku") /g || d ?wsdl /h`, [
    ['The other direction: offer one yourself.', '-x,p,d, w~c, L0'],
    ['Public methods become operations.', '^m'],
    ['Without a name the parameter is called arg0.', 'm>>x!'],
    ['Give it one.', 'x:d, +p, p>m, L1'],
    ['The description comes for free.', '+d, c>d'],
  ], '@WebService(targetNamespace = "http://shop.example/stock/v1")\n@WebParam(name = "sku") String sku'),
  sc(`w stock.wsdl in the project /h || g wsdl2java in the build /v || i interface StockPort /g || p proxy /g || b bank /v
      t $limit=∞ || a address per environment /h`, [
    ['The file belongs in YOUR project. Not loaded from outside at the start.', '-g,i,p,t,a, ^w'],
    ['The build generates.', 'w>>g, g>>i'],
    ['Then a call like any other.', 'i>>p, p>b'],
    ['Limit? None by default!', '+t, t=∞:b, L0'],
    ['Set one. The name depends on the library.', 't=2 s:g'],
    ['And the address from the configuration.', '+a, a>p, L1'],
  ], 'requestContext.put("com.sun.xml.ws.request.timeout", 2000);\nrequestContext.put(ENDPOINT_ADDRESS_PROPERTY, url);'),
  sc(`b bank /v || f %Fault;code=Client;text=unknown sku;detail=UnknownSku /b
      k UnknownSkuException (checked) /g || s SOAPFaultException /b || h HTTP 500 /h`, [
    ['Instead of the answer: a fault.', '-k,s, b>f'],
    ['With HTTP 500. Even if only YOUR input was wrong!', '^h'],
    ['In the WSDL as declared: a class of its own.', 'f>>k, L0'],
    ['Everything else.', 'f>>s'],
    ['Client: do not repeat. Server: perhaps.', '^f'],
  ], 'catch (UnknownSkuException e) { … } catch (SOAPFaultException e) { … }'),
  sc(`p proxy /v || h SOAPHandler /h || n network /v || l log: the XML /g || a add header /g || k password in it! /b`, [
    ['What REALLY goes over the line?', '-l,a,k, p>h, h>n'],
    ['Look here. In both directions.', 'h>>l, n>h, L0'],
    ['The partner always asks: “please send us the XML”.', '^l'],
    ['Or add something, for example a number.', '+a, a>h'],
    ['Black out passwords first!', '+k, l>k!'],
  ], '(boolean) context.get(MESSAGE_OUTBOUND_PROPERTY)'),
  sc(`t TLS: the LINE /v || s WS-Security: the MESSAGE /g || u UsernameToken /g || g signature /g || e encryption /g
      m MTOM: files not as Base64 /h || o bank /v || z intermediate station /b`, [
    ['TLS protects the line. At the station in between everything is open.', '-s,u,g,e,m, t>z!, z>o'],
    ['WS-Security: the message itself.', '+s, z:d'],
    ['Who are you?', '+u, s>u'],
    ['Not changed. Not readable.', '+g,e, s>g, s>e'],
    ['Large attachments: beside it instead of 33 percent longer.', '+m'],
    ['In CXF: configuration, not programming.', '^s, L0'],
  ], 'WSS4JOutInterceptor'),
  sc(`x <!ENTITY e SYSTEM "file:///etc/passwd"> /b || p parser of the JDK /h || f /etc/passwd /h || a answer to the attacker /b || s DOCTYPE forbidden /g`, [
    ['XML can have abbreviations. Also: “take this file”.', '-f,a,s, x>p'],
    ['The parser does as it is told.', '+f, p>f, f>p'],
    ['The content goes out in the error message.', '+a, p>a!'],
    ['Or it fetches something in your internal network.', 'p:b'],
    ['Forbid it before you read.', '+s, f,a:d, s>p, p:g, L0'],
    ['For EACH parser that reads something foreign.', '^s'],
  ], 'factory.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);'),
  sc(`g JAXBElement<XMLGregorianCalendar> /b || o entity /v || f front end /v || r report /v
      a StockClient /g || m mapper /g || s record Stock(sku quantity until) /g`, [
    ['The generated classes are everywhere.', '-a,m,s, g>o!, g>f!, g>r!'],
    ['Change of provider? Everything gets touched.', 'o,f,r:b'],
    ['An interface of your own.', '+a, ^a'],
    ['Behind it the translation.', '+m, a>m, m>g'],
    ['Out comes something small and clean.', 'm>>s, s>o, s>f, s>r, o,f,r:g'],
    ['Then it does not matter at all whether SOAP is behind it.', 'g:d, L0'],
  ], 'interface StockClient { Stock find(String sku); }'),
  qa('What to remember.', [['null?', 'compare namespaces', 'Not the prefix.'], ['WSDL', 'in the project', 'Generate in the build.'], ['limit', 'set it', 'None by default.'], ['foreign XML', 'forbid DOCTYPE', 'Always.'], ['generated classes', 'behind an adapter', 'Not outside.']], 'WSDL → generated interface → handler → envelope → service.'),
];

export default {
  'grpc-java': lesson([Qn, 'The contract', 'Generated code', 'Wire format', 'Evolution', 'Four kinds', 'Stubs, channel', 'Deadlines', 'Errors', 'Interceptors', 'In Spring', 'Load balancing', 'When?', R], grpc),
  'graphql-spring': lesson([Qn, 'Schema', 'Resolvers', 'N+1', '@BatchMapping', 'Pages', 'Mutations', 'Errors', 'Costly queries', 'Permissions', 'Subscriptions, caching', 'Federation, choice', R], graphql),
  'websockets-stomp': lesson([Qn, 'SSE first', 'Handshake, frames', 'Raw is raw', 'STOMP', 'Set-up', 'To one user', 'Security', 'Channels, order', 'Two instances', 'Operation', 'SockJS, tests', R], ws),
  'soap-legacy': lesson([Qn, 'Envelope', 'Namespaces', 'WSDL', 'JAX-WS today', 'Service', 'Client', 'Faults', 'Handlers', 'WS-*', 'XXE', 'Adapter', R], soap),
};
