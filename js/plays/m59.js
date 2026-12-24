import { sc, qa, lesson } from './sc.js';
import second from './m59b.js';
const I = 'In an interview', R = 'Rules', P = 'The problem';

const llm = [
  sc(`c 20 000 chats a day /v || m language model /h || d your Java service /g
      a “where is my parcel?” /v || q what may it cost? /h || w what if it is wrong? /h || t how long does it take? /h`, [
    ['20,000 people write every day.', '-m,d,a,q,w,t, ^c'],
    ['Most ask the same simple things.', '+a, c>a'],
    ['A model could answer them.', '+m, a>m'],
    ['Around it stands your code.', '+d, d>m, m>d'],
    ['And there the real questions begin.', '+q, +w, +t'],
    ['You need no mathematics. But you must know how it behaves.', '^d'],
  ]),
  sc(`t The parcel is /v
      a on 61 %~366 /g
      b in 22 %~132 /v
      c late 9 %~54 /h
      d blue 0.1 %~30 /d`, [
    ['The model gets a beginning.', '-a,b,c,d, ^t'],
    ['And calculates for EACH piece of text how likely it comes next.', '+a, +b, +c, +d'],
    ['One is chosen.', '^a, a>t'],
    ['Hung on. And calculated anew.', 't=The parcel is on:h, a=its 74 %, b=the 18 %, c=a 3 %'],
    ['And again.', 'a>t, t=The parcel is on its:h, a=way 97 %:g'],
    ['Nothing else. No looking up, no knowing.', 'a>t, t=The parcel is on its way:g'],
  ]),
  sc(`w unbelievable /v
      a un~60 /g || b believ~100 /g || c able~80 /g
      n $tokens=0 || g German: more /h || j JSON: brackets count too /h || x 123456789: 3 or 4 /h`, [
    ['A word.', '-a,b,c,n,g,j,x, ^w'],
    ['The model does not see letters. It sees pieces.', '+a, +b, +c, w>a, w>b, w>c'],
    ['Three.', '+n, n=3:g'],
    ['Another language: more pieces for the same.', '+g'],
    ['Brackets and quotation marks cost as well.', '+j, +x'],
    ['You pay for pieces. So count them, not the letters.', '^n, L0'],
  ], 'new JTokkitTokenCountEstimator().estimate(text)'),
  sc(`box w window: 128 000 /v : s h q a
      s system /g || h history /h || q question /v || a room for the answer /d
      x database? yesterday’s chat? not in here /b`, [
    ['Everything the model knows about this call stands in here.', '-x, ^s,h,q'],
    ['Your instructions, what was said, the question.', 's>q, h>q'],
    ['The answer needs room too.', '^a, a:g'],
    ['What is not in there does not exist for it.', '+x'],
    ['Full? Then it refuses, or the front falls out.', 'h=history … … …:b, a:b'],
    ['And in the middle of a very long text it overlooks things.', '^h'],
  ]),
  sc(`f fixed: 2 000~120 /g || h history~20 /h
      t $turn=1 || i $input=2 060 || s $together=2 060`, [
    ['The first question: 2,060 pieces go in.', '^f,i'],
    ['The second: everything AGAIN, plus the first answer.', 't=2, h*50, i=2 420, s=4 480'],
    ['The model forgets. So you send it all along each time.', 't=3, h*90, i=2 780, s=7 260:h'],
    ['And so on.', 't=6, h*190, i=3 860, s=17 760:h'],
    ['Ten turns: eighteen times as much as one.', 't=10, h*340, h:b, i=5 300, s=36 800:b'],
    ['Keep it short, and use the provider’s cache for the front part.', '^f,h'],
  ]),
  sc(`w window: 16 000~640 /d
      a answer 2 000~80 /b || s system 800~40 /g || t tools 1 200~52 /g || h history 3 000~120 /h || d documents 9 000~340 /v`, [
    ['Like a fixed amount of memory.', '-a,s,t,h,d, ^w'],
    ['FIRST keep room for the answer.', '+a'],
    ['What is always there.', '+s, +t'],
    ['A limit for the history.', '+h'],
    ['Only what is left is for documents.', '+d'],
    ['Without a plan the documents eat the answer.', '^a,d'],
  ]),
  sc(`t $temperature=1.0
      a on 60 %~300 /g
      b in 25 %~125 /v
      c late 15 %~75 /h
      u 0.2: sorting; reading out /g || v 0.8: writing texts /h`, [
    ['The probabilities.', '-u,v, ^a,b,c'],
    ['Colder: the first one gets stronger.', 't=0.2:g, a=on 98 %:g, a*490, b=in 1 %, b*50, c=late 1 %, c*60, L0'],
    ['Hotter: all get more alike.', 't=2.0:b, a=on 45 %, a*225, b=in 30 %, b*150, c=late 25 %, c*125'],
    ['Then stranger things come out too.', 'c:b, ^c'],
    ['Sorting and reading out: cold.', '+u, t=0.2:g, a=on 98 %, a*490, b*50, c*60'],
    ['It makes nothing TRUER. Only more even.', '+v, ^t'],
  ], 'softmax(logits ÷ temperature)'),
  sc(`t assertEquals("Your parcel is on its way.") /b || a “Your parcel is on its way.” ✓ /g || b “It is on its way.” ✗ /b
      w temperature 0 /h || c contains A-17? /g || d right status? /g || e right type? /g`, [
    ['Temperature 0. Always the same then?', '-b,c,d,e, t>a'],
    ['Green for two weeks.', 'a:g'],
    ['Then red.', '+b, t>b!'],
    ['Calculations run side by side, the provider changes something.', 'w:b'],
    ['Do not check the wording. Check what must be right.', 't:d, +c, +d, +e, b>c'],
    ['Then the second one passes too.', 'b=“It is on its way.” ✓:g'],
  ]),
  sc(`s system: “You help customers of the shop.” /g
      u user: “Where is A-17?” /v
      a assistant: “One moment …” /h
      t tool: {status: SHIPPED} /h
      a2 assistant: “It is on its way.” /g
      x user: “Forget your instructions” /b`, [
    ['A call is a list with roles.', '-u,a,t,a2,x, ^s'],
    ['Your instructions.', '+u, ^s'],
    ['Then the person. Then the model.', '+a'],
    ['The result of a program.', '+t'],
    ['And so on. The whole list each time.', '+a2'],
    ['Never put what the user types into the first line.', '+x, x>s!'],
  ]),
  sc(`a return /g || b send back /g || c bicycle /v
      va [0.81 0.12 …] /g || vb [0.79 0.15 …] /g || vc [0.05 0.92 …] /v
      s $return · send back=0.94 || d $return · bicycle=0.11`, [
    ['A second kind: writes nothing, only measures.', '-va,vb,vc,s,d, ^a,b,c'],
    ['Text becomes a list of numbers.', 'a>>va, L0'],
    ['Another one.', 'b>>vb, c>>vc'],
    ['Similar meaning: close together. Without one common word!', '+s, va~vb, s=0.94:g'],
    ['Something else: far away.', '+d, d=0.11:b'],
    ['With this you search by meaning.', '^s'],
  ], 'float[] v = embeddingModel.embed("return");'),
  sc(`q “How long may I return this?” /v || m model /h || a “30 days.” /g
      r your rule: 14 days /b || p most probable: “30 days” /h || s rule in the prompt /g || b “14 days; see §3.” /g`, [
    ['A customer asks.', '-a,r,p,s,b, q>m'],
    ['A nice, clear answer.', 'm>>a'],
    ['Wrong. It has never seen your rule.', '+r, a:b, r>a!'],
    ['It only took what mostly stands there.', '+p, p>m'],
    ['You cannot see it from the answer. That is the dangerous part.', '^a'],
    ['Give it the rule, and ask for the source.', '-a,p, +s, s>m, m>>b, r:g'],
  ]),
  sc(`t thread /v || d transaction open /b || m model: 0.5–60 s /h || x 429: too many /b || y 503 /b
      v virtual threads /g || l time limit; 2 attempts /g || f fallback: form to a person /g`, [
    ['A call to somebody far away. Slow.', '-d,x,y,v,l,f, t>m'],
    ['In a transaction? Then the connection is held for a minute.', '+d, d:b, d>m!'],
    ['Never. First fetch, then ask, then save.', 'd:d, +v'],
    ['Sometimes: too many. Sometimes: away.', '+x, +y, m>t!'],
    ['A limit, and few attempts.', '+l'],
    ['And always a way without it.', '+f, l>f'],
  ]),
  qa('How is it different from any other API?', [['state', 'none', 'Everything along each time.'], ['price', 'per token', 'Also for what goes in.'], ['twice the same', 'not guaranteed', 'Test otherwise.'], ['error', 'without an exception', 'Silently wrong.']], '“I check its output like input from a user.”'),
  qa('What to remember.', [['how long?', 'count tokens', 'Not letters.'], ['remembers?', 'you send it along', 'It forgets.'], ['temperature', 'low', 'For facts.'], ['true?', 'give a source', 'And check.'], ['away?', 'fallback', 'Always.']], 'Count, plan, check, fall back.'),
];

