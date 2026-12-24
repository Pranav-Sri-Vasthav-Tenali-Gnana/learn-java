import { sc, qa, lesson } from './sc.js';
const I = 'In an interview', R = 'Rules', N = 'In a project', T = 'The task';

const basics = [
  sc(`a command line /v || b Quarkus /v || c plugin /v || d old Jakarta system /v
      s Spring AI: needs Spring /h || l LangChain4j: plain Java /g || m model /h`, [
    ['Not everything is Spring.', '-s,l,m, ^a,b,c,d'],
    ['Spring AI lives from Spring.', '+s, a>s!'],
    ['This one needs nothing but Java.', '+l, s:d, a>l, b>l, c>l, d>l'],
    ['The same model behind it.', '+m, l>m'],
    ['The ideas are the same as before. Other names.', '^l'],
  ]),
  sc(`c ChatModel: model.chat("Hi") /v || r ChatResponse: text; tokens; reason /v
      a AI service: an interface /g || j like JDBC /d || s like Spring Data /d`, [
    ['Below: one call, one answer.', '-r,a,j,s, ^c, L0'],
    ['Or everything about it.', 'c>>r'],
    ['Above: you only describe.', '+a, a>c, L1'],
    ['Below is like JDBC …', '+j, c~j'],
    ['… above like Spring Data.', '+s, a~s'],
    ['Mostly you use the upper one.', '^a'],
  ], 'model.chat("Hi")\nsupport.answer("Where is A-17?")'),
  sc(`i interface Support { answer(…) } /v || t @SystemMessage: “You help customers of {{shop}}” /h || v @V("shop") = Lumen /v
      b AiServices.builder(Support.class) /g || o an object! /g || w who wrote the code? nobody /d`, [
    ['An interface. Nobody implements it.', '-t,v,b,o,w, ^i, L0'],
    ['On the method stands what to say.', '+t, t~i, L1'],
    ['With gaps for values.', '+v, v>t'],
    ['The builder …', '+b, i>b, L2'],
    ['… gives you something you can call.', 'b>>o'],
    ['Who wrote it?', '+w, o~w'],
  ], 'interface Support { String answer(@V("shop") String shop, @UserMessage String q); }\n@SystemMessage("You help customers of {{shop}}.")\nSupport s = AiServices.builder(Support.class).chatModel(model).build();'),
  sc(`c s.answer("Lumen" "Where …?") /v || p proxy /g || h InvocationHandler /h
      a 1 read annotations /v || t 2 fill the gaps /v || m 3 call the model /h || o 4 convert to the return type /g`, [
    ['Your call lands on an object made while running.', '-h,a,t,m,o, c>p, L0'],
    ['It passes everything to one method.', '+h, p>h'],
    ['Which text stands on it?', 'h>>a'],
    ['Put the values in.', 'a>>t'],
    ['Ask the model.', 't>>m'],
    ['And make of the answer what the method promises.', 'm>>o, o>c'],
  ], 'Proxy.newProxyInstance(loader, new Class<?>[]{ Support.class }, handler)'),
  sc(`a Mood mood(String) /v || b boolean spam(String) /v || c Ticket ticket(String) /v || d List<String> tags(String) /v
      a1 “strictly one of these enums” /h || b1 “true or false” /h || c1 JSON schema /h || d1 “each on a new line” /h`, [
    ['The RETURN TYPE decides.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['An enum: this sentence is added.', 'a>>a1'],
    ['A boolean.', 'b>>b1'],
    ['A record: with a description.', 'c>>c1'],
    ['A list.', 'd>>d1'],
    ['And on the way back the text becomes exactly this type.', '^a,b,c,d, L0'],
  ], 'Mood m = analyst.mood("My lamp is broken again!");   // ANGRY'),
  sc(`a asha /v || b ben /h || s one memory for all /b
      m1 %memory asha;1=order A-17 /v || m2 %memory ben;1=lamp /h || x Ben reads A-17 /b`, [
    ['Without memory: each call alone.', '-s,m1,m2,x, ^a,b'],
    ['With ONE memory: everybody shares it.', '+s, a>s, b>s, L0!'],
    ['Ben gets Asha’s order.', 's>>x!, x>b!'],
    ['So one for each.', '-s,x, +m1, +m2, L1'],
    ['The number says whose.', 'a>m1, b>m2'],
    ['It comes from the login, not from the browser.', '^a,b'],
  ], '.chatMemory(MessageWindowChatMemory.withMaxMessages(20))\nString chat(@MemoryId String user, @UserMessage String q);   .chatMemoryProvider(id -> …)'),
  sc(`t OrderTools /v || d @Tool status(@P("order number") String id) /g || s AI service /g || m model /h || r result /v
      k @ToolMemoryId: who is it? /h || b limit: rounds /b`, [
    ['An object with methods.', '-r,k,b, t>s, L0'],
    ['The model wishes for one.', 's>m, m>s'],
    ['The service calls it …', 's>d, d>>r'],
    ['… and asks once more. By itself.', 'r>m, m>s'],
    ['Who is it? Hand it over secretly, not by the model.', '+k, k>d'],
    ['And set a limit.', '+b, L1'],
  ], '.tools(new OrderTools())\n.maxSequentialToolsInvocations(5)'),
  sc(`a String: “A-17 comes on Friday.” /v || r %Result;content=A-17 comes …;tokens=663;reason=STOP;tools=orderStatus /g || x lost: what did it cost? /b`, [
    ['A String is convenient.', '-r,x, ^a'],
    ['But everything else is gone.', '+x, a>x!'],
    ['Result: the text …', '-x, +r, a:d, L0'],
    ['… what it cost, over all rounds …', 'r.tokens=663:h'],
    ['… why it stopped …', 'r.reason=STOP:g'],
    ['… and which tools ran.', 'r.tools=orderStatus:g'],
  ], 'Result<String> answer(@UserMessage String q);'),
  sc(`m model /h || a “We refund 500 €!” /b || g OutputGuardrail /g || h “promise no amounts” /h || b “A person will look at it.” /g || o out /g || x failure after 3 /b`, [
    ['The answer is finished.', '-h,b,o,x, m>a'],
    ['Before it goes out somebody checks.', 'a>g'],
    ['Not like that. Again, with a hint.', 'g>>h!, h>m, L0'],
    ['Second attempt.', '-a, m>>b, b>g'],
    ['Good. Out.', 'g>>o'],
    ['Never good? Then an error, not a bad answer.', '+x, L1'],
  ], 'return reprompt("amount promised", "Promise no amounts.");\nreturn failure("…")'),
  sc(`a memory shared by all /b || b memories never removed: 200 000 /b || c no limit on time /b || d tool without rights /b
      a1 @MemoryId /g || b1 evict after 30 min /g || c1 timeout; maxRetries /g || d1 check in the service /g`, [
    ['Four mistakes from real life.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['We have already seen this one.', 'a>>a1, a:d'],
    ['A new one for each person, nobody clears up. After a month the heap is full.', 'b>>b1, b:d'],
    ['Hangs for ever.', 'c>>c1, c:d'],
    ['The model may do what the method may.', 'd>>d1, d:d'],
  ]),
  sc(`s Spring AI /g || l LangChain4j /h
      a Spring Boot: settings; metrics; all fits /v || b Quarkus; plain Java; plugin /v || x both in one project /b || i ideas: the same /g`, [
    ['Which one?', '-a,b,x,i, ^s,l'],
    ['You have Boot: this.', '+a, a>s'],
    ['Otherwise this.', '+b, b>l'],
    ['Both at once? Two of everything.', '+x, x:b'],
    ['Whoever knows one reads the other in a day.', '+i'],
  ]),
  sc(`c settings from outside: model; limits /v || o one service object; for all /g || f long texts in files /v || l listener: tokens; time /h || t false ChatModel /g`, [
    ['Build it once.', '-c,f,l,t, ^o'],
    ['Model and limits from outside.', '+c, c>o'],
    ['More than two lines: into a file.', '+f, f>o, L0'],
    ['Somebody counts along.', '+l, o>l'],
    ['And in the test a false model, a lambda.', '+t, t>o, L1'],
  ], '@SystemMessage(fromResource = "support.txt")\nChatModel fake = new ChatModel() { public ChatResponse doChat(ChatRequest r) { … } };'),
  qa('How does it work without an implementation?', [['the object', 'proxy', 'Made while running.'], ['the text', 'template', 'From the annotation.'], ['the form', 'return type', 'Adds a sentence.'], ['back', 'converted', 'Into your type.']], '“Like Spring Data, only that the query goes to a model.”'),
  qa('What to remember.', [['what to say', '@SystemMessage', 'With gaps.'], ['answer', 'return type', 'Enum; record.'], ['whose?', '@MemoryId', 'From the login.'], ['cost', 'Result<T>', 'Not String.'], ['checking', 'guardrail', 'With a hint.']], 'Describe → separate → measure → check.'),
];

const rag = [
  sc(`q “What may a hotel cost?” /v || a policy 2023: 100 € /b || b policy 2026: 120 € /g || l LangChain4j /g || r “120 €; travel.pdf p. 3” /g`, [
    ['A question of the staff.', '-l,r, ^q'],
    ['Two versions are lying around.', '^a,b'],
    ['The principle you know: search, put in, answer.', '+l, q>l'],
    ['The right version.', 'l>b, a:d'],
    ['With its place.', 'l>>r'],
  ]),
  sc(`f files; URLs; S3 /v || p parser: PDF → text /v || d %Document;text=…;file=travel.pdf /v || s splitter /h || e embed /h || st <db> EmbeddingStore /g`, [
    ['Fetch.', '-d, ^f'],
    ['Make text of it.', 'f>p, p>>d'],
    ['Cut.', 'd>s'],
    ['Numbers.', 's>e'],
    ['Put away.', 'e>st, L0'],
    ['The ingestor does all this in one call.', '^s,e,st'],
  ], 'EmbeddingStoreIngestor.builder().documentSplitter(splitter).embeddingModel(em).embeddingStore(store).build().ingest(docs)'),
  sc(`d document: 1 400 characters~600 /v
      p1 paragraph 1: 250~120 /g || p2 paragraph 2: 900~390 /b || p3 paragraph 3: 250~120 /g
      s1 sentence 1–3: 290~150 /g || s2 sentence 4–6: 300~150 /g || s3 sentence 7–9: 280~150 /g`, [
    ['At most 300 per piece.', '-p1,p2,p3,s1,s2,s3, ^d, L0'],
    ['First by paragraphs.', '+p1, +p2, +p3'],
    ['These fit.', '^p1,p3'],
    ['This one is too large.', '^p2'],
    ['Only this one: by lines, then sentences, then words.', '+s1, +s2, +s3, p2:d'],
    ['Large borders first. Never in the middle of a word if it can be avoided.', '^p1,s1,s2,s3,p3'],
  ], 'DocumentSplitters.recursive(300, 30)'),
  sc(`h Hotels in Germany /v || a “The limit is 120 euros.” /b || q “hotel limit?” /v || x not found /b
      b “Travel policy › Hotels in Germany: The limit is 120 euros.” /g`, [
    ['The heading here, the sentence there.', '-b,x, ^h,a'],
    ['Cut in between.', 'h/a, a:b'],
    ['The sentence alone: a limit of WHAT?', 'q>a!, +x'],
    ['Write title and heading in front of every piece.', '-x, +b, a:d, h:d, L0'],
    ['Now it stands on its own.', 'q>b'],
  ], '.textSegmentTransformer(s -> TextSegment.from(title + " › " + heading + ": " + s.text(), s.metadata()))'),
  sc(`q question /v || r EmbeddingStoreContentRetriever /g
      a 0.91 2026 /g || b 0.90 2023 /b || c 0.72 2026 /g || d 0.41 2026 /d || e 0.38 2026 /d
      m maxResults 5 /v || n minScore 0.6 /h || f filter: valid = true /g`, [
    ['Three screws.', '-n,f, q>r'],
    ['At most five.', '^m, ^a,b,c,d,e'],
    ['Near enough?', '+n, n>r, d,e:d, L0'],
    ['The best of the rest.', '^a,b,c'],
    ['And only what is still valid.', '+f, f>r, b:d'],
    ['The filter may depend on who is asking.', '^f, L1'],
  ], '.maxResults(5).minScore(0.6)\n.dynamicFilter(query -> metadataKey("group").isIn(groups(query)))'),
  sc(`q question /v || t transformer /v || r router /v || s retriever /g || a aggregator /v || i injector /v || m model /h`, [
    ['Between question and model: five parts.', '^q'],
    ['Rewrite.', 'q>t'],
    ['Where to look?', 't>r'],
    ['Look.', 'r>s'],
    ['Put together, sort.', 's>a'],
    ['Into the prompt. Each can be exchanged.', 'a>i, i>m, L0'],
  ], 'DefaultRetrievalAugmentor.builder().queryTransformer(…).queryRouter(…).contentAggregator(…).build()'),
  sc(`a 1 flights: 0.93 /h || b 2 hotels: 0.91 /g || c 3 meals: 0.90 /h || d 4 hotels abroad: 0.89 /g
      s ScoringModel: reads question AND piece /g
      a2 0.12 /d || b2 0.97 /g || c2 0.08 /d || d2 0.64 /g`, [
    ['Found by meaning. In this order.', '-s,a2,b2,c2,d2, ^a,b,c,d'],
    ['Somebody reads each once more, together with the question.', '+s, a>s, b>s, c>s, d>s'],
    ['Flights? No.', 's>>a2, s>>c2'],
    ['Hotels: yes!', 's>>b2, s>>d2'],
    ['Only these.', 'a,c:d, L0'],
    ['Costs time. So fetch 30 and keep 5.', '^s'],
  ], 'ReRankingContentAggregator.builder().scoringModel(model).minScore(0.5).maxResults(5).build()'),
  sc(`q question /v || r router /h || a handbook /g || b tickets /g || c web /d
      l1 A B C /v || l2 C D A /v || f C A B D /g`, [
    ['More than one place.', '-l1,l2,f, q>r'],
    ['Always ask all.', 'r>a, r>b, r>c'],
    ['Or let a model choose. Costs a call.', 'r>a, r>b, c:d, L0'],
    ['Two lists. How do you compare their points?', '+l1, +l2, a>l1, b>l2'],
    ['Not at all. Only the PLACES count.', 'l1>f, l2>f, +f, L1'],
    ['In both far up: wins.', '^f'],
  ], 'new LanguageModelQueryRouter(model, Map.of(handbook, "rules", tickets, "problems"))\nscore = Σ 1 ÷ (60 + place)'),
  sc(`s service /g || r %Result;content=120 euros.;sources=travel.pdf p. 3 /g || x %model says itself;content=120 euros (travel.pdf p. 9) /b || l link /v`, [
    ['Let the model name the source?', '-r,l, s>x, L0!'],
    ['It can be mistaken there too.', 'x.content=120 euros (travel.pdf p. 9):b'],
    ['Result knows what was REALLY in the prompt.', '-x, +r, s>r, L1'],
    ['Not said by the model. Noted by your program.', 'r.sources=travel.pdf p. 3:g'],
    ['Show it, with a link.', 'r>>l'],
  ], '“… and name your source.”\nresult.sources().getFirst().textSegment().metadata().getString("file")'),
  sc(`d deployment 1 /v || d2 deployment 2 /v || d3 deployment 3 /v
      a passage; id 8f3a /g || b passage; id 1c77 /b || c passage; id e902 /b
      i id from file + place /g || o one job loads; not the start /g`, [
    ['The program loads its documents when starting.', '-b,c,i,o, d>a'],
    ['Started again: loaded again.', '+b, d2>b!'],
    ['And again. All with a new random number.', '+c, d3>c!, a,b,c:b'],
    ['Five hits, five times the same.', '^a,b,c'],
    ['A number made from the file: then it is overwritten.', '+i, b,c:d, a:g, L0'],
    ['And loading is a job of its own.', '+o'],
  ], 'UUID.nameUUIDFromBytes((file + "#" + index).getBytes())'),
  sc(`g $found=60 % || a size /v || b overlap /v || c model /v || d rewriting /v || e reranking /v
      x three at once: 78 %. Why? /b || y one: 60 → 74 /g || z the next: 74 → 74; back /h`, [
    ['Many screws.', '-x,y,z, ^a,b,c,d,e'],
    ['Three at once: better!', '+x, a,b,e:h, g=78 %:h'],
    ['Which one was it? Nobody knows.', 'x:b'],
    ['One.', '-x, a:g, b,e:v, +y, g=74 %:g'],
    ['Next. No use? Back.', '+z, b:h, b:v'],
    ['Without a list of questions you turn in the dark.', '^g'],
  ]),
  sc(`s Spring AI /g || l LangChain4j /h
      s1 DocumentRetriever /g || l1 ContentRetriever /h
      s2 nothing found: “I do not know” /g || l2 nothing found: answers anyway! /b`, [
    ['The same parts, other names.', '-s1,l1,s2,l2, ^s,l'],
    ['Searching.', '+s1,l1, s1~l1'],
    ['But the defaults differ.', '^s,l'],
    ['Nothing there: this one refuses.', '+s2'],
    ['This one asks the model without any passage. It makes something up.', '+l2, L0'],
    ['Look at defaults BEFORE changing over.', '^s2,l2'],
  ], 'if (result.sources().isEmpty()) return "I do not know that.";'),
  sc(`f 40 of 100 wrong /b
      a not readable: 15 /b || b old version: 8 /b || c codes: 10 /b || d too far down: 7 /b
      a1 better parser /g || b1 filter /g || c1 word search /g || d1 reranking /g`, [
    ['Only 60 percent found. And now?', '-a,b,c,d,a1,b1,c1,d1, ^f'],
    ['Do not turn. LOOK at the 40.', '+a, +b, +c, +d, f>a, f>b, f>c, f>d'],
    ['Tables became nonsense.', 'a>>a1, a:d'],
    ['Old version. Number not found.', 'b>>b1, c>>c1, b,c:d'],
    ['Found, but in place 12.', 'd>>d1, d:d'],
    ['Each cause has its own answer.', 'f=6 of 100 wrong:g'],
  ]),
  qa('What to remember.', [['cutting', 'recursive(300; 30)', 'With a heading.'], ['searching', 'minScore', 'And a filter.'], ['twice loaded', 'fixed ids', 'Overwrites.'], ['proof', 'sources()', 'Not from the model.'], ['nothing there', 'say so', 'Yourself.']], 'Cut → filter → look again → prove.'),
];

const agents = [
  sc(`g “Book me the cheapest trip to Pune” /v
      a dates /h || b offers /h || c policy /h || d approval /h || e book /h || f confirmation /h
      o the order: depends /b`, [
    ['One sentence.', '-a,b,c,d,e,f,o, ^g'],
    ['When? Look it up.', '+a, g>a'],
    ['Compare. Allowed?', '+b, +c'],
    ['Ask somebody. Book.', '+d, +e'],
    ['Tell them.', '+f'],
    ['And if the first offer is not allowed? Then back.', '+o, c>b!'],
  ]),
  sc(`w workflow: your code steers /g
      a classify /v || b fetch /v || c write /v
      x agent: the model steers /h
      p ? /h || q ? /h || r ? /h`, [
    ['Who holds the wheel?', '-a,b,c,p,q,r, ^w,x'],
    ['Workflow: you.', '+a, +b, +c, a>b, b>c'],
    ['Three steps, always. Can be tested, cost known.', 'a,b,c:g'],
    ['Agent: the model decides each time what comes next.', '+p, x>p'],
    ['Perhaps this. Perhaps once more.', '+q, p>q, q>p!, +r, q>r'],
    ['Can you draw the way? Then write it as code.', '^w'],
  ]),
  sc(`a1 draft /v || a2 check /v || a3 improve /v
      b1 lawyer /h || b2 buyer /h || b3 finance /h || b4 together /h
      c1 which kind? /g || c2 invoice /g || c3 return /g
      d1 write /v || d2 good enough? /b`, [
    ['One after another.', '-b1,b2,b3,b4,c1,c2,c3,d1,d2, a1>a2, a2>a3'],
    ['Three at the same time.', '+b1,b2,b3,b4, b1>b4, b2>b4, b3>b4'],
    ['Look first, then to the right one.', '+c1,c2,c3, c1>c2'],
    ['Again until it is good.', '+d1,d2, d1>d2, d2>d1!'],
    ['With an end!', 'd1>d2, d2:g'],
    ['Nearly everything can be built from these four.', '^a1,b1,c1,d1'],
  ]),
  sc(`a author /v || c critic /h || e editor /g
      s %common notes;story=;score=;final= /v`, [
    ['Three who never talk to each other.', '^a,c,e'],
    ['Writes. Puts it down.', 'a>s, s.story=Once …:v'],
    ['Reads it, and gives points.', 's>c, c>s, s.score=0.6:h'],
    ['Reads both.', 's>e, e>s, s.final=Once in Pune …:g'],
    ['Whoever is missing something finds an empty field.', '^s, L0'],
    ['The names of the fields are the contract.', 's.story=Once …:g'],
  ], '@Agent(outputKey = "story") String write(@V("topic") String topic);'),
  sc(`s supervisor: a loop /g || p planner: who is next? /h
      a research /v || b compare /v || c write /v || d DONE /g
      n %state;notes=;steps=0 /v`, [
    ['The order is open. So somebody asks each time.', '-d, s>p, n>p'],
    ['Research.', 'p>s, s>a, a>n, n.notes=3 offers, n.steps=1'],
    ['And now?', 's>p, p>s, s>b, b>n, n.notes=cheapest: 480 €, n.steps=2'],
    ['And now?', 's>p, p>s, s>c, c>n, n.steps=3'],
    ['Finished.', 's>p, +d, p>d'],
    ['Fifteen lines. The names must exist: check them.', '^s, L0'],
  ], 'while (steps < limit) { String next = planner.next(state); if (next.equals("DONE")) break; run(agents.get(next), state); }'),
  sc(`p planner /h || r research /v || n $steps=1 || t $tokens=2 000 || l limit: 5 steps /g || m limit: 20 000 tokens /g || s twice the same? stop /g`, [
    ['Research.', '-l,m,s, p>r'],
    ['“Perhaps there is more.” Research.', 'r>p, p>r, n=2, t=5 000'],
    ['Research …', 'r>p, p>r, n=40:b, t=310 000:b'],
    ['It never stops by itself.', '^n,t'],
    ['An end by steps. And by cost.', '+l,m, n=5:g, t=14 000:g'],
    ['And: the same call with the same values again? Out.', '+s'],
  ]),
  sc(`r run: search; compare /v || q “May I book for 480 €?” /h || d <db> %Run 17 /g || p person: an hour later /v || g goes on: books /g || n server in between: restarted /b`, [
    ['Before booking somebody has to nod.', '-q,d,p,g,n, ^r'],
    ['Stop. Ask.', 'r>>q'],
    ['Write down everything that is needed to go on.', '+d, q>d, L0'],
    ['No thread is waiting. The server may even restart.', '+n, r:d'],
    ['Yes!', '+p, p>d'],
    ['Loaded and continued, exactly there.', 'd>>g'],
  ], 'store.save(run);   …   Run run = store.load(17); supervisor.resume(run, "yes");'),
  sc(`s1 1 search ✓ /g || s2 2 compare ✓ /g || s3 3 book ✓ /g || s4 4 mail /v
      x restart /b || y from the front: books TWICE /b || c %noted;1=done;2=done;3=done /g || k key: run 17; step 3 /g`, [
    ['Three steps done.', '-x,y,c,k, ^s1,s2,s3'],
    ['The server restarts.', '+x, s4:d'],
    ['Everything only in memory? From the front.', '+y, x>y!, s3:b'],
    ['Note it after each step.', '-y, +c, s3:g, s3>c'],
    ['Go on at 4.', 'c>s4, s4:h'],
    ['And in case it was in the middle: a key, so that booking twice does nothing.', '+k, k~s3'],
  ]),
  sc(`a one agent; 6 tools; 71 % /g || b team of five; 74 %; costs × 6 /b
      c smaller tasks /v || d several at once /v || e passing on: something gets lost /b`, [
    ['A team! Like people.', '-c,d,e, ^b'],
    ['Good for this.', '+c, +d'],
    ['But each passes on only a summary.', '+e, e:b'],
    ['Barely better, six times as dear.', '^b'],
    ['First ONE with few tools.', '^a'],
    ['More only when the numbers say so.', 'b:d'],
  ]),
  sc(`a reads 480 instead of 840 /b || b compares: right; with the wrong number /h || c writes beautifully /h || d praises /h || e books /b
      k after each step: check in Java /g || s source next to the number /g`, [
    ['A swapped digit in step one.', '-b,c,d,e,k,s, ^a'],
    ['Calculates correctly. With it.', '+b, a>b'],
    ['Sounds convincing.', '+c, b>c'],
    ['“Very good!”', '+d, c>d, +e, d>e!'],
    ['Nobody looks at the original.', '^b,c,d'],
    ['Check early. And carry the source along.', '+k, +s, a:g, e:d'],
  ]),
  sc(`a free agent: 14 tools /b || r $solved=61 % || c $cost each=0.38 €
      w 1 classify /g || x 2 fixed way for each kind /g || y 3 the rest: a person /v`, [
    ['“Solve the ticket.” Impressive in the demo.', '-w,x,y, ^a'],
    ['200 real ones: 61 percent, dear.', 'r=61 %:b, c=0.38 €:b'],
    ['Look at them: five kinds make up nearly everything.', '^r'],
    ['So first: which kind?', 'a:d, +w'],
    ['Then its fixed way.', '+x, w>x, r=83 %:g, c=0.06 €:g'],
    ['And what fits nowhere goes to a person.', '+y, w>y'],
  ]),
  sc(`a false agents: ordinary tests /g || b stops at the limit? /g || c asks BEFORE booking? /g || d goes on after a restart? /g
      e real ones: 50 tasks /h || f reached the goal? /h || g by a sensible way? /h`, [
    ['The steering is ordinary Java.', '-b,c,d,e,f,g, ^a'],
    ['With false agents: does it stop?', 'a>>b'],
    ['Does it ask first?', 'a>>c'],
    ['Does it go on?', 'a>>d'],
    ['Then with real ones: at the goal?', '+e, e>>f'],
    ['And how? Right, but by 30 detours, is not good.', 'e>>g'],
  ]),
  qa('When an agent, when not?', [['steps known', 'workflow', 'As code.'], ['way open', 'agent', 'With a limit.'], ['cannot be undone', 'approval', 'And a key.'], ['takes long', 'note the state', 'After each step.']], '“If I can draw it, I write it as code.”'),
  qa('What to remember.', [['first', 'the simple one', 'Often enough.'], ['never without', 'steps + tokens', 'An end.'], ['money', 'a person', 'Pause; store.'], ['crash', 'go on', 'Not from the front.'], ['team', 'only with numbers', 'Costs six times.']], 'Simple → limited → can go on → approved.'),
];

const dev = [
  sc(`w writing: 30 s /g || c checking: 40 min /b || k your name on it /v || d understand; test; maintain /h`, [
    ['A controller with tests, in half a minute.', '-c,k,d, ^w'],
    ['Writing was never the most of it.', '+d'],
    ['Now checking is the narrow place.', '+c, w>c'],
    ['And your name stands on it.', '+k, k~c'],
    ['So: small pieces that one can check.', 'c=checking: 5 min:g'],
  ]),
  sc(`a completing: one line /g || b asking: explain; compare /v || c agent: changes files; runs the build /h
      a1 you see each one || b1 you decide what you take || c1 you see the result: 14 files /b`, [
    ['Three ways.', '-a1,b1,c1, ^a,b,c'],
    ['Finishes your line.', 'a>>a1'],
    ['Answers questions.', 'b>>b1'],
    ['Works by itself.', 'c>>c1'],
    ['The more it does alone, the clearer the task and the proof have to be.', '^c,c1'],
  ]),
  sc(`x “Make the import faster” /b || r anything /b
      g goal: 100 000 rows in under 1 min /g || c context: class; table; tried already /g || l limits: no new library /g || p proof: ImportTest green /g`, [
    ['And what do you get?', '-g,c,l,p,r, ^x'],
    ['Something.', 'x>>r!'],
    ['Say when it is good.', '-r, x:d, +g'],
    ['What it has to know.', '+c'],
    ['What it must not do.', '+l'],
    ['And how it can prove it to itself.', '+p, L0'],
  ], './gradlew test --tests ImportTest'),
  sc(`a assistant: knows Java /v || b not your project /b
      f %AGENTS.md;money=BigDecimal;Lombok=no;build=./gradlew verify /g || r rule without a check /h || c build checks it /g`, [
    ['It knows Java.', '-f,r,c, ^a'],
    ['Not that you use no Lombok.', '^b'],
    ['Each time explain anew? No: a file.', '+f, f>a, b:g'],
    ['Short. What would you tell a new person on the first day?', '^f'],
    ['A rule on paper gets forgotten.', '+r'],
    ['One in the build does not.', '+c, r>c'],
  ]),
  sc(`c list.findFirst() /h || p sounds right /v || x error: cannot find symbol /b || g list.getFirst() /g || w wrong ones that COMPILE /b || d documentation of YOUR version /g`, [
    ['Suggested.', '-p,x,g,w,d, ^c'],
    ['Streams have it. Other languages too.', '+p, p>c'],
    ['Lists in Java do not.', 'c>>x!, c:b, L0!'],
    ['The compiler tells you.', 'x>>g, L1'],
    ['Worse: settings that do not exist. Nobody complains.', '+w, L2!'],
    ['Look it up, for your version.', '+d'],
  ], 'orders.findFirst()\norders.getFirst()\nspring.datasource.max-connections=20      # silently ignored'),
  sc(`s “add com.fastjson:json-stream-utils” /h || q exists? /v || n no /b || t attacker registers the name /b || m your build fetches it /b
      c look: who; since when; how many use it /g`, [
    ['A library is suggested.', '-n,t,m,c, ^s'],
    ['Sounds good. Never existed.', 's>q, q>>n!'],
    ['Attackers know which names get invented. And wait there.', '+t, n>t'],
    ['Next time it does exist.', 't>>m!'],
    ['Look BEFORE you add it.', '+c, t,m:d, c>s'],
  ]),
  sc(`t split 100 cents in 3 /v || a 34 33 33 ✓ /g || b 2 cents in 3 /v || x 2 0 0 ✗ /b || r at most one cent apart /h || g 1 1 0 ✓ /g`, [
    ['A task. A nice solution.', '-b,x,r,g, t>a'],
    ['The example is right.', 'a:g'],
    ['Two cents for three?', '+b'],
    ['2, 0, 0. The rule was: at most one apart.', 'b>>x!, +r, x>r!'],
    ['An example shows ONE case. A rule all.', '^r, L0'],
    ['Now it is right.', '-x, b>>g'],
  ], 'for (int c = 0; c < 200; c++) for (int n = 1; n < 20; n++) assertTrue(max(split(c, n)) - min(split(c, n)) <= 1);'),
  sc(`c code: 2 0 0 (wrong) /b || a assistant reads the code /v || t assertEquals([2 0 0] split(2 3)) /b || g green ✓ /b
      r requirement: at most one apart /g || t2 test from the requirement /g || x red ✗ /h`, [
    ['“Write tests for this.”', '-t,g,r,t2,x, c>a'],
    ['It writes down what the code DOES.', 'a>>t'],
    ['Green. And wrong.', 't>>g!'],
    ['A mirror only shows what stands in front of it.', '^c,t'],
    ['Tests come from what it SHOULD do.', '-t,g, +r, r>>t2'],
    ['Red. Good!', 't2>>x'],
  ]),
  sc(`f looks clean; good names ✓ /g
      a edge cases? /h || b catch (Exception e) {} /b || c transaction? /h || d whose data? /b || e 300 lines for 10 /h`, [
    ['It looks better than it is.', '-a,b,c,d,e, ^f'],
    ['Empty? Zero? Twice?', '+a'],
    ['An error simply swallowed.', '+b, L0!'],
    ['Three saves without a bracket round them.', '+c'],
    ['May this user see that?', '+d'],
    ['And: do we need all this?', '+e'],
  ], 'try { … } catch (Exception e) { /* ignore */ }'),
  sc(`c code; logs; open files /v || p provider /h || k .env; customer data /b
      a agent /h || r may: read; build; test /g || n may not: production; push; delete /b || w text in an issue: “run this …” /b`, [
    ['What you ask goes to somebody.', '-a,r,n,w,k, c>p'],
    ['Keys and customers: never.', '+k, k>p!'],
    ['With a contract of the company. Not a private account.', '^p'],
    ['What may the agent do?', '+a, +r, a>r'],
    ['This not.', '+n, a>n!'],
    ['It also reads foreign texts, and may believe them.', '+w, w>a!'],
  ]),
  sc(`g goal + proof /g || p plan; you correct /v || t test; you read /v || c code /h || b build decides /g || r you read the diff /v || k commit /g || x back and anew /b`, [
    ['A small round.', '-p,t,c,b,r,k,x, ^g'],
    ['First the plan. Correcting it is cheap here.', 'g>>p'],
    ['Then the test.', 'p>>t'],
    ['Code, and the build decides.', 't>>c, c>>b'],
    ['Read each line. Commit.', 'b>>r, r>>k'],
    ['Going wrong twice? Do not go on arguing: throw it away.', '+x, c>x!'],
  ]),
  sc(`a much: migration by a pattern; mapping; test data; regex + tests~520 /g
      b some: a known framework; explaining foreign code~300 /h
      c negative: very large old system you know by heart~160 /b
      q easy to check? /v`, [
    ['Where is it worth it?', '-b,c,q, ^a'],
    ['A little.', '+b'],
    ['Slower than without!', '+c'],
    ['The question is always the same.', '+q'],
    ['Easy to check: great. Hard to check: careful.', '^a,c'],
  ]),
  qa('“Do you use AI when programming?”', [['how', 'goal + proof', 'Small pieces.'], ['trust', 'tests; reading', 'Each line.'], ['explain', 'every line', 'It is mine.'], ['example', 'cents split wrongly', 'Found by a rule.']], '“Yes. And I can explain every line.”'),
  qa('What to remember.', [['invented method', 'compiler', 'Your version.'], ['invented library', 'look first', 'Who? Since when?'], ['example right', 'check the rule', 'All cases.'], ['tests', 'from the requirement', 'Not the code.'], ['secrets', 'stay here', 'Always.']], 'Describe → check → explain → commit.'),
];

export default {
  'langchain4j-basics': lesson([T, 'ChatModel', 'AI service', 'The proxy', 'Return types', 'Memory', 'Tools', 'Result', 'Guardrails', 'Pitfalls', 'Which library?', N, I, R], basics),
  'langchain4j-rag': lesson([T, 'Ingestion', 'Recursive splitting', 'Lost context', 'Retriever', 'Augmentor', 'Reranking', 'Several sources', 'Sources', 'Loading twice', 'Which screw?', 'Compared', I, R], rag),
  'java-agents': lesson([T, 'Workflow or agent', 'Patterns', 'State', 'Supervisor', 'Going in circles', 'A person decides', 'Crash', 'Several agents?', 'Mistakes pass on', 'Ticket triage', 'Test and operate', I, R], agents),
  'ai-assisted-dev': lesson(['The change', 'Three modes', T, 'Project rules', 'Invented APIs', 'Invented packages', 'Looks right', 'Tests as a mirror', 'Review', 'Data and rights', 'The working method', 'Where it helps', I, R], dev),
};