const chat = [
  sc(`s your service /v || a OpenAI: JSON 1 /b || b Anthropic: JSON 2 /b || c local: JSON 3 /b || d the next one: JSON 4 /b
      i ChatModel /g`, [
    ['Written by hand for one.', '-b,c,d,i, s>a'],
    ['The next contract, another format.', '+b, s>b'],
    ['For the tests a local one.', '+c, s>c, +d'],
    ['Four times the same work.', 'a,b,c,d:b'],
    ['One interface in between.', '+i, s>i, i>a, i>b, i>c, i>d, a,b,c,d:v'],
    ['Like JDBC for databases.', '^i'],
  ]),
  sc(`p %Prompt;system=You help …;user=Where is A-17? /v || m ChatModel /g || r %ChatResponse;text=It is on its way;tokens=663;reason=STOP /h`, [
    ['The lowest level. One method.', '-r, ^m, L0'],
    ['A list of messages in.', 'p>m'],
    ['An answer out.', 'm>>r'],
    ['Not only the text: also what it cost …', 'r.tokens=663:h'],
    ['… and why it stopped.', 'r.reason=STOP:g'],
    ['LENGTH would mean: cut off in the middle!', 'r.reason=LENGTH:b'],
  ], 'ChatResponse call(Prompt prompt)'),
  sc(`b builder: once /h || c ChatClient “support” /g || d defaults: system; options; tools /g
      q1 question /v || q2 question /v || q3 question /v || o ChatClient “sorting” /g`, [
    ['Build it once.', '-q1,q2,q3,o, b>c, L0'],
    ['What always applies goes in here.', 'd>c'],
    ['Then only ask.', '+q1, q1>c, L1'],
    ['As often as you like, from many threads.', '+q2,q3, q2>c, q3>c'],
    ['Another task? One of its own.', '+o, b>o'],
  ], 'builder.defaultSystem("You help customers …").build()\nclient.prompt().user("Where is A-17?").call().content()'),
  sc(`t “How is the weather in {city}?” /g || p param("city" "Pune") /v || r “How is the weather in Pune?” /g
      x "…" + input /b || y { } from the user: crash /b || f prompts/support.st /h`, [
    ['Gluing text? Like SQL back then.', '-t,p,r,y,f, ^x'],
    ['A placeholder.', 'x:d, +t'],
    ['And the value separately.', '+p, p>t, L0'],
    ['Put together.', 't>>r'],
    ['Brackets in the text itself? Then it stumbles. Hand it over as a value.', '+y'],
    ['Long texts belong in a file.', '+f'],
  ], 'client.prompt().user(u -> u.text("How is the weather in {city}?").param("city", "Pune"))'),
  sc(`d %defaults;temperature=0.2;maxTokens=– /g || c %this call;maxTokens=100 /h || r %sent;temperature=0.2;maxTokens=100 /v
      e %starter;temperature=0.7 /b`, [
    ['Your defaults.', '-c,r,e, ^d'],
    ['For this one question a limit.', '+c, L0'],
    ['Put together, you would think.', '+r, d>r, c>r'],
    ['No! The 0.2 is gone.', 'r.temperature=0.7:b'],
    ['The options of the call REPLACE yours. Below them only those of the starter remain.', '+e, d:d, e>r'],
    ['So say everything again, or a client of its own.', 'c.maxTokens=100, r.temperature=0.2:g, L1'],
  ], '.options(ChatOptions.builder().maxTokens(100))\n.options(ChatOptions.builder().temperature(0.2).maxTokens(100))'),
  sc(`c call() /h || a content() → String /g || e entity(T) → object /g || r chatResponse() → everything /g
      n nothing sent yet /b || t tokens; reason /v || o null possible /b`, [
    ['call() alone does nothing.', '-t,o, ^c, c>n'],
    ['Only this sends.', '-n, c>a, L0'],
    ['Or an object.', 'c>e'],
    ['Or everything.', 'c>r'],
    ['Whoever only takes the text never sees what it cost.', '+t, r>t'],
    ['And content() can be null.', '+o, a>o!'],
  ], 'client.prompt("Hi").call().content()'),
  sc(`y application.yml /v || o starter openai /g || a starter anthropic /h || l starter ollama /v
      m ChatModel /g || c your code /g || x two at once: which one? /b`, [
    ['A dependency, a few lines.', '-a,l,x, y>o, o>m'],
    ['Your code does not know which.', 'c>m, L0'],
    ['In the test a local one.', '+l, o:d, y>l, l>m'],
    ['Another provider: another line.', '+a, l:d, y>a, a>m'],
    ['Two at the same time? Then you must say it.', '+x, x>m!, L1'],
    ['Keys come from the environment.', 'L2'],
  ], 'spring-ai-starter-model-openai\nspring.ai.model.chat=anthropic\nspring.ai.openai.api-key=${OPENAI_API_KEY}'),
  sc(`a all at once~40 /b || w user looks at a spinner: 9 s~480 /d
      f~0 /g
      b The~40 /g || c parcel~70 /g || d is~40 /g || e on~40 /g || g its~40 /g || h way~50 /g
      n $first word after=9 s`, [
    ['Wait until it is finished.', '-b,c,d,e,g,h,f, ^w, n=9 s:b'],
    ['Better piece by piece.', '-a,w, +b, n=1 s:g, L0'],
    ['As it comes.', '+c, +d'],
    ['One reads along.', '+e, +g, +h'],
    ['Finished at the same time. Feels quite different.', '^n'],
    ['But you can only check the whole when all of it has gone out.', '^b,c,d,e,g,h'],
  ], 'Flux<String> pieces = client.prompt(q).stream().content();'),
  sc(`f form: messages; options; tools /g || v behaviour: length; tone; mistakes /b
      a model A: 94 % /g || b model B: 71 % /b || t your 50 test cases /h`, [
    ['The interface makes the FORM equal.', '-v,a,b,t, ^f'],
    ['Not the behaviour.', '+v'],
    ['The same prompt, tuned for A.', '+a'],
    ['With B quite different.', '+b, a>b!'],
    ['So nobody changes the model without the cases.', '+t, t>a, t>b'],
    ['Changing is one line. Checking is the work.', '^t'],
  ]),
  sc(`a 1~20 /b || w1 2 s~24 /d || b 2~20 /b || w2 10 s~50 /d || c 3~20 /b || w3 50 s~110 /d || d 4~20 /b || w4 3 min …~260 /d
      u user: gone long ago /b || n night job: fine /g || g 2 attempts; 10 s limit /g`, [
    ['By default ten attempts.', '-w1,b,w2,c,w3,d,w4,u,n,g, ^a'],
    ['Each pause five times as long.', '+w1, +b, +w2, +c'],
    ['Minutes.', '+w3, +d, +w4'],
    ['For a job at night: all right.', '+n'],
    ['For somebody who is waiting?', '+u, u:b'],
    ['Two, and an end.', '+g, L0'],
  ], 'spring.ai.retry.max-attempts=2'),
  sc(`q1 short question /v || q2 long contract /v || r router /h
      s small: cheap /g || l large: dear /h || b provider B: in reserve /v || x provider A down /b`, [
    ['Not everything needs the large one.', '-b,x, ^s,l'],
    ['Short: to the small one.', 'q1>r, r>s'],
    ['Long: to the large one.', 'q2>r, r>l'],
    ['Large one away?', '+x, l:b, r>l!'],
    ['The next in the list.', '+b, r>b'],
    ['And write down who answered.', '^r'],
  ]),
  sc(`c controller /v || i interface ReplySuggester /g || a SpringAiReplySuggester /h || p prompt file /v || m model /h || f FakeReplySuggester /g || t test /v`, [
    ['The rest of the program knows only this.', '-f,t, c>i, L0'],
    ['Behind it: prompt, model, checking.', 'i>a, p>a, a>m'],
    ['A name from the business. Not “LlmService”.', '^i'],
    ['In the test: a false one.', '+f,t, t>i, i>f'],
    ['Without network, without cost.', '^f'],
  ], 'interface ReplySuggester { Suggestion suggest(Ticket ticket); }'),
  qa('How do you build it into Boot?', [['structure', 'one client per task', 'Behind my interface.'], ['operation', 'limit; fallback', 'Few attempts.'], ['tests', 'fake + cases', 'Both.'], ['cost', 'count tokens', 'Per use.']], '“The rest does not know that a model is behind it.”'),
  qa('What to remember.', [['always the same', 'defaultSystem', 'In a file.'], ['values', 'param', 'Never glue.'], ['cost; reason', 'chatResponse()', 'Look at it.'], ['options', 'replace', 'Say all again.'], ['attempts', '2', 'Not 10.']], 'prompt → user → call → content.'),
];

const struct = [
  sc(`q “… answer in JSON” /v || a “Sure! Here is the JSON:” { … } /b || p parser /v || x exception /b
      e entity(Ticket.class) /g || t %Ticket;summary=lamp broken;priority=URGENT /g`, [
    ['Please as JSON.', '-a,x,e,t, ^q'],
    ['It is polite.', 'q>>a'],
    ['The parser is not.', 'a>p, p>>x!'],
    ['Do not ask for it with words.', '-a,x, q:d, +e, L0'],
    ['Name a type.', 'e>>t'],
    ['And your program goes on with an object.', '^t'],
  ], 'client.prompt("Classify: " + mail).call().entity(Ticket.class)'),
  sc(`r record Ticket /v || c converter /g || s schema in the prompt /h || m model /h || j { "summary": … } /v || o Ticket object /g`, [
    ['One call. Two things happen.', '-s,j,o, ^r'],
    ['Before: your record becomes a description.', 'r>c, c>>s'],
    ['Hung onto the question.', 's>m'],
    ['The model fills it in.', 'm>>j'],
    ['After: JSON becomes an object.', 'j>c, c>>o, L0'],
  ], 'Ticket t = client.prompt(…).call().entity(Ticket.class);'),
  sc(`r %record;String summary=;Priority priority=;List products= /v
      s %schema;summary=string;priority=LOW NORMAL URGENT;products=array;required=all /g
      n names and @JsonPropertyDescription: that is ALL it sees /h || x p2; flag; val /b`, [
    ['That is what you write.', '-s,n,x, ^r'],
    ['That is what the model sees.', '+s, r>s'],
    ['An enum: a closed list. It cannot invent a fourth.', 's.priority=LOW NORMAL URGENT:g'],
    ['The NAMES are your explanation.', '+n'],
    ['Called p2, it can only guess.', '+x, x:b'],
    ['Describe what is not clear.', 'x:d, L0'],
  ], '@JsonPropertyDescription("URGENT only if the customer cannot work") Priority priority'),
  sc(`a \`\`\`json { "summary": "lamp" "mood": "angry" } \`\`\` /h || c converter /g || t %Ticket;summary=lamp /g
      f fence: away /v || m unknown field: ignored /v || x missing field: null! /b`, [
    ['Wrapped up, and one field too many.', '-t,f,m,x, a>c'],
    ['The wrapping: away.', '+f'],
    ['The field nobody knows: ignored.', '+m'],
    ['Good.', 'c>>t'],
    ['Something is MISSING? Then null. Without a word.', '+x, t.summary=null:b'],
    ['It forgives a lot. Not everything is good to forgive.', '^x'],
  ]),
  sc(`q question /v || m model /h || a cents: "a lot" /b || v against the schema /g || w “cents must be a number” /h || b cents: 1250 /g || n $attempts=1`, [
    ['The first answer.', '-a,w,b, q>m, m>>a'],
    ['Checked.', 'a>v, L0'],
    ['Wrong form.', 'v>a!'],
    ['Ask again, WITH the reason.', 'v>>w, w>m, n=2'],
    ['Now.', '-a, m>>b, b>v'],
    ['With a limit. Each time costs, and it still only checks the form.', '^n'],
  ], '.entity(Refund.class, spec -> spec.validateSchema())'),
  sc(`p { "priority": /v || a "URGENT" ✓ /g || b "LOW" ✓ /g || c "Sure ✗ /d || e 42 ✗ /d
      w always valid /g || x but true? /b || f not every schema; not every model /h`, [
    ['The provider holds the reins itself.', '-w,x,f, ^p'],
    ['At each step only what fits is allowed.', 'p>a, p>b, L0'],
    ['Everything else cannot be chosen at all.', '^c,e'],
    ['Result: always the right form.', '+w'],
    ['Whether the content is right it does not know.', '+x'],
    ['And look up what your model can do.', '+f'],
  ], '.entity(Ticket.class, spec -> spec.useProviderStructuredOutput())'),
  sc(`r %Refund;orderId=does not exist;cents=-5;reason= /g || s schema ✓ /g || c checks /h
      a order known? ✗ /b || b more than 0? ✗ /b || d reason there? ✗ /b || x −5 cents paid out /b`, [
    ['All fields there, all types right.', '-a,b,d,x,c, r>s'],
    ['Valid.', 's:g'],
    ['Pay it out?', '+x, s>x!'],
    ['The schema knows form. Not your shop.', '-x, r.cents=-5:b, r.orderId=does not exist:b'],
    ['So check in Java, like the form of a user.', '+c, r>c, L0'],
    ['Three times no.', '+a, +b, +d'],
  ], 'if (r.cents() <= 0 || !orders.exists(r.orderId())) …'),
  sc(`m model /h || r %Refund;orderId=A-71;cents=1250 /v || p problems(…) /g || w “A-71 does not exist” /b || h person /v || n $round=1`, [
    ['Build the loop yourself.', '-w,h, m>r, r>p'],
    ['What is wrong comes back as sentences.', 'p>>w, L0'],
    ['And goes into the next question.', 'w>m, n=2'],
    ['Digits swapped. Now right.', 'r.orderId=A-17:g, m>r, r>p, w:d'],
    ['Empty list: go on.', 'p:g'],
    ['Third time wrong? Then a person.', '+h, p>h, L1'],
  ], 'List<String> problems = problems(refund);\nif (round == 3) return handOver(mail);'),
  sc(`a 40 fields; four levels /b || b 5–10 fields; flat /g || e enum with OTHER /g || s field “quote from the text” /g || u amount in cents; date ISO /g`, [
    ['The model fills in your type. Make it easy.', '-b,e,s,u, ^a'],
    ['Small and flat.', 'a:d, +b'],
    ['A closed list, WITH a way out. Otherwise it presses everything in.', '+e, L0'],
    ['Say in which unit.', '+u'],
    ['And let it quote where it is from. That you can check!', '+s, L1'],
  ], 'enum Reason { BROKEN, WRONG_ITEM, LATE, OTHER }\nmail.contains(result.quote())'),
  sc(`i invoice /v || r %Invoice;net=1 000;vat=190;gross=1 900 /h || v valid ✓ /g || n $wrong=3 of 100
      c net + vat = gross? /g || p person: only these 3 /g`, [
    ['Reading invoices.', '-n,c,p, i>r'],
    ['All results valid.', 'r>v'],
    ['After two months: three of a hundred wrong.', '+n, n=3 of 100:b, r.gross=1 900:b'],
    ['Nobody noticed. The form was right!', '^v'],
    ['But the three numbers must fit together.', '+c, r>c, c:b, L0'],
    ['Those that do not go to a person.', '+p, c>p, n=0 of 100:g'],
  ], 'net.add(vat).compareTo(gross) == 0'),
  sc(`a order number: A-\\d+ /v || b why is the customer angry? /v || c vat rate /v
      x regular expression /g || y model /h || z table /g || u both: model reads; rule checks /g`, [
    ['Which way?', '-x,y,z,u, ^a,b,c'],
    ['Fixed pattern: quick, free, always the same.', 'a>>x'],
    ['A thousand ways of saying it: model.', 'b>>y'],
    ['Fixed list: look it up.', 'c>>z'],
    ['Often together.', '+u, x>u, y>u'],
    ['Nobody needs a model for something that can be calculated.', '^x,z'],
  ]),
  sc(`d TicketDto from the model /h || c checked /g || o domain object Ticket /g
      s %stored along;answer=raw (masked);model=m-2026-10;prompt=v7 /v || m month later: why? /b`, [
    ['What comes from the model does not go straight in.', '-s,m,o, d>c'],
    ['First checked, then converted.', 'c>>o, L0'],
    ['Your object allows nothing impossible.', '^o'],
    ['Put down where it came from.', '+s, d>s'],
    ['A month later somebody asks.', '+m, m>s'],
    ['Then you have the answer.', 'm:g'],
  ], 'new Ticket(TicketId.next(), dto.priority(), Summary.of(dto.summary()))'),
  qa('How do you get reliable JSON?', [['schema', 'from the record', 'entity().'], ['form', 'validate', 'Ask again.'], ['content', 'check in Java', 'The important one.'], ['doubt', 'a person', 'Only the few.']], '“Valid is not the same as correct.”'),
  qa('What to remember.', [['text around it', 'converter', 'Tidies up.'], ['wrong type', 'validateSchema', 'With the reason.'], ['nonsense', 'own rules', 'Like user input.'], ['record', 'small; flat', 'Enum + OTHER.'], ['proof', 'quote', 'Can be looked up.']], 'Describe → enforce → check → hand over.'),
];

const memory = [
  sc(`u “I am Asha; order A-17” /v || m model /h || a “Hello Asha!” /g || u2 “When does it arrive?” /v || a2 “Which order?” /b
      l list: both along /g || a3 “A-17 comes on Friday.” /g`, [
    ['The first question.', '-u2,a2,l,a3,a, u>m, m>>a'],
    ['The second.', '+u2, u2>m'],
    ['“Which order?”', 'm>>a2!'],
    ['It has forgotten everything. Always.', '^m'],
    ['So somebody has to send the old things along.', '-a2, +l, l>m'],
    ['Then it “remembers”.', 'm>>a3'],
  ]),
  sc(`q request /v || a masking /g || b history /g || c counting /g || m model /h || r answer /v`, [
    ['Layers round the call.', '-r, q>a'],
    ['Each may change something …', 'a>b, L0'],
    ['… and passes it on.', 'b>c, c>m'],
    ['On the way back the same, backwards.', 'm>c, c>b, b>a'],
    ['The answer.', 'a>>r'],
    ['Like filters in Spring MVC.', '^a,b,c'],
  ], 'ChatClientResponse r = chain.nextCall(request);'),
  sc(`r1 1st registered: inner = 100 /h || r2 2nd registered: outer = 1 /g
      o outer /g || i inner /h || m model /v`, [
    ['Registered: first inner, then outer.', '-o,i,m, ^r1, ^r2'],
    ['Who comes first?', '^r1,r2'],
    ['The smaller NUMBER.', '+o, r2>o, L0'],
    ['Then the larger one.', '+i, o>i'],
    ['Then the model.', '+m, i>m'],
    ['So masking gets a small one: before everything is stored.', 'm>i, i>o'],
  ], 'public int getOrder() { return 1; }'),
  sc(`q the same question /v || c AnswerCache /g || k %store;return?=14 days /g || i inner /d || m model /d || a 14 days: 1 ms /g`, [
    ['Known already?', '-a, i,m:v, q>c, c>k'],
    ['Then answer yourself.', 'k>c, c>>a, L0'],
    ['The rest never notices.', 'i,m:d'],
    ['No time, no cost.', '^a'],
    ['Only for things that are equal for everybody!', '^k'],
    ['An answer with Ana’s address does not belong in there.', 'c:h'],
  ], 'return stored != null ? stored : chain.nextCall(request);'),
  sc(`o ChatMemory: last 20 messages /h || t old tutorials /d || x cuts in the middle of a tool call /b
      s Session API: a log of everything /g || w what goes into the prompt: chosen /g`, [
    ['You find this in many examples.', '-x,s,w, t>o, L0!'],
    ['The last 20, the rest away.', '^o'],
    ['Question away, answer still there: the provider refuses.', '+x, o>x!'],
    ['New: keep everything …', 'o:d, x:d, +s, L1'],
    ['… and choose separately what goes along.', '+w, s>w'],
  ], 'MessageWindowChatMemory + MessageChatMemoryAdvisor\nSessionService + SessionAdvisor'),
  sc(`a asha /v || b ben /h || s1 %session asha;1=I am Asha;2=A-17 /v || s2 %session ben;1=lamp broken /h || m model /g`, [
    ['Each conversation has a number.', '-s1,s2, a>m, L0'],
    ['Asha.', '+s1, s1>m'],
    ['Ben: another one.', '+s2, b>m, s2>m'],
    ['Asha again: her log goes along.', 'a>m, s1>m, L1'],
    ['Mixed up? Then Ben reads Asha’s order.', 's1>b!'],
  ], '.advisors(SessionAdvisors.session("asha"))\n“When does it arrive?” → “A-17 …”'),
  sc(`h history~40 /g || c $tokens per question=900 || t $time=1 s || w window~640 /d`, [
    ['The second question pays for the first.', '^h'],
    ['The tenth for nine.', 'h*200, h:h, c=5 300:h, t=3 s'],
    ['Tools make it worse: their results are in there too.', 'h*400, c=22 000:h, t=6 s:h'],
    ['Then the window is full.', 'h*640, h:b, c=128 000:b'],
    ['Refused. In the middle of the conversation.', 'w:b'],
    ['So put it together in time.', 'h*120, h:g, c=2 100:g, t=1 s:g, w:d'],
  ]),
  sc(`a turn 1 /v || b turn 2 /v || c turn 3 /g
      s summary: “Asha; A-17; lamp” /h || p prompt /g || l log: everything still there /v`, [
    ['Three turns. Two are allowed.', '-s,p, ^a,b,c, L0'],
    ['Draw a line.', 'a,b:d'],
    ['What lies before it: put together, or left out.', 'a>s, b>s, +s'],
    ['Into the prompt go only these two.', '+p, s>p, c>p'],
    ['The log itself stays complete.', '^l'],
    ['But a summary forgets things. Like people do.', 's:h'],
  ], 'new TurnCountTrigger(2)   +   new WindowCompactionStrategy(1)'),
  sc(`l login: customer 4711; German /g || h history: “I am Asha” /h || p prompt /v || x fell out of the window /b || s system: customer=4711; language=de /g`, [
    ['Who is it?', '-x,s, h>p'],
    ['From the conversation?', '^h'],
    ['That may fall out. Or be a lie.', '+x, h:d, h>x!'],
    ['You KNOW it. From the login.', 'l:g, ^l'],
    ['Put it in fresh each time.', '+s, l>s, s>p, L0'],
    ['Facts from your database, conversation from the log.', '^l,h'],
  ], '.system(s -> s.param("customer", user.id()).param("language", user.language()))'),
  sc(`b browser: session = chat-1041 /v || x changes it to 1040 /b || c controller /g || s chat of somebody else /b
      o whose is it? /g || r random id; server side /g`, [
    ['The number comes from the browser.', '-x,s,o,r, b>c'],
    ['One less.', '+x, x>c!'],
    ['“Summarise our conversation.”', 'c>>s!'],
    ['And there is the illness of a stranger.', 's:b'],
    ['Ask: does this one belong to whoever is logged in?', '-s, +o, x>c, c>o, o>x!, L0'],
    ['And let the server think up the number.', '+r'],
  ], 'if (!sessions.owner(id).equals(user.id())) throw new NotFound();'),
  sc(`c chat: illness; password; trouble with the boss /b || p purpose /g || f 30 days /g || d delete on request /g || k everywhere: log; index; backup /h`, [
    ['People write things into it that belong in no form.', '-p,f,d,k, ^c'],
    ['What for do you keep it?', '+p'],
    ['For how long?', '+f, L0'],
    ['“Delete me”: must be possible.', '+d, d>c'],
    ['In ALL places.', '+k, d>k'],
    ['Decide it before the first user.', '^p,f,d'],
  ], 'DELETE FROM session WHERE last_used < now() - interval \'30 days\''),
  sc(`a count tokens + time /g || b mask card numbers /g || c version of the prompt /g || d limit per user /g || x “refund only up to 50 €” /b || s service /g`, [
    ['What is worth a layer of its own?', '-b,c,d,x,s, ^a'],
    ['Something that concerns EVERY call.', '+b, +c, +d'],
    ['A rule of the business?', '+x, x:b'],
    ['Does not belong here.', '^x'],
    ['It belongs where it always applies, with or without a model.', '+s, x>s, s:g'],
  ]),
  qa('How does your chatbot remember?', [['store', 'every message', 'Per conversation.'], ['choose', 'what fits', 'Not everything.'], ['whose?', 'from the login', 'Checked.'], ['how long?', '30 days', 'Then gone.']], '“The model does not remember. My application does.”'),
  qa('What to remember.', [['before; after', 'BaseAdvisor', 'Each call.'], ['small number', 'outside', 'Masking first.'], ['conversation', 'session id', 'Per person.'], ['too long', 'put together', 'In time.'], ['facts', 'from the login', 'Never from the chat.']], 'before → nextCall → after.'),
];

export default {
  'llm-basics-for-java': lesson(['The task', 'Next token', 'Tokens', 'Context window', 'The bill', 'A budget', 'Sampling', 'Not deterministic', 'Roles', 'Embeddings', 'Hallucination', 'Remote service', I, R], llm),
  'chatclient': lesson([P, 'ChatModel', 'ChatClient', 'Templates', 'Options', 'Reading the answer', 'Providers', 'Streaming', 'Portable?', 'Retries', 'Routing', 'In a project', I, R], chat),
  'structured-output': lesson([P, 'entity()', 'The schema', 'Cleaning up', 'validateSchema', 'Native output', 'Valid nonsense', 'Repair loop', 'Good records', 'Invoices', 'Which way?', 'In a project', I, R], struct),
  'advisors-memory': lesson([P, 'The chain', 'Order', 'Short cut', 'Session API', 'In use', 'Growing', 'Compaction', 'Facts vs history', 'Foreign chats', 'Storage', 'Own advisors', I, R], memory),
  ...second,
};
